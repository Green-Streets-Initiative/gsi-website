/**
 * The Green Streets map look (Keith 2026-11-30: the tile maps looked "circa
 * 2006, not 2026"; 2026-12-03: "use our drawn maps everywhere"). One palette
 * for every map we show: the server-drawn pictures (drawTile), the
 * interactive MapLibre maps (gsiMapStyle) and the Shift app's Google map.
 *
 * `light` copies the palette in the Shift repo's scripts/social/draw-map.mjs
 * (the social cards) exactly; change one, change the other. The street-level
 * extras (minor streets, buildings, paths) and the dark version for the
 * Nearby page's dark mode are added here in the same spirit: pale ground,
 * soft green parks, soft blue water, quiet white streets.
 */

export interface MapPalette {
  ground: string
  park: string
  parkSoft: string
  wood: string
  water: string
  waterLabel: string
  rail: string
  casing: string
  road: string
  major: string
  majorCasing: string
  label: string
  /** Street-level additions. */
  minor: string
  building: string
  path: string
  streetLabel: string
  /** Town and neighborhood names on drawn tiles: softer than `label`, so
   *  a map's own pins and station names lead. */
  placeLabel: string
  halo: string
}

export const LIGHT: MapPalette = {
  // From draw-map.mjs C.
  ground: '#EEF2E7',
  park: '#C9DFB6',
  parkSoft: '#D7E7C9',
  wood: '#BFD8A9',
  water: '#B9D7DF',
  waterLabel: '#3E7385',
  rail: '#C4C8BC',
  casing: '#DCE0D3',
  road: '#FFFFFF',
  major: '#FFF6DC',
  majorCasing: '#E6D9B4',
  label: '#5B6075',
  // Street level.
  minor: '#FFFFFF',
  building: '#E3E8DA',
  path: '#C3D3B2',
  streetLabel: '#5F6577',
  placeLabel: '#5B6075',
  halo: '#EEF2E7',
}

/** The same map at night, for the Nearby page's dark tone: navy ground (the
 *  site's #191A2E family), deep green parks, ink-blue water, streets a step
 *  lighter than the ground. Labels meet the dark-navy contrast rule. */
export const DARK: MapPalette = {
  ground: '#1D1F33',
  park: '#22392F',
  parkSoft: '#22322E',
  wood: '#203A2B',
  water: '#1C3347',
  waterLabel: '#9CC3D6',
  rail: '#43465E',
  casing: '#1D1F33',
  road: '#3A3D56',
  major: '#4D4A55',
  majorCasing: '#1D1F33',
  label: '#C9CBD6',
  minor: '#30334B',
  building: '#24263B',
  path: '#2F4A3C',
  streetLabel: '#BFC1CD',
  placeLabel: '#BFC1CD',
  halo: '#1D1F33',
}

/** MBTA line colors, as in draw-map.mjs. */
export const T_COLORS = { red: '#DA291C', orange: '#ED8B00', green: '#00843D', blue: '#003DA5' }

/** The credit every drawn map carries. */
export const DRAWN_MAP_ATTRIBUTION = 'Map © OpenStreetMap contributors'

/** OpenFreeMap: free OpenMapTiles-schema vector tiles from OpenStreetMap, no
 *  key. The style resolves the dated tile set; the server reads tiles from
 *  the same endpoint. */
export const OPENFREEMAP_TILEJSON = 'https://tiles.openfreemap.org/planet'
export const OPENFREEMAP_GLYPHS = 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf'
