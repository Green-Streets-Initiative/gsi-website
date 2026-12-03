'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import posthog from 'posthog-js'
import 'maplibre-gl/dist/maplibre-gl.css'
import { loadMaplibre } from '@/lib/map/loadMaplibre'
import { haversineMeters } from '@/lib/geo/measure'
import { bearingDegrees } from '@/lib/geo/polyline'
import { BASEMAP_STYLE, CORRIDOR_CASING, useNearbyTone } from './NearbyTone'
import { GSI_SOURCE } from '@/lib/maps/drawn/style'
import { useNearbyT } from './NearbyI18n'

export interface NearbyMarker {
  id: string
  lat: number
  lng: number
  /** Marker element markup — build with the factories in ./markers */
  html: string
  /** Tappable — reports id via onMarkerTap (details render in the panel under the map) */
  tappable?: boolean
  /** posthog snapshot_marker_tapped type (omit = not tracked) */
  analyticsType?: string
  /** Larger sorts above smaller when pins overlap */
  zIndex?: number
  /** Pushed back while something else is picked. Several bus stops can sit
   *  within a block of each other and they are identical yellow dots — a ring
   *  on the chosen one isn't enough to find it until the rest recede. */
  dimmed?: boolean
  /** Left out of the camera's first fit: a running shuttle across town is
   *  not "what's near you", and it moves. */
  noFit?: boolean
}

export type CorridorSelectSource = 'map-line' | 'map-stop' | 'map-stop-chip' | 'background'

export type FitPadding = number | { top: number; bottom: number; left: number; right: number }

export interface LaneTapInfo {
  quality: string
  source: string | null
  name: string | null
  /** The name was borrowed from a nearby segment server-side — hedge it. */
  nameInferred?: boolean
  /** Where the tap landed — lets detail views anchor to the spot. */
  lngLat?: { lng: number; lat: number }
}

/** A tapped stretch of a drawn destination route (reach:* features). */
export interface RouteLegTapInfo {
  corridorId: string
  leg: 'walk' | 'transit' | 'bike' | 'drive' | 'shuttle'
  /** Transit line name for riding legs, when known */
  legLabel: string | null
  /** Bike comfort tier for bike legs */
  legRating: string | null
  legMiles: number | null
  /** The street this bike stretch rides ("Webster Avenue"), when the lane
   *  network names it — shared-road stretches have none */
  legStreet: string | null
  /** The stretch's owner key ("bike:3", "transit:0", "walk:1") when the
   *  route carries one — the same key a leg chip lights, so a tap on the
   *  map can select the chip. */
  legOwner: string | null
}

interface Props {
  center: { lat: number; lng: number }
  markers: NearbyMarker[]
  /** Unnamed bike-lane background with properties.quality path/protected/painted */
  lines?: GeoJSON.FeatureCollection | null
  /** Show painted (non-protected) background lanes */
  paintedVisible?: boolean
  /** Show the lime car-free/protected background lanes */
  separatedVisible?: boolean
  /** Draw live traffic (Mapbox congestion tiles via /api/nearby/traffic)
   *  under the bike layers — how the drive is moving right now, as one more
   *  input to the trip choice. See TrafficToggle / useTrafficPreference. */
  trafficVisible?: boolean
  /** Corridor shapes — features carry properties.corridorId/color/kind */
  corridorLines?: GeoJSON.FeatureCollection | null
  selectedCorridorId?: string | null
  /** A street bullet the reader is pointing at — its stretches of the drawn
   *  route light up and the rest of the route dims, so the list and the map
   *  are provably the same thing. */
  highlightedStreetKey?: string | null
  onCorridorSelect?: (id: string | null, source: CorridorSelectSource) => void
  /** Marker tapped — the page shows details in its panel (no popups: they
   *  clip and trap scroll on mobile) */
  onMarkerTap?: (id: string) => void
  /** Unnamed lane segment tapped */
  onLaneTap?: (info: LaneTapInfo) => void
  /** A stretch of a drawn destination route tapped (reach:* features) */
  onReachLegTap?: (info: RouteLegTapInfo) => void
  /** Report a spot: press and hold (touch) or right-click (mouse) on the map
   *  reports this point. Off when absent (the switch is off, or the map is
   *  one that doesn't take reports). */
  onSpotPress?: (point: { lat: number; lng: number }) => void
  /** Go through a place (Around You v2): while set, a tap anywhere off the
   *  drawn trip picks that point, named after the road under it when the
   *  basemap knows one. Lanes and corridors don't take the tap meanwhile. */
  onPickPoint?: (point: { lat: number; lng: number; name: string | null }) => void
  /** Pan (never zoom) so this point shows clear of the sheet or card: the
   *  place picked from Go through a place's search. */
  panPoint?: { lat: number; lng: number } | null
  /** Fit viewport to user + this many nearest markers, once (default: all) */
  fitCount?: number
  /** Extra coordinates the one-time fit must include (e.g. corridor access
   *  points whose stations didn't make the marker cut) */
  extraFitPoints?: { lat: number; lng: number }[]
  /** Fit the viewport to corridorLines instead of markers — for route maps
   *  where the drawn line, not the neighborhood, is the subject */
  fitToLines?: boolean
  /** Draw corridor lines at full strength instead of as faint background */
  lineEmphasis?: boolean
  /** One-finger pan scrolls the page (true, default) vs pans the map
   *  (false — the app shell, where the map is the stage) */
  cooperative?: boolean
  /** Control placement — the shell moves attribution up so the sheet
   *  can't bury it, and drops the zoom buttons (pinch is the idiom);
   *  desktop moves it top-left so the floating detail card can't cover it */
  controls?: { attribution?: 'top-right' | 'bottom-right' | 'top-left'; showZoom?: boolean }
  /** Camera padding for every fit (initial/home/select) — the shell passes
   *  asymmetric padding so fits land in the window above the sheet */
  fitPadding?: FitPadding
  /** Ease the camera to keep this tapped point visible (station/dock/borrow
   *  selections) — null leaves the camera alone */
  focusPoint?: { lat: number; lng: number } | null
  /** Keep the selected route's highlight but don't fit to it — a dock card
   *  opened from the route owns the camera. Turning it off refits, which is
   *  how Back from that card lands on the whole route again. */
  holdSelectionFit?: boolean
  /** Padding for the point-focus ease only — desktop passes the floating
   *  card's footprint here without skewing the home/initial fits.
   *  Falls back to fitPadding. */
  focusPadding?: FitPadding
  heightClass?: string
}

// Default / selected / dimmed paints for the corridor layers
/** Close enough that stops a block apart stop overlapping. */
const FOCUS_ZOOM = 17

