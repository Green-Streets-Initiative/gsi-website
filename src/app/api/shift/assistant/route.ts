// The Shift assistant in the app, for everyone (Keith 2026-10-24: "The in-app
// assistant is not just for organizers, it's for all users"). The organizer
// assistant's design (src/app/api/organizers/assistant/route.ts), cards
// included: a tool that saves something pauses the turn on an approval card
// in thread.pending until the person taps (Keith 2026-10-24: "saving as a
// requirement for building rides ... would be logical"; Shift 01436).
//
// GET  ?thread_id=      the conversation so far (latest if no id); ?list=1 lists them
// POST { thread_id?, message?, decision?: { tool_use_id, approve, confirm_text? }, new_thread?,
//        carry_from?, rating?, screen?, match_id?, here?: { lat, lng }, location_off?, attachments?: [{ path }] }
//      streams newline-delimited JSON events while the assistant works:
//      {type:'thread', id} {type:'text', delta} {type:'tool', id, label}
//      {type:'tool_done', id, ok, link?} {type:'choices', options}
//      {type:'approval', tool_use_id, card} {type:'long'} {type:'error', message, code} {type:'ping'} {type:'done'}
//      match_id: opened from a Shift Together ride plan; checked as the person.
//      here: where the phone is, sent with each question when the person has
//      allowed location (Keith 2026-10-25). Used for that answer: it reaches the
//      model as context and as the start of a trip they ask about; the server
//      keeps nothing of it beyond the trips in their own conversation.
//      location_off: they asked about "here" and location is off for Shift on
//      the phone, so the assistant can say so once (2026-12-03).
//      attachments: one picture the app uploaded to <user>/inbox/ in the private
//      member-assistant-uploads bucket (lib/shift-assistant/uploads).
//      link is { screen, params?, label }: the app maps screen to its own route.
//      trip (on tool_done and in the transcript) is a planned trip the app
//      draws as a card: TripCard in lib/shift-assistant/tools.
// DELETE ?thread_id= | ?all=1   forget your conversations
//
// Stored exactly as the model saw it (Shift 01440), private to the person.
// Every model call is also logged to ai_usage_log (fn shift-assistant).

import Anthropic from '@anthropic-ai/sdk'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { choicesBesideButtons, choicesFilter, splitChoices } from '@/lib/assistant/choices'
import { SYSTEM_PROMPT, contextBlock, screenLabel } from '@/lib/shift-assistant/prompt'
import { DAILY_PERSON_CAP, MONTHLY_CAP } from '@/lib/shift-assistant/caps'
import { appLanguage, localizer, translateToolItems } from '@/lib/assistant/app-language'
import { ACTIVITY, CARD_FIXED, NEEDS_APPROVAL, approvalCard, roamsNamedIn, roamsOffered, toolsFor, runApproved, runTool, type ApprovalCard, type ToolCtx, type ToolResult, type TrailCard, type TripCard } from '@/lib/shift-assistant/tools'
import { inServiceArea } from '@/lib/server/trip'
import { claimUpload, foldersIn, imageMark, inboxPath, lastImage, markedPath, removeFolders, signedUrls, withImages } from '@/lib/shift-assistant/uploads'

export const runtime = 'nodejs'
export const maxDuration = 300

// A local server can try another model for the stress test (scripts/member-assistant-eval).
const MODEL = process.env.SHIFT_ASSISTANT_MODEL || 'claude-sonnet-5-5'
const SUMMARY_MODEL = 'claude-haiku-5-5'
const MAX_STEPS = 8
/** A step whose answer hasn't started within a minute is retried once, then
 *  the turn fails with its error, instead of holding the conversation (and
 *  the function) until the platform's 300 s limit. (The SDK's timeout covers
 *  the wait for the answer to start, not the stream after it.) */
const anthropic = () => new Anthropic({ timeout: 60_000, maxRetries: 1 })
const SOFT_CONTEXT = 50_000
/** A step that goes on to look something up can open with a working note
 *  ("Let me try some specific trail names."), though the prompt says not to.
 *  Words up to this long before a lookup are kept from the screen. */
const NOTE_MAX = 280
/** Tools that only add a button or a note: words before them are the reply. */
const BUTTON_TOOLS = new Set(['open_screen', 'note_feedback'])
const isNote = (text: string, blocks: Record<string, unknown>[]) =>
  text.trim().length <= NOTE_MAX && blocks.some((b) => b.type === 'tool_use' && !BUTTON_TOOLS.has(String(b.name)))
const HARD_CONTEXT = 120_000

type PendingCard = { tool_use_id: string; name: string; input: Record<string, unknown>; card: ApprovalCard; decided?: boolean }
type Pending = { results: Record<string, Anthropic.Beta.BetaToolResultBlockParam>; order: string[]; cards: PendingCard[] }
type Thread = { id: string; pending: Pending | null }
const sameText = (a: unknown, b: unknown) => String(a ?? '').trim().toLowerCase() === String(b ?? '').trim().toLowerCase()
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// ── Auth: a signed-in person the assistant is on for ──

