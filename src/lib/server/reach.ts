import 'server-only'

import { REACH_SKIP_WITHIN_MILES } from '@/lib/nearby/config'
import { resolveRegion } from '@/lib/nearby/regions'
import { getBikeNetwork, haversineMeters, type BikeNetworkResponse } from '@/lib/server/bike-network'
import { canonicalStreetKey, displayStreetName, fullPathKeys } from '@/lib/nearby/street-names'
import { decodePolyline, encodePolyline } from '@/lib/geo/polyline'
import { avoidsAll, detourVias } from '@/lib/nearby/avoid-stretch'
import { getCrashClusters, type CrashCluster } from './crash-clusters'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { mbtaPilotFare } from '@/lib/nearby/mbta-fare'
import { chooseTransitRoute, mbtaRouteId, transitShortlist } from '@/lib/nearby/transit-choice'
import { getPeakHeadway } from './route-headway'
import { PRICES } from '@/lib/facts/prices'

/**
 * "Everyday routes" for the /nearby snapshot: real transit times and route
 * chains from the visitor's location to a curated list of landmark
 * destinations (Harvard Square, Downtown, Fenway, …), plus a bike-time
 * estimate. One Google Routes TRANSIT call per destination, departure
 * anchored to the next Monday 8:30 AM (same convention as the Commute
 * Advisor), cached for 7 days per ~220 m grid cell (see snapOrigin) so a
 * neighborhood's first visitor pays for everyone.
 *
 * Extracted from /api/nearby/reach (now a thin wrapper) so the
 * /nearby/print server component can call getReach directly — one shared
 * cross-visitor cache, no HTTP-to-own-origin.
 */

/**
 * Version of the ReachRow SHAPE — bump on any change to what a row contains
 * or how its fields are computed.
 *
 * Every cache that stores a row keys off this: getReach's in-memory map, its
 * durable twin, and both of getTrip's (src/lib/server/trip.ts). They were
 * versioned separately and drifted — the classifier fix bumped one of four,
 * so typed destinations kept serving pre-fix ratings and keyless bullets
 * while local testing (which deletes .next and varies coordinates) missed
 * both stale layers entirely. One constant, four call sites, no drift.
 */
export const REACH_ROW_VERSION = 'v22' // v22: a path's misspelled or shortened names fold into one row (Keith 2026-11-23). v21: curated rows carry walk_minutes, a real walking route (the app's list matched the trip card)

const GOOGLE_ROUTES_KEY = process.env.GOOGLE_ROUTES_API_KEY

// Seven days, not one: every row answers "next Monday 8:30 AM", and
// schedules don't change day to day. At 24 h the same few hundred cells were
// re-bought every morning (Google Routes, ~$5 per 1,000 calls past the free
// tier; Oct 2026 was running ~1,900 calls/day).
const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000
// A degraded answer (Google failing) is never kept durably; in memory it only
// absorbs a burst, so a recovered API is used within minutes.
const DEGRADED_TTL_MS = 10 * 60 * 1000
const CACHE_MAX_ENTRIES = 500

// Origin grid: 0.002° lat × 0.0027° lng ≈ 220 m × 220 m in Massachusetts.
// Cell centres, so the walk to the first stop starts at most ~155 m (about two
// minutes) from where the visitor stands, and everyone in the cell shares one
// set of Google calls. The old 3-decimal rounding made ~110 × 80 m cells, so
// nearly every app open from a new spot was a fresh 14–28 paid calls.
const GRID_LAT_DEG = 0.002
const GRID_LNG_DEG = 0.0027

function snapOrigin(lat: number, lng: number): { lat: number; lng: number } {
  const snap = (v: number, step: number) =>
    Math.round((Math.floor(v / step) * step + step / 2) * 100000) / 100000
  return { lat: snap(lat, GRID_LAT_DEG), lng: snap(lng, GRID_LNG_DEG) }
}

// Straight-line → road factor and casual-pace speed for the bike estimate
const BIKE_ROUTE_FACTOR = 1.3
const BIKE_MPH = 10.5

interface ReachStep {
  label: string
  color: string
  textColor: string
  /** Where you get on and off this leg. The chip chain drew a bare "→"
   *  between lines — the arrow silently WAS the transfer, and nothing said
   *  where it happens. Naming the stop is the whole point of the chain. */
  boardStop?: string
  alightStop?: string
  /** Which way the vehicle is going, and how far you ride. */
  headsign?: string
  numStops?: number
  /** What you ride, so the chip can show a bus or train icon (a bare "88"
   *  tells a newcomer nothing; Keith 2026-11-06): GTFS route_type, 0 light
   *  rail, 1 subway, 2 commuter rail, 3 bus, 4 ferry. Absent on bike steps. */
  routeType?: number | null
  /** An airport or private shuttle (drawn with a van, as Around You does). */
  shuttle?: boolean
}

/** One drawable piece of the door-to-door transit trip: a transit leg in its
 *  line's color, or the merged walking legs around it. */
interface ReachSegment {
  mode: 'walk' | 'transit'
  polyline: string
  color: string
  label: string | null
  /** Minutes on this leg — walking legs are the ones people underestimate. */
  minutes?: number
}

// Walking connectors on the dark route map — light slate, clearly not a line color
const WALK_SEGMENT_COLOR = '#9BA3BF'

/** Comfort tiers for the ride, ComfortBar vocabulary: 'path' is a shared use
 *  path with its own right-of-way, 'protected' is a physically separated
 *  on-street lane (not the same thing), 'bike_lane' is paint, 'shared_road'
 *  means no mapped bike infrastructure there. */
type ComfortRating = 'path' | 'protected' | 'bike_lane' | 'shared_road'

interface ComfortSegment {
  rating: ComfortRating
  distance_mi: number
  /** This stretch of the route, encoded — lets the map draw it in tier colors */
  polyline: string
  /** The street(s) this stretch rides, so a tapped leg can name the road
   *  instead of only its comfort tier. A stretch is a run of same-RATING
   *  samples, so it can cross streets — hence up to two, in travel order.
   *  Null on shared-road runs: those samples match no lane, and classifySample
   *  deliberately refuses to let them claim a street. */
  street: string | null
  /** Canonical keys of the streets named above. The bullet list joins on
   *  THESE, not on the display string — a stretch can span two streets
   *  ("Commercial Street → Atlantic Avenue") while a bullet names one, so
   *  matching on text would silently miss. */
  street_keys: string[]
  /** The ONE street row that claims this stretch's mileage, or null when no
   *  listed street covers enough of it. This is what the map highlight now
   *  matches on: every drawn stretch belongs to exactly one row (or to
   *  "Connecting stretches"), so tapping any row lights precisely the miles
   *  that row is counting. `street_keys` above still describes what the
   *  stretch RIDES, which is a different question and can name two roads. */
  street_key: string | null
}

interface StreetComfort {
  label: string
  rating: ComfortRating
  distance_mi: number
  /** Canonical key — what the map highlight matches segments against. */
  key: string
  /** The stated rating covers less than most of this street, so the label
   *  has to hedge: a street that is half painted and half protected was
   *  being announced as simply protected. */
  mixed: boolean
}

interface BikeComfort {
  rating: ComfortRating | 'mixed' | null
  segments: ComfortSegment[]
  /** Per-street rollup, in travel order — "what is Cambridge St like to ride?" */
  streets: StreetComfort[]
  /** Mileage no named street claimed. Derived so the rows plus this equal the
   *  total the bar prints; 0 when every stretch found an owner. */
  other_mi: number
  /** What that leftover is made of, largest tier first. */
  other_tiers: { rating: ComfortRating; distance_mi: number }[]
}

export interface ReachRow {
  id: string
  name: string
  lat: number
  lng: number
  distance_miles: number
  transit_minutes: number | null
  /** Total minutes on foot across the transit trip — the number people most
   *  underestimate, and the one Google leads with. */
  transit_walk_minutes: number | null
  /** Transit fare for the trip, when the agency publishes one. */
  transit_fare: { currency: string; amount: number } | null
  /** When the first bus or train of the trip leaves (ISO). Optional: rows
   *  cached before 2026-12-02 don't have it. */
  transit_departs_at?: string | null
  steps: ReachStep[]
  /** The transit trip as drawable colored polyline segments */
  transit_segments: ReachSegment[]
  bike_minutes: number
  /** false once Google's cycling router answered */
  bike_is_estimate: boolean
  /** Named bike corridors the ride actually follows, e.g. "Somerville Community Path" */
  bike_steps: ReachStep[]
  /** Google's cycling route, encoded — drawn when the row's bike view is opened */
  bike_polyline: string | null
  /** Comfort breakdown of the chosen route (null when no route/lane data) */
  bike_comfort: BikeComfort | null
  /** The quicker route the calm one beat, when they're genuinely different.
   *  Null when the calmest IS the quickest — no trade-off, nothing to choose. */
  bike_alt: {
    minutes: number
    polyline: string
    comfort: BikeComfort | null
  } | null
  /** Curated list only: minutes on Google's walking route, the same number
   *  the trip card shows (it was a straight-line guess, ~22 min where the
   *  card said 31). Null past LIST_WALK_MAX_MILES or when Google didn't
   *  answer; absent on planned trips, which carry the full `walk` instead. */
  walk_minutes?: number | null
}

/** The app's list shows a walk up to 40 minutes. A walking route is never
 *  shorter than the straight line, and 40 minutes at 80 m/min is 2 miles of
 *  straight line, so past that there's nothing to ask Google for. */
const LIST_WALK_MAX_MILES = 2

const cache = new Map<
  string,
  { data: { destinations: ReachRow[]; region: ReachRegionInfo | null }; expires: number }
>()

function haversineMiles(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
  return 3958.8 * 2 * Math.asin(Math.sqrt(a))
}

/** Next Monday 8:30 AM ET, ISO — matches the advisor's typical-commute anchor. */
function nextMonday830(): string {
  const now = new Date()
  const day = now.getUTCDay()
  const daysUntilMonday = day === 0 ? 1 : day === 1 ? 7 : 8 - day
  const monday = new Date(now)
  monday.setUTCDate(now.getUTCDate() + daysUntilMonday)
  monday.setUTCHours(12, 30, 0, 0) // 8:30 AM ET = 12:30 UTC
  return monday.toISOString()
}