const CORRIDOR_OPACITY_DEFAULT = 0.45
const CORRIDOR_WIDTH_DEFAULT = 2.5
const BIKE_BG_OPACITY = { separated: 0.9, glow: 0.15, painted: 0.65 }

/* ── Report a spot: press and hold, or right-click ── */

const HOLD_MS = 550
const HOLD_SLOP_PX = 10

/**
 * Press and hold on a touch screen, or right-click with a mouse, reports the
 * point under the finger (Report a spot). The map uses neither for anything
 * else: a right-DRAG still rotates, so a right-click only counts when the
 * mouse didn't move between press and release. `report` answers false when
 * reporting is off, and the gesture then does nothing at all.
 */
function attachSpotPress(map: maplibregl.Map, report: (p: { lat: number; lng: number }) => boolean) {
  let hold: ReturnType<typeof setTimeout> | null = null
  let holdStart: { x: number; y: number } | null = null
  const cancelHold = () => {
    if (hold) clearTimeout(hold)
    hold = null
    holdStart = null
  }
  map.on('touchstart', (e) => {
    cancelHold()
    if (e.originalEvent.touches.length !== 1) return
    holdStart = { x: e.point.x, y: e.point.y }
    const lngLat = e.lngLat
    hold = setTimeout(() => {
      hold = null
      holdStart = null
      if (report({ lat: lngLat.lat, lng: lngLat.lng })) {
        try { navigator.vibrate?.(10) } catch { /* not every phone */ }
      }
    }, HOLD_MS)
  })
  map.on('touchmove', (e) => {
    if (!holdStart) return
    if (e.originalEvent.touches.length !== 1 || Math.hypot(e.point.x - holdStart.x, e.point.y - holdStart.y) > HOLD_SLOP_PX) cancelHold()
  })
  map.on('touchend', cancelHold)
  map.on('touchcancel', cancelHold)
  map.on('movestart', cancelHold)

  // macOS and Linux send contextmenu on the press, Windows on the release.
  let pressed: { x: number; y: number; lat: number; lng: number } | null = null
  map.on('contextmenu', (e) => {
    e.preventDefault()
    e.originalEvent.preventDefault()
    const at = { x: e.point.x, y: e.point.y, lat: e.lngLat.lat, lng: e.lngLat.lng }
    if ((e.originalEvent.buttons & 2) === 0) {
      report({ lat: at.lat, lng: at.lng })
      return
    }
    pressed = at
  })
  map.on('mouseup', (e) => {
    if (!pressed || e.originalEvent.button !== 2) return
    const at = pressed
    pressed = null
    if (Math.hypot(e.point.x - at.x, e.point.y - at.y) <= HOLD_SLOP_PX) report({ lat: at.lat, lng: at.lng })
  })
}

/* ── Live traffic ── */

const TRAFFIC_SOURCE = 'traffic'
const TRAFFIC_LAYER = 'traffic-flow'
/** Mapbox republishes the traffic tileset every few minutes — re-ask on
 *  that cadence while the layer is on and the tab is in front. */
const TRAFFIC_REFRESH_MS = 3 * 60_000
/** Moderate / heavy / severe. Free-flow segments are filtered out — they
 *  add nothing the basemap's roads don't already say. */
export const TRAFFIC_COLORS = { moderate: '#E0A63C', heavy: '#E0633C', severe: '#B3361F' } as const
const TRAFFIC_STORAGE_KEY = 'nearby.traffic'

/**
 * Shared MapLibre wrapper for the snapshot maps. Dark basemap; cooperative
 * gestures so one-finger scrolling scrolls the page. Corridors draw faintly
 * end-to-end by default; selecting one (from map or cards) highlights it,
 * dims the rest, and fits the viewport to its full shape — deselecting eases
 * back to the neighborhood view.
 */
