import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { stripJpegMetadata } from '@/lib/photo/strip-jpeg'
import { devTesterToken } from '@/lib/server/route-issue'

/**
 * "Report a spot" (version 1): the website's server half. Takes one report
 * from the sheet (components/spot/ReportSpotSheet.tsx), keeps its photo in
 * the private spot-photos bucket under web/, and forwards the report to
 * Shift's report-route-issue function the same way the route report does
 * (/api/commute/report-route): the service-role key and the visitor's IP
 * stay on this server, and the function checks every field, rate-limits
 * per visitor and saves it to route_feedback.
 *
 * Two bodies:
 *  - multipart/form-data: `report` (JSON: surface, kinds, detail, access_barrier, note, segment)
 *    and an optional `photo` (a JPEG the sheet already resized and
 *    re-encoded, which drops the camera's EXIF). Answers the function's
 *    { ok, id, destination } for a spot, { ok } for "This map is wrong".
 *  - application/json { handoff: <id> }: the person opened the town's
 *    report page. Forwarded from here so the sender (the IP hash) matches.
 *  - application/json { road: { lat, lng } }: before Send, who owns the
 *    street under the pin, so the sheet can say a state road's problem
 *    won't go to the town. Nothing is saved.
 *
 * A visitor's report is never submitted to the town. A member signed in
 * on this site (the Nearby sign-in) sends their access token as the
 * bearer; it is checked here and passed on in place of the server key, so
 * report-route-issue treats them as it treats the app: their photo goes in
 * their own folder of spot-photos, and where the town takes this kind from
 * Shift (version 2, spot_filing_towns, every town off until it authorizes),
 * Shift files it and answers { filed: { town, combined } }. A token that
 * doesn't check out is ignored: the report goes in as a visitor's.
 */

/** The report's own fields: a little text and a place, like the route report. */
const MAX_REPORT_BYTES = 4096
/** The sheet sends at most 1.5 MB; a little room for rounding. */
const MAX_PHOTO_BYTES = 1_572_864
/** The whole multipart body: the photo, the report and the form's own framing. */
const MAX_BODY_BYTES = MAX_PHOTO_BYTES + MAX_REPORT_BYTES + 4096

const SURFACES = new Set(['web_map', 'school_routes'])
const BUCKET = 'spot-photos'

function clientIp(req: NextRequest): string {
  return (req.headers.get('x-real-ip') ?? req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim()
}

/** A signed-in member: their token and id, once Supabase Auth says the token is good. */
type Member = { token: string; userId: string }

async function memberFrom(req: NextRequest): Promise<Member | null> {
  const token = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '').trim()
  if (!token || token.split('.').length !== 3) return null
  try {
    const { data, error } = await createServerSupabaseClient().auth.getUser(token)
    return !error && data?.user?.id ? { token, userId: data.user.id } : null
  } catch {
    return null
  }
}

/** Development only: the test member keith+demo, so a ?filing_test report is a dry run. */
async function devMember(): Promise<Member | null> {
  const token = await devTesterToken()
  if (!token) return null
  const { data } = await createServerSupabaseClient().auth.getUser(token)
  return data?.user?.id ? { token, userId: data.user.id } : null
}

async function forward(req: NextRequest, body: Record<string, unknown>, member: Member | null = null): Promise<{ status: number; data: Record<string, unknown> }> {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!
  const ip = clientIp(req)
  const res = await fetch(`${base}/functions/v1/report-route-issue`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      // A member goes as themselves, the way the app does; a visitor through this server.
      ...(member
        ? { 'Authorization': `Bearer ${member.token}` }
        : {
          'Authorization': `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`,
          'x-advisor-key': key,
          ...(ip ? { 'x-advisor-client-ip': ip } : {}),
        }),
    },
    body: JSON.stringify(body),
    // The function answers within about 6 s of filing (Shift 01990); room for a cold start.
    signal: AbortSignal.timeout(15000),
  })
  const data = await res.json().catch(() => ({}))
  return { status: res.status, data: data && typeof data === 'object' ? data as Record<string, unknown> : {} }
}

function failure(status: number, data: Record<string, unknown>) {
  const error = typeof data.error === 'string' ? data.error : 'unavailable'
  return NextResponse.json({ error }, { status: status === 429 || status === 400 ? status : 502 })
}