/** Massport's GTFS names Logan Express routes by lot code ("BB"), which means
 *  nothing to a rider. Keep in step with Shift nearby-transit/shape.ts. */
const LOGAN_EXPRESS: Record<string, string> = {
  BB: 'Back Bay',
  BT: 'Braintree',
  FH: 'Framingham',
  RF: 'Framingham',
  WO: 'Woburn',
  DV: 'Danvers',
}

/** Google's vehicle type, when our name rules don't recognise the line. */
function routeTypeFromVehicle(type: string | undefined): number | null {
  switch (type) {
    case 'BUS': case 'INTERCITY_BUS': case 'TROLLEYBUS': case 'SHARE_TAXI': return 3
    case 'TRAM': case 'MONORAIL': case 'CABLE_CAR': case 'FUNICULAR': return 0
    case 'SUBWAY': case 'METRO_RAIL': return 1
    case 'RAIL': case 'HEAVY_RAIL': case 'COMMUTER_TRAIN': case 'HIGH_SPEED_TRAIN': case 'LONG_DISTANCE_TRAIN': return 2
    case 'FERRY': return 4
    default: return null
  }
}

/** Map a Google transit line to a colored chip, and what kind of vehicle it is. */
function toStep(line: GoogleTransitLine): ReachStep {
  const chip = toChip(line)
  if (chip.routeType == null) chip.routeType = routeTypeFromVehicle(line.vehicle?.type)
  return chip
}

function toChip(line: GoogleTransitLine): ReachStep {
  const name = line.name ?? ''
  const short = line.nameShort ?? ''

  // Google files Logan Express under agency "Logan Express" and the terminal
  // shuttles (22/33/55/66/88…) under "Massport" (checked 2026-10-08).
  if ((line.agencies ?? []).some((a) => /massport|logan express/i.test(a.name ?? ''))) {
    const lot = LOGAN_EXPRESS[short]
    // Massport's own route colors; its airport shuttles are numbered like
    // MBTA buses (there is an MBTA 55 too), so they must not wear MBTA yellow.
    if (lot) return { label: `Logan Express – ${lot}`, color: line.color || '#E0592A', textColor: '#fff', routeType: 3, shuttle: true }
    return { label: `Airport shuttle ${short || name}`.trim(), color: '#0E3475', textColor: '#fff', routeType: 3, shuttle: true }
  }

  if (name.startsWith('Green Line')) {
    const branch = name.replace('Green Line', '').trim()
    return { label: branch ? `Green ${branch}` : 'Green', color: '#00843D', textColor: '#fff', routeType: 0 }
  }
  if (name.startsWith('Red Line') || name.startsWith('Mattapan')) return { label: 'Red', color: '#DA291C', textColor: '#fff', routeType: 1 }
  if (name.startsWith('Orange Line')) return { label: 'Orange', color: '#ED8B00', textColor: '#fff', routeType: 1 }
  if (name.startsWith('Blue Line')) return { label: 'Blue', color: '#003DA5', textColor: '#fff', routeType: 1 }
  if (name.startsWith('Silver Line') || /^SL\d/.test(short)) return { label: short || 'Silver', color: '#7C878E', textColor: '#fff', routeType: 3 }
  if (/ Line$/.test(name)) return { label: name.replace(/ Line$/, ''), color: '#80276C', textColor: '#fff', routeType: 2 } // commuter rail
  if (/^\d+$|^CT\d/.test(short)) return { label: short, color: '#FFC72C', textColor: '#191A2E', routeType: 3 } // bus
  if (name.toLowerCase().includes('ferry') || short.startsWith('Boat')) return { label: 'Ferry', color: '#008EAA', textColor: '#fff', routeType: 4 }
  return { label: short || name || 'Transit', color: '#666666', textColor: '#fff' }
}

interface GoogleTransitLine {
  name?: string
  nameShort?: string
  color?: string
  agencies?: Array<{ name?: string }>
  vehicle?: { type?: string }
}

interface GoogleRoute {
  duration?: string
  legs?: { steps?: GoogleStep[] }[]
  travelAdvisory?: { transitFare?: { currencyCode?: string; units?: string; nanos?: number } }
}

interface GoogleStep {
  polyline?: { encodedPolyline?: string }
  staticDuration?: string
  travelMode?: string
  transitDetails?: {
    transitLine?: GoogleTransitLine
    stopDetails?: { departureStop?: { name?: string }; arrivalStop?: { name?: string }; departureTime?: string }
    headsign?: string
    stopCount?: number
  }
}

async function queryTransit(
  origin: { lat: number; lng: number },
  dest: { lat: number; lng: number },
  departureTime: string,
  /** Plan to arrive by this time (ISO) instead of leaving at departureTime:
   *  an event's start (Shift gate run 8, 2026-12-15). Google gets
   *  arrivalTime and never both; departureTime is then unused. */
  arriveBy?: string,
): Promise<{
  minutes: number
  steps: ReachStep[]
  segments: ReachSegment[]
  /** Total minutes on foot across the whole trip. */
  walkMinutes: number | null
  fare: { currency: string; amount: number } | null
  /** When the first bus or train leaves (ISO), so a late-night ask can tell
   *  "the next one is at 5 AM" from "leave now". */
  departsAt: string | null
} | null> {
  if (!GOOGLE_ROUTES_KEY) return null
  try {
    const resp = await fetch('https://routes.googleapis.com/directions/v2:computeRoutes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': GOOGLE_ROUTES_KEY,
        // stopDetails/headsign/stopCount ride the SAME call and the same SKU —
        // route-compare already requests exactly these fields. They're what
        // lets the chain say "change at Park Street" instead of just "→".
        'X-Goog-FieldMask': [
          'routes.duration',
          // Fare and per-step durations ride the SAME call and SKU —
          // route-compare has requested both from this API for months. They
          // are what let us say "$4.10" and "9 min walking", the two numbers
          // Google leads with and we were silent on.
          'routes.travelAdvisory.transitFare',
          'routes.legs.steps.staticDuration',
          'routes.legs.steps.travelMode',
          'routes.legs.steps.transitDetails.transitLine',
          'routes.legs.steps.transitDetails.stopDetails.departureStop',
          'routes.legs.steps.transitDetails.stopDetails.arrivalStop',
          'routes.legs.steps.transitDetails.stopDetails.departureTime',
          'routes.legs.steps.transitDetails.headsign',
          'routes.legs.steps.transitDetails.stopCount',
          'routes.legs.steps.polyline.encodedPolyline',
        ].join(','),
      },
      body: JSON.stringify({
        origin: { location: { latLng: { latitude: origin.lat, longitude: origin.lng } } },
        destination: { location: { latLng: { latitude: dest.lat, longitude: dest.lng } } },
        travelMode: 'TRANSIT',
        ...(arriveBy ? { arrivalTime: arriveBy } : { departureTime }),
        // Alternatives are the same request and SKU (Google's SKU list names no
        // price change for them); transit-choice picks among them.
        computeAlternativeRoutes: true,
      }),
      signal: AbortSignal.timeout(10000),
    })
    if (!resp.ok) return null
    const data = await resp.json()
    const routes: GoogleRoute[] = data.routes ?? []
    if (routes.length === 0) return null

    // The time a route is ridden at, for the fare pilot's end date and the
    // headway lookup: the asked departure, or with arriveBy the route's own
    // first bus or train (else the arrival less the trip).
    const rideTime = (departsAt: string | null, minutes: number): string =>
      !arriveBy ? departureTime : departsAt ?? new Date(new Date(arriveBy).getTime() - minutes * 60_000).toISOString()

    const parseRoute = (route: GoogleRoute) => {
      const minutes = Math.round(parseInt(route.duration?.replace('s', '') ?? '0') / 60)
      const allSteps: GoogleStep[] = (route.legs ?? []).flatMap((leg: { steps?: GoogleStep[] }) => leg.steps ?? [])

      // One pass builds both the chip chain and the drawable segments. Google
      // returns every walking turn as its own step — merge consecutive walks
      // into a single re-encoded polyline so the payload stays compact.
      const steps: ReachStep[] = []
      const segments: ReachSegment[] = []
      // Every transit leg's line, uncollapsed and uncapped — the fare rule needs
      // the agency, which the chips drop.
      const fareLines: GoogleTransitLine[] = []
      let walkBuf: [number, number][] = []
      let walkSecs = 0
      let totalWalkSecs = 0
      let departsAt: string | null = null
      const secs = (d?: string) => parseInt(d?.replace('s', '') ?? '0') || 0
      const flushWalk = () => {
        if (walkBuf.length >= 2) {
          segments.push({
            mode: 'walk',
            polyline: encodePolyline(walkBuf),
            color: WALK_SEGMENT_COLOR,
            label: null,
            minutes: Math.max(1, Math.round(walkSecs / 60)),
          })
        }
        walkBuf = []
        walkSecs = 0
      }
      for (const s of allSteps) {
        if (s.transitDetails) {
          const td = s.transitDetails
          fareLines.push(td.transitLine ?? {})
          departsAt ??= td.stopDetails?.departureTime ?? null
          const chip: ReachStep = {
            ...toStep(td.transitLine ?? {}),
            boardStop: td.stopDetails?.departureStop?.name,
            alightStop: td.stopDetails?.arrivalStop?.name,
            headsign: td.headsign,
            numStops: td.stopCount,
          }
          const prev = steps[steps.length - 1]
          // Collapse repeats in the chip chain (a transfer within the same
          // line) — but carry the later leg's alight stop forward, so the
          // chain still ends where the rider actually gets off.
          if (prev?.label !== chip.label) steps.push(chip)
          else prev.alightStop = chip.alightStop ?? prev.alightStop
          flushWalk()
          if (s.polyline?.encodedPolyline) {
            segments.push({
              mode: 'transit',
              polyline: s.polyline.encodedPolyline,
              color: chip.color,
              label: chip.label,
              minutes: Math.max(1, Math.round(secs(s.staticDuration) / 60)),
            })
          }
        } else {
          // Every walking turn is its own step; sum their durations across the
          // run so the merged segment carries the walk a rider actually feels.
          walkSecs += secs(s.staticDuration)
          totalWalkSecs += secs(s.staticDuration)
          if (s.polyline?.encodedPolyline) {
            const pts = decodePolyline(s.polyline.encodedPolyline)
            // Steps share their junction point — drop the duplicate
            const last = walkBuf[walkBuf.length - 1]
            if (last && pts.length && last[0] === pts[0][0] && last[1] === pts[0][1]) pts.shift()
            walkBuf.push(...pts)
          }
        }
      }
      flushWalk()

      // "$4.10" is one number and it's our whole argument — we were silent on
      // the cheapest thing about not driving.
      const f = route.travelAdvisory?.transitFare
      // Google adds MBTA legs up; during the transfer pilot a card or phone pays
      // only the highest single fare. Google also sometimes returns no fare.
      const pilotFare = mbtaPilotFare(fareLines, new Date(rideTime(departsAt, minutes)), {
        subwaySingle: PRICES.mbta.subwaySingle,
        busSingle: PRICES.mbta.busSingle,
        pilotEnds: PRICES.mbta.transferPilotEnds,
      })
      const fare = pilotFare !== null
        ? { currency: 'USD', amount: pilotFare }
        : f && f.units !== undefined
          ? { currency: f.currencyCode ?? 'USD', amount: Number(f.units) + (f.nanos ?? 0) / 1e9 }
          : null

      return {
        minutes,
        steps: steps.slice(0, 4),
        segments,
        walkMinutes: totalWalkSecs > 0 ? Math.max(1, Math.round(totalWalkSecs / 60)) : null,
        fare,
        fareLines,
        departsAt,
      }
    }

    // Google's first route isn't always the one to show a newcomer (see
    // lib/nearby/transit-choice): shortlist the near-fastest routes that cost
    // no more than Google's pick, then prefer more frequent service. MBTA
    // headways are looked up only when there is a choice to make.
    const parsed = routes.map(parseRoute)
    const candidates = parsed.map((r) => ({ minutes: r.minutes, walkMinutes: r.walkMinutes ?? 0, fare: r.fare?.amount ?? null }))
    const shortlist = transitShortlist(candidates, PRICES.mbta.subwaySingle)
    const worstHeadway: (number | null)[] = []
    if (shortlist.length > 1) {
      await Promise.all(shortlist.map(async (i) => {
        const ids = parsed[i].fareLines.map(mbtaRouteId)
        if (ids.length === 0 || ids.some((id) => id === null)) { worstHeadway[i] = null; return }
        const at = rideTime(parsed[i].departsAt, parsed[i].minutes)
        const hs = await Promise.all((ids as string[]).map((id) => getPeakHeadway(id, at)))
        worstHeadway[i] = hs.some((h) => h === null) ? null : Math.max(...(hs as number[]))
      }))
    }
    const pick = chooseTransitRoute(candidates, shortlist, worstHeadway)
    const c = parsed[pick === -1 ? 0 : pick]
    return { minutes: c.minutes, steps: c.steps, segments: c.segments, walkMinutes: c.walkMinutes, fare: c.fare, departsAt: c.departsAt }
  } catch {
    return null
  }
}

