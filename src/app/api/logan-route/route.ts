import { NextRequest, NextResponse } from 'next/server'
import { loganSchool, planFromLogan } from '@/lib/server/logan-campus'

/**
 * The T from Logan to a campus for one landing time:
 * /api/logan-route?school=boston-university&at=2027-01-18T23:40:00.000Z
 * (/logan/<school>'s "When do you land?"). `at` must be from now to four
 * months ahead; the planner rounds it to the quarter hour and caches by it.
 */

export const maxDuration = 30

const AHEAD_MS = 120 * 24 * 60 * 60_000

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const school = await loganSchool(searchParams.get('school') ?? '')
  if (!school) return NextResponse.json({ error: 'unknown school' }, { status: 400 })
  const raw = searchParams.get('at')
  const t = raw ? Date.parse(raw) : NaN
  if (!Number.isFinite(t) || t < Date.now() - 15 * 60_000 || t > Date.now() + AHEAD_MS) {
    return NextResponse.json({ error: 'at must be an ISO time from now to four months ahead' }, { status: 400 })
  }
  try {
    const route = await planFromLogan(school, new Date(Math.max(t, Date.now())).toISOString())
    return NextResponse.json({ route })
  } catch {
    return NextResponse.json({ error: 'planner unavailable' }, { status: 502 })
  }
}