async function authorize(request: Request, opts: { ownDataOnly?: boolean } = {}) {
  const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '')
  if (!token) return { error: Response.json({ error: 'Sign in again to continue.', code: 'signed_out' }, { status: 401 }) }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  const { data: { user } } = await createClient(url, anonKey, { auth: { persistSession: false } }).auth.getUser(token)
  if (!user) return { error: Response.json({ error: 'Sign in again to continue.', code: 'signed_out' }, { status: 401 }) }
  const userClient = createClient(url, anonKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  })
  if (!opts.ownDataOnly) {
    const { data: available } = await userClient.rpc('shift_assistant_available')
    if (available !== true) return { error: Response.json({ error: 'The assistant is not on for your account yet.', code: 'not_on' }, { status: 403 }) }
  }
  return { token, user, userClient, admin: createServerSupabaseClient() }
}

async function loadThread(admin: SupabaseClient, userId: string, threadId?: string | null): Promise<Thread | null> {
  let q = admin.from('member_assistant_threads').select('id, pending').eq('user_id', userId).is('archived_at', null)
  q = threadId ? q.eq('id', threadId) : q.order('updated_at', { ascending: false }).limit(1)
  const { data } = await q.maybeSingle()
  return (data as Thread | null) ?? null
}

async function loadMessages(admin: SupabaseClient, threadId: string): Promise<{ id: number; role: 'user' | 'assistant'; content: unknown }[]> {
  const { data } = await admin.from('member_assistant_messages').select('id, role, content').eq('thread_id', threadId).order('id')
  return (data ?? []) as { id: number; role: 'user' | 'assistant'; content: unknown }[]
}

async function contextSize(admin: SupabaseClient, threadId: string): Promise<number> {
  const { data } = await admin.from('member_assistant_messages').select('usage').eq('thread_id', threadId).eq('role', 'assistant').order('id', { ascending: false }).limit(1).maybeSingle()
  const u = ((data as { usage?: Record<string, number> } | null)?.usage ?? {}) as Record<string, number>
  return (u.input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0)
}

async function summarizeThread(admin: SupabaseClient, threadId: string): Promise<string | null> {
  const lines: string[] = []
  for (const m of await loadMessages(admin, threadId)) {
    for (const b of Array.isArray(m.content) ? (m.content as Record<string, unknown>[]) : []) {
      if (b.type !== 'text' || typeof b.text !== 'string' || !b.text.trim() || b.text.startsWith('[Carried over')) continue
      if (markedPath(b.text)) { lines.push('Person: (sent a picture)'); continue }
      lines.push(`${m.role === 'user' ? 'Person' : 'Assistant'}: ${b.text.replace(/<choices>[\s\S]*?<\/choices>/g, '').trim()}`)
    }
  }
  const text = lines.join('\n\n').slice(-40_000)
  if (!text) return null
  try {
    const msg = await anthropic().messages.create({
      model: SUMMARY_MODEL,
      max_tokens: 2000,
      messages: [{
        role: 'user',
        content: `Summarize this conversation between a person and the Shift app's assistant, so the assistant can pick it up in a fresh conversation. In under 150 words: the places and trips they asked about, what they decided or want to try, and what is still open. Facts only, no advice.\n\n<conversation>\n${text}\n</conversation>`,
      }],
    })
    await logUsage(admin, 'summary', msg.model, msg.usage)
    return msg.content.filter((b): b is Anthropic.TextBlock => b.type === 'text').map((b) => b.text).join('').trim() || null
  } catch (e) {
    console.error('[shift-assistant] summary failed', e)
    return null
  }
}

/** Of the Roams a reply names, the ones it suggests going to: one named only
 *  to rule it out ("Wachusett has no train or bus") gets no card. On any
 *  failure, none. */
async function suggestedRoams(admin: SupabaseClient, reply: string, named: { id: string; name: string }[]): Promise<string[]> {
  try {
    const msg = await anthropic().messages.create({
      model: SUMMARY_MODEL,
      max_tokens: 1000,
      messages: [{
        role: 'user',
        content: `A trail assistant wrote this reply:\n<reply>\n${reply}\n</reply>\n\nWhich of these does the reply suggest the person go to, as a pick or another choice? Leave out any it names only to rule out or warn off.\n${named.map((n) => `${n.id}: ${n.name}`).join('\n')}\n\nAnswer with only the ids, comma-separated, or "none".`,
      }],
    })
    await logUsage(admin, 'cards', msg.model, msg.usage)
    const said = msg.content.filter((b): b is Anthropic.TextBlock => b.type === 'text').map((b) => b.text).join('')
    const ids = new Set(said.split(/[^A-Za-z0-9_-]+/))
    return named.map((n) => n.id).filter((id) => ids.has(id))
  } catch (e) {
    console.error('[shift-assistant] card check failed', e)
    return []
  }
}

/** One row per model call in ai_usage_log, so spend shows by feature the same day. */
async function logUsage(admin: SupabaseClient, feature: string, model: string, u: Anthropic.Usage | Anthropic.Beta.BetaUsage) {
  await admin.from('ai_usage_log').insert({
    fn: 'shift-assistant', feature, model,
    input_tokens: u.input_tokens ?? 0, output_tokens: u.output_tokens ?? 0,
    cache_read_tokens: u.cache_read_input_tokens ?? 0, cache_write_tokens: u.cache_creation_input_tokens ?? 0,
  }).then(({ error }) => { if (error) console.warn('[shift-assistant] usage log failed', error.message) })
}