/** Google's cycling routes INCLUDING alternates — the comfort scorer picks
 *  among them, so beginners get the most comfortable reasonable route, not
 *  just the fastest. Same request/SKU as before; alternates are free. */
async function queryBikeRoutes(
  origin: { lat: number; lng: number },
  dest: { lat: number; lng: number },
  /** Force the route through this point without stopping there. */
  via?: { lat: number; lng: number },
): Promise<{ minutes: number; encodedPolyline: string | null }[]> {
  if (!GOOGLE_ROUTES_KEY) return []
  try {
    const resp = await fetch('https://routes.googleapis.com/directions/v2:computeRoutes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': GOOGLE_ROUTES_KEY,
        'X-Goog-FieldMask': 'routes.duration,routes.polyline.encodedPolyline',
      },
      body: JSON.stringify({
        origin: { location: { latLng: { latitude: origin.lat, longitude: origin.lng } } },
        destination: { location: { latLng: { latitude: dest.lat, longitude: dest.lng } } },
        travelMode: 'BICYCLE',
        computeAlternativeRoutes: true,
        // `via` is a pass-through, not a stop — Routes v2's equivalent of the
        // legacy API's via: waypoint the ride planner uses for the same job.
        ...(via
          ? { intermediates: [{ location: { latLng: { latitude: via.lat, longitude: via.lng } }, via: true }] }
          : {}),
      }),
      signal: AbortSignal.timeout(10000),
    })
    if (!resp.ok) return []
    const data = await resp.json()
    return ((data.routes ?? []) as { duration?: string; polyline?: { encodedPolyline?: string } }[]).map(r => ({
      minutes: Math.round(parseInt(r.duration?.replace('s', '') ?? '0') / 60),
      encodedPolyline: r.polyline?.encodedPolyline ?? null,
    }))
  } catch {
    return []
  }
}

/** Google's walking route, for the Shift assistant's trip card when someone
 *  asks about walking (or the walk is short enough to be worth showing).
 *  One route, no alternates: walking has no comfort tiers to choose among. */
export async function queryWalkRoute(
  origin: { lat: number; lng: number },
  dest: { lat: number; lng: number },
): Promise<{ minutes: number; miles: number; encodedPolyline: string | null } | null> {
  if (!GOOGLE_ROUTES_KEY) return null
  try {
    const resp = await fetch('https://routes.googleapis.com/directions/v2:computeRoutes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': GOOGLE_ROUTES_KEY,
        'X-Goog-FieldMask': 'routes.duration,routes.distanceMeters,routes.polyline.encodedPolyline',
      },
      body: JSON.stringify({
        origin: { location: { latLng: { latitude: origin.lat, longitude: origin.lng } } },
        destination: { location: { latLng: { latitude: dest.lat, longitude: dest.lng } } },
        travelMode: 'WALK',
      }),
      signal: AbortSignal.timeout(10000),
    })
    if (!resp.ok) return null
    const data = await resp.json()
    const r = (data.routes ?? [])[0] as { duration?: string; distanceMeters?: number; polyline?: { encodedPolyline?: string } } | undefined
    if (!r?.duration) return null
    return {
      minutes: Math.max(1, Math.round(parseInt(r.duration.replace('s', '')) / 60)),
      miles: Math.round(((r.distanceMeters ?? 0) / 1609.34) * 10) / 10,
      encodedPolyline: r.polyline?.encodedPolyline ?? null,
    }
  } catch {
    return null
  }
}

/**
 * The drive, as a reference row in the trip answer (Keith 2026-11-12: show
 * it plainly; leaving it out reads as hiding something). Time with traffic at
 * the moment they'd leave, never a route: we hand nobody driving directions.
 */
export async function queryDriveRoute(
  origin: { lat: number; lng: number },
  dest: { lat: number; lng: number },
  departAt?: string,
): Promise<{ minutes: number; miles: number } | null> {
  if (!GOOGLE_ROUTES_KEY) return null
  try {
    const resp = await fetch('https://routes.googleapis.com/directions/v2:computeRoutes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': GOOGLE_ROUTES_KEY,
        'X-Goog-FieldMask': 'routes.duration,routes.distanceMeters',
      },
      body: JSON.stringify({
        origin: { location: { latLng: { latitude: origin.lat, longitude: origin.lng } } },
        destination: { location: { latLng: { latitude: dest.lat, longitude: dest.lng } } },
        travelMode: 'DRIVE',
        routingPreference: 'TRAFFIC_AWARE',
        ...(departAt && new Date(departAt).getTime() > Date.now() ? { departureTime: departAt } : {}),
      }),
      signal: AbortSignal.timeout(10000),
    })
    if (!resp.ok) return null
    const data = await resp.json()
    const r = (data.routes ?? [])[0] as { duration?: string; distanceMeters?: number } | undefined
    if (!r?.duration) return null
    return {
      minutes: Math.max(1, Math.round(parseInt(r.duration.replace('s', '')) / 60)),
      miles: Math.round(((r.distanceMeters ?? 0) / 1609.34) * 10) / 10,
    }
  } catch {
    return null
  }
}

/**
 * Manufacture a genuinely different, calmer alternate.
 *
 * Google's three alternates usually share a corridor — they differ by a block
 * here and there, so "choosing the calmest" can mean choosing between three
 * versions of the same unprotected road while a path runs half a mile away.
 * The ride planner solved this by forcing a route through a bike facility no
 * candidate touched; this is the same trick against the lane index we already
 * have in memory, so it needs no new data source, only the extra call.
 *
 * Reserved for destinations someone actually typed. The curated list builds a
 * row per destination per region, and paying two more Google calls each for
 * places nobody asked about is not worth it.
 */
const INJECT_MAX_CALLS = 2
/** How far off the direct line a facility can sit and still be worth a detour. */
const INJECT_CORRIDOR_MILES = 0.7
/** A facility this close to an existing route is already being ridden. */
const INJECT_COVERED_METERS = 60

async function injectCorridorRoutes(
  origin: { lat: number; lng: number },
  dest: { lat: number; lng: number },
  laneIndex: LaneVertex[],
  existing: { minutes: number; encodedPolyline: string | null }[],
): Promise<{ minutes: number; encodedPolyline: string | null }[]> {
  const drawn = existing.map(r => r.encodedPolyline).filter((p): p is string => !!p).map(decodePolyline)
  if (drawn.length === 0) return []

  const near = (lat: number, lng: number, meters: number) =>
    drawn.some(path =>
      path.some(p =>
        Math.abs(p[0] - lat) <= 0.001 &&
        Math.abs(p[1] - lng) <= 0.0013 &&
        haversineMeters(p[0], p[1], lat, lng) <= meters))

  // Facilities worth a detour: separated ones, roughly between the endpoints,
  // and not already on a candidate route.
  const spanLat = [Math.min(origin.lat, dest.lat), Math.max(origin.lat, dest.lat)]
  const spanLng = [Math.min(origin.lng, dest.lng), Math.max(origin.lng, dest.lng)]
  const pad = INJECT_CORRIDOR_MILES / 69
  const candidates = laneIndex.filter(v =>
    (v.quality === 'path' || v.quality === 'protected') &&
    v.lat >= spanLat[0] - pad && v.lat <= spanLat[1] + pad &&
    v.lng >= spanLng[0] - pad * 1.35 && v.lng <= spanLng[1] + pad * 1.35 &&
    !near(v.lat, v.lng, INJECT_COVERED_METERS))
  if (candidates.length === 0) return []

  // Cluster coarsely and prefer the biggest — a long uncovered facility beats
  // an isolated fragment. The via point is a REAL vertex, never a cluster
  // average: averaging a curved corridor lands off the path, and Google's via
  // then snaps back to the road we already had.
  const buckets = new Map<string, LaneVertex[]>()
  for (const v of candidates) {
    const key = `${Math.round(v.lat * 200)},${Math.round(v.lng * 200)}`
    const b = buckets.get(key)
    if (b) b.push(v)
    else buckets.set(key, [v])
  }
  const picks = [...buckets.values()]
    .sort((a, b) => b.length - a.length)
    .slice(0, INJECT_MAX_CALLS)
    .map(b => b[Math.floor(b.length / 2)])

  const results = await Promise.all(picks.map(v => queryBikeRoutes(origin, dest, { lat: v.lat, lng: v.lng })))
  return results.flat()
}