export async function POST(req: NextRequest) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json({ error: 'unavailable' }, { status: 503 })
  }
  const declared = Number(req.headers.get('content-length') ?? '0')
  if (declared > MAX_BODY_BYTES) return NextResponse.json({ error: 'too_large' }, { status: 413 })
  const type = req.headers.get('content-type') ?? ''

  // ── The hand-off ────────────────────────────────────────────────────
  if (type.includes('application/json')) {
    const raw = await req.text()
    if (raw.length > MAX_REPORT_BYTES) return NextResponse.json({ error: 'too_large' }, { status: 413 })
    let body: Record<string, unknown>
    try {
      body = JSON.parse(raw)
    } catch {
      return NextResponse.json({ error: 'bad_json' }, { status: 400 })
    }
    // Before Send: who owns the street under the pin (MassDOT's records).
    if (body && typeof body === 'object' && body.road && typeof body.road === 'object') {
      const r = body.road as Record<string, unknown>
      if (typeof r.lat !== 'number' || typeof r.lng !== 'number') return NextResponse.json({ error: 'bad_road' }, { status: 400 })
      try {
        const town = typeof r.town === 'string' ? r.town.slice(0, 80) : null
        // The daily cap is counted for whoever sends: a member, or (dev) the test member.
        const ft = (body as { filing_test?: unknown }).filing_test
        const devTest = process.env.NODE_ENV === 'development' && (ft === 'on' || ft === 'pending')
        const who = town ? (await memberFrom(req)) ?? (devTest ? await devMember() : null) : null
        const { status, data } = await forward(req, { road: { lat: r.lat, lng: r.lng, ...(town ? { town } : {}) } }, who)
        if (status < 200 || status >= 300) return failure(status, data)
        return NextResponse.json({ road: data.road ?? null, state_road: data.state_road === true, town_takes: Array.isArray(data.town_takes) ? data.town_takes : [], limit: data.limit ?? null })
      } catch {
        return NextResponse.json({ error: 'unavailable' }, { status: 502 })
      }
    }
    if (!body || typeof body !== 'object' || typeof body.handoff !== 'string') {
      return NextResponse.json({ error: 'bad_handoff' }, { status: 400 })
    }
    try {
      const { status, data } = await forward(req, { handoff: body.handoff }, await memberFrom(req))
      return status >= 200 && status < 300 ? NextResponse.json({ ok: true }) : failure(status, data)
    } catch (err) {
      console.error('spot/report: handoff unreachable', err)
      return NextResponse.json({ error: 'unavailable' }, { status: 502 })
    }
  }

  // ── The report ──────────────────────────────────────────────────────
  if (!type.includes('multipart/form-data')) return NextResponse.json({ error: 'bad_body' }, { status: 415 })
  let form: FormData
  try {
    form = await req.formData()
  } catch {
    return NextResponse.json({ error: 'bad_body' }, { status: 400 })
  }

  const rawReport = form.get('report')
  if (typeof rawReport !== 'string' || rawReport.length > MAX_REPORT_BYTES) {
    return NextResponse.json({ error: 'bad_json' }, { status: 400 })
  }
  let report: Record<string, unknown>
  try {
    report = JSON.parse(rawReport)
  } catch {
    return NextResponse.json({ error: 'bad_json' }, { status: 400 })
  }
  if (!report || typeof report !== 'object' || Array.isArray(report)) {
    return NextResponse.json({ error: 'bad_json' }, { status: 400 })
  }
  // This route is only for spots; the route report has its own.
  if (typeof report.surface !== 'string' || !SURFACES.has(report.surface)) {
    return NextResponse.json({ error: 'bad_surface' }, { status: 400 })
  }

  // The photo: checked to be a JPEG of the right size, its metadata taken
  // out, then saved before the report so the report can point at it.
  let photo: Uint8Array | null = null
  const field = form.get('photo')
  if (field instanceof File && field.size > 0) {
    if (field.size > MAX_PHOTO_BYTES) return NextResponse.json({ error: 'photo_too_large' }, { status: 413 })
    photo = stripJpegMetadata(new Uint8Array(await field.arrayBuffer()))
    if (!photo) return NextResponse.json({ error: 'bad_photo' }, { status: 400 })
  }

  const db = createServerSupabaseClient()
  // Development only: ?filing_test sends every report as the test member, a dry run.
  const ft = (report as { filing_test?: unknown }).filing_test
  const devTest = process.env.NODE_ENV === 'development' && (ft === 'on' || ft === 'pending')
  const member = (await memberFrom(req)) ?? (devTest ? await devMember() : null)
  let photoPath: string | null = null
  if (photo) {
    // A member's photo goes in their own folder, as the app's does (the function checks it).
    photoPath = `${member ? member.userId : 'web'}/${crypto.randomUUID()}.jpg`
    const { error } = await db.storage.from(BUCKET).upload(photoPath, photo, { contentType: 'image/jpeg', upsert: false })
    if (error) {
      console.error('spot/report: photo upload failed', error.message)
      return NextResponse.json({ error: 'unavailable' }, { status: 502 })
    }
  }
  const dropPhoto = async () => {
    if (photoPath) await db.storage.from(BUCKET).remove([photoPath]).then(() => {}, () => {})
  }

  // Only the fields the function reads, and the site version from here, not the browser.
  const sha = process.env.VERCEL_GIT_COMMIT_SHA
  const body = {
    surface: report.surface,
    kinds: report.kinds,
    detail: report.detail,
    access_barrier: report.access_barrier === true,
    note: report.note,
    // A visitor's email, to hear back once it's filed (Shift 01988); the function checks it.
    ...(typeof report.email === 'string' && report.email.trim() ? { email: report.email.trim().slice(0, 254) } : {}),
    segment: report.segment,
    photo_path: photoPath,
    app_version: sha ? `web-${sha.slice(0, 7)}` : 'web',
  }

  try {
    const devPending = devTest && ft === 'pending'
    const { status, data } = await forward(req, body, member)
    if (status >= 200 && status < 300 && data.ok) {
      return NextResponse.json({
        ok: true,
        ...(data.id !== undefined ? { id: data.id } : {}),
        ...(data.destination !== undefined ? { destination: data.destination } : {}),
        ...(data.held ? { held: data.held } : {}),
        // Dev only (?filing_test=pending): the "sending" answer a slow filing gets.
        ...(data.filed && !devPending ? { filed: data.filed } : {}),
        // Shift 01990: still being sent.
        ...(data.pending ? { pending: data.pending } : devPending && data.filed ? { pending: { town: (data.filed as { town?: unknown }).town } } : {}),
        // Not sent: this person reached the town's daily cap.
        ...(data.limit ? { limit: data.limit } : {}),
      })
    }
    // Not saved: the photo has nothing to belong to.
    await dropPhoto()
    return failure(status, data)
  } catch (err) {
    // No answer (a timeout can still have saved it), so the photo stays.
    console.error('spot/report: function unreachable', err)
    return NextResponse.json({ error: 'unavailable' }, { status: 502 })
  }
}
