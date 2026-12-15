import 'server-only'

import { getTrip, getWalk } from './trip'
import { decodePolyline } from '@/lib/geo/polyline'
import PRICES from '@/lib/facts/prices.json'
import { PLACES, WALK_MAX_MINUTES, type Pair, type Place } from '@/lib/getting-around/places'
import type { ReachStep } from '@/components/nearby/types'

/**
 * The trips on a /getting-around page, planned by the site's own trip
 * planner (lib/server/trip.ts, the same answers as /trip and /logan/<school>):
 * the T for a weekday 8:30 AM start, the bike route with how much of it is
 * on paths or protected lanes, and the walk. Cached a day by the planner.
 */

export type TStep = {
  line: string
  color: string
  textColor: string
  routeType: number | null
  board: string | null
  alight: string | null
}

export type BikePiece = { rating: string; coords: [number, number][] }

export type PlannedTrip = {
  from: Place
  to: Place
  transit: {
    minutes: number
    /** What a card or phone pays; null when we can't price it. */
    fare: number | null
    /** A Commuter Rail leg is in the trip (its own ticket). */
    rail: boolean
    steps: TStep[]
    /** When the first train or bus leaves (ISO), for the fine print. */
    departsAt: string | null
    walkMinutes: number | null
  } | null
  bike: {
    minutes: number
    miles: number
    /** Miles on a path or a protected bike lane. */
    separatedMiles: number
    /** Named paths ridden for half a mile or more, longest first. */
    paths: { name: string; miles: number }[]
    pieces: BikePiece[]
  } | null
  walk: { minutes: number; miles: number } | null
}

/**
 * One fare for the trip: the MBTA charges the highest single fare once for
 * subway and bus legs tapped on one card or phone ($2.40 if any leg is the
 * subway, $1.70 for buses only; a bus then the subway was already $2.40
 * before the transfer pilot). Commuter Rail is its own ticket priced by
 * zone: Google's fare is used then, or none when Google gives none.
 */
function fareFor(steps: ReachStep[], google: { amount: number } | null): { fare: number | null; rail: boolean } {
  const rail = steps.some((s) => s.routeType === 2)
  if (rail) return { fare: google?.amount ?? null, rail }
  const subway = steps.some((s) => s.routeType === 0 || s.routeType === 1 || s.routeType === 4)
  const bus = steps.some((s) => s.routeType === 3 || s.routeType == null)
  return { fare: subway ? PRICES.mbta.subwaySingle : bus ? PRICES.mbta.busSingle : null, rail }
}

/** "Boston Ave @ College Ave - Green Line" reads "Boston Ave at College Ave". */
function stopName(s: string | null | undefined): string | null {
  if (!s) return null
  return s.replace(/\s+-\s+.*$/, '').replace(/\s*@\s*/g, ' at ').trim()
}

const SEPARATED = new Set(['path', 'protected'])

async function planOne(fromId: string, toId: string): Promise<PlannedTrip | null> {
  const from = PLACES[fromId]
  const to = PLACES[toId]
  if (!from || !to) return null
  const [row, walk] = await Promise.all([
    getTrip({ lat: from.lat, lng: from.lng }, { lat: to.lat, lng: to.lng }, to.name).catch(() => null),
    getWalk({ lat: from.lat, lng: from.lng }, { lat: to.lat, lng: to.lng }),
  ])
  if (!row) return null

  const steps = row.steps ?? []
  const transit = row.transit_minutes != null && steps.length > 0
    ? {
        minutes: row.transit_minutes,
        ...fareFor(steps, row.transit_fare),
        steps: steps.map((s) => ({
          line: s.label,
          color: s.color,
          textColor: s.textColor,
          routeType: s.routeType ?? null,
          board: stopName(s.boardStop),
          alight: stopName(s.alightStop),
        })),
        departsAt: row.transit_departs_at ?? null,
        walkMinutes: row.transit_walk_minutes ?? null,
      }
    : null

  const segs = row.bike_comfort?.segments ?? []
  const miles = segs.reduce((n, s) => n + s.distance_mi, 0)
  const pathMiles = new Map<string, number>()
  for (const s of row.bike_comfort?.streets ?? []) {
    if (s.rating === 'path' && /path|trail|greenway|bikeway|corridor/i.test(s.label)) pathMiles.set(s.label, (pathMiles.get(s.label) ?? 0) + s.distance_mi)
  }
  const bike = !row.bike_is_estimate && row.bike_minutes > 0 && segs.length > 0
    ? {
        minutes: row.bike_minutes,
        miles: Math.round(miles * 10) / 10,
        separatedMiles: Math.round(segs.filter((s) => SEPARATED.has(s.rating)).reduce((n, s) => n + s.distance_mi, 0) * 10) / 10,
        paths: [...pathMiles.entries()]
          .filter(([, mi]) => mi >= 0.5)
          .sort((a, b) => b[1] - a[1])
          .map(([name, mi]) => ({ name, miles: Math.round(mi * 10) / 10 })),
        pieces: segs.map((s) => ({
          rating: s.rating,
          // Every other point is plenty at page size and halves the HTML.
          coords: decodePolyline(s.polyline).filter((_, i, a) => i % 2 === 0 || i === a.length - 1).map(([lat, lng]) => [lng, lat] as [number, number]),
        })),
      }
    : null

  return {
    from,
    to,
    transit,
    bike,
    walk: walk && walk.minutes <= WALK_MAX_MINUTES ? { minutes: walk.minutes, miles: walk.miles } : null,
  }
}

/** Every trip on a pair's page, in order; a trip the planner couldn't
 *  answer is left out rather than shown blank. */
export async function planPair(pair: Pair): Promise<PlannedTrip[]> {
  const plans = await Promise.all(pair.trips.map(([f, t]) => planOne(f, t)))
  return plans.filter((p): p is PlannedTrip => !!p && (!!p.transit || !!p.bike))
}