/* ── Match a bike route against the lane network ── */

/** One lane vertex — named or not — with its infrastructure quality. Named
 *  vertices power the corridor chips and street labels; every vertex powers
 *  the comfort tiers. */
interface LaneVertex {
  lat: number
  lng: number
  key: string | null
  display: string | null
  quality: 'path' | 'protected' | 'painted'
}

function buildLaneIndex(network: BikeNetworkResponse): LaneVertex[] {
  const index: LaneVertex[] = []
  for (const f of network.geojson.features) {
    const name = f.properties.name?.trim()
    // Canonical key folds the sources' spelling variants into one street
    const key = name ? canonicalStreetKey(name) || null : null
    const quality = (['path', 'protected', 'painted'].includes(f.properties.quality)
      ? f.properties.quality
      : 'painted') as LaneVertex['quality']
    for (const [x, y] of f.geometry.coordinates) {
      index.push({ lat: y, lng: x, key, display: key ? name! : null, quality })
    }
  }
  return index
}

/**
 * The lane vertices near a point: the 3 x 3 grid cells around it, so every
 * vertex within one cell (~110 m north-south, ~107 m east-west) is included.
 * A superset of both prefilters below (classifySample's 0.001 deg / 0.0012
 * deg, matchBikeCorridors' tighter one), which still decide.
 *
 * The index now spans the whole ride, several 3-mile lane maps' worth (100k+
 * vertices), and every route is sampled every ~120 m: a straight scan of the
 * index per sample is billions of comparisons for a region's curated list.
 */
const GRID_CELL_LAT = 0.001
const GRID_CELL_LNG = 0.0013
const laneGrids = new WeakMap<LaneVertex[], Map<string, LaneVertex[]>>()

function nearbyVertices(index: LaneVertex[], lat: number, lng: number): LaneVertex[] {
  let grid = laneGrids.get(index)
  if (!grid) {
    grid = new Map()
    for (const v of index) {
      const key = `${Math.floor(v.lat / GRID_CELL_LAT)},${Math.floor(v.lng / GRID_CELL_LNG)}`
      const cell = grid.get(key)
      if (cell) cell.push(v)
      else grid.set(key, [v])
    }
    laneGrids.set(index, grid)
  }
  const r = Math.floor(lat / GRID_CELL_LAT)
  const c = Math.floor(lng / GRID_CELL_LNG)
  const out: LaneVertex[] = []
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      const cell = grid.get(`${r + dr},${c + dc}`)
      if (cell) for (const v of cell) out.push(v)
    }
  }
  return out
}

const SAMPLE_STEP_METERS = 240 // ~0.15 mi
const MATCH_RADIUS_METERS = 40
const MIN_COVERAGE = 0.15

/** Named corridors the ride follows, ranked by how much of it they carry.
 *  Samples beyond the loaded network radius simply won't match — the chips
 *  describe the corridors you'd START on, which is the orientation question. */
function matchBikeCorridors(encodedPolyline: string, index: LaneVertex[]): ReachStep[] {
  if (index.length === 0) return []
  const path = decodePolyline(encodedPolyline)
  if (path.length < 2) return []

  // Sample the route every ~SAMPLE_STEP_METERS of cumulative distance
  const samples: [number, number][] = [path[0]]
  let sinceLast = 0
  for (let i = 1; i < path.length; i++) {
    sinceLast += haversineMeters(path[i - 1][0], path[i - 1][1], path[i][0], path[i][1])
    if (sinceLast >= SAMPLE_STEP_METERS) {
      samples.push(path[i])
      sinceLast = 0
    }
  }

  const hits = new Map<string, { variants: Map<string, number>; count: number; separated: number; firstIdx: number }>()
  for (let s = 0; s < samples.length; s++) {
    const [slat, slng] = samples[s]
    let best: LaneVertex | null = null
    let bestD = MATCH_RADIUS_METERS
    for (const v of nearbyVertices(index, slat, slng)) {
      if (!v.key) continue
      // Cheap prefilter (~0.0006° ≈ 60 m) before the exact distance
      if (Math.abs(v.lat - slat) > 0.0006 || Math.abs(v.lng - slng) > 0.0008) continue
      const d = haversineMeters(slat, slng, v.lat, v.lng)
      if (d < bestD) { bestD = d; best = v }
    }
    if (!best?.key || !best.display) continue
    const h = hits.get(best.key) ?? { variants: new Map(), count: 0, separated: 0, firstIdx: s }
    h.variants.set(best.display, (h.variants.get(best.display) ?? 0) + 1)
    h.count++
    if (best.quality !== 'painted') h.separated++
    hits.set(best.key, h)
  }

  // Top corridors by coverage, then presented in TRAVEL ORDER — the chip
  // chain reads as the actual journey, first leg first
  return [...hits.values()]
    .filter(h => h.count / samples.length >= MIN_COVERAGE)
    .sort((a, b) => b.count - a.count)
    .slice(0, 3)
    .sort((a, b) => a.firstIdx - b.firstIdx)
    .map(h => {
      const protectedDominant = h.separated / h.count >= 0.5
      return {
        label: displayStreetName(h.variants),
        color: protectedDominant ? '#BAF14D' : '#7FB5FF',
        textColor: '#191A2E',
      }
    })
}

/* ── Comfort scoring: classify the route every ~120 m against the lane
      network, merge same-tier runs into drawable segments, and roll up a
      per-street picture. All in-process on data already fetched. ── */

const COMFORT_SAMPLE_METERS = 120
const QUALITY_RANK: Record<LaneVertex['quality'], number> = { path: 3, protected: 2, painted: 1 }

// How much longer a route may be and still win on comfort: beginners get the
// most comfortable route within a modest time envelope, never a huge detour.
const COMFORT_EXTRA_MIN = 5
const COMFORT_EXTRA_RATIO = 1.25

/** A named lane this far out can still NAME a sample (not rate it) — the
 *  rated lane may be an anonymous row whose named twin is across a wide
 *  street. Keeps the per-street list covering what the route actually rides. */
const NAME_FALLBACK_RADIUS_METERS = 80

function classifySample(
  slat: number,
  slng: number,
  index: LaneVertex[],
): { rating: ComfortRating; streetKey: string | null; streetDisplay: string | null } {
  let streetKey: string | null = null
  let streetDisplay: string | null = null
  let streetD = MATCH_RADIUS_METERS
  let farKey: string | null = null
  let farDisplay: string | null = null
  let farD = NAME_FALLBACK_RADIUS_METERS
  // Collect every nearby vertex first: the rating has to be decided AFTER we
  // know which street we're on, not while we're still finding out.
  const nearby: LaneVertex[] = []
  for (const v of nearbyVertices(index, slat, slng)) {
    if (Math.abs(v.lat - slat) > 0.001 || Math.abs(v.lng - slng) > 0.0012) continue
    const d = haversineMeters(slat, slng, v.lat, v.lng)
    if (v.key && d < farD) { farD = d; farKey = v.key; farDisplay = v.display }
    if (d >= MATCH_RADIUS_METERS) continue
    nearby.push(v)
    if (v.key && d < streetD) { streetD = d; streetKey = v.key; streetDisplay = v.display }
  }

  /**
   * Best infrastructure ON THE STREET WE MATCHED — not the best of anything
   * within 40 m.
   *
   * "Take the best present" was there to reconcile the SAME facility being
   * mapped twice with different qualities (MAPC vs MassDOT vs OSM). But
   * unscoped it borrowed a neighbour's protection: John F. Fitzgerald Surface
   * Road is mapped painted and only painted, yet Commercial St and North
   * Market St run protected within 40 m of it, so the route came back
   * claiming 0.4 mi of protected lane on a road that has none. Telling a
   * nervous rider that paint is a barrier is the one direction this must
   * never round.
   *
   * Unnamed vertices still count: a shared-use path often carries no street
   * name, and it's the same facility we're riding.
   */
  let bestQ = 0
  for (const v of nearby) {
    if (streetKey && v.key && v.key !== streetKey) continue
    const q = QUALITY_RANK[v.quality]
    if (q > bestQ) bestQ = q
  }
  const rating: ComfortRating =
    bestQ >= 3 ? 'path' : bestQ === 2 ? 'protected' : bestQ === 1 ? 'bike_lane' : 'shared_road'
  // Only rated samples borrow the wider name — a shared-road stretch with no
  // lane at all shouldn't claim a street it isn't riding infrastructure on
  if (!streetKey && bestQ > 0) return { rating, streetKey: farKey, streetDisplay: farDisplay }
  return { rating, streetKey, streetDisplay }
}

/** Comfort breakdown + a 0–1 score for route ranking (protected counts full,
 *  paint counts half, shared road counts nothing). */
