import 'server-only'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { hostPath, hostQualifies } from '@/lib/hosts'
import { routeStopsOf, type RouteStop } from '@/lib/rides/route-stops'

/**
 * Who runs a Shift ride, for its public page, flyer and share card: the
 * organizer's record (event_organizers, the same one behind the events
 * calendar's host pages) with its logo and channels, plus the route's
 * climbing, which the ride's public read leaves out. One read for all three
 * surfaces so they can't disagree about the organizer.
 */

export interface RideHost {
  id: string
  name: string
  url: string | null
  logo_url: string | null
  social_links: Record<string, string>
  /** Their page on the events calendar, when they run enough to have one. */
  href: string | null
}

export interface RideExtras {
  host: RideHost | null
  /**
   * The organizer as their Shift profile names them ("Keith A.", or "Shift
   * member" for a private profile), so a ride without a verified
   * organization still says who's hosting it (Keith 2026-11-06).
   */
  person: string | null
  ascentFt: number | null
  /** Feet down and the steepest grade (route_elevation), for the hills word. */
  hillShape: { downFt: number | null; steepestPct: number | null } | null
  /** The route's height along the way, [miles in, feet], for the Hills chart. */
  profile: [number, number][] | null
  /** How the ride's own route rides, street by street (the planner's comfort tiers), for the ride page's comfort bar. */
  comfortSegments: { label: string; rating: string; distance_mi: number }[] | null
  /** Language codes the ride is led in (ride_series.languages, Shift 01697). */
  languages: string[]
  /** The organizer's stops on the ride's own route, in order (route_pins after the start; drag points never reach route_pins, 01927). */
  stops: RouteStop[]
  /** A date with its own route: its stops, by date id. */
  dateStops: Record<string, RouteStop[]>
  /** Other groups co-hosting, each once someone verified for it said yes (Shift 01928). */
  cohosts: RideHost[]
}

export async function rideExtras(rideId: string): Promise<RideExtras> {
  const db = createServerSupabaseClient()
  const since = new Date(Date.now() - 2 * 864e5).toISOString().slice(0, 10)
  const [{ data: s }, { data: occ }, { data: co }] = await Promise.all([
    db.from('ride_series').select('organizer_user_id, event_organizer_id, org_verification_status, route_elevation, comfort_segments, languages, route_pins').eq('id', rideId).maybeSingle(),
    db.from('ride_occurrences').select('id, route_pins').eq('series_id', rideId).not('route_pins', 'is', null).gte('occurrence_date', since).order('occurrence_date').limit(60),
    db.from('ride_series_hosts').select('organizer_id, sort').eq('series_id', rideId).eq('status', 'yes').order('sort').limit(4),
  ])
  const row = s as { organizer_user_id: string | null; event_organizer_id: string | null; org_verification_status: string | null; route_elevation: { ascent_ft?: number; descent_ft?: number; max_grade_pct?: number; profile?: unknown } | null; comfort_segments: unknown; languages: string[] | null; route_pins: unknown } | null
  const stops = routeStopsOf(row?.route_pins)
  const dateStops: Record<string, RouteStop[]> = {}
  for (const o of (occ ?? []) as { id: string; route_pins: unknown }[]) {
    const list = routeStopsOf(o.route_pins)
    if (list.length) dateStops[o.id] = list
  }
  const cohosts = await coHosts(((co ?? []) as { organizer_id: string }[]).map((c) => c.organizer_id))
  const languages = row?.languages ?? []
  const ascent = typeof row?.route_elevation?.ascent_ft === 'number' ? Math.round(row.route_elevation.ascent_ft) : null
  const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null)
  const hillShape = row?.route_elevation ? { downFt: num(row.route_elevation.descent_ft), steepestPct: num(row.route_elevation.max_grade_pct) } : null
  const profile = Array.isArray(row?.route_elevation?.profile)
    ? (row.route_elevation.profile as unknown[]).filter((p): p is [number, number] => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]))
    : []
  const elev = profile.length >= 4 ? profile : null
  const comfortSegments = Array.isArray(row?.comfort_segments) && row.comfort_segments.length
    ? (row.comfort_segments as { label: string; rating: string; distance_mi: number }[]) : null
  // The same name the ride's people list shows for them (_ride_member_name).
  const person = row?.organizer_user_id
    ? await db.rpc('_ride_member_name', { p_user_id: row.organizer_user_id, p_guest_id: null })
      .then(({ data }) => (typeof data === 'string' && data.trim() ? data.trim() : null), () => null)
    : null
  // The organization's name, logo and links only once the organizer's claim
  // on it is verified (Shift 01563: automatic when their email domain matches
  // its website). Before that anyone could post a ride as any group.
  const orgId = row?.org_verification_status === 'verified' ? row.event_organizer_id : null
  if (!orgId) return { host: null, person, ascentFt: ascent, hillShape, profile: elev, comfortSegments, languages, stops, dateStops, cohosts }
  const [{ data: o }, qualifies] = await Promise.all([
    db.from('event_organizers').select('id, name, url, logo_url, social_links, status').eq('id', orgId).maybeSingle(),
    hostQualifies(orgId).catch(() => false),
  ])
  const org = o as { id: string; name: string; url: string | null; logo_url: string | null; social_links: Record<string, string> | null; status: string | null } | null
  if (!org) return { host: null, person, ascentFt: ascent, hillShape, profile: elev, comfortSegments, languages, stops, dateStops, cohosts }
  const links = Object.fromEntries(Object.entries(org.social_links ?? {}).filter(([, u]) => typeof u === 'string' && /^https:\/\/\S+$/i.test(u)))
  // The host page only opens for an active organization (loadHostPage); an
  // organizer's own new one is still pending_review, so no link to a 404.
  const linkable = qualifies && org.status === 'active'
  return {
    host: { id: org.id, name: org.name, url: org.url, logo_url: org.logo_url, social_links: links, href: linkable ? hostPath(org.id) : null },
    person,
    ascentFt: ascent,
    hillShape,
    profile: elev,
    comfortSegments,
    languages,
    stops,
    dateStops,
    cohosts,
  }
}

/** The co-host groups' names, logos and links, in the organizer's order. */
async function coHosts(ids: string[]): Promise<RideHost[]> {
  if (!ids.length) return []
  const db = createServerSupabaseClient()
  const [{ data }, linkable] = await Promise.all([
    db.from('event_organizers').select('id, name, url, logo_url, social_links, status').in('id', ids),
    Promise.all(ids.map((id) => hostQualifies(id).catch(() => false))),
  ])
  const rows = (data ?? []) as { id: string; name: string; url: string | null; logo_url: string | null; social_links: Record<string, string> | null; status: string | null }[]
  return ids.flatMap((id, i) => {
    const o = rows.find((r) => r.id === id)
    if (!o) return []
    const links = Object.fromEntries(Object.entries(o.social_links ?? {}).filter(([, u]) => typeof u === 'string' && /^https:\/\/\S+$/i.test(u)))
    return [{ id: o.id, name: o.name, url: o.url, logo_url: o.logo_url, social_links: links, href: linkable[i] && o.status === 'active' ? hostPath(o.id) : null }]
  })
}

/**
 * Who to name as the host: the verified organization, else the organizer by
 * their profile name. A private profile reads "a Shift member" in a sentence;
 * `print` drops it where a bare label would read oddly (flyer, share card).
 */
export function hostLabel(extras: Pick<RideExtras, 'host' | 'person'> | null, print = false): string | null {
  if (extras?.host?.name) return extras.host.name
  const p = extras?.person ?? null
  if (!p) return null
  if (p === 'Shift member') return print ? null : 'a Shift member'
  return p
}
