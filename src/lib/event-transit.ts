/**
 * The nearest T station and bus stop to an event's start, as stored on
 * event_details.nearest_transit (Shift 01819) by /api/cron/event-transit,
 * and the one the /events card shows.
 */

export interface NearestTransitStop {
  name: string
  meters: number
  routes: { id: string; name: string }[]
}

export interface NearestTransit {
  lat: number
  lng: number
  rail: NearestTransitStop | null
  bus: NearestTransitStop | null
}

/** Minutes on foot, the event page's rule (80 m a minute, at least 1). A
 *  straight line: used to choose which stop to show, not as the walk we print. */
export const walkMinutes = (m: number) => Math.max(1, Math.ceil(m / 80))

/**
 * The walk a person reads, "About 16 min walk to Alewife": the Shift app's
 * street estimate (lib/event-strip travelEstimate): street miles are the
 * straight line x 1.4 plus 0.15, at 3 mph, rounded up. The straight line said
 * 9 min to Alewife from Danehy Park, where the host says about 15 (Shift gate
 * 2026-12-15).
 */
export const streetWalkMinutes = (m: number) =>
  Math.max(1, Math.ceil(((m / 1609.34) * 1.4 + 0.15) * 20 - 1e-9))

/** Walks past these aren't "near" enough to put on a card. */
const RAIL_MAX_MIN = 15
const BUS_MAX_MIN = 10
/** A station this close wins over a closer bus stop: the T is the easier ride to find. */
const RAIL_PREFERRED_MIN = 10

/** `walk` is the street estimate a card prints (streetWalkMinutes). */
export type CardTransit = { kind: 'rail' | 'bus'; stop: NearestTransitStop; walk: number }

/** The one stop a card shows, or null when nothing is a short walk away. */
export function cardTransit(t: NearestTransit | null | undefined): CardTransit | null {
  if (!t) return null
  const rail = t.rail ? { kind: 'rail' as const, stop: t.rail, walk: walkMinutes(t.rail.meters) } : null
  const bus = t.bus ? { kind: 'bus' as const, stop: t.bus, walk: walkMinutes(t.bus.meters) } : null
  // Chosen on the straight-line minutes the limits were set in; printed as the street estimate.
  const shown = (x: { kind: 'rail' | 'bus'; stop: NearestTransitStop }): CardTransit => ({ ...x, walk: streetWalkMinutes(x.stop.meters) })
  if (rail && rail.walk <= RAIL_PREFERRED_MIN) return shown(rail)
  if (bus && bus.walk <= BUS_MAX_MIN) return shown(bus)
  if (rail && rail.walk <= RAIL_MAX_MIN) return shown(rail)
  return null
}

/** A line's own color and letters, the way the map at the station shows it. */
export function lineTag(routeId: string, routeName: string): { bg: string; fg: string; text: string } {
  if (routeId.startsWith('Green-')) return { bg: '#00843D', fg: '#fff', text: `GL ${routeId.slice(6)}` }
  if (routeId === 'Green') return { bg: '#00843D', fg: '#fff', text: 'GL' }
  if (routeId === 'Red') return { bg: '#DA291C', fg: '#fff', text: 'RL' }
  if (routeId === 'Mattapan') return { bg: '#DA291C', fg: '#fff', text: 'M' }
  if (routeId === 'Orange') return { bg: '#ED8B00', fg: '#fff', text: 'OL' }
  if (routeId === 'Blue') return { bg: '#003DA5', fg: '#fff', text: 'BL' }
  if (routeId.startsWith('CR-')) return { bg: '#80276C', fg: '#fff', text: 'CR' }
  if (routeId.startsWith('Boat-')) return { bg: '#008EAA', fg: '#fff', text: 'Ferry' }
  // Bus: MBTA yellow with the route number (SL1 etc. keep their names).
  return { bg: '#FFC72C', fg: '#191A2E', text: routeName.length <= 4 ? routeName : routeId }
}

/**
 * The words a card puts on rail tags, in the page's language: "Green Line
 * B, C, D" where "GL B", "GL C", "GL D" stood alone (Shift gate 2026-12-15:
 * a reader couldn't tell what "GL D" meant). Same rule as the Shift app's
 * lib/event-transit.ts.
 */
export interface LineNames {
  /** "Green Line B, C, D" from "B, C, D"; plain "Green Line" from "". */
  green: (branches: string) => string
  red: string
  orange: string
  blue: string
  mattapan: string
  commuterRail: string
}

function namedTag(routeId: string, routeName: string, names: LineNames, greenBranches: string[]): ReturnType<typeof lineTag> {
  const tag = lineTag(routeId, routeName)
  if (routeId === 'Green' || routeId.startsWith('Green-')) return { ...tag, text: names.green(greenBranches.join(', ')) }
  if (routeId === 'Red') return { ...tag, text: names.red }
  if (routeId === 'Mattapan') return { ...tag, text: names.mattapan }
  if (routeId === 'Orange') return { ...tag, text: names.orange }
  if (routeId === 'Blue') return { ...tag, text: names.blue }
  if (routeId.startsWith('CR-')) return { ...tag, text: names.commuterRail }
  return tag
}

/**
 * Tags for a stop, one per line (commuter rail lines fold into one CR). With
 * `names`, rail lines are spelled out and Green Line branches share one tag
 * ("Green Line B, C, D"); without, the letters the station map uses.
 */
export function stopTags(stop: NearestTransitStop, max = 3, names?: LineNames) {
  const seen = new Set<string>()
  const tags: ReturnType<typeof lineTag>[] = []
  const greenBranches = names
    ? [...new Set(stop.routes.filter((r) => r.id.startsWith('Green-')).map((r) => r.id.slice(6)))]
    : []
  for (const r of stop.routes) {
    const tag = names ? namedTag(r.id, r.name, names, greenBranches) : lineTag(r.id, r.name)
    if (seen.has(tag.text)) continue
    seen.add(tag.text)
    tags.push(tag)
  }
  return tags.slice(0, max)
}