export default function NearbyMap({
  center, markers, lines, paintedVisible = true, separatedVisible = true, trafficVisible = false,
  corridorLines, selectedCorridorId = null, highlightedStreetKey = null, onCorridorSelect,
  onMarkerTap, onLaneTap, onReachLegTap, onSpotPress, onPickPoint, panPoint,
  fitCount, extraFitPoints, fitToLines = false, lineEmphasis = false,
  cooperative = true, controls, fitPadding, focusPoint, focusPadding, holdSelectionFit = false,
  heightClass = 'h-[320px] sm:h-[380px]',
}: Props) {
  const tone = useNearbyTone()
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const centerRef = useRef(center)
  centerRef.current = center
  // Bumped once the map instance exists so the marker effect re-runs —
  // without it, markers passed statically at mount would never render
  const [mapReadyTick, setMapReadyTick] = useState(0)
  // A selection that arrived before its line could be drawn (a ?to= link
  // plans its trip within a second, often before the map's 'load') — the
  // fit below re-runs once the lines are on the map.
  const [selectionFitTick, setSelectionFitTick] = useState(0)
  const selectionFitPendingRef = useRef(false)
  const markersRef = useRef<maplibregl.Marker[]>([])
  const loadedRef = useRef(false)
  const didFitRef = useRef(false)
  const homeBoundsRef = useRef<maplibregl.LngLatBounds | null>(null)
  const pendingLinesRef = useRef<GeoJSON.FeatureCollection | null>(null)
  const pendingCorridorsRef = useRef<GeoJSON.FeatureCollection | null>(null)
  const paintedRef = useRef(paintedVisible)
  paintedRef.current = paintedVisible
  const separatedRef = useRef(separatedVisible)
  separatedRef.current = separatedVisible
  const trafficRef = useRef(trafficVisible)
  trafficRef.current = trafficVisible
  const onSelectRef = useRef(onCorridorSelect)
  onSelectRef.current = onCorridorSelect
  const onMarkerTapRef = useRef(onMarkerTap)
  onMarkerTapRef.current = onMarkerTap
  const onLaneTapRef = useRef(onLaneTap)
  onLaneTapRef.current = onLaneTap
  const onReachLegTapRef = useRef(onReachLegTap)
  onReachLegTapRef.current = onReachLegTap
  const onSpotPressRef = useRef(onSpotPress)
  onSpotPressRef.current = onSpotPress
  const onPickPointRef = useRef(onPickPoint)
  onPickPointRef.current = onPickPoint
  // A held press ends in a click; that click mustn't also clear the selection
  const suppressClickUntilRef = useRef(0)
  const corridorLinesRef = useRef(corridorLines)
  corridorLinesRef.current = corridorLines
  const fitToLinesRef = useRef(fitToLines)
  fitToLinesRef.current = fitToLines
  const extraFitPointsRef = useRef(extraFitPoints)
  extraFitPointsRef.current = extraFitPoints
  const fitPaddingRef = useRef(fitPadding)
  fitPaddingRef.current = fitPadding
  const focusPaddingRef = useRef(focusPadding)
  focusPaddingRef.current = focusPadding
  const lineEmphasisRef = useRef(lineEmphasis)
  lineEmphasisRef.current = lineEmphasis

  useEffect(() => {
    if (!containerRef.current) return
    let cancelled = false

    async function init() {
      const maplibregl = await loadMaplibre()
      if (cancelled || !containerRef.current) return

      const map = new maplibregl.Map({
        container: containerRef.current,
        style: BASEMAP_STYLE[tone],
        center: [center.lng, center.lat],
        zoom: 13.5,
        attributionControl: false,
        cooperativeGestures: cooperative,
        maxZoom: 17.5,
        minZoom: 8,
      })

      map.addControl(new maplibregl.AttributionControl({ compact: true }), controls?.attribution ?? 'bottom-right')
      // Recenter — the bullseye every map app has. Eases back to the
      // person's own location at street zoom; the user dot itself never
      // leaves the marker list, so this is only ever about the camera.
      map.addControl(new RecenterControl(() => centerRef.current), 'top-right')
      if (controls?.showZoom !== false) {
        map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right')
      }
      mapRef.current = map
      setMapReadyTick(t => t + 1)

      // Bridges for module-level layer handlers to reach current callbacks
      // without stale closures
      const bridge = map as unknown as {
        __nearbyOnSelect?: (id: string, s: CorridorSelectSource) => void
        __nearbyOnLaneTap?: (info: LaneTapInfo) => void
        __nearbyOnLegTap?: (info: RouteLegTapInfo) => void
      }
      bridge.__nearbyOnSelect = (id, s) => onSelectRef.current?.(id, s)
      bridge.__nearbyOnLaneTap = (info) => onLaneTapRef.current?.(info)
      bridge.__nearbyOnLegTap = (info) => onReachLegTapRef.current?.(info)

      requestAnimationFrame(() => map.resize())

      map.on('load', () => {
        if (cancelled) return
        loadedRef.current = true
        // Traffic goes in first so the bike layers (and everything after)
        // stack above it — it is context under the network, not a subject
        if (trafficRef.current) applyTraffic(map, true)
        if (pendingLinesRef.current) {
          applyBikeBackground(map, pendingLinesRef.current, paintedRef.current, separatedRef.current)
          pendingLinesRef.current = null
        }
        if (pendingCorridorsRef.current) {
          applyCorridors(map, pendingCorridorsRef.current, lineEmphasisRef.current, CORRIDOR_CASING[tone])
          if (fitToLinesRef.current) {
            const bounds = linesBounds(maplibregl, pendingCorridorsRef.current)
            if (bounds) {
              didFitRef.current = true
              homeBoundsRef.current = bounds
              map.fitBounds(bounds, { padding: 44, maxZoom: 15, duration: 0 })
            }
          }
          pendingCorridorsRef.current = null
        }
        if (selectionFitPendingRef.current) setSelectionFitTick(t => t + 1)
      })

      // Background tap clears the selection (layer taps are handled by the
      // layer's own handler — skip when the tap actually hit a line)
      map.on('click', (e) => {
        if (Date.now() < suppressClickUntilRef.current) return
        // Picking a place to go through: any tap off the drawn trip is the
        // pick (the trip's own line still says what that stretch is). This
        // listener runs before the layers' own, so marking the event keeps
        // lanes and corridors from also opening.
        const pick = onPickPointRef.current
        if (pick) {
          const tripLayers = ['corridor-lines', 'corridor-lines-dashed', 'corridor-lines-hit'].filter(l => map.getLayer(l))
          const onTrip = tripLayers.length > 0 && map.queryRenderedFeatures(e.point, { layers: tripLayers })
            .some(f => String((f.properties as { corridorId?: string } | null)?.corridorId ?? '').startsWith('reach:'))
          if (!onTrip) {
            (e.originalEvent as MouseEvent & { __nearbyHandled?: boolean }).__nearbyHandled = true
            pick({ lat: e.lngLat.lat, lng: e.lngLat.lng, name: nearestRoadName(map, e.lngLat, null) })
            return
          }
        }
        const layers = ['corridor-lines', 'corridor-lines-dashed', 'corridor-lines-hit', 'bike-separated', 'bike-painted'].filter(l => map.getLayer(l))
        if (layers.length > 0) {
          const hits = map.queryRenderedFeatures(e.point, { layers })
          if (hits.length > 0) return
        }
        onSelectRef.current?.(null, 'background')
      })

      attachSpotPress(map, (p) => {
        // Picking a place to go through: press and hold picks it too, as in the app
        const pick = onPickPointRef.current
        if (pick) {
          suppressClickUntilRef.current = Date.now() + 700
          pick({ ...p, name: nearestRoadName(map, p, null) })
          return true
        }
        const report = onSpotPressRef.current
        if (!report) return false
        suppressClickUntilRef.current = Date.now() + 700
        report(p)
        return true
      })
    }

    init()
    return () => {
      cancelled = true
      loadedRef.current = false
      markersRef.current.forEach(m => m.remove())
      markersRef.current = []
      mapRef.current?.remove()
      mapRef.current = null
    }
  // Recreate only if the location itself changes
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [center.lat, center.lng])

  // Markers — full re-render on change (≤ ~30 per map)
  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    let cancelled = false

    async function render() {
      const maplibregl = await loadMaplibre()
      if (cancelled || !mapRef.current) return

      markersRef.current.forEach(m => m.remove())
      markersRef.current = []

      const sorted = [...markers].sort((a, b) => (a.zIndex ?? 0) - (b.zIndex ?? 0))
      for (const spec of sorted) {
        const el = document.createElement('div')
        el.innerHTML = spec.html
        // Dimmed, never removed: the pin next door is usually the SAME routes
        // going the other way, which is exactly what someone hunting for their
        // stop needs to see.
        // Grayscale as well as faint: a yellow bus dot at low opacity is
        // still a yellow bus dot on a near-black map. Draining the color is
        // what actually reads as "not this one".
        //
        // All of it goes through `filter`, including the fade — MapLibre owns
        // `style.opacity` on marker elements (it fades them for terrain
        // occlusion) and silently puts ours back to 1.
        if (spec.dimmed) el.style.filter = 'grayscale(1) brightness(0.75) opacity(0.45)'
        const marker = new maplibregl.Marker({ element: el }).setLngLat([spec.lng, spec.lat]).addTo(map!)

        if (spec.tappable) {
          const id = spec.id
          el.style.cursor = 'pointer'
          el.addEventListener('click', (ev) => {
            ev.stopPropagation()
            onMarkerTapRef.current?.(id)
          })
        }
        if (spec.analyticsType) {
          const type = spec.analyticsType
          el.addEventListener('click', () => posthog.capture('snapshot_marker_tapped', { type }))
        }
        markersRef.current.push(marker)
      }

      // One-time fit: user location + the nearest data points; remember it
      // as "home" so deselecting a corridor can ease back to it. (Route maps
      // fit to their drawn lines instead — see fitToLines.) The user dot
      // alone doesn't count — wait for real data or the fit locks in early
      const hasContent = markers.filter(m => !m.noFit).length > 1 || (extraFitPointsRef.current?.length ?? 0) > 0
      if (!didFitRef.current && hasContent && !fitToLinesRef.current) {
        didFitRef.current = true
        const byDist = markers.filter(m => !m.noFit).sort((a, b) =>
          (Math.abs(a.lat - center.lat) + Math.abs(a.lng - center.lng)) -
          (Math.abs(b.lat - center.lat) + Math.abs(b.lng - center.lng))
        )
        const toFit = fitCount ? byDist.slice(0, fitCount) : byDist
        const bounds = new maplibregl.LngLatBounds([center.lng, center.lat], [center.lng, center.lat])
        for (const m of toFit) bounds.extend([m.lng, m.lat])
        for (const p of extraFitPointsRef.current ?? []) bounds.extend([p.lng, p.lat])
        homeBoundsRef.current = bounds
        map!.fitBounds(bounds, { padding: clampedPadding(map!, fitPaddingRef.current, 52), maxZoom: 14, duration: 600 })
      }
    }

    render()
    return () => { cancelled = true }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [markers, mapReadyTick])

  // Bike-lane background
  useEffect(() => {
    const map = mapRef.current
    if (!lines) return
    if (!map || !loadedRef.current) {
      pendingLinesRef.current = lines
      return
    }
    applyBikeBackground(map, lines, paintedVisible, separatedVisible)
  }, [lines, paintedVisible, separatedVisible])

  // A crosshair says a click on the map now picks a place
  const picking = !!onPickPoint
  useEffect(() => {
    const map = mapRef.current
    if (map) map.getCanvas().style.cursor = picking ? 'crosshair' : ''
  }, [picking, mapReadyTick])

  // Painted-lane visibility toggle
  useEffect(() => {
    const map = mapRef.current
    if (!map || !loadedRef.current || !map.getLayer('bike-painted')) return
    map.setLayoutProperty('bike-painted', 'visibility', paintedVisible ? 'visible' : 'none')
  }, [paintedVisible])

  // Lime separated-lane visibility toggle
  useEffect(() => {
    const map = mapRef.current
    if (!map || !loadedRef.current || !map.getLayer('bike-separated')) return
    for (const layer of ['bike-separated', 'bike-separated-glow']) {
      map.setLayoutProperty(layer, 'visibility', separatedVisible ? 'visible' : 'none')
    }
  }, [separatedVisible])

  // Live traffic on/off. Added lazily on first use; the source carries the
  // Mapbox attribution, which MapLibre only shows while a visible layer
  // uses it — so "© Mapbox" appears and disappears with the toggle.
  useEffect(() => {
    const map = mapRef.current
    if (!map || !loadedRef.current) return
    applyTraffic(map, trafficVisible)
  }, [trafficVisible])

  // Traffic refresh: while on and the tab is in front, re-ask for tiles
  // every few minutes (setTiles drops the cache and refetches through the
  // same-origin proxy, whose own 2-minute cache does the rest)
  useEffect(() => {
    if (!trafficVisible) return
    const timer = setInterval(() => {
      const map = mapRef.current
      if (!map || document.hidden || !map.getLayer(TRAFFIC_LAYER)) return
      const src = map.getSource(TRAFFIC_SOURCE) as maplibregl.VectorTileSource | undefined
      src?.setTiles?.([trafficTileUrl()])
    }, TRAFFIC_REFRESH_MS)
    return () => clearInterval(timer)
  }, [trafficVisible])

  // Corridor shapes
  useEffect(() => {
    const map = mapRef.current
    if (!corridorLines) return
    if (!map || !loadedRef.current) {
      pendingCorridorsRef.current = corridorLines
      return
    }
    applyCorridors(map, corridorLines, lineEmphasisRef.current, CORRIDOR_CASING[tone])
    if (selectionFitPendingRef.current) setSelectionFitTick(t => t + 1)
    if (fitToLinesRef.current && !didFitRef.current) {
      ;(async () => {
        const maplibregl = await loadMaplibre()
        if (!mapRef.current) return
        const bounds = linesBounds(maplibregl, corridorLines)
        if (bounds) {
          didFitRef.current = true
          homeBoundsRef.current = bounds
          mapRef.current.fitBounds(bounds, { padding: 44, maxZoom: 15, duration: 0 })
        }
      })()
    }
  }, [corridorLines, tone])

  // Selection: highlight via paint expressions, fit to the selected shape,
  // ease home on deselect
  useEffect(() => {
    const map = mapRef.current
    if (!map || !loadedRef.current || !map.getLayer('corridor-lines')) {
      if (selectedCorridorId) selectionFitPendingRef.current = true
      return
    }
    const sel = selectedCorridorId
    selectionFitPendingRef.current = false

    // A pointed-at row narrows the emphasis one step further: inside the
    // selected route, only the stretches that row counts stay bright. Every
    // drawn stretch carries exactly one owner — a street key, or the
    // "everything else" bucket — so this is an equality test, and the
    // remainder row is addressable by the same machinery as a named street.
    const owner = highlightedStreetKey
    const onSelected = ['==', ['get', 'corridorId'], sel]
    const onStreet = ['==', ['coalesce', ['get', 'legOwner'], ''], owner ?? '']
    for (const layerId of ['corridor-lines', 'corridor-lines-dashed']) {
      if (!map.getLayer(layerId)) continue
      map.setPaintProperty(layerId, 'line-opacity',
        sel
          ? owner
            ? ['case', ['all', onSelected, onStreet], 1, onSelected, 0.22, 0.08]
            : ['case', onSelected, 0.95, 0.12]
          : CORRIDOR_OPACITY_DEFAULT)
      map.setPaintProperty(layerId, 'line-width',
        sel
          ? owner
            ? ['case', ['all', onSelected, onStreet], 6, onSelected, 3, 2]
            : ['case', onSelected, 4, 2]
          : CORRIDOR_WIDTH_DEFAULT)
    }
    map.setPaintProperty('corridor-casing', 'line-opacity', sel ? 0.25 : 0.6)

    // Dim the unnamed bike background while anything is selected
    if (map.getLayer('bike-separated')) {
      map.setPaintProperty('bike-separated', 'line-opacity', sel ? 0.12 : BIKE_BG_OPACITY.separated)
      // Restore the zoom ramp, not a scalar — the glow only exists near
      // street-level zooms (see applyBikeBackground)
      map.setPaintProperty('bike-separated-glow', 'line-opacity',
        sel ? 0.04 : ['interpolate', ['linear'], ['zoom'], 12.5, 0, 14, BIKE_BG_OPACITY.glow])
      map.setPaintProperty('bike-painted', 'line-opacity', sel ? 0.08 : BIKE_BG_OPACITY.painted)
    }

    if (holdSelectionFit) return
    ;(async () => {
      const maplibregl = await loadMaplibre()
      if (sel && corridorLinesRef.current) {
        // Pointing at a street frames THAT street — "where is JFK Surface
        // Road?" is the question a bullet tap is asking, and refitting the
        // whole route would answer a different one.
        const all = corridorLinesRef.current.features.filter(
          f => (f.properties as { corridorId?: string })?.corridorId === sel
        )
        const onStreet = owner
          ? all.filter(f => (f.properties as { legOwner?: string })?.legOwner === owner)
          : []
        const features = onStreet.length > 0 ? onStreet : all
        if (features.length === 0) {
          selectionFitPendingRef.current = true
          return
        }
        const bounds = new maplibregl.LngLatBounds()
        for (const f of features) {
          const geom = f.geometry
          if (geom.type !== 'LineString') continue
          for (const c of geom.coordinates) bounds.extend(c as [number, number])
        }
        map.fitBounds(bounds, {
          padding: clampedPadding(map, fitPaddingRef.current, 48),
          maxZoom: owner ? 16 : 14,
          duration: 700,
        })
      } else if (!sel && homeBoundsRef.current) {
        map.fitBounds(homeBoundsRef.current, { padding: clampedPadding(map, fitPaddingRef.current, 52), maxZoom: 14, duration: 700 })
      }
    })()
  }, [selectedCorridorId, highlightedStreetKey, selectionFitTick, holdSelectionFit])

  // Point focus: ease so a tapped station/dock/borrow marker lands in the
  // window above the detail card (desktop) / sheet (mobile). Pure pan via a
  // per-call offset — easeTo's padding option would persist on the camera
  // and skew every later fitBounds. Not `essential`, so MapLibre makes it
  // instant under prefers-reduced-motion. Deselect (null) leaves the camera
  // alone — minimal motion.
  useEffect(() => {
    const map = mapRef.current
    // No loadedRef guard: camera moves don't need the style loaded, and the
    // 'load' event can lag the first tap on slow connections
    if (!map || !focusPoint) return
    const p = clampedPadding(map, focusPaddingRef.current ?? fitPaddingRef.current, 52)
    const offset: [number, number] = typeof p === 'number'
      ? [0, 0]
      : [(p.left - p.right) / 2, (p.top - p.bottom) / 2]
    // Zoom IN as well as pan. Panning alone left the picked stop exactly as
    // crowded as it was — three bus stops inside a block stay three
    // overlapping dots wherever you centre them, which is the whole
    // complaint. Never zooms out: someone already at street level asked to
    // be there.
    map.easeTo({
      center: [focusPoint.lng, focusPoint.lat],
      offset,
      zoom: Math.max(map.getZoom(), FOCUS_ZOOM),
      duration: 500,
    })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusPoint?.lat, focusPoint?.lng])

  // Pan to a searched place (Go through a place): the same window as the
  // point focus, at the zoom the reader chose, so the trip stays in view.
  useEffect(() => {
    const map = mapRef.current
    if (!map || !panPoint) return
    const p = clampedPadding(map, focusPaddingRef.current ?? fitPaddingRef.current, 52)
    const offset: [number, number] = typeof p === 'number'
      ? [0, 0]
      : [(p.left - p.right) / 2, (p.top - p.bottom) / 2]
    map.easeTo({ center: [panPoint.lng, panPoint.lat], offset, duration: 500 })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [panPoint?.lat, panPoint?.lng])

  return <div ref={containerRef} className={`${heightClass} w-full`} />
}

/* ── Traffic preference, toggle and legend ── */

/** Weekday commute windows, Eastern: Mon–Fri 6:30–10:00 and 15:00–19:00.
 *  The layer defaults on inside them (when the drive is the question) and
 *  off outside; a person's own choice, once made, wins from then on. */
export function isCommuteWindowEastern(now: Date = new Date()): boolean {
  let weekday = ''
  let hour = 0
  let minute = 0
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
    }).formatToParts(now)
    for (const p of parts) {
      if (p.type === 'weekday') weekday = p.value
      else if (p.type === 'hour') hour = Number(p.value)
      else if (p.type === 'minute') minute = Number(p.value)
    }
  } catch {
    return false
  }
  if (weekday === 'Sat' || weekday === 'Sun' || !weekday) return false
  const mins = hour * 60 + minute
  return (mins >= 6 * 60 + 30 && mins < 10 * 60) || (mins >= 15 * 60 && mins < 19 * 60)
}

