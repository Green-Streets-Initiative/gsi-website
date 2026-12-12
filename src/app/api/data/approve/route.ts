import { Resend } from 'resend'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { escapeHtml } from '@/lib/html'

// Keith's approve link for a data access request (Shift 01980). The token in
// the link is the secret; approving creates the group's sign-in (no
// password: they sign in with an email link) and tells them it's ready.
const SITE = 'https://www.gogreenstreets.org'
const TOKEN = /^[0-9a-f]{32}$/

export async function POST(req: Request) {
  let body: { token?: unknown; decision?: unknown }
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'bad_body' }, { status: 400 })
  }
  const token = typeof body.token === 'string' ? body.token : ''
  const decision = body.decision === 'approve' ? 'approved' : body.decision === 'decline' ? 'declined' : null
  if (!TOKEN.test(token) || !decision) return Response.json({ error: 'bad_request' }, { status: 400 })

  const supabase = createServerSupabaseClient()
  const { data: request } = await supabase
    .from('data_partner_requests')
    .select('id, org_name, contact_name, email, status')
    .eq('approve_token', token)
    .single()
  if (!request) return Response.json({ error: 'not_found' }, { status: 404 })
  if (request.status !== 'new') return Response.json({ ok: true, status: request.status })

  if (decision === 'approved') {
    // Their sign-in: an existing account with this email, or a new one.
    let userId: string | null = null
    const created = await supabase.auth.admin.createUser({ email: request.email, email_confirm: true })
    if (created.data?.user?.id) {
      userId = created.data.user.id
    } else {
      for (let page = 1; page <= 20 && !userId; page++) {
        const { data } = await supabase.auth.admin.listUsers({ page, perPage: 1000 })
        const users = data?.users ?? []
        userId = users.find((u) => u.email?.toLowerCase() === request.email.toLowerCase())?.id ?? null
        if (users.length < 1000) break
      }
    }
    if (!userId) return Response.json({ error: 'account' }, { status: 503 })
    const { error } = await supabase.from('data_partners').upsert(
      { user_id: userId, org_name: request.org_name, email: request.email, request_id: request.id, active: true },
      { onConflict: 'user_id' },
    )
    if (error) return Response.json({ error: 'unavailable' }, { status: 503 })
    try {
      await new Resend(process.env.RESEND_API_KEY).emails.send({
        from: 'Green Streets Initiative <noreply@gogreenstreets.org>',
        to: request.email,
        replyTo: 'keith@gogreenstreets.org',
        subject: 'Your walk audit data is ready',
        html: `<p>Hi ${escapeHtml(request.contact_name.split(' ')[0])},</p>
<p>You can now see and download walk audits, sidewalk reports and path conditions after snow, for any town, as CSV or GeoJSON.</p>
<p><a href="${SITE}/data" style="display:inline-block;background:#2966E5;color:#fff;padding:12px 20px;border-radius:10px;font-weight:bold;text-decoration:none">Open the data</a></p>
<p>Sign in with this email address and we'll send you a sign-in link. Others on your committee can ask for their own access at the same page.</p>
<p>Keith Anderson<br>Executive Director, Green Streets Initiative</p>`,
      })
    } catch (e) {
      console.error('[data/approve] email failed:', (e as Error).message)
    }
  }
  await supabase
    .from('data_partner_requests')
    .update({ status: decision, decided_at: new Date().toISOString() })
    .eq('id', request.id)
  return Response.json({ ok: true, status: decision })
}
