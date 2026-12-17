import { createServerSupabaseClient } from '@/lib/supabase-server'
/*
 * Free road lessons (Shift 01465, matching 01750). Forwards to Shift's
 * free-lessons function, one action at a time and only the fields each one
 * takes:
 *   match          who reaches this ZIP or town, or a shared location (lat, lng: the function sends back its ZIP)
 *   claim          the request: the function picks the code and asks one instructor
 *   offer_get / offer_answer   the instructor's Yes / Can't page (/bike-lessons/offer/[token])
 *   teacher_get / teacher_save the instructor's usual hours (/bike-lessons/teach/[token])
 *   offer_report   the instructor's "We had the lesson" on the offer page (Shift 01870)
 *   offer_no_show  the learner didn't come: an hour's pay (Shift 01940)
 *   offer_time     the instructor's "When's the lesson?", for the evening-before reminder (Shift 01940)
 *   offer_league   the lesson's League sign-up link, emailed to the learner (Shift 01960)
 *   after_get / after_answer   the learner's page after the lesson (/bike-lessons/after/[token])
 *   after_neighbor  on that page, "Ready for a real trip?": a Shift Together ask from
 *                   the lesson's ZIP and free times (Shift 02012); agree: true makes it
 *   terms_get      the release and instructor terms in force (Shift 01954); draft: the newest wording
 *   release_get / release_agree  the learner's release page (/bike-lessons/release/[token])
 *   teacher_cert   the instructor's League number, membership date and agreed terms (Shift 01954)
 *   pay_save       how the instructor is paid: PayPal or a mailed check (Shift 01940)
 *   payout_get / payout_paid / payout_w9   Green Streets' page for one payment (/bike-lessons/pay/[token])
 *   w9_start / w9_done   the instructor uploads their W-9 (Shift 01993)
 *   offer_suggest  the instructor's suggested times, for the learner to pick one (Shift 01969)
 *   time_get / time_pick / time_days / time_wait   the learner's lesson page (/bike-lessons/time/[token], Shift 01969)
 */
const FN = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/free-lessons`

const FIELDS: Record<string, string[]> = {
  match: ['place', 'lat', 'lng'],
  // test: the page's ?test=1 rehearsal; the function checks everything and saves and sends nothing.
  // days: the days they could do (Shift 01969).
  claim: ['name', 'email', 'phone', 'place', 'cells', 'days', 'teacher', 'availability', 'note', 'source', 'website', 'release', 'test'],
  // league: the page's ?league=1 preview of the League step while its switch is off.
  // days: the page's ?days=1 preview of picking the day (Shift 01969) while its switch is off.
  offer_get: ['token', 'league', 'days'],
  // day, time, place: yes with one of the learner's days books the lesson (Shift 01969).
  offer_answer: ['token', 'answer', 'day', 'time', 'place'],
  offer_suggest: ['token', 'slots'],
  time_get: ['token'],
  time_pick: ['token', 'at'],
  time_days: ['token', 'days'],
  time_wait: ['token'],
  teacher_get: ['token'],
  teacher_save: ['token', 'hours', 'calls_first', 'paused'],
  teacher_cert: ['token', 'lci_number', 'lci_expires_on', 'terms'],
  terms_get: ['draft'],
  release_get: ['token'],
  release_agree: ['token', 'release'],
  offer_report: ['token', 'day', 'next', 'minutes'],
  offer_no_show: ['token', 'day'],
  offer_time: ['token', 'day', 'time', 'place', 'league', 'book', 'days'],
  offer_league: ['token', 'url'],
  pay_save: ['token', 'manage', 'method', 'to', 'name'],
  payout_get: ['token'],
  // sent: what Keith really sent, when a PayPal fee was covered (Shift 01993).
  payout_paid: ['token', 'sent'],
  payout_w9: ['token'],
  // The instructor's W-9 upload: a one-time link into private storage, then the check that it arrived (Shift 01993).
  w9_start: ['token', 'manage', 'type'],
  w9_done: ['token', 'manage', 'path'],
  after_get: ['token'],
  after_answer: ['token', 'had', 'feeling', 'rode', 'words', 'share'],
}

export async function POST(req: Request) {
  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'invalid' }, { status: 400 })
  }
  // The form from before matching sends no action: it was a claim.
  const action = typeof body.action === 'string' ? body.action : 'claim'
  if (action === 'after_neighbor') {
    if (typeof body.token !== 'string' || !/^[0-9a-f]{32,64}$/.test(body.token)) return Response.json({ ok: false, reason: 'not_found' }, { status: 400 })
    const { data, error } = await createServerSupabaseClient().rpc('lesson_after_neighbor', { p_token: body.token, p_agree: body.agree === true })
    if (error) return Response.json({ ok: false, reason: 'error' }, { status: 502 })
    return Response.json(data)
  }
  const fields = FIELDS[action]
  if (!fields) return Response.json({ error: 'invalid' }, { status: 400 })
  const out: Record<string, unknown> = { action }
  for (const f of fields) if (f in body) out[f] = body[f]
  try {
    const res = await fetch(FN, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(out),
      cache: 'no-store',
    })
    const data = await res.json().catch(() => ({ error: 'error' }))
    return Response.json(data, { status: res.status })
  } catch {
    return Response.json({ error: 'error' }, { status: 502 })
  }
}