/** The remembered choice (localStorage `nearby.traffic`, written once the
 *  person touches the toggle), else the commute-hours default. */
function readTrafficPreference(): boolean {
  if (typeof window === 'undefined') return false
  let stored: string | null = null
  try { stored = window.localStorage.getItem(TRAFFIC_STORAGE_KEY) } catch { /* private mode / blocked storage */ }
  return stored === '1' ? true : stored === '0' ? false : isCommuteWindowEastern()
}

/** Traffic layer on/off for a map surface. The surfaces only mount once a
 *  location is known (client-side), so the lazy initializer can read the
 *  browser directly with no hydration concern. */
export function useTrafficPreference(): { trafficOn: boolean; toggleTraffic: () => void } {
  const [trafficOn, setTrafficOn] = useState(readTrafficPreference)
  // Remember only a choice the person made — the commute-hours default
  // must keep following the clock until they touch the toggle
  const touchedRef = useRef(false)
  useEffect(() => {
    if (!touchedRef.current) return
    try { window.localStorage.setItem(TRAFFIC_STORAGE_KEY, trafficOn ? '1' : '0') } catch { /* ignore */ }
  }, [trafficOn])
  const toggleTraffic = useCallback(() => {
    touchedRef.current = true
    setTrafficOn(prev => !prev)
  }, [])
  return { trafficOn, toggleTraffic }
}

