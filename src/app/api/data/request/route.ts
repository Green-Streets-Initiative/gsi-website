import { Resend } from 'resend'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { escapeHtml } from '@/lib/html'
import { passesHumanCheck } from '@/lib/server/human-check'

// "Ask for access" on /data (Shift 01980). Saves the request and emails
// Keith a link to approve it; he approves each group once.
const SITE = 'https://www.gogreenstreets.org'

function clean(v: unknown, max: number): string {
  return typeof v === 'string' ? v.trim().slice(0, max) : ''
}

export async function POST(req: Request) {
  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'bad_body' }, { status: 400 })
  }
  if (clean(body.website, 200)) return Response.json({ ok: true }) // hidden trap field
  const org = clean(body.org_name, 160)
  const name = clean(body.contact_name, 120)
  const email = clean(body.email, 200).toLowerCase()
  const area = clean(body.area, 200) || null
  const useFor = clean(body.use_for, 600) || null
  if (org.length < 2 || name.length < 2 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return Response.json({ error: 'missing' }, { status: 400 })
  }
  if (!(await passesHumanCheck(req, body.turnstile, 'data_access'))) {
    return Response.json({ error: 'human_check' }, { status: 403 })
  }

  const supabase = createServerSupabaseClient()
  const { data, error } = await supabase
    .from('data_partner_requests')
    .insert({ org_name: org, contact_name: name, email, area, use_for: useFor })
    .select('approve_token')
    .single()
  if (error || !data) {
    console.error('[data/request] insert failed:', error?.message)
    return Response.json({ error: 'unavailable' }, { status: 503 })
  }

  try {
    const link = `${SITE}/data/approve/${data.approve_token}`
    await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: 'Shift Website <noreply@gogreenstreets.org>',
      to: 'keith@gogreenstreets.org',
      replyTo: email,
      subject: `Data access request: ${org}`,
      html: `<p><strong>${escapeHtml(org)}</strong> asked to see the walk audit data.</p>
<p>${escapeHtml(name)} · ${escapeHtml(email)}${area ? ` · ${escapeHtml(area)}` : ''}</p>
${useFor ? `<p>“${escapeHtml(useFor)}”</p>` : ''}
<p><a href="${link}" style="display:inline-block;background:#2966E5;color:#fff;padding:12px 20px;border-radius:10px;font-weight:bold;text-decoration:none">Approve or decline</a></p>`,
    })
  } catch (e) {
    console.error('[data/request] email failed:', (e as Error).message)
  }
  return Response.json({ ok: true })
}
