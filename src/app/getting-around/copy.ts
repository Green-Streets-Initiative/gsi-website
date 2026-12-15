import type { Pair } from '@/lib/getting-around/places'
import type { PlannedTrip } from '@/lib/server/getting-around'
import { dollars, lineName, mainPath } from './TripSection'

/** The words a /getting-around page builds from its trips, shared by the
 *  page, its share card and the index. */

export function modes(trips: PlannedTrip[]): string {
  return trips.some((t) => t.walk) ? 'by bike, T or on foot' : 'by bike or T'
}

export function pairTitle(pair: Pair, trips: PlannedTrip[]): string {
  return `${pair.from} to ${pair.to} ${modes(trips)}`
}

/** "17 minutes on the Red Line for $2.40" */
export function tPhrase(t: PlannedTrip): string | null {
  if (!t.transit) return null
  const one = t.transit.steps.length === 1 ? lineName(t.transit.steps[0]) : null
  const line = one ? (/^(the |Bus )/.test(one) ? ` on ${one.replace(/^Bus (\S+)/, 'the $1 bus')}` : ` on the ${one}`) : ' on the T'
  const fare = t.transit.fare != null ? ` for ${dollars(t.transit.fare)}` : ''
  return `${t.transit.minutes} minutes${line}${fare}`
}

/** "27 minutes by bike, most of it on the Somerville Community Path" */
export function bikePhrase(t: PlannedTrip): string | null {
  if (!t.bike) return null
  const share = t.bike.miles > 0 ? t.bike.separatedMiles / t.bike.miles : 0
  const path = mainPath(t.bike)
  const how = path ? `, most of it on the ${path}` : share >= 0.5 ? ', most of it on bike paths or protected bike lanes' : ''
  return `${t.bike.minutes} minutes by bike${how}`
}

export function placeName(name: string): string {
  return name.replace(/^the /, 'The ')
}

/** The busiest trip's answer, in one sentence. */
export function lede(t: PlannedTrip): string {
  const parts = [tPhrase(t), bikePhrase(t)].filter(Boolean)
  return `${placeName(t.from.name)} to ${t.to.name}: ${parts.join(', or ')}.`
}

/** "See when the next Red Line train leaves Davis", from the busiest trip. */
export function shiftTitle(t: PlannedTrip): string {
  const s = t.transit?.steps[0]
  if (!s || !s.board) return 'See when your next train or bus is coming'
  const name = lineName(s)
  if (s.routeType === 3) {
    const bus = /^Bus (\S+)$/.exec(name)
    return bus ? `See when the next ${bus[1]} bus leaves ${s.board}` : 'See when your next train or bus is coming'
  }
  return `See when the next ${name} train leaves ${s.board}`
}

export function plannerHref(t: PlannedTrip): string {
  const q = new URLSearchParams({
    lat: String(t.from.lat),
    lng: String(t.from.lng),
    label: placeName(t.from.name),
    to: `${t.to.lat},${t.to.lng}`,
    toName: placeName(t.to.name),
    leave: 'am',
    utm_source: 'gogreenstreets',
    utm_medium: 'getting-around',
  })
  return `/trip?${q}`
}

/**
 * A cheaper way the planner didn't pick, by trip. Quincy Center to the
 * Seaport: Google's fastest uses the Commuter Rail; the Silver Line to the
 * Seaport leaves from inside South Station's Red Line fare gates, so the Red
 * Line and the Silver Line are one $2.40 subway fare.
 */
export const CHEAPER_WAY: Record<string, string> = {
  'quincy-to-seaport': 'Or take the Red Line to South Station, then the Silver Line: $2.40 for both, with no Commuter Rail ticket.',
}
