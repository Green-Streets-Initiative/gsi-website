import 'server-only'

import { unstable_cache } from 'next/cache'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getTrip } from './trip'
import { LOGAN_FROM, loganFare, type LoganRoute, type LoganSchool } from '@/lib/logan-campus'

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
    noService: row.transit_minutes == null || wait > NO_SERVICE_WAIT_MS,
  }
}
