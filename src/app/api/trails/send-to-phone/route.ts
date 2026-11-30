import { Resend } from 'resend'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { isHoneypot } from '@/lib/signup-guard'
import { passesHumanCheck, recordFormBlocked } from '@/lib/server/human-check'
import { emailButton, emailP, emailPhoto, escapeHtml, streetEmail } from '@/lib/server/street-email'

/*
 * "Send this trail to my phone" (PLG L-29, Keith 2026-11-30). Most trail-page
 * visitors are on a computer (182 of 308, Nov 2-29) and a store badge on a
 * laptop goes nowhere, so the page offers to email the trail to the phone.
 * The link opens the same page there (?from=phone); its store badge copies
 * SHIFTFROM:trail:<id>, so Shift's setup opens on that trail's route, and
 * "Open in Shift" opens the route in the app for people who have it.
 *
 * Email only for the 4-week test (no text-message service yet). Same checks
 * as every website form that takes an address: the hidden field and
 * Turnstile. This one sends to the address typed, so it also refuses a 4th
 * send to one address in a day and stops at 300 sends a day in all.
 * Counted in trail_phone_sends (Shift 01908); the page counts
 * trail_send_to_phone in PostHog.
 */

const SITE = 'https://www.gogreenstreets.org'
const PER_ADDRESS_PER_DAY = 3
const ALL_PER_DAY = 300
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const ID = /^[a-z0-9][a-z0-9-]{1,80}$/

type Target = { name: string; roamId: string | null; photo: string | null; credit: string | null; path: string }

async function findTarget(page: 'trail' | 'roam', id: string): Promise<Target | null> {
  const db = createServerSupabaseClient()
  if (page === 'roam') {
    const { data } = await db.from('roams').select('id, name, hero_image_url, hero_image_attribution, active').eq('id', id).maybeSingle()
    if (!data?.active) return null
    return { name: data.name, roamId: data.id, photo: data.hero_image_url, credit: data.hero_image_attribution, path: `/shift/roams/${encodeURIComponent(id)}` }
  }
  const [trailRes, linkRes] = await Promise.all([
    db.from('trails').select('id, name, hero_image_url, hero_image_attribution').eq('id', id).eq('status', 'approved').eq('active', true).maybeSingle(),
    db.from('roam_trails').select('roam_id, relation, is_tour').eq('trail_id', id).limit(20),
  ])
  if (!trailRes.data) return null
  // The route Shift's setup opens for this trail: the tour first, then a route
  // on the trail (app/(onboarding)/trail.tsx findRoute ranks them the same way).
  const ranked = (linkRes.data ?? [])
    .slice()
    .sort((a, b) => Number(b.is_tour) - Number(a.is_tour) || Number(b.relation === 'uses') - Number(a.relation === 'uses'))
  const roamId = ranked[0]?.roam_id ?? null
  let photo: string | null = trailRes.data.hero_image_url
  let credit: string | null = trailRes.data.hero_image_attribution
  // The page's own rule: with no photo of the trail, the tour's photo when it
  // is of the place (never a stock image).
  if (!photo && roamId) {
    const { data: r } = await db.from('roams').select('hero_image_url, hero_image_attribution').eq('id', roamId).maybeSingle()
    if (r?.hero_image_url && !/unsplash/i.test(`${r.hero_image_attribution ?? ''} ${r.hero_image_url}`)) {
      photo = r.hero_image_url
      credit = r.hero_image_attribution
    }
  }
  return { name: trailRes.data.name, roamId, photo, credit, path: `/trails/${encodeURIComponent(id)}` }
}

function buildEmail(t: Target, link: string): string {
  const photo = t.photo && /^https:\/\//.test(t.photo) && !/unsplash/i.test(`${t.credit ?? ''} ${t.photo}`)
    ? emailPhoto(t.photo, t.name, t.credit ? `Photo: ${t.credit.replace(/^photo:\s*/i, '')}` : null)
    : ''
  return streetEmail({
    headline: escapeHtml(t.name),
    sub: 'The map and the places to get on, ready on your phone.',
    preheader: `Open this on your phone: ${escapeHtml(t.name)}`,
    bodyHtml:
      photo +
      emailP('Here&rsquo;s the trail you were looking at. Open this email on your phone and tap below.') +
      emailButton(link, 'Open the trail') +
      emailP(t.roamId
        ? 'Get the Shift app from that page and it opens on this trail&rsquo;s route. Shift counts your walk or ride when you go.'
        : 'Get the Shift app from that page and Shift counts your walk or ride when you go.') +
      emailP('You asked for this on gogreenstreets.org. It&rsquo;s the only email we&rsquo;ll send about it.', 'font-size:14px;color:#4A4D68;'),
  })
}

export async function POST(req: Request) {
  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'invalid' }, { status: 400 })
  }
  const page = body.page === 'roam' ? 'roam' : 'trail'
  const id = typeof body.id === 'string' ? body.id.trim() : ''
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase().slice(0, 200) : ''
  if (!ID.test(id) || !EMAIL.test(email)) return Response.json({ error: 'invalid' }, { status: 400 })

  // A bot that fills the hidden field gets the usual answer and nothing is sent.
  if (isHoneypot(body)) {
    await recordFormBlocked('send_to_phone', 'honeypot')
    return Response.json({ ok: true })
  }
  if (!(await passesHumanCheck(req, body.turnstile, 'send_to_phone'))) {
    return Response.json({ error: 'verify' }, { status: 403 })
  }

  const db = createServerSupabaseClient()
  const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString()
  const [mine, all] = await Promise.all([
    db.from('trail_phone_sends').select('id', { count: 'exact', head: true }).eq('email', email).gte('created_at', since),
    db.from('trail_phone_sends').select('id', { count: 'exact', head: true }).gte('created_at', since),
  ])
  if ((mine.count ?? 0) >= PER_ADDRESS_PER_DAY || (all.count ?? 0) >= ALL_PER_DAY) {
    await recordFormBlocked('send_to_phone', (mine.count ?? 0) >= PER_ADDRESS_PER_DAY ? 'address_limit' : 'daily_limit')
    return Response.json({ error: 'limit' }, { status: 429 })
  }

  const target = await findTarget(page, id)
  if (!target) return Response.json({ error: 'not_found' }, { status: 404 })

  const link = `${SITE}${target.path}?from=phone&utm_source=send_to_phone&utm_medium=email&utm_campaign=${encodeURIComponent(id)}${page === 'roam' ? '#route' : '#map'}`
  const key = process.env.RESEND_API_KEY
  if (!key) return Response.json({ error: 'error' }, { status: 503 })
  try {
    const sent = await new Resend(key).emails.send({
      from: 'Shift <noreply@gogreenstreets.org>',
      to: email,
      subject: `Open on your phone: ${target.name}`,
      html: buildEmail(target, link),
    })
    if (sent.error) throw new Error(sent.error.message)
  } catch (e) {
    console.error('[send-to-phone] send failed:', (e as Error).message)
    return Response.json({ error: 'error' }, { status: 502 })
  }

  const { error } = await db.from('trail_phone_sends').insert({ trail_id: id, roam_id: target.roamId, page, email })
  if (error) console.error('[send-to-phone] count failed:', error.message)
  return Response.json({ ok: true })
}
