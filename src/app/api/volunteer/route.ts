import { createServerSupabaseClient } from '@/lib/supabase-server'
import { Resend } from 'resend'
import { escapeHtml } from '@/lib/html'
import { passesHumanCheck } from '@/lib/server/human-check'
import { AMBASSADOR_ROLE, ambassadorTrainingPath } from '@/lib/server/ambassador'
import { answersSummary, cleanAnswers, followUpFor, matchSteps, rolesFor, STEP_TITLE, TABLING_ROLE } from '@/lib/volunteer/steps'

const resend = new Resend(process.env.RESEND_API_KEY!)

interface VolunteerBody {
  name: string
  email: string
  roles: string[]
  about?: string
  referral?: string
  website?: string // honeypot
  turnstile?: string // Cloudflare Turnstile token (lib/server/human-check)
  /** The five-question sign-up (lib/volunteer/steps). Roles are then worked out here, not taken from the page. */
  answers?: unknown
  /** Five-question sign-up only: the newsletter box, unticked by default. */
  newsletter?: boolean
  /** Worked out here for Keith's email: the steps the person saw, and what he owes them. */
  shown?: { title: string; todo: string | null }[]
}

function buildEmailHtml(body: VolunteerBody, trainingUrl: string | null): string {
  const lines: string[] = [
    `<p><strong>Name:</strong> ${escapeHtml(body.name)}</p>`,
    `<p><strong>Email:</strong> ${escapeHtml(body.email)}</p>`,
    `<p><strong>Roles:</strong> ${escapeHtml(body.roles.join(', '))}</p>`,
  ]

  if (body.shown?.length) {
    lines.push(
      `<br/><p><strong>What they saw, and what you owe them:</strong></p>`,
      `<ul>${body.shown.map((s) => `<li>${escapeHtml(s.title)}: ${escapeHtml(s.todo ?? 'nothing, the page does it')}</li>`).join('')}</ul>`,
    )
  }
  if (body.roles.includes(TABLING_ROLE) && body.answers !== undefined) {
    lines.push(`<p><strong>They asked to staff a table.</strong> Plan their first outing with them.</p>`)
  }

  if (body.about) {
    lines.push(
      `<br/><p><strong>About:</strong></p>`,
      `<p>${escapeHtml(body.about).replace(/\n/g, '<br/>')}</p>`,
    )
  }

  if (body.referral) {
    lines.push(`<p><strong>How they heard about volunteering:</strong> ${escapeHtml(body.referral)}</p>`)
  }

  if (trainingUrl) {
    lines.push(`<p><strong>Their ambassador training (they saw this link on the thank-you screen):</strong> <a href="${trainingUrl}">${trainingUrl}</a></p>`)
  }

  lines.push(
    `<hr/>`,
    `<p style="color:#888;font-size:12px">Submitted via gogreenstreets.org/get-involved<br/>${new Date().toISOString()}</p>`,
  )

  return lines.join('\n')
}

export async function POST(req: Request) {
  let body: VolunteerBody
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Invalid request body' }, { status: 400 })
  }

  // Honeypot check — bots fill this in, real users don't see it
  if (body.website) {
    return Response.json({ success: true })
  }

  if (!(await passesHumanCheck(req, body.turnstile, 'volunteer'))) {
    return Response.json(
      { error: 'We couldn’t confirm you’re a person. Please try again, or email us at info@gogreenstreets.org.' },
      { status: 400 },
    )
  }

  // Server-side validation
  if (!body.name?.trim() || !body.email?.trim()) {
    return Response.json({ error: 'Name and email are required' }, { status: 400 })
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(body.email)) {
    return Response.json({ error: 'Invalid email address' }, { status: 400 })
  }

  // Five-question sign-up: roles come from the answers (the same rules the page shows),
  // plus tabling when they asked for it. The old role-picker shape still works.
  body.shown = undefined // only ever worked out below, never taken from the page
  if (body.answers !== undefined) {
    const answers = cleanAnswers(body.answers)
    if (!answers) {
      return Response.json({ error: 'Please answer where you live and how much time you have' }, { status: 400 })
    }
    const asked = Array.isArray(body.roles) ? body.roles : []
    const steps = matchSteps(answers)
    body.roles = [...rolesFor(steps), ...(asked.includes(TABLING_ROLE) ? [TABLING_ROLE] : [])]
    body.shown = steps.map((s) => ({ title: STEP_TITLE[s.id], todo: followUpFor(s.id, answers) }))
    body.about = [answersSummary(answers), body.about?.trim()].filter(Boolean).join('\n\n')
  }

  if (!Array.isArray(body.roles) || body.roles.length === 0) {
    return Response.json({ error: 'Please select at least one role' }, { status: 400 })
  }

  // 1. Write to Supabase
  const supabase = createServerSupabaseClient()
  const { error: dbError } = await supabase
    .from('volunteer_inquiries')
    .insert({
      name: body.name.trim(),
      email: body.email.trim(),
      roles: body.roles,
      about: body.about?.trim() || null,
      referral: body.referral?.trim() || null,
    })

  if (dbError) {
    console.error('Volunteer form DB error:', dbError)
    return Response.json({ error: 'Database error' }, { status: 500 })
  }

  // 2. Sync to CRM contacts table
  try {
    const nameParts = body.name.trim().split(' ')
    const firstName = nameParts[0] || null
    const lastName = nameParts.slice(1).join(' ') || null

    const { data: existingContact } = await supabase
      .from('contacts')
      .select('id')
      .ilike('email', body.email.trim())
      .maybeSingle()

    let contactId = existingContact?.id

    if (!contactId) {
      const { data: newContact } = await supabase
        .from('contacts')
        .insert({
          first_name: firstName,
          last_name: lastName,
          email: body.email.trim(),
          classification_status: 'unclassified',
          // The five-question sign-up asks (unticked box); the old form always subscribed.
          loops_subscribed: body.answers !== undefined ? body.newsletter === true : true,
          source: 'manual',
          notes: `Volunteer inquiry. Roles: ${body.roles.join(', ')}${body.about ? '. About: ' + body.about.trim() : ''}`,
        })
        .select('id')
        .single()
      contactId = newContact?.id
    }

    if (contactId) {
      await supabase.from('interactions').insert({
        contact_id: contactId,
        type: 'note',
        direction: 'inbound',
        subject: 'Volunteer form submission',
        body: `Roles: ${body.roles.join(', ')}${body.about ? '\n\n' + body.about.trim() : ''}`,
        occurred_at: new Date().toISOString(),
      })
    }
  } catch (crmError) {
    console.error('CRM sync error:', crmError)
  }

  // 3. Shift Ambassadors get their training link right away (thank-you screen + Keith's email).
  let trainingPath: string | null = null
  if (body.roles.includes(AMBASSADOR_ROLE)) {
    try {
      trainingPath = await ambassadorTrainingPath(supabase, body.name, body.email)
    } catch (e) {
      console.error('Ambassador training link error:', e)
    }
  }
  const trainingUrl = trainingPath ? `https://www.gogreenstreets.org${trainingPath}` : null

  // 4. Send Resend notification
  try {
    await resend.emails.send({
      from: 'Shift Website <noreply@gogreenstreets.org>',
      to: 'keith@gogreenstreets.org',
      subject: `New volunteer inquiry: ${body.name.trim()}`,
      html: buildEmailHtml(body, trainingUrl),
    })
  } catch (emailError) {
    // Log but don't fail the request — the DB write succeeded
    console.error('Volunteer form email error:', emailError)
  }

  return Response.json({ success: true, trainingPath })
}
