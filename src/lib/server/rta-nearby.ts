import 'server-only'
import { unstable_cache } from 'next/cache'
import type { StopTopology } from '@/lib/nearby/live-data'
import type { NearbyTransit } from '@/lib/nearby/live-data'
import type { FrequencyInfo } from '@/lib/server/corridor-meta'

/**
 * Regional transit authority buses (MeVa, BAT, MWRTA, WRTA, PVTA and the
 * rest) for the static snapshot — the print sheet and the campus blocks.
 *
 * MBTA's API knows nothing about these agencies, so a snapshot built from
 * MBTA topology alone told a Methuen building "no stops within a short
 * walk" while the live page listed MeVa stops two minutes away. The live
 * page reads them from the Shift app's `nearby-transit` edge function;
 * this reads the same function, so both surfaces list the same stops.
 *
 * Frequency comes from the authority's own timetable (`rta_departures`,
 * loaded from its GTFS by rta-gtfs-ingest), with the same weekday
 * 7am–7pm median-gap rule corridor-meta uses for MBTA routes. A route
 * with too few rows to judge gets no frequency line rather than a guess.
 */

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY
const FETCH_TIMEOUT_MS = 8_000

export interface RegionalStops {
  /** Stops inside the edge function's normal radius, as StopTopology rows
   *  (ids `rta:<agency>:<stop>`, route ids like `meva-10`). */
  near: StopTopology[]
  /** Stops it returned only because nothing closer exists. */
  far: StopTopology[]
  /** Route id → its agency's short label ("MeVa"), for chip labels. */
  agencyByRoute: Map<string, string>
  /** Route id → its long name ("Methuen Crosstown …"), when it adds anything. */
  longNameByRoute: Map<string, string>
}

const EMPTY: RegionalStops = { near: [], far: [], agencyByRoute: new Map(), longNameByRoute: new Map() }

/** Regional bus stops around a point, nearest first. Empty on any failure. */
export async function regionalBusStops(lat: number, lng: number): Promise<RegionalStops> {
  if (!SUPABASE_URL || !ANON_KEY) return EMPTY
  let data: NearbyTransit
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/nearby-transit`, {
      method: 'POST',
      headers: { apikey: ANON_KEY, Authorization: `Bearer ${ANON_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ lat, lng, stops_limit: 10 }),
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      cache: 'no-store',
    })
    if (!res.ok) return EMPTY
    const json = await res.json()
    if (!Array.isArray(json?.stops)) return EMPTY
    data = { stops: json.stops }
  } catch {
    return EMPTY
  }

  const out: RegionalStops = { near: [], far: [], agencyByRoute: new Map(), longNameByRoute: new Map() }
  for (const stop of data.stops) {
    if (!stop?.id?.startsWith('rta:')) continue
    const routes = (stop.routes ?? []).filter(r => r.route_type === 3 || r.route_type == null)
    if (routes.length === 0) continue
    const row: StopTopology = {
      id: stop.id,
      name: stop.name,
      lat: stop.lat,
      lng: stop.lng,
      dist: stop.distance_miles * 1609.34,
      // No termini: GTFS headsigns here are often just "Inbound"/"Outbound"
      routes: routes.map(r => ({ id: r.route_id, name: r.short_name || r.route_name, directions: [] })),
    }
    for (const r of routes) {
      out.agencyByRoute.set(r.route_id, stop.agency)
      const long = cleanLongName(r.short_name, r.route_name)
      if (long) out.longNameByRoute.set(r.route_id, long)
    }
    ;(stop.beyond_radius ? out.far : out.near).push(row)
  }
  out.near.sort((a, b) => a.dist - b.dist)
  out.far.sort((a, b) => a.dist - b.dist)
  return out
}

/** The number a rider sees on the bus: MWRTA's feed says "RT206". */
export function regionalRouteNumber(short: string): string {
  return short.replace(/^RT\s?(?=\d)/i, '')
}

/** "10 - Methuen Square via Broadway" → "Methuen Square via Broadway";
 *  collapses doubled spaces ("Salem New Hampshire /  Tuscan Village ");
 *  null when it only repeats the route number ("Route 206"). */
function cleanLongName(short: string, long: string): string | null {
  let s = (long ?? '').replace(/\s+/g, ' ').trim()
  if (short && s.startsWith(short)) s = s.slice(short.length).replace(/^\s*[-–:·]\s*/, '').trim()
  s = s.replace(/\s*\/\s*/g, ' / ')
  const num = regionalRouteNumber(short)
  if (!s || s === short || s === num || s.toLowerCase().replace(/^route\s*/, '') === num.toLowerCase()) return null
  return s
}

