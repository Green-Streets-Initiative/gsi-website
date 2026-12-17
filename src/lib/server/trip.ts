import 'server-only'

import { unstable_cache } from 'next/cache'
import {
  buildAvoidingRoute,
  buildReachRow,
  laneIndexAlong,
  crashesFor,
  haversineMiles,
  nextMonday830,
  queryWalkRoute,
  queryDriveRoute,
  REACH_ROW_VERSION,
  type AvoidingRoute,
  type ReachRow,
} from './reach'
import { bikePerkPool } from './bike-perks'
import { decodePolyline } from '@/lib/geo/polyline'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { perksAlong, type PerkStop } from '@/lib/bike-perks'

/**
 * "Where do you want to go?" — one destination the visitor picked, answered
 * by exactly the pipeline that answers the curated ones.
 *
 * The Destinations tab used to lead with a hand-off to the Commute Advisor,
 * which is a three-step economic wizard (vehicle MPG, gas price, parking
 * mode, days driven) built for a RECURRING commute. Asking that of someone
 * who wants to get to the library on Saturday is the wrong question, and in
 * the app it was worse — the only destination picker read saved locations,
 * so an arbitrary destination was unreachable.
 *
 * This is not a Google Maps replacement and shouldn't grow into one: no
 * turn-by-turn, no live re-routing, no POI database. It answers "can I do
 * this without a car, and what will it feel like" with the data that IS
 * ours — bike comfort tiers, shared use paths, the line chain with its
 * transfers named — then hands off to a maps app for the actual navigation,
 * which is what every reach row already does.
 */

const CACHE_TTL_MS = 24 * 60 * 60 * 1000
const CACHE_MAX_ENTRIES = 500

/** Same window the rest of /nearby validates against (New England-ish). */
export function inServiceArea(lat: number, lng: number): boolean {
  return Number.isFinite(lat) && Number.isFinite(lng)
    && lat >= 40 && lat <= 44 && lng >= -75 && lng <= -69
}

const cache = new Map<string, { row: ReachRow; expires: number }>()

/**
 * Deliberately NOT gated by the web's 40-mile Boston cutoff — the planner
 * works statewide, the same call the app's Around You made.
 */
export async function getTrip(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number },
  name: string,
  /** When they'd leave (ISO). Without it, transit is planned for a weekday
   *  morning (next Monday 8:30), the comparison the web map has always shown;
   *  the Shift assistant passes the time someone asked about. */
  departAt?: string,
  /** Arrive by this time (ISO) instead: an event's start (Shift gate run 8).
   *  Rounded DOWN to the quarter hour, so the plan never arrives later than
   *  asked; departAt is then ignored. */
  arriveBy?: string,
): Promise<TripRow> {
  // Round to ~110 m so a neighborhood's first visitor pays for everyone,
  // matching the reach cache's convention.
  const f = { lat: round3(from.lat), lng: round3(from.lng) }
  const t = { lat: round3(to.lat), lng: round3(to.lng) }
  // Versioned with the row shape — see REACH_ROW_VERSION. Unversioned,
  // this cache kept serving pre-fix rows after the classifier changed.
  // A departure is kept to the quarter hour so nearby asks share a plan.
  const arrive = arriveBy ? arrivingBy(arriveBy) : undefined
  const depart = !arrive && departAt ? quarterHour(departAt) : undefined
  const key = arrive
    ? `${REACH_ROW_VERSION}:${f.lat},${f.lng}|${t.lat},${t.lng}@arrive:${arrive}`
    : `${REACH_ROW_VERSION}:${f.lat},${f.lng}|${t.lat},${t.lng}${depart ? `@${depart}` : ''}`

  const cached = cache.get(key)
  if (cached && cached.expires > Date.now()) return { ...cached.row, name, bike_perks: await perksOnTheWay(cached.row) }

  // Without an arrival the call is exactly as before, so the durable cache's
  // existing entries (keyed on the arguments) still hit.
  const row = arrive ? await durableTrip(f, t, undefined, arrive) : await durableTrip(f, t, depart)

  if (cache.size >= CACHE_MAX_ENTRIES) {
    const oldest = cache.keys().next().value
    if (oldest) cache.delete(oldest)
  }
  cache.set(key, { row, expires: Date.now() + CACHE_TTL_MS })
  // The place NAME is the visitor's own text; it never enters the cache key
  // or the cached row, so one person's search can't relabel another's.
  return { ...row, name, bike_perks: await perksOnTheWay(row) }
}