function scoreBikeComfort(
  encodedPolyline: string,
  index: LaneVertex[],
): { comfort: BikeComfort; score: number } | null {
  const path = decodePolyline(encodedPolyline)
  if (path.length < 2) return null

  const cum: number[] = [0]
  for (let i = 1; i < path.length; i++) {
    cum.push(cum[i - 1] + haversineMeters(path[i - 1][0], path[i - 1][1], path[i][0], path[i][1]))
  }
  const totalM = cum[cum.length - 1]
  if (totalM <= 0) return null

  // One classified sample every ~COMFORT_SAMPLE_METERS, pinned to path indices
  const samples: { idx: number; rating: ComfortRating; streetKey: string | null; streetDisplay: string | null }[] = []
  let nextAt = 0
  for (let i = 0; i < path.length; i++) {
    if (cum[i] >= nextAt) {
      samples.push({ idx: i, ...classifySample(path[i][0], path[i][1], index) })
      nextAt = cum[i] + COMFORT_SAMPLE_METERS
    }
  }
  if (samples.length === 0) return null

  /** Meters this sample covers, up to the next sample (or the path's end). */
  const sampleMeters = (s: number): number => {
    const startIdx = samples[s].idx
    const endIdx = s + 1 < samples.length ? samples[s + 1].idx : path.length - 1
    return Math.max(0, cum[endIdx] - cum[startIdx])
  }

  /**
   * Carry a street name across a hole in the lane data.
   *
   * The classifier only names a sample it can tie to a mapped facility. Real
   * streets have gaps — a block with no lane drawn on it, mid-street — and
   * every one of those blocks used to fall out of the per-street list into an
   * anonymous "Connecting stretches" bucket, which on many routes grew to
   * half the ride. When the named samples either side of a gap are the SAME
   * street, the gap is that street.
   *
   * Only the NAME carries. The tier is untouched: a block with no lane still
   * reads shared road, it just stops being anonymous. Bounded so a long
   * excursion that happens to leave and rejoin one street can't be swallowed.
   */
  const MAX_NAME_GAP_SAMPLES = 3
  for (let s = 0; s < samples.length; s++) {
    if (samples[s].streetKey) continue
    let prev = s - 1
    while (prev >= 0 && !samples[prev].streetKey) prev--
    let next = s + 1
    while (next < samples.length && !samples[next].streetKey) next++
    if (prev < 0 || next >= samples.length) continue
    if (next - prev - 1 > MAX_NAME_GAP_SAMPLES) continue
    if (samples[prev].streetKey !== samples[next].streetKey) continue
    samples[s].streetKey = samples[prev].streetKey
    samples[s].streetDisplay = samples[prev].streetDisplay
  }

  // One path, one row (Keith 2026-11-23): the sources call the end of the
  // Somerville Community Path just "Community Path", which listed it twice.
  // A short path name takes the fuller one this route also rides.
  const keyCount = new Map<string, number>()
  for (const s of samples) if (s.streetKey) keyCount.set(s.streetKey, (keyCount.get(s.streetKey) ?? 0) + 1)
  const fuller = fullPathKeys(keyCount.keys(), k => keyCount.get(k) ?? 0)
  if (fuller.size > 0) {
    const displayOf = new Map<string, string>()
    for (const s of samples) if (s.streetKey && s.streetDisplay && !displayOf.has(s.streetKey)) displayOf.set(s.streetKey, s.streetDisplay)
    for (const s of samples) {
      const to = s.streetKey ? fuller.get(s.streetKey) : undefined
      if (to) {
        s.streetKey = to
        s.streetDisplay = displayOf.get(to) ?? s.streetDisplay
      }
    }
  }

  /** Name a run of samples: the streets carrying a real share of it, in
   *  travel order. A quarter of the run is the bar — below that a street is
   *  a passing block, not what you'd say you rode. */
  const RUN_NAME_MIN_SHARE = 0.25
  const runStreetName = (
    from: number,
    to: number,
    runMeters: number,
  ): { name: string | null; keys: string[] } => {
    if (runMeters <= 0) return { name: null, keys: [] }
    const byKey = new Map<string, { key: string; variants: Map<string, number>; meters: number; firstAt: number }>()
    for (let s = from; s < to; s++) {
      const key = samples[s].streetKey
      const display = samples[s].streetDisplay
      if (!key || !display) continue
      const st = byKey.get(key) ?? { key, variants: new Map<string, number>(), meters: 0, firstAt: s }
      st.variants.set(display, (st.variants.get(display) ?? 0) + 1)
      st.meters += sampleMeters(s)
      byKey.set(key, st)
    }
    const named = [...byKey.values()]
      .filter(st => st.meters / runMeters >= RUN_NAME_MIN_SHARE)
      .sort((a, b) => b.meters - a.meters)
      .slice(0, 2)
      .sort((a, b) => a.firstAt - b.firstAt)
    if (named.length === 0) return { name: null, keys: [] }
    return {
      name: named.map(st => displayStreetName(st.variants)).join(' → '),
      keys: named.map(st => st.key),
    }
  }

  // Same-tier runs become drawable segments (geometry sliced from the path).
  // Each one remembers the samples it came from: the rollup below hands every
  // segment to a street, and it can only do that if it can look back at what
  // the segment was riding on.
  const segments: ComfortSegment[] = []
  const segRuns: { from: number; to: number; meters: number }[] = []
  let runStart = 0
  for (let s = 1; s <= samples.length; s++) {
    if (s < samples.length && samples[s].rating === samples[runStart].rating) continue
    const startIdx = samples[runStart].idx
    const endIdx = s < samples.length ? samples[s].idx : path.length - 1
    const meters = cum[endIdx] - cum[startIdx]
    if (endIdx > startIdx && meters > 0) {
      segments.push({
        rating: samples[runStart].rating,
        distance_mi: Math.round((meters / 1609.34) * 100) / 100,
        polyline: encodePolyline(path.slice(startIdx, endIdx + 1)),
        street_key: null,
        ...(() => {
          const named = runStreetName(runStart, s, meters)
          return { street: named.name, street_keys: named.keys }
        })(),
      })
      segRuns.push({ from: runStart, to: s, meters })
    }
    runStart = s
  }

  // Per-street rollup, in two passes.
  //
  // Pass one decides WHICH streets are worth naming, by the meters their
  // samples cover. Pass two hands every DRAWN SEGMENT to one of them, or to
  // nobody. That second pass is the point: a row's mileage is now the mileage
  // of the stretches it lights on the map, and "Connecting stretches" is the
  // set of segments no row claimed — not a subtraction with no geometry
  // behind it, which is why it could never be highlighted or explained.
  const byStreet = new Map<string, { variants: Map<string, number>; meters: number }>()
  const meterByRating: Record<ComfortRating, number> = { path: 0, protected: 0, bike_lane: 0, shared_road: 0 }
  for (let s = 0; s < samples.length; s++) {
    const meters = sampleMeters(s)
    if (meters <= 0) continue
    meterByRating[samples[s].rating] += meters
    const key = samples[s].streetKey
    const display = samples[s].streetDisplay
    if (!key || !display) continue
    const st = byStreet.get(key) ?? { variants: new Map<string, number>(), meters: 0 }
    st.variants.set(display, (st.variants.get(display) ?? 0) + 1)
    st.meters += meters
    byStreet.set(key, st)
  }

  /** Ten, not six. The seventh street of a real ride isn't noise, and every
   *  mile it held used to vanish into the remainder with no explanation. */
  const MAX_STREETS = 10
  /** And a block IS worth naming — at 0.1 mi the bar was dropping whole
   *  cross-streets into the anonymous bucket. */
  const MIN_STREET_MI = 0.05
  const candidates = new Map(
    [...byStreet.entries()]
      .filter(([, st]) => st.meters / 1609.34 >= MIN_STREET_MI)
      .sort((a, b) => b[1].meters - a[1].meters)
      .slice(0, MAX_STREETS),
  )

  /** A segment belongs to the listed street covering most of it. Below this
   *  share it belongs to nobody — the same bar runStreetName uses, for the
   *  same reason: a passing block isn't what you'd say you rode. */
  const OWNER_MIN_SHARE = 0.25
  const zeroMeters = (): Record<ComfortRating, number> =>
    ({ path: 0, protected: 0, bike_lane: 0, shared_road: 0 })
  const owned = new Map<string, { meters: Record<ComfortRating, number>; firstIdx: number }>()
  const otherByRating = zeroMeters()
  let otherMeters = 0
  for (let i = 0; i < segments.length; i++) {
    const run = segRuns[i]
    const tally = new Map<string, number>()
    for (let s = run.from; s < run.to; s++) {
      const key = samples[s].streetKey
      if (key && candidates.has(key)) tally.set(key, (tally.get(key) ?? 0) + sampleMeters(s))
    }
    const best = [...tally.entries()].sort((a, b) => b[1] - a[1])[0]
    const owner = best && run.meters > 0 && best[1] / run.meters >= OWNER_MIN_SHARE ? best[0] : null
    segments[i].street_key = owner
    if (owner) {
      const o = owned.get(owner) ?? { meters: zeroMeters(), firstIdx: run.from }
      o.meters[segments[i].rating] += run.meters
      owned.set(owner, o)
    } else {
      otherByRating[segments[i].rating] += run.meters
      otherMeters += run.meters
    }
  }

  /** Below this share, the dominant tier isn't the whole story and the label
   *  says "mostly". Half-painted, half-protected was reading as protected. */
  const DOMINANT_SHARE = 0.8
  const mi1 = (meters: number) => Math.round((meters / 1609.34) * 10) / 10
  const streets: StreetComfort[] = [...owned.entries()]
    .map(([key, o]) => {
      const entries = (Object.entries(o.meters) as [ComfortRating, number][]).sort((a, b) => b[1] - a[1])
      const streetM = entries.reduce((a, [, m]) => a + m, 0)
      return {
        label: displayStreetName(byStreet.get(key)!.variants),
        rating: entries[0][0],
        distance_mi: mi1(streetM),
        key,
        mixed: streetM > 0 && entries[0][1] / streetM < DOMINANT_SHARE,
        firstIdx: o.firstIdx,
      }
    })
    .filter(st => st.distance_mi > 0)
    // Presented in TRAVEL ORDER — the list reads start-of-ride first, matching
    // the map
    .sort((a, b) => a.firstIdx - b.firstIdx)
    .map(({ label, rating, distance_mi, key, mixed }) => ({ label, rating, distance_mi, key, mixed }))

  // The remainder is derived from the total the BAR shows (its own sum of the
  // rounded segment miles), so the rows and the header agree on screen — the
  // rounding drift that used to hide in this number now has nowhere to go.
  const barTotalMi = Math.round(segments.reduce((a, seg) => a + seg.distance_mi, 0) * 10) / 10
  const listedMi = Math.round(streets.reduce((a, st) => a + st.distance_mi, 0) * 10) / 10
  const otherMi = otherMeters > 0 ? Math.max(0, Math.round((barTotalMi - listedMi) * 10) / 10) : 0

  // What the unclaimed stretches actually are — "0.8 mi shared road · 0.4 mi
  // painted" says more than a bare number, before anyone taps anything. The
  // largest tier absorbs the rounding so the parts sum to the whole.
  const otherTiers = (Object.entries(otherByRating) as [ComfortRating, number][])
    .filter(([, m]) => m > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([r, m]) => ({ rating: r, distance_mi: mi1(m) }))
    .filter(t => t.distance_mi > 0)
  if (otherTiers.length > 0) {
    const drift = Math.round((otherMi - otherTiers.reduce((a, t) => a + t.distance_mi, 0)) * 10) / 10
    otherTiers[0].distance_mi = Math.round((otherTiers[0].distance_mi + drift) * 10) / 10
  }

  const rating: BikeComfort['rating'] =
    meterByRating.path / totalM >= 0.8 ? 'path'
      : (meterByRating.path + meterByRating.protected) / totalM >= 0.8 ? 'protected'
      : meterByRating.bike_lane / totalM >= 0.8 ? 'bike_lane'
      : meterByRating.shared_road / totalM >= 0.8 ? 'shared_road'
      : 'mixed'

  return {
    comfort: {
      rating,
      segments,
      streets,
      other_mi: otherMi,
      other_tiers: otherMi > 0 ? otherTiers.filter(t => t.distance_mi > 0) : [],
    },
    score: (meterByRating.path + meterByRating.protected + 0.5 * meterByRating.bike_lane) / totalM,
  }
}

