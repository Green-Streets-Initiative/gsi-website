import type { Map as MapLibreMap } from 'maplibre-gl'
import { gsiMapStyle } from '@/lib/maps/drawn/style'

/**
 * The quiet basemap for the trail maps (Keith 2026-10-21: "clean and elegant
 * like the mock-up"): our own Green Streets map style in its quiet mode,
 * with faint roads and no buildings or rail, so the paths we draw are the
 * map. Water, parks and the shape of the land stay for orientation; our own
 * labels (trail names, trail ends) go on top.
 *
 * Until 2026-12-03 this was CARTO Positron, turned down layer by layer here;
 * the quiet look is now built into the style (src/lib/maps/drawn/style.ts).
 */
export const QUIET_STYLE = gsiMapStyle({ quiet: true, labels: false })

/**
 * The same quiet map with names on it (Keith 2026-11-10: the trail maps had
 * "no landmarks or street names", so you had to guess where you were):
 * towns, neighborhoods, rivers and ponds, and the bigger streets.
 */
export const QUIET_LABELED_STYLE = gsiMapStyle({ quiet: true })

/** Font stacks served by the style's glyphs, for our own labels. */
export { LABEL_FONT, LABEL_FONT_BOLD } from '@/lib/maps/drawn/style'

/** Kept for the trail maps that call it after load: the quiet look is in
 *  the style itself now, so there is nothing left to turn down. */
export function quietBasemap(_map: MapLibreMap, _opts: { labels?: boolean } = {}) {}
