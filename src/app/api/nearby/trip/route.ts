import { NextRequest, NextResponse } from 'next/server'
import { getTrip, getWalk, getDrive, inServiceArea, leavingNow, arrivingBy } from '@/lib/server/trip'
import { getBikeShareDocks } from '@/lib/server/bluebikes'
import { nextMonday830 } from '@/lib/server/reach'

/**
 * One planned trip: /api/nearby/trip?from=lat,lng&to=lat,lng&name=…
 *
 * Thin wrapper over the shared trip lib (src/lib/server/trip.ts) so both
 * surfaces hit one cross-visitor cache — the Shift app consumes this, it
 * doesn't re-implement it.
 *
 * Plan a trip (/trip, Keith 2026-11-12) adds two params:
 *   &depart=now  transit for leaving this quarter hour, not next Monday 8:30
 *   &ways=all    also a real walking route and the drive time (a reference
 *                row), so the answer compares every way to make the trip
 * Without them the answer is unchanged, which the Shift app relies on.
 *
 * Events (Shift gate run 8, 2026-12-15) add one more:
 *   &arrive=<ISO 8601>  transit planned to arrive by the event's start
 *                (rounded down to the quarter hour; echoed as arrive_at), not
 *                leaving now. Taken only when it's in the future and within
 *                60 days; otherwise ignored. It wins over &depart. The drive
 *                (with &ways=all) leaves when the bus or train does, else 30
 *                minutes before the arrival. Bike and walk are untimed.
 */

export const maxDuration = 30

/** How far ahead an arrival may be asked for. */
const ARRIVE_MAX_DAYS = 60

/** A usable arrive-by time (rounded down to the quarter hour), or undefined. */
function parseArrive(raw: string | null): string | undefined {
  if (!raw) return undefined
  const t = new Date(raw).getTime()
  if (!Number.isFinite(t)) return undefined
  const now = Date.now()
  if (t <= now || t > now + ARRIVE_MAX_DAYS * 24 * 3600_000) return undefined
  const at = arrivingBy(raw)
  return new Date(at).getTime() > now ? at : undefined
}

/** Docks this close to the destination are worth ending a bike ride at. */
const DEST_DOCK_RADIUS_METERS = 400

function parsePoint(raw: string | null): { lat: number; lng: number } | null {
  if (!raw) return null
  const [a, b] = raw.split(',')
  const lat = parseFloat(a)
  const lng = parseFloat(b)
  return inServiceArea(lat, lng) ? { lat, lng } : null
}

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const from = parsePoint(searchParams.get('from'))
  const to = parsePoint(searchParams.get('to'))
  if (!from || !to) {
    return NextResponse.json({ error: 'from and to required as lat,lng in the service area' }, { status: 400 })
  }
  // The visitor's own words for the place. Trimmed hard: it's echoed back
  // into the page as the row title and never goes near the cache key.
  const name = (searchParams.get('name') || 'Your destination').slice(0, 80)

  // The bike-share docks at the far end ride along live, never inside
  // getTrip's day-long cache: the map lights the nearest one on a bike route,
  // and its card has bikes and open docks right now.
  const arriveAt = parseArrive(searchParams.get('arrive'))
  const departAt = !arriveAt && searchParams.get('depart') === 'now' ? leavingNow() : undefined
  const allWays = searchParams.get('ways') === 'all'
  // Arriving by a time: the drive has no arrivalTime, so it leaves when the
  // planned bus or train does (else half an hour before), and waits for the trip.
  const tripP = getTrip(from, to, name, departAt, arriveAt)
  const driveP = !allWays
    ? Promise.resolve(null)
    : arriveAt
      ? tripP.then((t) => getDrive(from, to, t?.transit_departs_at ?? new Date(new Date(arriveAt).getTime() - 30 * 60_000).toISOString()))
      : getDrive(from, to, departAt ?? nextMonday830())
  const [trip, destDocks, walk, drive] = await Promise.all([
    tripP,
    getBikeShareDocks(to.lat, to.lng, DEST_DOCK_RADIUS_METERS).catch(() => []),
    allWays ? getWalk(from, to) : Promise.resolve(null),
    driveP,
  ])
  const row = trip
    ? {
        ...trip,
        dest_docks: destDocks.slice(0, 2),
        ...(allWays ? { walk, drive, depart_at: departAt ?? null } : {}),
        ...(arriveAt ? { arrive_at: arriveAt } : {}),
      }
    : trip
  // Private: the destination is one person's search, not a shared page.
  // The upstream Google calls are still cached cross-visitor by getTrip.
  return NextResponse.json({ row }, { headers: { 'Cache-Control': 'private, no-store' } })
}