/** The route beginners should see: the most comfortable one within the time
 *  envelope (fastest + 5 min, or fastest × 1.25, whichever is looser). */
/** Two routes down the same streets are not a choice. Sample one and ask how
 *  much of it lands on the other — the ride planner's selectDiverseRoutes
 *  makes the same call with the same two numbers, and for the same reason:
 *  80 ft is tight enough that a genuinely different parallel street still
 *  reads as different. */
const SAME_PLACE_METERS = 24
const MAX_OVERLAP = 0.75

function routesOverlap(a: string, b: string): boolean {
  const pa = decodePolyline(a)
  const pb = decodePolyline(b)
  if (pa.length === 0 || pb.length === 0) return true
  const step = Math.max(1, Math.floor(pa.length / 40))
  let sampled = 0
  let near = 0
  for (let i = 0; i < pa.length; i += step) {
    sampled++
    for (const q of pb) {
      if (Math.abs(q[0] - pa[i][0]) > 0.0005 || Math.abs(q[1] - pa[i][1]) > 0.0006) continue
      if (haversineMeters(pa[i][0], pa[i][1], q[0], q[1]) <= SAME_PLACE_METERS) { near++; break }
    }
  }
  return sampled === 0 || near / sampled > MAX_OVERLAP
}

/** How close a route passes a crash cluster to count as passing through it —
 *  the ride planner's 0.0284 mi, in meters. */
const CRASH_NEAR_METERS = 46
/**
 * Two routes whose protected share is within this of each other are, for
 * ranking purposes, the same ride — and then the crash clusters decide.
 *
 * Subtracting a penalty from the comfort score doesn't work, and measuring
 * showed why: tuned low enough to be a tie-breaker it changed nothing at all,
 * and tuned high enough to matter it started recommending routes that were
 * both slower AND less protected than the one it passed over. Six minutes
 * longer on less protection, under a card labelled "Calmest", is just a lie.
 *
 * Banding keeps the promise instead of balancing against it: clusters can
 * only ever separate routes that comfort couldn't. In seven of nine sets I
 * measured, the calmest route already passed fewer clusters than the runner-
 * up — separated infrastructure tends to get built where people were getting
 * hurt — so this decides the minority of cases where the two disagree.
 */
const COMFORT_TIE_BAND = 0.05

/** The smallest comfort difference we state, or trade minutes for. Kendall/MIT
 *  from Union Square set this bar: the two routes came back at the same 14
 *  minutes and within a point of each other on protection. */
const MIN_COMFORT_GAP = 0.08

/** How many mapped crash clusters this route passes. */
function crashCount(encodedPolyline: string, clusters: CrashCluster[]): number {
  if (clusters.length === 0) return 0
  const path = decodePolyline(encodedPolyline)
  if (path.length === 0) return 0
  // Every ~5th vertex is plenty at a 46 m test radius, and keeps this linear
  // in clusters rather than in polyline detail.
  const step = Math.max(1, Math.floor(path.length / 200))
  let hits = 0
  for (const c of clusters) {
    for (let i = 0; i < path.length; i += step) {
      if (Math.abs(path[i][0] - c.lat) > 0.0008 || Math.abs(path[i][1] - c.lng) > 0.001) continue
      if (haversineMeters(path[i][0], path[i][1], c.lat, c.lng) <= CRASH_NEAR_METERS) { hits++; break }
    }
  }
  return hits
}

type ScoredRoute = {
  minutes: number
  encodedPolyline: string
  scored: { comfort: BikeComfort; score: number } | null
  /** Mapped crash clusters this route passes — the tie-breaker. */
  crashes: number
}

/**
 * The calmest route within the time envelope — and, when it cost the rider
 * something, the fast one it beat.
 *
 * We have always fetched Google's alternates and scored all of them, then
 * served exactly one and said nothing. That silently makes a trade-off on
 * someone's behalf: a nervous rider gets a detour they didn't ask for, and a
 * rider in a hurry never learns a quicker line exists. Returning both lets
 * the surface show the choice instead of hiding it. Still one API call.
 */
function chooseBikeRoute(
  routes: { minutes: number; encodedPolyline: string | null }[],
  index: LaneVertex[],
  clusters: CrashCluster[] = [],
): { primary: ScoredRoute; alt: ScoredRoute | null } | null {
  const drawable = routes.filter((r): r is { minutes: number; encodedPolyline: string } => !!r.encodedPolyline)
  if (drawable.length === 0) return null
  // Ranked on comfort minus the crash clusters the route passes. Protection
  // is what a lane HAS; a cluster is what has already happened there, and two
  // routes with the same paint aren't the same ride if one of them threads a
  // junction people keep getting hit at.
  const scored: ScoredRoute[] = drawable.map(r => ({
    ...r,
    scored: scoreBikeComfort(r.encodedPolyline, index),
    crashes: crashCount(r.encodedPolyline, clusters),
  }))
  /** Comfort, coarsened — routes inside one band are treated as equal so the
   *  cluster count can speak. */
  const band = (r: ScoredRoute) => Math.floor((r.scored?.score ?? 0) / COMFORT_TIE_BAND)
  const fastest = Math.min(...scored.map(r => r.minutes))
  const limit = Math.max(fastest + COMFORT_EXTRA_MIN, fastest * COMFORT_EXTRA_RATIO)
  if (process.env.NEARBY_DEBUG_CRASH) {
    console.log('[crash]', scored.map(r =>
      `${r.minutes}min comfort=${(r.scored?.score ?? 0).toFixed(3)} band=${band(r)} clusters=${r.crashes}`).join(' | '))
  }
  const calmest = scored
    .filter(r => r.minutes <= limit)
    .sort((a, b) => band(b) - band(a) || a.crashes - b.crashes || a.minutes - b.minutes)[0]
  if (!calmest) return null
  // Never make someone ride longer for a comfort gain too small to name: a
  // quicker route within MIN_COMFORT_GAP of the calmest, past no more crash
  // clusters, is the same ride as far as we can honestly say, so the quicker
  // one wins. Union Square to Kendall (2026-10-26): a 16-minute route beat a
  // 12-minute one with no shared road at all, on 0.05 of comfort.
  const primary = scored
    .filter(r =>
      r.minutes < calmest.minutes &&
      (r.scored?.score ?? 0) >= (calmest.scored?.score ?? 0) - MIN_COMFORT_GAP &&
      r.crashes <= calmest.crashes)
    .sort((a, b) => a.minutes - b.minutes)[0] ?? calmest
  // The contrast worth showing is calmest against quickest — but only when
  // it's a real one. Same route, same streets, or a comfort gap too small to
  // state honestly, and the "choice" is noise: we'd be asking someone to
  // decide between two things we can't tell apart (MIN_COMFORT_GAP).
  const quickest = [...scored].sort((a, b) => a.minutes - b.minutes)[0]
  const gap = (primary.scored?.score ?? 0) - (quickest?.scored?.score ?? 0)
  const alt =
    quickest &&
    quickest !== primary &&
    quickest.minutes < primary.minutes &&
    gap >= MIN_COMFORT_GAP &&
    !routesOverlap(primary.encodedPolyline, quickest.encodedPolyline)
      ? quickest
      : null
  return { primary, alt }
}

/** Takes already-validated coordinates; snaps them to the origin grid
 *  internally (snapOrigin) so cache keys coincide across visitors in one area. */
export interface ReachRegionInfo {
  id: string
  label: string
}

type ReachData = { destinations: ReachRow[]; region: ReachRegionInfo | null }

const inflight = new Map<string, Promise<ReachData>>()

export async function getReach(lat: number, lng: number): Promise<ReachData> {
  const origin = snapOrigin(lat, lng)
  // v4: bike chips + comfort streets are in travel order — don't serve older ordering
  // v5: comfort tiers split 'path' from 'protected'
  // v6: sidepath detection reclassifies street-named "paths" as protected lanes
  // v7: unnamed lanes inherit names from overlapping segments
  // v9: comfort segments carry the street they ride (tapped-leg naming)
  // v10: regional destination lists (Around You M6) + region metadata
  const cacheKey = `${REACH_ROW_VERSION}:${origin.lat},${origin.lng}`

  const cached = cache.get(cacheKey)
  if (cached && cached.expires > Date.now()) return cached.data

  // One computation per cell per instance: the 14 campus pages prerender in
  // parallel, and a burst of app opens in one cell shouldn't each pay.
  const running = inflight.get(cacheKey)
  if (running) return running
  const promise = resolveReach(cacheKey, origin).finally(() => inflight.delete(cacheKey))
  inflight.set(cacheKey, promise)
  return promise
}

