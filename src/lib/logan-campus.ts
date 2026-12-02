import type { ReachSegment, ReachStep } from '@/components/nearby/types'
import { PRICES } from '@/lib/facts/prices'

/**
 * gogreenstreets.org/logan/<school>: the T from Logan to a campus, answered
 * by the site's trip planner (src/lib/server/trip.ts) from the terminals to
 * the campus point the Logan matcher already uses
 * (campaign_schools.logan_dropoff, Shift 01805). Keith 2026-12-02: lead with
 * the way most students will go, the T, and offer the shared taxi as the
 * extra for a late landing or heavy bags.
 *
 * This file is safe for the browser: the shapes and the fare rule. The
 * server side (school list, planning) is src/lib/server/logan-campus.ts.
 */

export type LoganSchool = {
  slug: string
  shortName: string
  name: string
  /** Where the route ends, in the matcher's words: "George Sherman Union (775 Commonwealth Ave)". */
  dropoff: string
  lat: number
  lng: number
}

export type LoganRoute = {
  school: LoganSchool
  /** Door to door, Google's planned minutes. Null: no transit found. */
  minutes: number | null
  walkMinutes: number | null
  /** What a card or phone pays, from our fare rule below. */
  fare: LoganFare
  steps: ReachStep[]
  segments: ReachSegment[]
  /** When the first bus or train leaves (ISO), when Google said. */
  departsAt: string | null
  /** The departure we asked about (ISO), or null for the default weekday morning. */
  plannedFor: string | null
  /** Nothing leaves within the hour after landing (the T has stopped for the night). */
  noService: boolean
}

/** When the last bus from the terminal that still gets you to campus leaves
 *  (ISO), on a weeknight and on a Sunday night; null when we couldn't tell. */
export type LastTrips = { weeknight: string | null; sunday: string | null }

export type LoganFare = {
  /** Dollars on a card or phone; 0 when every leg is free. */
  amount: number
  /** A Commuter Rail leg, bought separately (its fare depends on the zone). */
  rail: boolean
}

/** Where every route starts: Terminal C, mid-airport (the same point the
 *  matcher's tests used). The SL1, the Massport shuttle and Logan Express
 *  stop at every terminal, so the page says "your terminal". */
export const BOSTON = 'America/New_York'

export const LOGAN_FROM = { lat: 42.3656, lng: -71.0096 }

/** Rides from the airport that cost nothing (mbta.com/destinations/logan-airport,
 *  read 2026-12-02: "The Massport Shuttle and SL bus are free from Logan
 *  Airport"; massport.com Logan Express: Back Bay is free on the way back). */
export function isFreeFromLogan(step: ReachStep): boolean {
  const l = step.label.trim()
  return /^SL[123]\b/.test(l) || /^Airport shuttle/i.test(l) || /^Logan Express\s*[–-]\s*Back Bay/i.test(l)
}

/** Leaves the airport on a free ride, so "from your terminal" is true. */
export function startsAtEveryTerminal(steps: ReachStep[]): boolean {
  return steps.length > 0 && isFreeFromLogan(steps[0])
}

/**
 * What the trip costs on a card or phone. The free rides from the airport
 * cost nothing; after them, the MBTA's transfer pilot (to 2027-03-01) charges
 * the highest single fare once: $2.40 if any leg is the subway, else $1.70
 * for a bus. Commuter Rail is its own ticket. Google's own fare counts the
 * Logan Express as $3 (that's the fare to the airport), so it isn't used.
 * A bus then the subway is $2.40 with or without the pilot (the CharlieCard
 * transfer pays the difference), so the rule is the same either way.
 */
export function loganFare(steps: ReachStep[]): LoganFare {
  const paid = steps.filter((s) => !isFreeFromLogan(s))
  const rail = paid.some((s) => s.routeType === 2)
  const local = paid.filter((s) => s.routeType !== 2)
  const subway = local.some((s) => s.routeType === 0 || s.routeType === 1 || s.routeType === 4)
  const bus = local.some((s) => s.routeType === 3 || s.routeType == null)
  const amount = subway ? PRICES.mbta.subwaySingle : bus ? PRICES.mbta.busSingle : 0
  return { amount, rail }
}

/** Google's stop names at the airport, as the signs say them: the shuttle's
 *  "Blue Line - MBTA" stop is Airport station. */
export function stopName(name: string): string {
  const n = name.trim()
  if (/^Blue Line\s*-\s*MBTA$/i.test(n)) return 'Airport station (Blue Line)'
  return n === 'Airport' ? 'Airport station' : n
}

/** Where the free ride ends and the fare is paid: the first paid leg's stop. */
export function changeAt(steps: ReachStep[]): string | null {
  const paid = steps.find((s) => !isFreeFromLogan(s))
  return paid?.boardStop ? stopName(paid.boardStop).replace(/ \(Blue Line\)$/, '') : null
}

/** A line's name as a rider looks for it. Google calls Massport's buses
 *  "Airport shuttle 55"; readers took the 55 for minutes (reader test
 *  2026-12-02), and the bus itself says Massport. */
export function lineName(label: string): string {
  return label.trim().replace(/^Airport shuttle\s+(\d+)/i, 'Massport bus $1')
}

/** A Boston wall-clock time ("2027-01-18", "23:40") as an ISO instant. */
export function easternToIso(date: string, time: string): string | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date)
  const h = /^(\d{1,2}):(\d{2})$/.exec(time)
  if (!m || !h) return null
  const guess = Date.UTC(+m[1], +m[2] - 1, +m[3], +h[1], +h[2])
  // The zone's offset at that moment: format the guess in Boston and compare.
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: BOSTON, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
  }).formatToParts(new Date(guess))
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value)
  const asIfUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'))
  return new Date(guess + (guess - asIfUtc)).toISOString()
}

/** "$2.40", "$0". */
export function dollars(n: number): string {
  return n === 0 ? '$0' : `$${n.toFixed(2)}`
}