// ── The transcript, as the app shows it ──

type Item =
  | { kind: 'user'; text: string }
  | { kind: 'user_image'; url: string }
  | { kind: 'carried' }
  | { kind: 'assistant'; text: string; msgId?: number; rated?: 'up' | 'down' }
  | { kind: 'tool'; id: string; label: string; ok?: boolean; link?: ToolResult['link']; trip?: TripCard; trail?: TrailCard; card?: { title: string; decision: 'approved' | 'declined' } }
  | { kind: 'choices'; options: string[] }
  | { kind: 'approval'; tool_use_id: string; card: ApprovalCard }

function transcript(messages: { id?: number; role: string; content: unknown }[], pending: Pending | null, ratings: Map<number, boolean>, images: Map<string, string>): Item[] {
  const items: Item[] = []
  const byId = new Map<string, Extract<Item, { kind: 'tool' }>>()
  for (const m of messages) {
    const blocks = (Array.isArray(m.content) ? m.content : [{ type: 'text', text: String(m.content) }]) as Record<string, unknown>[]
    const said = blocks.filter((b) => b.type === 'text').map((b) => String(b.text ?? '')).join('')
    const note = m.role === 'assistant' && isNote(said, blocks)
    for (const b of blocks) {
      if (b.type === 'text' && typeof b.text === 'string' && b.text.trim()) {
        if (note) continue
        if (m.role === 'user' && b.text.startsWith('[Carried over')) { items.push({ kind: 'carried' }); continue }
        const pic = m.role === 'user' ? markedPath(b.text) : null
        if (pic) { items.push({ kind: 'user_image', url: images.get(pic) ?? '' }); continue }
        if (m.role === 'user') { items.push({ kind: 'user', text: b.text }); continue }
        const sp = splitChoices(b.text)
        if (sp.text) {
          const r = m.id != null ? ratings.get(m.id) : undefined
          items.push({ kind: 'assistant', text: sp.text, msgId: m.id, ...(r == null ? {} : { rated: r ? 'up' : 'down' }) })
        }
        if (sp.options.length) items.push({ kind: 'choices', options: sp.options })
      } else if (b.type === 'tool_use') {
        const name = String(b.name)
        // A card added after the reply (toolu_card_) shows no step line.
        const it: Extract<Item, { kind: 'tool' }> = { kind: 'tool', id: String(b.id), label: String(b.id).startsWith('toolu_card_') ? '' : ACTIVITY[name] ?? '' }
        byId.set(String(b.id), it)
        items.push(it)
      } else if (b.type === 'tool_result') {
        const it = byId.get(String(b.tool_use_id))
        if (!it) continue
        let parsed: Record<string, unknown> = {}
        try { parsed = JSON.parse(String(b.content ?? '{}')) } catch { /* not ours */ }
        it.ok = !b.is_error
        if (parsed._link) it.link = parsed._link as ToolResult['link']
        if (parsed._trip) it.trip = parsed._trip as TripCard
        if (parsed._trail) it.trail = parsed._trail as TrailCard
        if (parsed._card) it.card = parsed._card as { title: string; decision: 'approved' | 'declined' }
      }
    }
  }
  const waiting = new Set((pending?.cards ?? []).filter((c) => !c.decided).map((c) => c.tool_use_id))
  const lastUser = Math.max(items.map((i) => i.kind).lastIndexOf('user'), items.map((i) => i.kind).lastIndexOf('user_image'))
  const cleaned = items.filter((i, idx) => i.kind !== 'choices' || idx > lastUser)
  // The live stream's rules, so a reopened conversation looks the same: one
  // step line per label in a turn, and no tap answer that repeats a button.
  let steps = new Set<string>()
  let buttons: string[] = []
  for (const i of cleaned) {
    if (i.kind === 'user' || i.kind === 'user_image') { steps = new Set(); buttons = [] }
    else if (i.kind === 'tool') {
      if (i.label && steps.has(i.label)) i.label = ''
      else if (i.label) steps.add(i.label)
      if (i.link) buttons.push(i.link.label)
      if (i.trail) buttons.push(i.trail.open_label)
    } else if (i.kind === 'choices') i.options = choicesBesideButtons(i.options, buttons)
  }
  // Tap answers go last, under any cards, as they arrive live.
  const tail = cleaned.findIndex((i, idx) => i.kind === 'choices' && idx > lastUser)
  if (tail >= 0) cleaned.push(...cleaned.splice(tail, 1))
  for (const c of pending?.cards ?? []) if (!c.decided) cleaned.push({ kind: 'approval', tool_use_id: c.tool_use_id, card: c.card })
  return cleaned.filter((i) => i.kind !== 'tool' || ((i.label || i.link || i.trip || i.trail || i.card) && !waiting.has(i.id)))
}