async function resolveReach(cacheKey: string, origin: { lat: number; lng: number }): Promise<ReachData> {
  // Durable layer: Supabase, not Next's unstable_cache. These rows are paid
  // Google Routes calls, and the Next data cache did not survive a deploy —
  // every publish re-bought all 14 campus pages (~220–450 calls) and every
  // cell anyone had looked at (Oct 2026: bursts on each deploy day, flat on
  // days with none). A degraded result (Google failing) is served but never
  // stored, so an outage can't freeze bad rows for a week.
  let data = await readStoredReach(cacheKey)
  let ttl = CACHE_TTL_MS
  if (!data) {
    data = await computeReach(origin.lat, origin.lng)
    const anyReal = data.destinations.some(r => r.transit_minutes !== null || !r.bike_is_estimate)
    if (data.destinations.length > 0 && !anyReal) ttl = DEGRADED_TTL_MS
    else await storeReach(cacheKey, origin, data)
  }

  if (cache.size >= CACHE_MAX_ENTRIES) {
    const oldest = cache.keys().next().value
    if (oldest) cache.delete(oldest)
  }
  cache.set(cacheKey, { data, expires: Date.now() + ttl })
  return data
}

/** A stored answer younger than CACHE_TTL_MS, or null. Never throws: a
 *  database hiccup costs a recompute, not the page. */
async function readStoredReach(key: string): Promise<ReachData | null> {
  try {
    const { data: row } = await createServerSupabaseClient()
      .from('nearby_reach_cache')
      .select('payload, computed_at')
      .eq('key', key)
      .maybeSingle()
    if (!row) return null
    if (Date.now() - new Date(row.computed_at).getTime() > CACHE_TTL_MS) return null
    return row.payload as ReachData
  } catch {
    return null
  }
}

async function storeReach(key: string, origin: { lat: number; lng: number }, data: ReachData): Promise<void> {
  try {
    await createServerSupabaseClient()
      .from('nearby_reach_cache')
      .upsert({
        key,
        version: REACH_ROW_VERSION,
        lat: origin.lat,
        lng: origin.lng,
        payload: data,
        computed_at: new Date().toISOString(),
      })
  } catch {
    // unstored: the next request recomputes
  }
}

async function computeReach(
  lat3: number,
  lng3: number,
): Promise<{ destinations: ReachRow[]; region: ReachRegionInfo | null }> {
  const departureTime = nextMonday830()
  const region = resolveRegion(lat3, lng3)
  const candidates = (region?.destinations ?? [])
    .map(d => ({ ...d, distance_miles: haversineMiles(lat3, lng3, d.lat, d.lng) }))
    .filter(d => d.distance_miles >= REACH_SKIP_WITHIN_MILES)

  // Lane-vertex index for bike-route matching + comfort scoring, and the
  // crash clusters routes are ranked against — both on shared 24 h caches, so
  // every destination in the region pays for them once between them.
  const [laneIndex, crashes] = await Promise.all([
    laneIndexAlong({ lat: lat3, lng: lng3 }, candidates),
    getCrashClusters(lat3, lng3, 6),
  ])

  const origin = { lat: lat3, lng: lng3 }
  const rows: ReachRow[] = await Promise.all(
    candidates.map(async d => {
      const [row, walk] = await Promise.all([
        buildReachRow(origin, d, laneIndex, departureTime, crashes),
        d.distance_miles <= LIST_WALK_MAX_MILES ? queryWalkRoute(origin, d) : Promise.resolve(null),
      ])
      return { ...row, walk_minutes: walk?.minutes ?? null }
    })
  )

  rows.sort((a, b) => (a.transit_minutes ?? 999) - (b.transit_minutes ?? 999))

  return { destinations: rows, region: region ? { id: region.id, label: region.label } : null }
}

/**
 * One destination's row: the transit itinerary (with its line chain and
 * drawable segments), the cycling route chosen for comfort, the corridors it
 * follows, and the comfort breakdown. Two Google Routes calls.
 *
 * Extracted from computeReach's loop so a destination the USER picks can be
 * answered by exactly the same pipeline — see lib/server/trip.ts. A planned
 * trip is just a ReachRow for a destination that isn't on the curated list,
 * which is why the trip planner needs no new engine and no new UI grammar.
 */
export async function buildReachRow(
  origin: { lat: number; lng: number },
  dest: { id: string; name: string; lat: number; lng: number; distance_miles: number },
  laneIndex: LaneVertex[],
  departureTime: string,
  crashes: CrashCluster[] = [],
  /** Spend up to two extra Google calls manufacturing a calmer alternate.
   *  Trips someone typed, never the curated list. */
  injectCorridors = false,
  /** Transit planned to arrive by this time (ISO); departureTime is then unused. */
  arriveBy?: string,
): Promise<ReachRow> {
  const [transit, googleRoutes] = await Promise.all([
    queryTransit(origin, dest, departureTime, arriveBy),
    queryBikeRoutes(origin, dest),
  ])
  const bikeRoutes = injectCorridors
    ? [...googleRoutes, ...await injectCorridorRoutes(origin, dest, laneIndex, googleRoutes)]
    : googleRoutes
  const chosen = chooseBikeRoute(bikeRoutes, laneIndex, crashes)
  const bike = chosen?.primary ?? null
  return {
    id: dest.id,
    name: dest.name,
    lat: dest.lat,
    lng: dest.lng,
    distance_miles: Math.round(dest.distance_miles * 10) / 10,
    transit_minutes: transit?.minutes ?? null,
    transit_walk_minutes: transit?.walkMinutes ?? null,
    transit_fare: transit?.fare ?? null,
    transit_departs_at: transit?.departsAt ?? null,
    steps: transit?.steps ?? [],
    transit_segments: transit?.segments ?? [],
    bike_minutes: bike?.minutes ?? Math.max(5, Math.round((dest.distance_miles * BIKE_ROUTE_FACTOR / BIKE_MPH) * 60)),
    bike_is_estimate: bike === null,
    bike_steps: bike ? matchBikeCorridors(bike.encodedPolyline, laneIndex) : [],
    bike_polyline: bike?.encodedPolyline ?? null,
    bike_comfort: bike?.scored?.comfort ?? null,
    bike_alt: chosen?.alt
      ? {
          minutes: chosen.alt.minutes,
          polyline: chosen.alt.encodedPolyline,
          comfort: chosen.alt.scored?.comfort ?? null,
        }
      : null,
  }
}

/** A bike route re-planned around streets someone asked to avoid. */
export interface AvoidingRoute {
  minutes: number
  polyline: string
  comfort: BikeComfort | null
  steps: ReachStep[]
}

/** The longest a way around may take: past this it's not a way around, it's
 *  a different trip. */
const AVOID_EXTRA_MAX_MIN = 20
const AVOID_EXTRA_MAX_RATIO = 2

/**
 * "Avoid this street" (Around You v2): the calmest ride from origin to dest
 * that stays off every street in `avoid` (each a street's stretches, as
 * encoded polylines; the last one is the street just tapped).
 *
 * The plain alternates first: when one of them already gets around, that's
 * one Google call. Only if none does, one more via each side of the new
 * street (lib/nearby/avoid-stretch), so three at most. Every route is checked
 * against ALL the streets, then ranked exactly as the first answer was.
 * `route` is null when none of them gets around; null overall when Google
 * didn't answer, so a failure is never mistaken for "no way around".
 *
 * `names` are the avoided streets' names, same order. When the new route
 * rides a street of the same name in another town, both get their town
 * ("Cambridge Street, Cambridge" in the list, Boston in the Avoiding line),
 * so it doesn't read as the street just avoided.
 *
 * `through` is "go through a place" (Keith 2026-11-04, parity with the ride
 * planner): every route is asked to pass that point, and `avoid` may then be
 * empty. Google gives no alternates for a route with a via point, so when
 * that one route rides an avoided street the ride is planned as two legs,
 * start to the place and the place to the end, each with its alternates and
 * each with the detour search (parity gap-through-avoid-detour), and the
 * legs are joined. `route` is null when no ride through it stays off the
 * avoided streets.
 */
export async function buildAvoidingRoute(
  origin: { lat: number; lng: number },
  dest: { lat: number; lng: number },
  avoid: string[][],
  laneIndex: LaneVertex[],
  crashes: CrashCluster[] = [],
  names: string[] = [],
  through: { lat: number; lng: number } | null = null,
): Promise<{ route: AvoidingRoute | null; avoided_towns?: (string | null)[] } | null> {
  const streets = avoid.map(group => group.map(decodePolyline))
  const ends: [number, number][] = [
    [origin.lat, origin.lng],
    [dest.lat, dest.lng],
    // A spot chosen on an avoided street can't be avoided either
    ...(through ? [[through.lat, through.lng] as [number, number]] : []),
  ]
  const pick = (routes: { minutes: number; encodedPolyline: string | null }[]) => {
    const fastest = Math.min(...routes.map(r => r.minutes))
    const cap = Math.max(fastest + AVOID_EXTRA_MAX_MIN, fastest * AVOID_EXTRA_MAX_RATIO)
    return chooseBikeRoute(
      routes.filter(r =>
        !!r.encodedPolyline &&
        r.minutes <= cap &&
        avoidsAll(streets, decodePolyline(r.encodedPolyline), ends)),
      laneIndex,
      crashes,
    )
  }

  const plain = await queryBikeRoutes(origin, dest, through ?? undefined)
  let chosen = plain.length > 0 ? pick(plain) : null
  if (!chosen && through) {
    if (plain.length === 0) return null
    if (streets.length === 0) return { route: null }
    const joined = await throughInTwoLegs(origin, through, dest, streets, ends, laneIndex)
    if (joined === null) return null
    chosen = joined.length > 0 ? pick(joined) : null
    if (!chosen) return { route: null }
  }
  if (!chosen) {
    const vias = detourVias(streets[streets.length - 1] ?? [], laneIndex)
    const detours = (await Promise.all(
      vias.map(([lat, lng]) => queryBikeRoutes(origin, dest, { lat, lng })),
    )).flat()
    const routes = [...plain, ...detours]
    if (routes.length === 0) return null
    chosen = pick(routes)
  }
  if (!chosen) return { route: null }
  const r = chosen.primary
  const named = await nameSameStreetTowns(r.scored?.comfort ?? null, streets, names)
  // The chip naming the ride takes the town too, or it reads as the street
  // just avoided
  const townNamed = new Map(
    (named.comfort?.streets ?? []).filter(st => st.label.includes(',')).map(st => [baseStreetName(st.label), st.label]),
  )
  return {
    route: {
      minutes: r.minutes,
      polyline: r.encodedPolyline,
      comfort: named.comfort,
      steps: matchBikeCorridors(r.encodedPolyline, laneIndex).map(step =>
        townNamed.has(baseStreetName(step.label)) ? { ...step, label: townNamed.get(baseStreetName(step.label))! } : step),
    },
    ...(named.avoidedTowns ? { avoided_towns: named.avoidedTowns } : {}),
  }
}

