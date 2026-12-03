import type { StyleSpecification, LayerSpecification, ExpressionSpecification } from 'maplibre-gl'
import { DARK, LIGHT, OPENFREEMAP_GLYPHS, OPENFREEMAP_TILEJSON, type MapPalette } from './palette'

/**
 * The MapLibre style for every interactive map on the site, in the Green
 * Streets look (Keith 2026-12-03: "use our drawn maps everywhere"). It draws
 * the same thing as the server-drawn tiles (draw-tile.ts) and the social
 * cards (Shift repo scripts/social/draw-map.mjs), over OpenFreeMap's free
 * OpenStreetMap vector tiles: pale ground, soft green parks, soft blue water,
 * quiet white streets, a few haloed names.
 *
 *   gsiMapStyle()                      the everyday map: streets and names
 *   gsiMapStyle({ quiet: true })       trail maps: faint roads so our paths
 *                                      are the map; names kept unless
 *                                      labels: false
 *   gsiMapStyle({ dark: true })        Nearby's dark tone
 *
 * Built once per option set and reused. Fonts: OpenFreeMap serves Noto Sans
 * (Regular, Bold, Italic); our own symbol layers use LABEL_FONT below.
 */

export const LABEL_FONT = ['Noto Sans Regular']
export const LABEL_FONT_BOLD = ['Noto Sans Bold']
export const LABEL_FONT_ITALIC = ['Noto Sans Italic']

export const MAP_ATTRIBUTION = '<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> · © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>'

export interface GsiStyleOptions {
  dark?: boolean
  /** Trail-map mode: roads faint, no buildings or minor-street casings. */
  quiet?: boolean
  /** Place, water and street names (default true). */
  labels?: boolean
}

/** A width that grows 1.5x per zoom level, `w` px at zoom 14 (the server
 *  tiles' zoom 15: MapLibre's 512px tiles sit one zoom lower). */
const width = (w: number, min = 0.5): ExpressionSpecification => ['interpolate', ['exponential', 1.5], ['zoom'], 8, Math.max(min, w * 1.5 ** -6), 14, w, 19, w * 1.5 ** 5]

const NAME: ExpressionSpecification = ['coalesce', ['get', 'name:en'], ['get', 'name']]
const cls = (...c: string[]): ExpressionSpecification => ['match', ['get', 'class'], c, true, false]
const notTunnel: ExpressionSpecification = ['!=', ['get', 'brunnel'], 'tunnel']
const isTunnel: ExpressionSpecification = ['==', ['get', 'brunnel'], 'tunnel']

/** The style's vector source id, for querySourceFeatures (street names). */
export const GSI_SOURCE = 'omt'

const cache = new Map<string, StyleSpecification>()

export function gsiMapStyle(opts: GsiStyleOptions = {}): StyleSpecification {
  const key = `${opts.dark ? 1 : 0}${opts.quiet ? 1 : 0}${opts.labels === false ? 0 : 1}`
  const hit = cache.get(key)
  if (hit) return hit
  const style = build(opts.dark ? DARK : LIGHT, !!opts.quiet, opts.labels !== false, !!opts.dark)
  cache.set(key, style)
  return style
}