/** Today if a weekday, else next Monday (Eastern), as YYYY-MM-DD. */
function weekdayServiceDate(): string {
  const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/New_York' }))
  const dow = now.getDay()
  if (dow === 6) now.setDate(now.getDate() + 2)
  else if (dow === 0) now.setDate(now.getDate() + 1)
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

/** Mon=1 Tue=2 Wed=4 Thu=8 Fri=16, the rta_departures bitmask. */
function dowBit(date: string): number {
  const d = new Date(`${date}T12:00:00Z`).getUTCDay() // 1..5 here
  return 1 << (d - 1)
}

function median(nums: number[]): number {
  const s = [...nums].sort((a, b) => a - b)
  const m = Math.floor(s.length / 2)
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}

type DepRow = { route_short_name: string; direction_id: number | null; headsign: string; departure_secs: number; dow: number }

/** Weekday frequency per route short name at one regional stop. Cached a
 *  day — timetables change a few times a year. */
const stopFrequencies = unstable_cache(
  async (agency: string, stopId: string, date: string): Promise<Record<string, FrequencyInfo | null>> => {
    if (!SUPABASE_URL || !SERVICE_KEY) return {}
    const q = new URLSearchParams({
      select: 'route_short_name,direction_id,headsign,departure_secs,dow',
      agency: `eq.${agency}`,
      stop_id: `eq.${stopId}`,
      service_start: `lte.${date}`,
      service_end: `gte.${date}`,
      departure_secs: 'gte.0',
      limit: '3000',
    })
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rta_departures?${q}`, {
      headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}` },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      cache: 'no-store',
    })
    if (!res.ok) throw new Error(`rta_departures ${res.status}`)
    const rows = (await res.json()) as DepRow[]
    const bit = dowBit(date)

    // route → direction → minutes of day, weekday 07:00–19:00. Direction is
    // the GTFS direction_id when set, else the headsign.
    const byRoute = new Map<string, Map<string, number[]>>()
    for (const r of rows) {
      if (!(r.dow & bit)) continue
      const min = Math.floor(r.departure_secs / 60)
      if (min < 7 * 60 || min > 19 * 60) continue
      const dirKey = r.direction_id != null ? String(r.direction_id) : r.headsign
      const dirs = byRoute.get(r.route_short_name) ?? new Map<string, number[]>()
      const list = dirs.get(dirKey) ?? []
      list.push(min)
      dirs.set(dirKey, list)
      byRoute.set(r.route_short_name, dirs)
    }

    const out: Record<string, FrequencyInfo | null> = {}
    for (const [route, dirs] of byRoute) {
      const total = [...dirs.values()].reduce((a, l) => a + l.length, 0)
      let headway: number | null = null
      for (const times of dirs.values()) {
        const uniq = [...new Set(times)].sort((a, b) => a - b)
        if (uniq.length < 4) continue
        const gaps = uniq.slice(1).map((t, i) => t - uniq[i]).filter(g => g > 0)
        if (gaps.length === 0) continue
        const h = Math.round(median(gaps))
        if (headway === null || h < headway) headway = h
      }
      if (headway === null || headway > 45 || total < 6) {
        const perDirection = Math.max(...[...dirs.values()].map(l => new Set(l).size))
        // Same 7am–7pm window as the MBTA rule; say so rather than calling it "a day"
        out[route] = perDirection > 0
          ? { headwayMin: null, label: `${perDirection} trips between 7am and 7pm on weekdays`, tripsPerDay: perDirection }
          : null
      } else {
        out[route] = { headwayMin: headway, label: `Runs about every ${headway} min on weekdays` }
      }
    }
    return out
  },
  ['rta-stop-frequency-v1'],
  { revalidate: 24 * 60 * 60 },
)

/** Weekday frequency for each regional route, read at the nearest listed
 *  stop that serves it. Missing routes = no timetable we can stand behind. */
export async function regionalFrequencies(stops: StopTopology[]): Promise<Map<string, FrequencyInfo | null>> {
  const date = weekdayServiceDate()
  const atStop = new Map<string, { agency: string; stopId: string; routes: { id: string; short: string }[] }>()
  const seen = new Set<string>()
  for (const s of [...stops].sort((a, b) => a.dist - b.dist)) {
    const [, agency, ...rest] = s.id.split(':')
    const stopId = rest.join(':')
    if (!agency || !stopId) continue
    for (const r of s.routes) {
      if (seen.has(r.id)) continue
      seen.add(r.id)
      const e = atStop.get(s.id) ?? { agency, stopId, routes: [] }
      e.routes.push({ id: r.id, short: r.name })
      atStop.set(s.id, e)
    }
  }
  const out = new Map<string, FrequencyInfo | null>()
  await Promise.allSettled([...atStop.values()].map(async e => {
    const freq = await stopFrequencies(e.agency, e.stopId, date)
    for (const r of e.routes) out.set(r.id, freq[r.short] ?? null)
  }))
  return out
}