/** The "Traffic" pill — same shape as the painted-lanes sub-toggle it sits
 *  beside (ModeFilterChips), with a three-color swatch for its line. */
export function TrafficToggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  const tr = useNearbyT()
  return (
    <button
      type="button"
      onClick={() => {
        posthog.capture('nearby_layer_toggled', { layer: 'traffic', visible: !on })
        onToggle()
      }}
      aria-pressed={on}
      className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-[0.75rem] font-semibold transition-colors ${
        on
          ? 'border-[rgba(224,166,60,0.6)] bg-[rgba(224,166,60,0.15)] text-(--nb-ink)'
          : 'border-(--nb-line-mid) text-(--nb-ink-70) hover:border-(--nb-line-strong)'
      }`}
    >
      <span
        aria-hidden
        className="inline-block h-[3px] w-6 rounded"
        style={{ backgroundImage: `linear-gradient(90deg, ${TRAFFIC_COLORS.moderate} 0 33%, ${TRAFFIC_COLORS.heavy} 33% 66%, ${TRAFFIC_COLORS.severe} 66% 100%)` }}
      />
      {tr('map.traffic_toggle')}
    </button>
  )
}

/** "Traffic right now: Slow · Heavy · Stopped" — rendered only while the
 *  layer is on. Neutral information, one line. */
export function TrafficLegend({ className = '' }: { className?: string }) {
  const tr = useNearbyT()
  const items: { key: keyof typeof TRAFFIC_COLORS; label: string }[] = [
    { key: 'moderate', label: tr('map.traffic_moderate') },
    { key: 'heavy', label: tr('map.traffic_heavy') },
    { key: 'severe', label: tr('map.traffic_severe') },
  ]
  return (
    <div className={`flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[0.72rem] font-semibold leading-snug text-(--nb-ink-70) ${className}`}>
      <span>{tr('map.traffic_legend')}</span>
      {items.map(({ key, label }) => (
        <span key={key} className="flex items-center gap-1.5">
          <span aria-hidden className="inline-block h-[3px] w-4 rounded" style={{ backgroundColor: TRAFFIC_COLORS[key] }} />
          {label}
        </span>
      ))}
    </div>
  )
}

/* ── Recenter control ── */

/** One round button with a crosshair; matches MapLibre's own control styling. */
class RecenterControl {
  private container: HTMLDivElement | null = null
  private map: maplibregl.Map | null = null
  constructor(private getCenter: () => { lat: number; lng: number }) {}
  onAdd(map: maplibregl.Map) {
    this.map = map
    const wrap = document.createElement('div')
    wrap.className = 'maplibregl-ctrl maplibregl-ctrl-group'
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.title = 'Center the map on me'
    btn.setAttribute('aria-label', 'Center the map on me')
    btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 256 256" fill="none" stroke="#BAF14D" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:auto"><circle cx="128" cy="128" r="88"/><circle cx="128" cy="128" r="28" fill="#BAF14D" stroke="none"/><line x1="128" y1="24" x2="128" y2="64"/><line x1="128" y1="192" x2="128" y2="232"/><line x1="24" y1="128" x2="64" y2="128"/><line x1="192" y1="128" x2="232" y2="128"/></svg>'
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation()
      const c = this.getCenter()
      this.map?.easeTo({ center: [c.lng, c.lat], zoom: Math.max(this.map.getZoom(), 15), duration: 500 })
      posthog.capture('nearby_recenter')
    })
    wrap.appendChild(btn)
    this.container = wrap
    return wrap
  }
  onRemove() {
    this.container?.remove()
    this.container = null
    this.map = null
  }
}

/* ── Layer setup ── */

/** Fit padding with a safety clamp — MapLibre errors (and skips the fit)
 *  when padding exceeds the map's dimensions, e.g. a half-sheet bottom pad
 *  on a short phone. */
function clampedPadding(map: maplibregl.Map, padding: FitPadding | undefined, fallback: number): FitPadding {
  const p = padding ?? fallback
  if (typeof p === 'number') return p
  const h = map.getContainer().clientHeight
  if (h > 0 && p.top + p.bottom > h * 0.75) {
    const scale = (h * 0.75) / (p.top + p.bottom)
    return { ...p, top: Math.floor(p.top * scale), bottom: Math.floor(p.bottom * scale) }
  }
  return p
}

/** Bounds of every LineString in the collection, or null when there are none. */
function linesBounds(
  maplibregl: typeof import('maplibre-gl'),
  fc: GeoJSON.FeatureCollection,
): maplibregl.LngLatBounds | null {
  const bounds = new maplibregl.LngLatBounds()
  let hasPoint = false
  for (const f of fc.features) {
    if (f.geometry.type !== 'LineString') continue
    for (const c of f.geometry.coordinates) {
      bounds.extend(c as [number, number])
      hasPoint = true
    }
  }
  return hasPoint ? bounds : null
}

function applyCorridors(map: maplibregl.Map, corridors: GeoJSON.FeatureCollection, emphasis = false, casing = '#191A2E') {
  const existing = map.getSource('corridors') as maplibregl.GeoJSONSource | undefined
  if (existing) {
    existing.setData(corridors)
    return
  }

  map.addSource('corridors', { type: 'geojson', data: corridors })

  // Near-invisible wide hit area under the route legs — a 3px line is an
  // impossible tap target, especially on phones. Only route-leg features
  // (they carry `leg`) get it, so corridor taps stay precise.
  map.addLayer({
    id: 'corridor-lines-hit',
    type: 'line',
    source: 'corridors',
    filter: ['has', 'leg'],
    paint: { 'line-color': '#000000', 'line-width': 24, 'line-opacity': 0.01 },
    layout: { 'line-cap': 'round', 'line-join': 'round' },
  })

  // Dark casing keeps overlapping corridor colors readable on the basemap
  map.addLayer({
    id: 'corridor-casing',
    type: 'line',
    source: 'corridors',
    paint: { 'line-color': casing, 'line-width': emphasis ? 6 : 5, 'line-opacity': emphasis ? 0.8 : 0.6 },
    layout: { 'line-cap': 'round', 'line-join': 'round' },
  })
  map.addLayer({
    id: 'corridor-lines',
    type: 'line',
    source: 'corridors',
    filter: ['!=', ['get', 'dash'], 1],
    paint: {
      'line-color': ['get', 'color'],
      'line-width': emphasis ? 3.5 : CORRIDOR_WIDTH_DEFAULT,
      'line-opacity': emphasis ? 0.95 : CORRIDOR_OPACITY_DEFAULT,
    },
    layout: { 'line-cap': 'round', 'line-join': 'round' },
  })
  // Dashed twin for painted-lane stretches of bike routes — dasharray can't
  // be data-driven, so features with dash:1 render here instead
  map.addLayer({
    id: 'corridor-lines-dashed',
    type: 'line',
    source: 'corridors',
    filter: ['==', ['get', 'dash'], 1],
    paint: {
      'line-color': ['get', 'color'],
      'line-width': emphasis ? 3.5 : CORRIDOR_WIDTH_DEFAULT,
      'line-opacity': emphasis ? 0.95 : CORRIDOR_OPACITY_DEFAULT,
      'line-dasharray': [1.6, 1.8],
    },
    layout: { 'line-join': 'round' },
  })

  for (const layerId of ['corridor-lines', 'corridor-lines-dashed', 'corridor-lines-hit']) {
    map.on('click', layerId, (e) => {
      // Overlapping layers (visible line + its hit area) each fire — handle once
      const evt = e.originalEvent as MouseEvent & { __nearbyHandled?: boolean }
      if (evt.__nearbyHandled) return
      evt.__nearbyHandled = true
      const props = e.features?.[0]?.properties as {
        corridorId?: string; leg?: RouteLegTapInfo['leg']
        legLabel?: string; legRating?: string; legMiles?: number; legStreet?: string; legOwner?: string
      } | undefined
      const id = props?.corridorId
      if (!id) return
      // A drawn destination route: the tap means "what is this stretch?",
      // not "select a corridor" (there's no corridor by that id anyway)
      if (id.startsWith('reach:')) {
        const legHandler = (map as unknown as { __nearbyOnLegTap?: (info: RouteLegTapInfo) => void }).__nearbyOnLegTap
        if (props?.leg) {
          legHandler?.({
            corridorId: id,
            leg: props.leg,
            legLabel: props.legLabel ?? null,
            legRating: props.legRating ?? null,
            legMiles: props.legMiles ?? null,
            legStreet: props.legStreet ?? null,
            legOwner: props.legOwner ?? null,
          })
        }
        return
      }
      const handler = (map as unknown as { __nearbyOnSelect?: (id: string, s: string) => void }).__nearbyOnSelect
      handler?.(id, 'map-line')
    })
    map.on('mouseenter', layerId, () => { map.getCanvas().style.cursor = 'pointer' })
    map.on('mouseleave', layerId, () => { map.getCanvas().style.cursor = '' })
  }
}

/** Bearing of the tapped lane at the vertex nearest the tap — lets the
 *  basemap name lookup prefer the street the lane runs ALONG over a
 *  cross-street at an intersection. */
function laneBearingAt(
  feature: GeoJSON.Feature | maplibregl.MapGeoJSONFeature,
  lngLat: { lng: number; lat: number },
): number | null {
  const geom = feature.geometry
  if (geom.type !== 'LineString') return null
  const coords = geom.coordinates as [number, number][]
  if (coords.length < 2) return null
  let bi = 0
  let bd = Infinity
  for (let i = 0; i < coords.length; i++) {
    const d = Math.abs(coords[i][1] - lngLat.lat) + Math.abs(coords[i][0] - lngLat.lng)
    if (d < bd) { bd = d; bi = i }
  }
  const j = bi < coords.length - 1 ? bi + 1 : bi - 1
  return bearingDegrees(coords[bi][1], coords[bi][0], coords[j][1], coords[j][0])
}

/** Street name from the basemap's SOURCE tiles: the nearest named road
 *  centerline to the tap. Rendered labels draw sparsely (a street's name
 *  appears every few hundred px at best), so query the tile data — it has
 *  every named road in view. A parallel candidate (±35°) wins out to 60 m;
 *  a non-parallel one only when nearly on top of the tap (≤25 m), so an
 *  intersection's cross-street can't donate its name. */
function nearestRoadName(
  map: maplibregl.Map,
  lngLat: { lng: number; lat: number },
  laneBearing: number | null,
): string | null {
  let feats: GeoJSON.Feature[]
  try {
    feats = map.querySourceFeatures(GSI_SOURCE, { sourceLayer: 'transportation_name' })
  } catch {
    return null
  }
  let best: { name: string; d: number; parallel: boolean } | null = null
  for (const f of feats) {
    const nm = typeof f.properties?.name === 'string' ? f.properties.name.trim() : ''
    if (!nm) continue
    const geom = f.geometry
    const lines: [number, number][][] =
      geom.type === 'LineString' ? [geom.coordinates as [number, number][]]
        : geom.type === 'MultiLineString' ? (geom.coordinates as [number, number][][])
        : []
    for (const line of lines) {
      for (let i = 0; i < line.length; i++) {
        const [x, y] = line[i]
        // Degree prefilter (~90 m) before the exact distance
        if (Math.abs(y - lngLat.lat) > 0.0008 || Math.abs(x - lngLat.lng) > 0.001) continue
        const d = haversineMeters(lngLat.lat, lngLat.lng, y, x)
        if (d > 60) continue
        let parallel = false
        if (laneBearing !== null && line.length >= 2) {
          const j = i < line.length - 1 ? i + 1 : i - 1
          const b = bearingDegrees(y, x, line[j][1], line[j][0])
          const diff = Math.abs(b - laneBearing) % 180
          parallel = Math.min(diff, 180 - diff) <= 35
        }
        if (!parallel && d > 25) continue
        if (!best || (parallel && !best.parallel) || (parallel === best.parallel && d < best.d)) {
          best = { name: nm, d, parallel }
        }
      }
    }
  }
  return best?.name ?? null
}

function applyBikeBackground(
  map: maplibregl.Map,
  lines: GeoJSON.FeatureCollection,
  paintedVisible: boolean,
  separatedVisible: boolean,
) {
  const existing = map.getSource('bike-network') as maplibregl.GeoJSONSource | undefined
  if (existing) {
    existing.setData(lines)
    if (map.getLayer('bike-painted')) {
      map.setLayoutProperty('bike-painted', 'visibility', paintedVisible ? 'visible' : 'none')
    }
    if (map.getLayer('bike-separated')) {
      for (const layer of ['bike-separated', 'bike-separated-glow']) {
        map.setLayoutProperty(layer, 'visibility', separatedVisible ? 'visible' : 'none')
      }
    }
    return
  }

  map.addSource('bike-network', { type: 'geojson', data: lines })

  // Widths scale with zoom so the wide first frame reads as a network
  // sketch, not a tangle — full weight only arrives at street-level zooms
  map.addLayer({
    id: 'bike-painted',
    type: 'line',
    source: 'bike-network',
    filter: ['==', ['get', 'quality'], 'painted'],
    paint: {
      'line-color': '#7FB5FF',
      'line-width': ['interpolate', ['linear'], ['zoom'], 11, 0.75, 13, 1.25, 15, 2],
      'line-opacity': BIKE_BG_OPACITY.painted,
      'line-dasharray': [2, 3],
    },
    layout: { 'line-cap': 'round', 'line-join': 'round', visibility: paintedVisible ? 'visible' : 'none' },
  })
  // Shared use paths draw lime, protected lanes teal — they're not the same
  // thing, and the comfort bar / route legs use the same two colors
  map.addLayer({
    id: 'bike-separated-glow',
    type: 'line',
    source: 'bike-network',
    filter: ['!=', ['get', 'quality'], 'painted'],
    paint: {
      'line-color': ['match', ['get', 'quality'], 'path', '#BAF14D', '#2DD4BF'],
      'line-width': 9,
      'line-opacity': ['interpolate', ['linear'], ['zoom'], 12.5, 0, 14, BIKE_BG_OPACITY.glow],
      'line-blur': 4,
    },
    layout: { visibility: separatedVisible ? 'visible' : 'none' },
  })
  map.addLayer({
    id: 'bike-separated',
    type: 'line',
    source: 'bike-network',
    filter: ['!=', ['get', 'quality'], 'painted'],
    paint: {
      'line-color': ['match', ['get', 'quality'], 'path', '#BAF14D', '#2DD4BF'],
      'line-width': ['interpolate', ['linear'], ['zoom'], 11, 1, 13, 1.75, 15, 3],
      'line-opacity': BIKE_BG_OPACITY.separated,
    },
    layout: { 'line-cap': 'round', 'line-join': 'round', visibility: separatedVisible ? 'visible' : 'none' },
  })

  // Tap an unnamed lane segment — details render in the page's panel
  // under the map (popups clip and trap scroll on mobile)
  for (const layerId of ['bike-separated', 'bike-painted']) {
    map.on('click', layerId, (e) => {
      // Taken as a pick (go through a place) by the map's own click listener
      if ((e.originalEvent as MouseEvent & { __nearbyHandled?: boolean }).__nearbyHandled) return
      const feature = e.features?.[0]
      if (!feature) return
      // Named features belong to corridors — let corridor selection handle them
      if ((feature.properties as { corridorId?: string })?.corridorId) return
      const handler = (map as unknown as { __nearbyOnLaneTap?: (info: LaneTapInfo) => void }).__nearbyOnLaneTap
      const rawName = feature.properties?.name as string | undefined
      let name = rawName?.trim() ? rawName : null
      let nameInferred = Boolean(feature.properties?.nameInferred)
      // ~90 lanes per area have no named twin in ANY bike dataset — but the
      // basemap under the tap knows the street. Query the tile DATA (not the
      // rendered labels — those draw sparsely, which left Webster Ave blank
      // while Washington St worked) for the nearest parallel named road.
      if (!name) {
        const roadName = nearestRoadName(map, e.lngLat, laneBearingAt(feature, e.lngLat))
        if (roadName) {
          name = roadName
          nameInferred = true
        }
      }
      handler?.({
        quality: (feature.properties?.quality as string) ?? 'painted',
        source: (feature.properties?.source as string) ?? null,
        name,
        nameInferred,
        lngLat: { lng: e.lngLat.lng, lat: e.lngLat.lat },
      })
      posthog.capture('snapshot_marker_tapped', { type: 'bike-lane' })
    })
    map.on('mouseenter', layerId, () => { map.getCanvas().style.cursor = 'pointer' })
    map.on('mouseleave', layerId, () => { map.getCanvas().style.cursor = '' })
  }
}


/* ── Live traffic layer ── */

function trafficTileUrl(): string {
  return `${window.location.origin}/api/nearby/traffic/{z}/{x}/{y}`
}

/** Where the traffic line slots in: under the bike network and corridors
 *  when they exist, otherwise under the basemap's label block — so it
 *  always sits above the roads and never over a street name. The label
 *  block is the first symbol layer AFTER the last drawn (fill/line)
 *  basemap layer: the old CARTO styles put `waterway_label` early, below
 *  every road and building layer, and inserting there left the traffic
 *  painted over by the road fills (invisible on the Commute Advisor map,
 *  2026-10-05). */
function trafficBeforeId(map: maplibregl.Map): string | undefined {
  for (const id of ['bike-painted', 'bike-separated-glow', 'bike-separated', 'corridor-lines-hit', 'corridor-casing', 'corridor-lines', 'corridor-lines-dashed']) {
    if (map.getLayer(id)) return id
  }
  const layers = map.getStyle()?.layers ?? []
  const ours = (id: string) => /^(corridor-|bike-|traffic-)/.test(id)
  let lastDrawn = -1
  layers.forEach((l, i) => { if (l.type !== 'symbol' && !ours(l.id)) lastDrawn = i })
  return layers.find((l, i) => i > lastDrawn && l.type === 'symbol')?.id ?? layers.find(l => l.type === 'symbol')?.id
}

function applyTraffic(map: maplibregl.Map, visible: boolean) {
  if (map.getLayer(TRAFFIC_LAYER)) {
    map.setLayoutProperty(TRAFFIC_LAYER, 'visibility', visible ? 'visible' : 'none')
    return
  }
  if (!visible) return

  if (!map.getSource(TRAFFIC_SOURCE)) {
    map.addSource(TRAFFIC_SOURCE, {
      type: 'vector',
      tiles: [trafficTileUrl()],
      minzoom: 6,
      maxzoom: 16,
      attribution: '© Mapbox',
    })
  }
  map.addLayer({
    id: TRAFFIC_LAYER,
    type: 'line',
    source: TRAFFIC_SOURCE,
    'source-layer': 'traffic',
    // Free-flow adds nothing — only draw where the drive is slowed
    filter: ['match', ['get', 'congestion'], ['moderate', 'heavy', 'severe'], true, false],
    paint: {
      'line-color': ['match', ['get', 'congestion'],
        'severe', TRAFFIC_COLORS.severe,
        'heavy', TRAFFIC_COLORS.heavy,
        TRAFFIC_COLORS.moderate],
      'line-width': ['interpolate', ['linear'], ['zoom'], 10, 1.5, 15, 4],
      'line-opacity': 0.85,
    },
    layout: { 'line-cap': 'round', 'line-join': 'round', visibility: 'visible' },
  }, trafficBeforeId(map))
}