/** A planned trip plus the Bicycle Benefits members within a block of its
 *  bike route (Keith 2026-11-01), riding order. Matched outside the trip's
 *  cache so the day's member list applies to every trip. */
export type TripRow = ReachRow & { bike_perks: PerkStop[] }

async function perksOnTheWay(row: ReachRow): Promise<PerkStop[]> {
  if (!row.bike_polyline) return []
  try {
    const line = decodePolyline(row.bike_polyline).map(([lat, lng]) => ({ lat, lng }))
    return perksAlong(await bikePerkPool(), line, null, { cap: 3 })
  } catch {
    return []
  }
}

/**
 * Durable layer: Supabase (nearby_reach_cache, keys prefixed `trip:` and
 * `walk:`), not Next's unstable_cache. Every trip here is 5-8 paid Google
 * Routes calls, and the Next data cache does not survive a deploy: on
 * 2026-12-15 nine publishes re-bought every town-to-town page and every
 * planned trip each time (~7,000 Routes calls that day). getReach moved to
 * this table for the same reason in Oct 2026. A degraded answer (Google
 * failing) is returned but never stored.
 */
const inflight = new Map<string, Promise<unknown>>()

async function stored<T>(
  key: string,
  at: { lat: number; lng: number },
  compute: () => Promise<T | null>,
  keep: (v: T) => boolean = () => true,
): Promise<T | null> {
  const running = inflight.get(key)
  if (running) return running as Promise<T | null>
  const p = (async () => {
    try {
      const { data: row } = await createServerSupabaseClient()
        .from('nearby_reach_cache')
        .select('payload, computed_at')
        .eq('key', key)
        .maybeSingle()
      if (row && Date.now() - new Date(row.computed_at).getTime() <= CACHE_TTL_MS) return row.payload as T
    } catch {
      // a database hiccup costs a recompute, not the page
    }
    const value = await compute()
    if (value != null && keep(value)) {
      try {
        await createServerSupabaseClient()
          .from('nearby_reach_cache')
          .upsert({ key, version: REACH_ROW_VERSION, lat: at.lat, lng: at.lng, payload: value, computed_at: new Date().toISOString() })
      } catch {
        // unstored: the next request recomputes
      }
    }
    return value
  })().finally(() => inflight.delete(key))
  inflight.set(key, p)
  return p
}

async function durableTrip(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number },
  departAt?: string,
  arriveBy?: string,
): Promise<ReachRow> {
  const key = `trip:${REACH_ROW_VERSION}:${from.lat},${from.lng}|${to.lat},${to.lng}${departAt ? `@${departAt}` : ''}${arriveBy ? `@arrive:${arriveBy}` : ''}`
  const row = await stored(key, from, () => computeTrip(from, to, departAt, arriveBy),
    (r) => r.transit_minutes != null || !r.bike_is_estimate)
  if (!row) throw new Error('no trip')
  return row
}

async function computeTrip(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number },
  departAt?: string,
  arriveBy?: string,
): Promise<ReachRow> {
  const [laneIndex, crashes] = await Promise.all([
    laneIndexAlong(from, [to]),
    crashesFor(from.lat, from.lng),
  ])
  return buildReachRow(
    from,
    {
      // The id is positional, not the visitor's text — it keys the map
      // overlay and the row selection, so it must be stable and PII-free.
      id: `trip:${to.lat},${to.lng}`,
      name: '',
      lat: to.lat,
      lng: to.lng,
      distance_miles: haversineMiles(from.lat, from.lng, to.lat, to.lng),
    },
    laneIndex,
    departAt ?? nextMonday830(),
    crashes,
    // Someone typed this destination — worth the extra calls to see whether a
    // calmer line exists that Google's own alternates all missed.
    true,
    arriveBy,
  )
}

const avoidCache = new Map<string, { result: { route: AvoidingRoute | null }; expires: number }>()

/**
 * A trip's bike route re-planned around the streets someone asked to avoid
 * (Around You v2), and/or sent through one place they picked. Cached a day
 * per instance, keyed on the streets' geometry and the place; a Google
 * failure (null) is never kept.
 */
