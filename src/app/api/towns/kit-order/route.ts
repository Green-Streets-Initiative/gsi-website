import { Resend } from 'resend'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { isHoneypot } from '@/lib/signup-guard'
import { passesHumanCheck, recordFormBlocked } from '@/lib/server/human-check'
import { placesKey } from '@/lib/server/places'
import { isOutsideArea } from '@/lib/nearby/share'
import { emailButton, emailP, emailPhoto, escapeHtml, streetEmail } from '@/lib/server/street-email'
import { kitTown } from '@/lib/towns/kit'
import { lessonReaches } from '@/lib/server/kit-lesson'

/*
 * A getting-around kit order from a town page (PLG L-31, lib/towns/kit.ts).
 * The person picks their address from the suggestions and gives an email.
 * The address is checked with Google here (the page's coordinates aren't
 * trusted), the order is saved in town_kit_orders (Shift 01908), GSI gets an
 * email with the two print links, and the person gets one confirmation.
 * Same bot checks as every form that takes an address.
 */

const SITE = 'https://www.gogreenstreets.org'
const ORDERS_TO = 'info@gogreenstreets.org'
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PLACE_ID = /^[A-Za-z0-9_-]{10,300}$/
const ALL_PER_DAY = 200
// No 0/O, 1/I/L: the code is read off paper.
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'

type Place = { address: string; street: string | null; lat: number; lng: number; inMa: boolean }

async function lookUp(placeId: string): Promise<Place | null> {
  const key = placesKey()
  if (!key) return null
  const res = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`, {
    headers: { 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': 'formattedAddress,location,addressComponents' },
    signal: AbortSignal.timeout(8000),
  })
  if (!res.ok) return null
  const d = (await res.json()) as {
    formattedAddress?: string
    location?: { latitude: number; longitude: number }
    addressComponents?: { longText?: string; shortText?: string; types?: string[] }[]
  }
  if (!d.location || !d.formattedAddress) return null
  const comp = (t: string) => d.addressComponents?.find((c) => c.types?.includes(t))
  return {
    address: d.formattedAddress.replace(/, USA$/, ''),
    street: comp('route')?.longText ?? null,
    lat: d.location.latitude,
    lng: d.location.longitude,
    inMa: comp('administrative_area_level_1')?.shortText === 'MA',
  }
}

function newCode(prefix: string): string {
  const bytes = crypto.getRandomValues(new Uint8Array(5))
  return prefix + Array.from(bytes, (b) => CODE_CHARS[b % CODE_CHARS.length]).join('')
}

function confirmEmail(townName: string, street: string, nearbyUrl: string, lesson: boolean): string {
  return streetEmail({
    headline: 'Your kit is on its way',
    sub: `Getting around from ${escapeHtml(street)}, printed and mailed to you.`,
    preheader: `Your ${escapeHtml(townName)} getting-around kit is on its way.`,
    bodyHtml:
      emailPhoto(`${SITE}/images/towns/kit-boston.jpg`, 'A getting-around kit: the neighborhood map and the lesson card', null, 414) +
      emailP('Look for it in your mailbox within a week. Inside:') +
      `<ul style="margin:0 0 16px 20px;padding:0;font-family:'Trebuchet MS','Lucida Grande',Verdana,sans-serif;font-size:16px;line-height:1.6;color:#191A2E;">` +
      `<li>a map of the T stops, buses and Bluebikes docks near your home, with the walk to each and how often trains and buses come</li>` +
      `<li>the bike routes near your home</li>` +
      (lesson ? `<li>a free bike lesson near home, if you'd like one</li>` : '') +
      `<li>the Shift app, to plan trips from home by foot, bike or the T</li></ul>` +
      emailP('Want it now? The same map is live here:') +
      emailButton(nearbyUrl, 'See what&rsquo;s near you') +
      emailP('You asked for this on gogreenstreets.org. This is the only email about your kit.', 'font-size:14px;color:#4A4D68;'),
  })
}

