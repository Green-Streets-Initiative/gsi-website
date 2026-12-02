import 'server-only'

import { unstable_cache } from 'next/cache'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getTrip } from './trip'
import { BOSTON, LOGAN_FROM, easternToIso, loganFare, type LastTrips, type LoganRoute, type LoganSchool } from '@/lib/logan-campus'

/**
 * The schools /logan/<school> plans for: every active campaign school with a
 * campus point (campaign_schools.logan_dropoff, Shift 01805), the same list
 * and points the Logan matcher drops riders at. Read once an hour, with the
 * server key (the table is readable only to signed-in members).
 */
export const loganSchools = unstable_cache(
  async (): Promise<LoganSchool[]> => {
    const { data, error } = await createServerSupabaseClient()
      .from('campaign_schools')
      .select('slug, short_name, name, logan_dropoff, logan_dropoff_lat, logan_dropoff_lng')
      .eq('active', true)
      .not('logan_dropoff', 'is', null)
      .order('short_name')
    if (error) throw error
    return (data ?? [])
      .filter((r) => r.logan_dropoff_lat != null && r.logan_dropoff_lng != null && r.slug !== 'gsi-test')
      .map((r) => ({
        slug: r.slug,
        shortName: r.short_name ?? r.name,
        name: r.name,
        dropoff: routeEnd(r.name, r.logan_dropoff),
        lat: Number(r.logan_dropoff_lat),
        lng: Number(r.logan_dropoff_lng),
      }))
  },
  ['logan-campus-schools-v2'],
  { revalidate: 3600 },
)

/** The matcher's point can be a pickup spot ("the ride-share stop behind the
 *  Campus Center (100 Morrissey Blvd)"); a route ends at the school, so that
 *  one reads "UMass Boston (100 Morrissey Blvd)". */
function routeEnd(name: string, dropoff: string): string {
  if (!/^the /i.test(dropoff)) return dropoff
  const address = /\([^)]+\)\s*$/.exec(dropoff)?.[0]
  return address ? `${name} ${address}` : name
}

export async function loganSchool(slug: string): Promise<LoganSchool | null> {
  return (await loganSchools()).find((s) => s.slug === slug) ?? null
}

/** Nothing leaving for this long after landing reads as "the T has stopped". */
const NO_SERVICE_WAIT_MS = 60 * 60_000
/** A trip this long has stopped somewhere to wait for the morning (at 1 AM
 *  the planner takes the SL1, then waits for a 5 AM train: 233 minutes). The
 *  longest daytime trip, to Brandeis, is well under this. */
const NO_SERVICE_MINUTES = 150

/**
 * The T from the terminals to the campus point. `at` (ISO) is when they land;
 * without it, a weekday morning (the planner's default), so the page has one
 * cached answer for search engines and first visits.
 */
export async function planFromLogan(school: LoganSchool, at?: string): Promise<LoganRoute> {
  const row = await getTrip(LOGAN_FROM, { lat: school.lat, lng: school.lng }, school.dropoff, at)
  const steps = row.steps ?? []
  const departsAt = row.transit_departs_at ?? null
  const wait = at && departsAt ? Date.parse(departsAt) - Date.parse(at) : 0
  return {
    school,
    minutes: row.transit_minutes,
    walkMinutes: row.transit_walk_minutes,
    fare: loganFare(steps),
    steps,
    segments: row.transit_segments ?? [],
    departsAt,
    plannedFor: at ?? null,
    noService: row.transit_minutes == null || wait > NO_SERVICE_WAIT_MS || row.transit_minutes > NO_SERVICE_MINUTES,
  }
}

/** Landing times tried to find the last trip: late evening into the small
 *  hours (the T's last trips leave around midnight to 1 AM). */
const LATE_PROBES = ['22:30', '23:00', '23:30', '00:00', '00:30', '01:00']

/** "YYYY-MM-DD" in Boston, `days` after today. */
function bostonDate(days: number): string {
  const today = new Date().toLocaleDateString('en-CA', { timeZone: BOSTON })
  const [y, m, d] = today.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10)
}

/** The next night (from tomorrow on) that falls on a weekday: 0 is Sunday. */
function nextNight(weekday: number): string {
  for (let i = 1; i <= 7; i++) {
    const day = bostonDate(i)
    if (new Date(`${day}T12:00:00Z`).getUTCDay() === weekday) return day
  }
  return bostonDate(1)
}

/** The latest departure from the terminal that still gets to campus that
 *  night: plan for each late landing time and keep the last one where a bus
 *  leaves within the hour. Rounds down (the true last one can be a little
 *  later), so "around" errs on the safe side. */
async function lastDeparture(school: LoganSchool, night: string): Promise<string | null> {
  const next = new Date(Date.UTC(+night.slice(0, 4), +night.slice(5, 7) - 1, +night.slice(8, 10) + 1)).toISOString().slice(0, 10)
  const times = LATE_PROBES.map((hm) => easternToIso(hm < '12:00' ? next : night, hm)).filter((x): x is string => !!x)
  const [day, ...plans] = await Promise.all([
    planFromLogan(school).catch(() => null),
    ...times.map((at) => planFromLogan(school, at).catch(() => null)),
  ])
  // A late trip counts only if it's about as quick as the daytime one: one
  // that waits for a morning train somewhere gets there, but not tonight.
  const limit = day?.minutes != null ? day.minutes + 45 : NO_SERVICE_MINUTES
  let last: string | null = null
  for (const p of plans) {
    if (!p || p.noService || !p.departsAt || p.minutes == null || p.minutes > limit) continue
    if (!last || p.departsAt > last) last = p.departsAt
  }
  return last
}

/**
 * The last trip from the airport on a weeknight (the next Wednesday) and a
 * Sunday night, for the line under "When does your flight land?" (reader
 * test 2026-12-02: a student landing at 11:40 PM wanted it before typing a
 * time). Twelve planner asks, cached a day per school and night.
 */
export const lastTrips = unstable_cache(
  async (school: LoganSchool, weeknight: string, sunday: string): Promise<LastTrips> => {
    const [w, s] = await Promise.all([lastDeparture(school, weeknight), lastDeparture(school, sunday)])
    return { weeknight: w, sunday: s }
  },
  ['logan-campus-last-trips-v3'],
  { revalidate: 86400 },
)

export function lastTripsFor(school: LoganSchool): Promise<LastTrips> {
  return lastTrips(school, nextNight(3), nextNight(0))
}