export async function getTripAvoiding(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number },
  avoid: string[][],
  names: string[] = [],
  through: { lat: number; lng: number } | null = null,
): Promise<{ route: AvoidingRoute | null; avoided_towns?: (string | null)[] } | null> {
  const f = { lat: round3(from.lat), lng: round3(from.lng) }
  const t = { lat: round3(to.lat), lng: round3(to.lng) }
  // The place to the nearest ~10 m: a street corner, not a neighborhood
  const via = through ? { lat: round4(through.lat), lng: round4(through.lng) } : null
  const key = `${REACH_ROW_VERSION}:${f.lat},${f.lng}|${t.lat},${t.lng}|${fnv(avoid.map(g => g.join(' ')).join('|') + '#' + names.join('|'))}${via ? `|via:${via.lat},${via.lng}` : ''}`
  const cached = avoidCache.get(key)
  if (cached && cached.expires > Date.now()) return cached.result

  const [laneIndex, crashes] = await Promise.all([
    laneIndexAlong(f, via ? [via, t] : [t]),
    crashesFor(f.lat, f.lng),
  ])
  const result = await buildAvoidingRoute(f, t, avoid, laneIndex, crashes, names, via)
  if (!result) return null
  if (avoidCache.size >= CACHE_MAX_ENTRIES) {
    const oldest = avoidCache.keys().next().value
    if (oldest) avoidCache.delete(oldest)
  }
  avoidCache.set(key, { result, expires: Date.now() + CACHE_TTL_MS })
  return result
}

function fnv(s: string): string {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0 }
  return h.toString(36)
}

/** The walking route between two points, cached a day like the trip itself.
 *  A failed lookup throws inside the cache so it isn't kept, and reads as null. */
async function durableWalk(from: { lat: number; lng: number }, to: { lat: number; lng: number }) {
  const r = await stored(`walk:v1:${from.lat},${from.lng}|${to.lat},${to.lng}`, from, () => queryWalkRoute(from, to))
  if (!r) throw new Error('no walking route')
  return r
}

export async function getWalk(from: { lat: number; lng: number }, to: { lat: number; lng: number }) {
  return durableWalk({ lat: round3(from.lat), lng: round3(from.lng) }, { lat: round3(to.lat), lng: round3(to.lng) }).catch(() => null)
}

/** The drive for the reference row, cached by the quarter hour it leaves in
 *  (traffic changes; a day-long cache would freeze one rush hour). A failed
 *  lookup throws inside the cache so it isn't kept, and reads as null. */
const durableDrive = unstable_cache(
  async (from: { lat: number; lng: number }, to: { lat: number; lng: number }, departAt: string) => {
    const r = await queryDriveRoute(from, to, departAt)
    if (!r) throw new Error('no drive')
    return r
  },
  ['trip-drive-v1'],
  { revalidate: 15 * 60 },
)

export async function getDrive(from: { lat: number; lng: number }, to: { lat: number; lng: number }, departAt?: string) {
  return durableDrive(
    { lat: round3(from.lat), lng: round3(from.lng) },
    { lat: round3(to.lat), lng: round3(to.lng) },
    quarterHour(departAt ?? new Date().toISOString()),
  ).catch(() => null)
}

/** An arrival kept to the quarter hour AT OR BEFORE it (quarterHour rounds
 *  forward, and a plan must never arrive later than asked). */
export function arrivingBy(iso: string): string {
  const q = 15 * 60_000
  return new Date(Math.floor(new Date(iso).getTime() / q) * q).toISOString()
}

/** "Leave now" as the departure the trip is planned for: this quarter hour. */
export function leavingNow(): string {
  return quarterHour(new Date().toISOString())
}

/** The next quarter hour at or after this time, and never in the past
 *  (Google plans no transit for a departure that's gone). */
function quarterHour(iso: string): string {
  const q = 15 * 60_000
  const t = Math.max(new Date(iso).getTime() || Date.now(), Date.now())
  return new Date(Math.ceil(t / q) * q).toISOString()
}

function round3(n: number): number {
  return Math.round(n * 1000) / 1000
}

function round4(n: number): number {
  return Math.round(n * 10000) / 10000
}