function resultBlock(id: string, r: ToolResult, extra?: Record<string, unknown>): Anthropic.Beta.BetaToolResultBlockParam {
  return {
    type: 'tool_result',
    tool_use_id: id,
    content: JSON.stringify({ ...r.content, ...(r.link ? { _link: r.link } : {}), ...(r.trip ? { _trip: r.trip } : {}), ...(r.trail ? { _trail: r.trail } : {}), ...(extra ?? {}) }),
    ...(r.isError ? { is_error: true } : {}),
  }
}

// ── GET ──

export async function GET(request: Request) {
  const url = new URL(request.url)
  const listing = url.searchParams.get('list') === '1'
  const memories = url.searchParams.get('memories') === '1'
  const auth = await authorize(request, { ownDataOnly: listing || memories })
  if ('error' in auth) return auth.error
  // What I remember (the app's screen): their notes, oldest first.
  if (memories) {
    const { data } = await auth.admin.from('member_assistant_memories').select('id, note, created_at')
      .eq('user_id', auth.user.id).order('created_at').limit(50)
    return Response.json({ memories: data ?? [] })
  }
  if (listing) {
    const { data } = await auth.admin.from('member_assistant_threads').select('id, title, updated_at, pending')
      .eq('user_id', auth.user.id).is('archived_at', null).order('updated_at', { ascending: false }).limit(50)
    return Response.json({
      threads: ((data ?? []) as { id: string; title: string | null; updated_at: string; pending: Pending | null }[]).map((t) => ({
        id: t.id, title: t.title || 'Conversation', updated_at: t.updated_at, waiting: !!t.pending?.cards?.some((c) => !c.decided),
      })),
    })
  }
  const thread = await loadThread(auth.admin, auth.user.id, url.searchParams.get('thread_id'))
  if (!thread) return Response.json({ thread_id: null, items: [] })
  const [messages, rated] = await Promise.all([
    loadMessages(auth.admin, thread.id),
    auth.admin.from('member_assistant_ratings').select('message_id, up').eq('thread_id', thread.id).eq('user_id', auth.user.id),
  ])
  const ratings = new Map(((rated.data ?? []) as { message_id: number; up: boolean }[]).map((r) => [Number(r.message_id), r.up]))
  const pics = messages.flatMap((m) => m.role === 'user' && Array.isArray(m.content)
    ? (m.content as Record<string, unknown>[]).map((b) => (b.type === 'text' ? markedPath(b.text) : null)).filter((p): p is string => !!p)
    : [])
  const images = await signedUrls(auth.admin, pics, 3600)
  // Step lines and buttons in the app's language; cards were saved in it.
  const items = await translateToolItems(appLanguage(request), transcript(messages, thread.pending, ratings, images), (m, u) => void logUsage(auth.admin, 'translate', m, u))
  return Response.json({ thread_id: thread.id, items, long: (await contextSize(auth.admin, thread.id)) > SOFT_CONTEXT })
}

// ── DELETE ──

export async function DELETE(request: Request) {
  const url = new URL(request.url)
  const auth = await authorize(request, { ownDataOnly: true })
  if ('error' in auth) return auth.error
  // Forget one note, or every note, from the What I remember screen.
  const memory = url.searchParams.get('memory_id')
  if (memory || url.searchParams.get('memories') === 'all') {
    if (memory && !UUID.test(memory)) return Response.json({ error: 'memory_id required' }, { status: 400 })
    let m = auth.admin.from('member_assistant_memories').delete().eq('user_id', auth.user.id)
    if (memory) m = m.eq('id', memory)
    const { error } = await m
    if (error) return Response.json({ error: 'Could not delete it.' }, { status: 500 })
    return Response.json({ ok: true })
  }
  const id = url.searchParams.get('thread_id')
  const all = url.searchParams.get('all') === '1'
  if (!id && !all) return Response.json({ error: 'thread_id required' }, { status: 400 })
  if (!all && !UUID.test(id!)) return Response.json({ error: 'thread_id required' }, { status: 400 })
  // Their pictures first: a conversation's files sit in its own folder.
  const mine = all ? [...(await foldersIn(auth.admin, auth.user.id)).map((f) => `${auth.user.id}/${f}`)] : [`${auth.user.id}/${id}`]
  await removeFolders(auth.admin, mine)
  let q = auth.admin.from('member_assistant_threads').delete().eq('user_id', auth.user.id)
  if (!all) q = q.eq('id', id!)
  const { error } = await q
  if (error) return Response.json({ error: 'Could not delete it.' }, { status: 500 })
  return Response.json({ ok: true })
}

