import { Resend } from 'resend'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { isHoneypot } from '@/lib/signup-guard'
import { passesHumanCheck, recordFormBlocked } from '@/lib/server/human-check'
import { escapeHtml } from '@/lib/server/street-email'

/*
 * "Tell me when there's a walk near me" or "I'd like to host one" from
 * /walk-audits (Keith 2026-12-11).
 * Saves the place and email (walk_audit_host_requests, Shift 01976) and emails
 * Keith, who sets the walk up with them. Same checks as every website form
 * that takes an address: the hidden field and Turnstile. At most 30 a day.
 */

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PER_DAY = 30

export async function POST(req: Request) {
  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'invalid' }, { status: 400 })
  }
  const place = typeof body.place === 'string' ? body.place.trim().slice(0, 300) : ''
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase().slice(0, 200) : ''
  const kind = body.kind === 'host' ? 'host' : 'notify'
  if (place.length < 2 || !EMAIL.test(email)) return Response.json({ error: 'invalid' }, { status: 400 })

  // Local dev server only: a street starting "TEST" shows the sent state, and
  // "TEST-ERROR" the error state, without saving or emailing anyone.
  if (process.env.NODE_ENV === 'development' && /^TEST/.test(place)) {
    return place.startsWith('TEST-ERROR') ? Response.json({ error: 'error' }, { status: 500 }) : Response.json({ ok: true })
  }

  if (isHoneypot(body)) {
    await recordFormBlocked('walk_audit_host', 'honeypot')
    return Response.json({ ok: true })
  }
  if (!(await passesHumanCheck(req, body.turnstile, 'walk_audit_host'))) {
    return Response.json({ error: 'verify' }, { status: 403 })
  }

  const db = createServerSupabaseClient()
  const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString()
  const { count } = await db.from('walk_audit_host_requests').select('id', { count: 'exact', head: true }).gte('created_at', since)
  if ((count ?? 0) >= PER_DAY) {
    await recordFormBlocked('walk_audit_host', 'daily_limit')
    return Response.json({ error: 'limit' }, { status: 429 })
  }

  const { error } = await db.from('walk_audit_host_requests').insert({ place, email, kind })
  if (error) {
    console.error('[walk-audit-host] save failed:', error.message)
    return Response.json({ error: 'error' }, { status: 500 })
  }

  const key = process.env.RESEND_API_KEY
  if (key) {
    try {
      await new Resend(key).emails.send({
        from: 'Shift Website <noreply@gogreenstreets.org>',
        to: 'keith@gogreenstreets.org',
        replyTo: email,
        subject: `${kind === 'host' ? 'Walk audit host request' : 'Walk audit: tell me about the next walk audit'}: ${place.slice(0, 80)}`,
        html:
          `<p style="font-family:sans-serif;font-size:16px;">${kind === 'host' ? 'Someone wants to host a walk audit.' : 'Someone wants to hear about the next walk audit near them.'}</p>` +
          `<p style="font-family:sans-serif;font-size:16px;"><b>Where:</b> ${escapeHtml(place)}<br><b>Email:</b> ${escapeHtml(email)}</p>` +
          `<p style="font-family:sans-serif;font-size:15px;color:#4A4D68;">${kind === 'host' ? 'Reply to plan the route. They were told you\'d write within a week.' : 'They were told they\'d get one email when a walk audit is scheduled near them.'}</p>`,
      })
    } catch (e) {
      console.error('[walk-audit-host] email failed:', (e as Error).message)
    }
  }
  return Response.json({ ok: true })
}