export async function POST(req: Request) {
  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'invalid' }, { status: 400 })
  }
  const town = typeof body.town === 'string' ? body.town : ''
  const kit = kitTown(town)
  const placeId = typeof body.placeId === 'string' ? body.placeId : ''
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase().slice(0, 200) : ''
  const unit = typeof body.unit === 'string' ? body.unit.trim().slice(0, 30) : ''
  if (!kit || !PLACE_ID.test(placeId) || !EMAIL.test(email)) return Response.json({ error: 'invalid' }, { status: 400 })

  if (isHoneypot(body)) {
    await recordFormBlocked('town_kit', 'honeypot')
    return Response.json({ ok: true })
  }
  if (!(await passesHumanCheck(req, body.turnstile, 'town_kit'))) {
    return Response.json({ error: 'verify' }, { status: 403 })
  }

  const place = await lookUp(placeId).catch(() => null)
  if (!place) return Response.json({ error: 'address' }, { status: 400 })
  // The kit is the Nearby sheet, which covers Greater Boston.
  if (!place.inMa || isOutsideArea(place.lat, place.lng)) return Response.json({ error: 'area' }, { status: 400 })

  const db = createServerSupabaseClient()
  const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString()
  const { count } = await db.from('town_kit_orders').select('id', { count: 'exact', head: true }).gte('created_at', since)
  if ((count ?? 0) >= ALL_PER_DAY) {
    await recordFormBlocked('town_kit', 'daily_limit')
    return Response.json({ error: 'limit' }, { status: 429 })
  }

  const address = unit ? `${place.address.replace(/,/, `, ${unit},`)}` : place.address
  let order: { id: string; code: string; print_token: string } | null = null
  for (let attempt = 0; attempt < 3 && !order; attempt++) {
    const { data, error } = await db
      .from('town_kit_orders')
      .insert({ town_slug: town, address, street: place.street, lat: place.lat, lng: place.lng, email, code: newCode(kit.short) })
      .select('id, code, print_token')
      .single()
    if (data) order = data
    else if (error?.code === '23505' && /one_per_home/.test(error.message)) return Response.json({ ok: true, already: true })
    else if (error?.code !== '23505') {
      console.error('[kit-order] save failed:', error?.message)
      return Response.json({ error: 'error' }, { status: 500 })
    }
  }
  if (!order) return Response.json({ error: 'error' }, { status: 500 })

  const townName = typeof body.townName === 'string' ? body.townName.slice(0, 60) : 'your town'
  const label = place.street ?? townName
  const sheet = `${SITE}/nearby/print?lat=${place.lat.toFixed(5)}&lng=${place.lng.toFixed(5)}&label=${encodeURIComponent(label)}`
  const card = `${SITE}/shift/towns/kit/${order.id}?t=${order.print_token}`
  const nearby = `${SITE}/nearby?lat=${place.lat.toFixed(4)}&lng=${place.lng.toFixed(4)}&label=${encodeURIComponent(label)}&utm_source=town_kit&utm_medium=email`

  const lesson = await lessonReaches(place.lat, place.lng)
  const key = process.env.RESEND_API_KEY
  if (key) {
    const resend = new Resend(key)
    await Promise.all([
      resend.emails.send({
        from: 'Shift Website <noreply@gogreenstreets.org>',
        to: ORDERS_TO,
        subject: `Kit to mail: ${address}`,
        html:
          `<p style="font-family:sans-serif;font-size:16px;">New ${escapeHtml(townName)} getting-around kit order (PLG L-31).</p>` +
          `<p style="font-family:sans-serif;font-size:16px;"><b>Mail to:</b> ${escapeHtml(address)}<br><b>Email:</b> ${escapeHtml(email)}<br><b>Kit code:</b> ${order.code}<br><b>Free lesson reaches them:</b> ${lesson ? 'yes (on the card)' : 'no (left off the card)'}</p>` +
          `<p style="font-family:sans-serif;font-size:16px;">Print both, fold the sheet, and mail them together:</p>` +
          `<p style="font-family:sans-serif;font-size:16px;">1. <a href="${sheet}">The neighborhood sheet</a> (one letter page)<br>2. <a href="${card}">The lesson and Shift card</a> (one letter page)</p>`,
      }).catch((e) => console.error('[kit-order] GSI email failed:', (e as Error).message)),
      resend.emails.send({
        from: 'Shift <noreply@gogreenstreets.org>',
        to: email,
        subject: 'Your getting-around kit is on its way',
        html: confirmEmail(townName, place.street ?? address, nearby, lesson),
      }).catch((e) => console.error('[kit-order] confirmation failed:', (e as Error).message)),
    ])
  }
  return Response.json({ ok: true })
}