// ── POST ──

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    thread_id?: string | null
    message?: string
    decision?: { tool_use_id: string; approve: boolean; confirm_text?: string }
    new_thread?: boolean
    carry_from?: string
    rating?: { message_id: number; up: boolean; note?: string }
    screen?: string
    match_id?: string
    here?: { lat?: unknown; lng?: unknown }
    location_off?: unknown
    /** Newer screens this app build can open (lib/assistant.ts NEWER_SCREENS). */
    screens?: unknown
    /** A picture the app uploaded first (one per question). */
    attachments?: { path?: unknown }[]
  } | null
  const auth = await authorize(request)
  if ('error' in auth) return auth.error
  const { admin, userClient, user, token } = auth

  if (body?.rating) {
    const id = Number(body.rating.message_id)
    const { data: msg } = await admin.from('member_assistant_messages')
      .select('id, thread_id, member_assistant_threads!inner(user_id)')
      .eq('id', id).eq('role', 'assistant').eq('member_assistant_threads.user_id', user.id).maybeSingle()
    if (!msg) return Response.json({ error: 'That reply is not in your conversation.' }, { status: 404 })
    const threadOf = (msg as { thread_id: string }).thread_id
    const note = String(body.rating.note ?? '').trim().slice(0, 1500) || null
    const up = !!body.rating.up
    const { error } = await admin.from('member_assistant_ratings')
      .upsert({ thread_id: threadOf, message_id: id, user_id: user.id, up, note }, { onConflict: 'message_id,user_id' })
    if (error) return Response.json({ error: "That didn't save." }, { status: 500 })
    if (!up) {
      await admin.from('admin_notifications').insert({
        level: 'info', source: 'shift_assistant', title: 'Thumbs down on the Shift assistant',
        body: [note && `"${note}"`, `${user.email ?? user.id}. Conversation ${threadOf}, reply ${id}.`].filter(Boolean).join('\n'),
        context: { kind: 'shift_assistant_rating', thread_id: threadOf, message_id: id },
      })
    }
    return Response.json({ ok: true })
  }

  const text = (body?.message ?? '').trim().slice(0, 2000)
  const upload = Array.isArray(body?.attachments) ? inboxPath(user.id, body.attachments[0]?.path) : null
  if (!text && !upload && !body?.decision) return Response.json({ error: 'Say something first.', code: 'empty' }, { status: 400 })

  // Opened from a Shift Together ride plan: only the id travels, checked as
  // the person (get_ride_plan returns nothing for a match that isn't theirs).
  let planNote: string | null = null
  if (typeof body?.match_id === 'string' && UUID.test(body.match_id)) {
    const { data: plan } = await userClient.rpc('get_ride_plan', { p_match_id: body.match_id })
    const role = (plan as { role?: string } | null)?.role
    if (role === 'guide' || role === 'learner') planNote = `their first ride plan (match_id ${body.match_id}), where they are the ${role}. Read it with get_ride_plan before answering about it.`
  }

  const lockUntil = new Date(Date.now() + 3 * 60_000).toISOString()
  let thread = body?.new_thread ? null : await loadThread(admin, user.id, body?.thread_id)
  if (thread && !body?.decision && (await contextSize(admin, thread.id)) > HARD_CONTEXT) {
    return Response.json({ error: 'This conversation has got too long to continue. Start a fresh one; the assistant brings a summary.', code: 'too_long', long: true }, { status: 409 })
  }
  // A new question takes one from the caps; approving a card answers one already asked.
  if (!body?.decision) {
    const { data: took, error: capError } = await admin.rpc('take_member_assistant_question', { p_user_id: user.id, p_daily: DAILY_PERSON_CAP, p_monthly: MONTHLY_CAP })
    if (capError) return Response.json({ error: 'The assistant is unavailable right now. Every screen of the app works as usual.', code: 'unavailable' }, { status: 503 })
    if (took === 'monthly') return Response.json({ error: "The assistant has reached this month's limit. Every screen of the app works as usual.", code: 'monthly_cap' }, { status: 429 })
    if (took === 'daily') return Response.json({ error: "You've used the assistant a lot today. It'll be ready again tomorrow; every screen works as usual.", code: 'daily_cap' }, { status: 429 })
  }
  let carryNote: string | null = null
  if (!thread && body?.carry_from) {
    const old = await loadThread(admin, user.id, body.carry_from)
    const summary = old ? await summarizeThread(admin, old.id) : null
    if (summary) carryNote = `[Carried over from an earlier conversation. Summary: ${summary}]`
  }
  if (thread) {
    const { data: claimed } = await admin.from('member_assistant_threads').update({ busy_until: lockUntil }).eq('id', thread.id)
      .or(`busy_until.is.null,busy_until.lt."${new Date().toISOString()}"`).select('id, pending').maybeSingle()
    if (!claimed) return Response.json({ error: "I'm still working on your last question. Give it a moment.", code: 'busy' }, { status: 409 })
    thread = claimed as Thread
  } else {
    const { data, error } = await admin.from('member_assistant_threads')
      .insert({ user_id: user.id, title: text.slice(0, 80) || (upload ? 'Picture' : 'Conversation'), busy_until: lockUntil }).select('id, pending').single()
    if (error || !data) return Response.json({ error: 'Could not start a conversation.', code: 'start_failed' }, { status: 500 })
    thread = data as Thread
  }
  const threadId = thread.id

  const { data: profile } = await admin.from('users').select('first_name').eq('id', user.id).maybeSingle()
  const firstName = (profile as { first_name?: string | null } | null)?.first_name?.trim() || null
  const hereLat = Number(body?.here?.lat)
  const hereLng = Number(body?.here?.lng)
  const here = Number.isFinite(hereLat) && Number.isFinite(hereLng) && inServiceArea(hereLat, hereLng)
    // About 100 m: enough to plan from, not a doorstep.
    ? { lat: Math.round(hereLat * 1e3) / 1e3, lng: Math.round(hereLng * 1e3) / 1e3 }
    : null
  const screens = new Set(Array.isArray(body?.screens) ? body.screens.filter((x): x is string => typeof x === 'string').slice(0, 60) : [])
  const ctx: ToolCtx = { user: userClient, admin, token, userId: user.id, email: user.email ?? user.id, here, screens, threadId }
  // Cards, step lines and buttons in the app's language (Spanish, Portuguese, Chinese).
  const tr = localizer(appLanguage(request), CARD_FIXED, (m, u) => void logUsage(admin, 'translate', m, u))
  tr.warm([...new Set(Object.values(ACTIVITY))])

  const encoder = new TextEncoder()
  const stream = new ReadableStream({
    async start(controller) {
      // If the person leaves the screen mid-reply the stream closes; the turn
      // still finishes and is saved, so the reply is there when they come back.
      let open = true
      const emit = (e: Record<string, unknown>) => {
        if (!open) return
        try { controller.enqueue(encoder.encode(JSON.stringify(e) + '\n')) } catch { open = false }
      }
      // A line every 15 s while the turn runs, so the app (which gives up
      // after a silent minute) can tell thinking from a dropped connection.
      // Apps ignore event types they don't know.
      const ping = setInterval(() => emit({ type: 'ping' }), 15_000)
      const append = async (r: 'user' | 'assistant', content: unknown, extra?: Record<string, unknown>) => {
        await admin.from('member_assistant_messages').insert({ thread_id: threadId, role: r, content, ...(extra ?? {}) })
        await admin.from('member_assistant_threads').update({ updated_at: new Date().toISOString() }).eq('id', threadId)
      }
      const setPending = async (p: Pending | null) => { await admin.from('member_assistant_threads').update({ pending: p }).eq('id', threadId) }
      // One button per screen in a turn: a save that links to the plan and an
      // open_screen to the same plan would otherwise show two. The map is one
      // button whatever its params: a trip's card already opens it, and a
      // bare open_screen beside it was a second "See it on the map".
      const shown = new Set<string>()
      const buttons: string[] = []
      const once = (r: ToolResult): ToolResult => {
        if (!r.link) return r
        const l = r.link
        const key = 'href' in l ? l.href : l.screen === 'around_you' ? 'around_you' : JSON.stringify([l.screen, l.params ?? null])
        if (shown.has(key)) return { ...r, link: undefined }
        shown.add(key)
        buttons.push(l.label)
        return r
      }
      // One step line per label in a turn: two Roams read side by side were
      // two "Reading the route" lines. The app hides a step with no label.
      const stepsShown = new Set<string>()
      const stepLabel = (name: string) => {
        const l = ACTIVITY[name] ?? ''
        if (!l || stepsShown.has(l)) return ''
        stepsShown.add(l)
        return l
      }
      let picture: string | null = null
      const userBlocks = (): unknown[] => [
        ...(carryNote ? [{ type: 'text', text: carryNote }] : []),
        ...(picture ? [{ type: 'text', text: imageMark(picture) }] : []),
        ...(text ? [{ type: 'text', text }] : []),
      ]

      try {
        emit({ type: 'thread', id: threadId })
        if (upload) {
          picture = await claimUpload(admin, user.id, threadId, upload)
          if (!picture) {
            emit({ type: 'error', code: 'picture', message: "That picture didn't come through. Try attaching it again." })
            emit({ type: 'done' })
            return
          }
        }
        let pending = thread!.pending

        // 1. Settle the cards: a decision, or a typed reply instead.
        if (pending) {
          if (body?.decision) {
            const c = pending.cards.find((x) => x.tool_use_id === body.decision!.tool_use_id && !x.decided)
            if (c && body.decision.approve && c.card.confirmText && !sameText(body.decision.confirm_text, c.card.confirmText)) {
              emit({ type: 'error', code: 'confirm', confirm: c.card.confirmText, message: `Type "${c.card.confirmText}" to confirm.` })
              emit({ type: 'done' })
              return
            }
            if (c) {
              c.decided = true
              let r: ToolResult
              if (body.decision.approve) {
                emit({ type: 'tool', id: c.tool_use_id, label: await tr.label(ACTIVITY[c.name] ?? c.name) })
                r = once(await runApproved(ctx, c.name, c.input))
                emit({ type: 'tool_done', id: c.tool_use_id, ok: !r.isError, link: await tr.link(r.link), trip: r.trip, trail: r.trail })
              } else {
                r = { content: { declined: true, note: 'They chose not to do this. Ask what they would like instead.' } }
              }
              pending.results[c.tool_use_id] = resultBlock(c.tool_use_id, r, { _card: { title: c.card.title, decision: body.decision.approve ? 'approved' : 'declined' } })
            }
          } else {
            for (const c of pending.cards.filter((x) => !x.decided)) {
              c.decided = true
              pending.results[c.tool_use_id] = resultBlock(c.tool_use_id,
                { content: { not_approved: true, note: 'They replied instead of approving. Nothing was saved.' } },
                { _card: { title: c.card.title, decision: 'declined' } })
            }
          }
          if (pending.cards.some((x) => !x.decided)) {
            await setPending(pending)
            emit({ type: 'done' })
            return
          }
          const content: unknown[] = pending.order.map((id) => pending!.results[id])
          content.push(...userBlocks())
          await append('user', content)
          await setPending(null)
          pending = null
        } else {
          if (!text && !picture) { emit({ type: 'done' }); return }
          await append('user', userBlocks())
        }

        const client = anthropic()
        // With the time, so "today at 11 AM" can be seen to be over at 4 PM.
        const today = new Date().toLocaleString('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })
        const offered = toolsFor(ctx)
        const tools = offered.map((t, i) => (i === offered.length - 1 ? { ...t, cache_control: { type: 'ephemeral' as const } } : t))
        // Reminders they asked for (01465), so the assistant knows what's set and can cancel one.
        // Notes they asked it to keep (01466), oldest first.
        // Their saved places' names, so "from here to School" is known to be
        // their School without a lookup it may skip (Tung-Hui, 2026-12-03).
        const [{ data: plans }, { data: kept }, { data: saved }] = await Promise.all([
          admin.from('member_assistant_plans').select('id, way, to_name, leave_at')
            .eq('user_id', user.id).in('status', ['set', 'reminded']).gt('leave_at', new Date().toISOString()).order('leave_at').limit(5),
          admin.from('member_assistant_memories').select('id, note')
            .eq('user_id', user.id).order('created_at').limit(30),
          admin.from('saved_locations').select('label').eq('user_id', user.id).limit(20),
        ])
        const reminders = ((plans ?? []) as { id: string; way: string; to_name: string; leave_at: string }[]).map((r) =>
          `${new Date(r.leave_at).toLocaleString('en-US', { timeZone: 'America/New_York', weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}, ${r.way} to ${r.to_name} (id ${r.id})`)
        const memories = ((kept ?? []) as { id: string; note: string }[]).map((m) => `${m.note} (id ${m.id})`)
        const places = [...new Set(((saved ?? []) as { label: string | null }[])
          .map((p) => (p.label ?? '').trim().slice(0, 40)).filter(Boolean))]
        // Text from a later step starts a new paragraph, not the end of the last sentence.
        let wroteBefore = false
        let retriedEmpty = false
        // Roams the lookups offered and the ones already carded, so a Roam the
        // reply names without get_roam still gets its card (2026-10-29).
        const roamsSeen: { id: string; names: string[] }[] = []
        const carded = new Set<string>()
        let said = ''
        let finished = false
        let choices: string[] = []
        const pictures = new Map<string, { media_type: string; data: string } | null>()
        for (let step = 0; step < MAX_STEPS; step++) {
          const stored = await loadMessages(admin, threadId)
          // A problem report carries the newest picture to the team.
          ctx.screenshot = lastImage(stored)
          const history = await withImages(admin, stored, pictures)
          const s = client.beta.messages.stream({
            model: MODEL,
            max_tokens: 8000,
            betas: ['server-side-fallback-2026-07-01'],
            fallbacks: 'default',
            output_config: { effort: 'medium' },
            system: [
              { type: 'text', text: SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } },
              { type: 'text', text: contextBlock({ today, firstName, screen: planNote ?? screenLabel(body?.screen), here, locationOff: !here && body?.location_off === true, reminders, memories, places }) },
            ],
            tools: tools as Anthropic.Beta.BetaToolUnion[],
            cache_control: { type: 'ephemeral' },
            messages: history.map(({ role, content }) => ({ role, content })) as Anthropic.Beta.BetaMessageParam[],
          } as Anthropic.Beta.MessageCreateParamsStreaming)
          let stepStarted = false
          const visible = choicesFilter((delta) => {
            if (!stepStarted && wroteBefore && delta.trim()) delta = `\n\n${delta.replace(/^\s+/, '')}`
            if (delta.trim()) stepStarted = true
            emit({ type: 'text', delta })
          })
          // A step's first words wait until it is clear whether a lookup follows.
          let opener = ''
          let released = false
          s.on('text', (delta) => {
            if (released) return visible.push(delta)
            opener += delta
            if (opener.length > NOTE_MAX) { released = true; visible.push(opener) }
          })
          const msg = await s.finalMessage()
          if (!released && opener && !isNote(opener, msg.content as unknown as Record<string, unknown>[])) visible.push(opener)
          visible.flush()
          said += msg.content.filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === 'text').map((b) => b.text).join('\n')
          if (stepStarted) wroteBefore = true
          await logUsage(admin, 'chat', msg.model, msg.usage)
          const options = choicesBesideButtons(splitChoices(msg.content.filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === 'text').map((b) => b.text).join('')).options, buttons)
          if (options.length) choices = options
          if (msg.content.length === 0) break
          // A last step can come back with only its thinking and no words
          // (2026-10-27: a reply that was just "Weekend is Oct 31 to Nov 1.").
          // Ask once more instead of leaving them nothing.
          if (!retriedEmpty && msg.stop_reason === 'end_turn' && !msg.content.some((b) => (b.type === 'text' && b.text.trim()) || b.type === 'tool_use')) {
            retriedEmpty = true
            continue
          }
          await append('assistant', msg.content, { model: msg.model, usage: msg.usage })
          if (msg.stop_reason === 'refusal') {
            emit({ type: 'error', code: 'refused', message: "I can't help with that one. Try asking another way." })
            break
          }
          if (msg.stop_reason === 'pause_turn') continue
          const uses = msg.content.filter((b): b is Anthropic.Beta.BetaToolUseBlock => b.type === 'tool_use')
          if (uses.length === 0) { finished = true; break }
          if (msg.stop_reason === 'max_tokens') {
            emit({ type: 'error', code: 'reply_too_long', message: 'That got too long. Ask again in a smaller piece.' })
            break
          }
          // A reply written before its tools is already on screen (see the
          // button-only stop below). No note rides in the tool result: the
          // model read one as an instruction planted in data and told the
          // person so (2026-10-25).
          const wrote = msg.content.some((b) => b.type === 'text' && b.text.trim().length > 0)
          // Reads run side by side; a tool that saves waits on its card.
          const results: Record<string, Anthropic.Beta.BetaToolResultBlockParam> = {}
          const cards: PendingCard[] = []
          // A plan button beside a plan save opened the plan before the save
          // was approved, so it looked empty (Keith 2026-11-03): the save's
          // own result brings the button.
          const savingPlan = uses.some((u) => u.name === 'save_ride_plan_route')
          await Promise.all(uses.map(async (u) => {
            const input = (u.input ?? {}) as Record<string, unknown>
            if (savingPlan && u.name === 'open_screen' && input.screen === 'ride_plan') {
              results[u.id] = resultBlock(u.id, { content: { shown: false, note: 'The plan button comes with the saved plan.' } })
              return
            }
            if (NEEDS_APPROVAL.has(u.name)) {
              const a = await approvalCard(ctx, u.name, input)
              if ('card' in a) cards.push({ tool_use_id: u.id, name: u.name, input: a.input, card: await tr.card(a.card) })
              else results[u.id] = resultBlock(u.id, a.result)
              return
            }
            if (ACTIVITY[u.name]) emit({ type: 'tool', id: u.id, label: await tr.label(stepLabel(u.name)) })
            const r = once(await runTool(ctx, u.name, input))
            if (r.trail) { buttons.push(r.trail.open_label); carded.add(r.trail.roam_id) }
            if (!r.isError) roamsSeen.push(...roamsOffered(u.name, r.content))
            emit({ type: 'tool_done', id: u.id, ok: !r.isError, link: await tr.link(r.link), trip: r.trip, trail: r.trail })
            results[u.id] = resultBlock(u.id, r)
          }))
          if (cards.length) {
            await setPending({ results, order: uses.map((u) => u.id), cards })
            for (const c of cards) emit({ type: 'approval', tool_use_id: c.tool_use_id, card: c.card })
            break
          }
          await append('user', uses.map((u) => results[u.id]))
          // Buttons and feedback notes need no words after them: when the
          // reply is already written, end the turn instead of asking the
          // model again (it repeated itself even when told not to). The
          // next question's user turn follows these results; the API
          // combines the two.
          if (wrote && uses.every((u) => BUTTON_TOOLS.has(u.name))) { finished = true; break }
        }
        // Cards for Roams the reply names but didn't open, stored as a lookup
        // after the reply so a reopened conversation shows them too.
        const named = finished && ctx.screens?.has('trail_card') ? roamsNamedIn(said, roamsSeen, carded) : []
        const unopened = named.length
          ? await suggestedRoams(admin, said, named.map((id) => ({ id, name: roamsSeen.find((r) => r.id === id)?.names[0] ?? id })))
          : []
        if (unopened.length) {
          const uses = unopened.map((id) => ({ type: 'tool_use' as const, id: `toolu_card_${crypto.randomUUID().replace(/-/g, '').slice(0, 20)}`, name: 'get_roam', input: { id } }))
          const read = await Promise.all(uses.map((u) => runTool(ctx, 'get_roam', u.input)))
          read.forEach((r, i) => {
            if (!r.trail) return
            buttons.push(r.trail.open_label)
            emit({ type: 'tool', id: uses[i].id, label: '' })
            emit({ type: 'tool_done', id: uses[i].id, ok: true, trail: r.trail })
          })
          await append('assistant', uses)
          await append('user', read.map((r, i) => resultBlock(uses[i].id, once(r))))
        }
        choices = choicesBesideButtons(choices, buttons)
        if (choices.length) emit({ type: 'choices', options: choices })
        if ((await contextSize(admin, threadId)) > SOFT_CONTEXT) emit({ type: 'long' })
        emit({ type: 'done' })
      } catch (e) {
        console.error('[shift-assistant] turn failed', e)
        const code = e instanceof Anthropic.RateLimitError ? 'model_busy' : e instanceof Anthropic.APIError ? 'model_error' : 'failed'
        const message = code === 'model_busy'
          ? 'The assistant is busy right now. Try again in a minute.'
          : code === 'model_error'
            ? 'The assistant had a problem answering. Try again in a moment.'
            : 'Something went wrong. Try again in a moment.'
        emit({ type: 'error', code, message })
      } finally {
        clearInterval(ping)
        await admin.from('member_assistant_threads').update({ busy_until: null }).eq('id', threadId)
        try { controller.close() } catch { /* already closed */ }
      }
    },
  })

  return new Response(stream, {
    headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' },
  })
}