/** The most ways one leg of a ride through a place keeps, quickest first:
 *  two legs of three make nine joined rides to rank. */
const LEG_KEEP = 3

/**
 * A ride through a place planned as two legs that each stay off the avoided
 * streets: start to the place, then the place to the end. Each leg asks for
 * Google's alternates; when none of them gets around, one more call via
 * each side of the first avoided street that leg rides (the same detour
 * search as a ride without a place). Every pairing of the legs' ways is
 * joined into one ride. Null when Google didn't answer a leg; empty when a
 * leg found no way around.
 */
async function throughInTwoLegs(
  origin: { lat: number; lng: number },
  through: { lat: number; lng: number },
  dest: { lat: number; lng: number },
  streets: [number, number][][][],
  ends: [number, number][],
  laneIndex: LaneVertex[],
): Promise<{ minutes: number; encodedPolyline: string }[] | null> {
  const leg = async (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => {
    const plain = await queryBikeRoutes(a, b)
    if (plain.length === 0) return null
    const clear = (routes: { minutes: number; encodedPolyline: string | null }[]) =>
      routes.filter((r): r is { minutes: number; encodedPolyline: string } =>
        !!r.encodedPolyline && avoidsAll(streets, decodePolyline(r.encodedPolyline), ends))
    let ways = clear(plain)
    if (ways.length === 0) {
      // The street this leg can't get off, by its quickest way
      const quickest = [...plain].filter(r => !!r.encodedPolyline).sort((x, y) => x.minutes - y.minutes)[0]
      const line = quickest?.encodedPolyline ? decodePolyline(quickest.encodedPolyline) : []
      const hit = streets.find(st => !avoidsAll([st], line, ends)) ?? streets[streets.length - 1]
      const vias = detourVias(hit ?? [], laneIndex)
      ways = clear((await Promise.all(vias.map(([lat, lng]) => queryBikeRoutes(a, b, { lat, lng })))).flat())
    }
    return ways.sort((x, y) => x.minutes - y.minutes).slice(0, LEG_KEEP)
  }
  const [first, second] = await Promise.all([leg(origin, through), leg(through, dest)])
  if (first === null || second === null) return null
  const joined: { minutes: number; encodedPolyline: string }[] = []
  for (const x of first) {
    const head = decodePolyline(x.encodedPolyline)
    for (const y of second) {
      const tail = decodePolyline(y.encodedPolyline)
      joined.push({ minutes: x.minutes + y.minutes, encodedPolyline: encodePolyline([...head, ...tail.slice(1)]) })
    }
  }
  return joined
}

/** "Cambridge Street, Boston" → "cambridge street": a name already carrying
 *  its town (from an earlier answer) still matches. */
const baseStreetName = (s: string) => s.split(',')[0].trim().toLowerCase()

/** Town lines are stored as MassGIS writes them ("BOSTON"). */
const townLabel = (s: string) =>
  s === s.toUpperCase() ? s.toLowerCase().replace(/\b\w/g, c => c.toUpperCase()) : s

/**
 * The towns of the route's streets that share a name with an avoided one,
 * and of those avoided ones, only where the two differ. Nothing is looked
 * up unless a name repeats, which is rare. A failed lookup leaves the names
 * as they were.
 */
async function nameSameStreetTowns(
  comfort: BikeComfort | null,
  avoided: [number, number][][][],
  names: string[],
): Promise<{ comfort: BikeComfort | null; avoidedTowns: (string | null)[] | null }> {
  const none = { comfort, avoidedTowns: null }
  if (!comfort || names.length === 0) return none
  const wanted = names.map(baseStreetName)
  const clashes = comfort.streets.filter(st => wanted.includes(baseStreetName(st.label)))
  if (clashes.length === 0) return none

  const middle = (line: [number, number][]) => line[Math.floor(line.length / 2)] ?? null
  const routePoint = (key: string) => {
    const seg = comfort.segments.find(s => s.street_key === key) ?? comfort.segments.find(s => s.street_keys.includes(key))
    return seg ? middle(decodePolyline(seg.polyline)) : null
  }
  const avoidedIdx = wanted.map((n, i) => (clashes.some(st => baseStreetName(st.label) === n) ? i : -1)).filter(i => i >= 0)
  const points = [
    ...clashes.map(st => routePoint(st.key)),
    ...avoidedIdx.map(i => middle(avoided[i]?.[0] ?? [])),
  ]
  try {
    const db = createServerSupabaseClient()
    const ids = await Promise.all(points.map(async p => {
      if (!p) return null
      const { data, error } = await db.rpc('town_boundary_at', { p_lat: p[0], p_lng: p[1] })
      return error ? null : ((data as string | null) ?? null)
    }))
    const known = [...new Set(ids.filter((x): x is string => !!x))]
    if (known.length === 0) return none
    const { data: rows, error } = await db.from('town_boundaries').select('id, name').in('id', known)
    if (error || !rows) return none
    const nameOf = new Map(rows.map(row => [row.id as string, townLabel(row.name as string)]))
    const townAt = (k: number) => (ids[k] ? nameOf.get(ids[k]!) ?? null : null)

    const avoidedTown = new Map<string, string | null>()
    avoidedIdx.forEach((i, k) => avoidedTown.set(wanted[i], townAt(clashes.length + k)))
    const avoidedTowns: (string | null)[] = wanted.map(() => null)
    const relabel = new Map<string, string>()
    clashes.forEach((st, k) => {
      const mine = townAt(k)
      const theirs = avoidedTown.get(baseStreetName(st.label)) ?? null
      if (!mine || !theirs || mine === theirs) return
      relabel.set(st.key, `${st.label.split(',')[0].trim()}, ${mine}`)
      wanted.forEach((n, i) => { if (n === baseStreetName(st.label)) avoidedTowns[i] = theirs })
    })
    if (relabel.size === 0) return none
    return {
      comfort: { ...comfort, streets: comfort.streets.map(st => (relabel.has(st.key) ? { ...st, label: relabel.get(st.key)! } : st)) },
      avoidedTowns,
    }
  } catch {
    return none
  }
}

/** Crash clusters a reach row is ranked against — shared 24 h cache, so the
 *  trip planner pays nothing extra for them either. */
export async function crashesFor(lat: number, lng: number): Promise<CrashCluster[]> {
  return getCrashClusters(lat, lng, 6)
}

/**
 * The lane map along each ride, not just around its start.
 *
 * getBikeNetwork serves at most 3 miles around a point. Scored against the
 * start's map alone, everything past 3 miles read as "shared road": Arlington
 * Center to the Seaport (Keith 2026-10-26) showed 5.2 of 9.2 miles shared
 * road on a route that is 7.4 miles of path (the full Community Path to
 * Lechmere, North Point Park) and 1.3 protected, and the calmer-route search
 * couldn't aim at a facility it couldn't see. Telling people a calm route is
 * a busy one steers them off exactly the routes we want them on.
 *
 * Maps are taken every TILE_STEP_MILES along the straight line to each
 * destination, centres snapped to a ~1.4 mi grid so neighbouring rides (and
 * the region's curated list) share getBikeNetwork's cache. Step + snap leave
 * ~0.75 mi of the 3 mi radius for a route bending off the straight line.
 */
const TILE_RADIUS_MILES = 3
const TILE_STEP_MILES = 2.5
const TILE_GRID_LAT = 0.02
const TILE_GRID_LNG = 0.027
/** Lane maps fetched at once: each fans out to MAPC, MassDOT and Overpass. */
const TILE_CONCURRENCY = 4

export async function laneIndexAlong(
  origin: { lat: number; lng: number },
  dests: { lat: number; lng: number }[],
): Promise<LaneVertex[]> {
  const centres = new Map<string, { lat: number; lng: number }>()
  const add = (lat: number, lng: number) => {
    const r = Math.round(lat / TILE_GRID_LAT)
    const c = Math.round(lng / TILE_GRID_LNG)
    centres.set(`${r},${c}`, {
      lat: Math.round(r * TILE_GRID_LAT * 1000) / 1000,
      lng: Math.round(c * TILE_GRID_LNG * 1000) / 1000,
    })
  }
  add(origin.lat, origin.lng)
  for (const d of dests) {
    const miles = haversineMiles(origin.lat, origin.lng, d.lat, d.lng)
    const steps = Math.ceil(miles / TILE_STEP_MILES)
    for (let i = 1; i <= steps; i++) {
      const f = i / steps
      add(origin.lat + (d.lat - origin.lat) * f, origin.lng + (d.lng - origin.lng) * f)
    }
  }

  const empty = { geojson: { type: 'FeatureCollection' as const, features: [] }, nearest_protected: null, counts: { path: 0, protected: 0, painted: 0 } }
  const list = [...centres.values()]
  const networks: BikeNetworkResponse[] = []
  for (let i = 0; i < list.length; i += TILE_CONCURRENCY) {
    networks.push(...await Promise.all(
      list.slice(i, i + TILE_CONCURRENCY).map(c => getBikeNetwork(c.lat, c.lng, TILE_RADIUS_MILES).catch(() => empty)),
    ))
  }

  // Neighbouring maps overlap: keep each vertex once.
  const seen = new Set<string>()
  const index: LaneVertex[] = []
  for (const n of networks) {
    for (const v of buildLaneIndex(n)) {
      const k = `${v.lat},${v.lng},${v.quality},${v.key ?? ''}`
      if (seen.has(k)) continue
      seen.add(k)
      index.push(v)
    }
  }
  return index
}

/** Straight-line miles between two points — exported for the trip planner,
 *  which has to compute its own destination distance. */
export { haversineMiles }

/** Next Monday 8:30 AM ET — the departure anchor every reach row uses. */
export { nextMonday830 }