function build(C: MapPalette, quiet: boolean, labels: boolean, dark: boolean): StyleSpecification {
  const src = GSI_SOURCE
  const L: LayerSpecification[] = []
  const fill = (id: string, layer: string, filter: ExpressionSpecification, color: string, minzoom = 0, opacity = 1) =>
    L.push({ id, type: 'fill', source: src, 'source-layer': layer, minzoom, filter, paint: { 'fill-color': color, 'fill-opacity': opacity } })
  const line = (id: string, layer: string, filter: ExpressionSpecification, color: string, w: ExpressionSpecification, minzoom = 0, extra: Record<string, unknown> = {}) =>
    L.push({
      id, type: 'line', source: src, 'source-layer': layer, minzoom, filter,
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': color, 'line-width': w, ...extra },
    } as LayerSpecification)

  L.push({ id: 'background', type: 'background', paint: { 'background-color': C.ground } })

  // Green: soft (cemeteries, golf, fields), parks, woods.
  fill('green-soft', 'landcover', ['all', cls('grass', 'wetland', 'farmland'), ['!', ['match', ['get', 'subclass'], ['park', 'garden', 'village_green'], true, false]]], C.parkSoft)
  fill('green-soft-landuse', 'landuse', cls('cemetery', 'pitch', 'stadium', 'track'), C.parkSoft)
  fill('park', 'park', ['==', ['geometry-type'], 'Polygon'], C.park)
  fill('park-grass', 'landcover', ['all', cls('grass'), ['match', ['get', 'subclass'], ['park', 'garden', 'village_green'], true, false]], C.park)
  fill('wood', 'landcover', cls('wood'), C.wood)

  // Water.
  fill('water', 'water', notTunnel, C.water)
  line('river', 'waterway', ['all', cls('river'), notTunnel], C.water, width(3), 11)
  line('stream', 'waterway', ['all', ['!', cls('river')], notTunnel], C.water, width(1.6), 13)

  if (!quiet) fill('building', 'building', ['==', ['geometry-type'], 'Polygon'], C.building, 14)

  // Rail.
  const rail: ExpressionSpecification = ['all', notTunnel, ['!', ['has', 'service']]]
  if (!quiet) {
    line('rail', 'transportation', ['all', cls('rail'), rail], C.rail, width(2, 1))
    line('transit', 'transportation', ['all', cls('transit'), rail], C.rail, width(2.4, 1), 11)
  }

  // Streets: casings, then fills, small to large.
  const road = (c: string[]): ExpressionSpecification => ['all', ['==', ['geometry-type'], 'LineString'], notTunnel, cls(...c)]
  const ramp: ExpressionSpecification = ['==', ['get', 'ramp'], 1]
  const W = { motorway: 6.5, trunk: 6, primary: 5.4, secondary: 4.6, tertiary: 3.8, minor: 2.6, service: 1.5, path: 1 }
  const casing = (w: number): ExpressionSpecification => ['interpolate', ['exponential', 1.5], ['zoom'], 8, Math.max(0.5, w * 1.5 ** -6) + 1, 14, w + 1.8, 19, (w + 1.8) * 1.5 ** 5]
  if (quiet) {
    // Trail maps: the bigger roads only, faint and without casings.
    line('road-street', 'transportation', road(['primary', 'secondary', 'tertiary']), C.road, width(W.secondary), 9, { 'line-opacity': dark ? 0.7 : 0.9 })
    line('road-major', 'transportation', ['all', road(['motorway', 'trunk']), ['!', ramp]], C.major, width(W.trunk), 6, { 'line-opacity': 0.9 })
    line('road-minor', 'transportation', road(['minor']), C.minor, width(W.minor), 13, { 'line-opacity': 0.6 })
  } else {
    line('tunnel', 'transportation', ['all', isTunnel, cls('motorway', 'trunk', 'primary', 'secondary', 'tertiary')], C.casing, width(3), 10, { 'line-dasharray': [2, 1.5], 'line-opacity': 0.8 })
    line('path', 'transportation', road(['path', 'track']), C.path, width(W.path, 0.8), 14, { 'line-dasharray': [2, 2] })
    line('minor-casing', 'transportation', road(['minor', 'service']), C.casing, casing(W.minor), 14)
    line('service', 'transportation', road(['service', 'busway']), C.minor, width(W.service), 14)
    line('minor', 'transportation', road(['minor']), C.minor, width(W.minor), 12)
    line('street-casing', 'transportation', ['any', road(['tertiary', 'secondary', 'primary']), ['all', road(['motorway']), ramp]], C.casing, casing(W.tertiary), 10)
    line('tertiary', 'transportation', road(['tertiary']), C.road, width(W.tertiary), 11)
    line('secondary', 'transportation', ['any', road(['secondary']), ['all', road(['motorway']), ramp]], C.road, width(W.secondary), 9)
    line('primary', 'transportation', road(['primary']), C.road, width(W.primary), 7)
    line('major-casing', 'transportation', ['all', road(['motorway', 'trunk']), ['!', ramp]], C.majorCasing, casing(W.motorway), 5)
    line('major', 'transportation', ['all', road(['motorway', 'trunk']), ['!', ramp]], C.major, width(W.motorway), 5)
  }

  if (labels) {
    const halo = { 'text-halo-color': C.halo, 'text-halo-width': 1.6 }
    L.push({
      id: 'street-name', type: 'symbol', source: src, 'source-layer': 'transportation_name', minzoom: 13,
      filter: ['all', notTunnel, quiet ? cls('primary', 'secondary', 'trunk') : cls('primary', 'secondary', 'tertiary', 'trunk', 'minor')],
      layout: {
        'symbol-placement': 'line', 'text-field': NAME, 'text-font': LABEL_FONT,
        'text-size': ['interpolate', ['linear'], ['zoom'], 13, 10.5, 17, 13], 'text-max-angle': 30, 'symbol-spacing': 320,
      },
      paint: { 'text-color': C.streetLabel, 'text-halo-color': dark ? C.halo : '#FFFFFF', 'text-halo-width': 1.6 },
    })
    L.push({
      id: 'water-name', type: 'symbol', source: src, 'source-layer': 'water_name', minzoom: 10,
      layout: { 'text-field': NAME, 'text-font': LABEL_FONT_ITALIC, 'text-size': 12.5, 'symbol-placement': 'point' },
      paint: { 'text-color': C.waterLabel, 'text-halo-color': C.water, 'text-halo-width': 1.4 },
    })
    const place = (id: string, classes: string[], minzoom: number, size: ExpressionSpecification | number) =>
      L.push({
        id, type: 'symbol', source: src, 'source-layer': 'place', minzoom, filter: cls(...classes),
        layout: { 'text-field': NAME, 'text-font': LABEL_FONT_BOLD, 'text-size': size, 'text-max-width': 8 },
        paint: { 'text-color': C.label, ...halo },
      })
    place('place-neighborhood', ['neighbourhood', 'quarter'], 13, 12)
    place('place-suburb', ['suburb', 'village', 'hamlet'], 11, ['interpolate', ['linear'], ['zoom'], 11, 12, 15, 14])
    place('place-town', ['town'], 8, ['interpolate', ['linear'], ['zoom'], 8, 12, 14, 16])
    place('place-city', ['city'], 4, ['interpolate', ['linear'], ['zoom'], 4, 13, 12, 18])
  }

  return {
    version: 8,
    name: `Green Streets ${dark ? 'dark' : 'light'}${quiet ? ' quiet' : ''}`,
    glyphs: OPENFREEMAP_GLYPHS,
    sources: { [src]: { type: 'vector', url: OPENFREEMAP_TILEJSON, attribution: MAP_ATTRIBUTION } },
    layers: L,
  }
}
