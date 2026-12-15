'use client'

import posthog from 'posthog-js'
import { useEffect, useMemo, useRef, useState } from 'react'
import { supabase } from '@/lib/supabase'
import {
  ArrowClockwise, ArrowLeft, ArrowRight, Camera, ChatsCircle, CheckCircle, Microphone, NotePencil,
  UsersThree, X,
} from '@phosphor-icons/react'
import { useDictation } from '@/components/walk-audit/useDictation'
import {
  STOP_SECTIONS, STOP_QUESTIONS, STOP_TALK_MINUTES, stopQuestionSentence,
  type AuditStop, type StopActivity, type StopAnswer,
  type StopCheckAnswers, type StopDiscussionAnswers,
} from '@/components/walk-audit/stopModel'
import { pickMinutes, pickStopQuestions } from '@/components/walk-audit/stopPick'
import { shrinkPhoto } from '@/components/walk-audit/shrinkPhoto'

/**
 * "Not sure" and "fine" (set by "The rest look fine", never looked at one by
 * one) go out as their own lists, so answers.checks holds only answers a
 * walker gave question by question (Impeccable F1).
 */
type Answer = StopAnswer | 'unsure' | 'fine'

interface DraftPhoto {
  status: 'uploading' | 'done' | 'failed'
  url?: string
  path?: string
}

interface Draft {
  checks: Record<string, Answer>
  notes: Record<string, string>
  photos: Record<string, DraftPhoto>
  skipped: string[]
  checked: boolean
  /** Answers kept on the phone because the save failed (no signal); sent on the next visit. */
  pending?: boolean
  discussion: string
  discussionSaved: boolean
}

const EMPTY_DRAFT: Draft = {
  checks: {}, notes: {}, photos: {}, skipped: [], checked: false, discussion: '', discussionSaved: false,
}

const TALK_PROMPTS = [
  'What stood out here?',
  'What would you change first?',
  'Who has the power to fix it?',
]

interface Props {
  token: string
  auditId: string
  stop: AuditStop
  index: number
  total: number
  observer: string
  /** What others have already sent in for this stop. */
  activity: StopActivity[]
  nextStop: AuditStop | null
  onChecked: (stopId: string) => void
  onNotesSaved: (stopId: string) => void
  onBack: () => void
  onNext: () => void
  /** Opens "Photo of this spot" (photo + note) and comes back to this stop. */
  onFlag: () => void
  /** Before walk day: others' answers are test runs, so no "N have answered". */
  beforeWalk?: boolean
}

// One random id per phone, so a walker who saves a stop twice counts once.
function walkerKey(): string {
  try {
    let key = localStorage.getItem('shift-walk-audit-walker-key')
    if (!key) {
      key = crypto.randomUUID()
      localStorage.setItem('shift-walk-audit-walker-key', key)
    }
    return key
  } catch {
    return ''
  }
}

export function stopDraftKey(token: string, stopId: string) {
  return `shift-walk-audit-stop:${token}:${stopId}`
}

// Words through the copy step (build plan, Tue Dec 15).
const COPY_SOMETHING_ELSE = 'Something else here? Add a photo'
const COPY_SAVE_HINT = 'Answer one to save'
const COPY_ANSWER_PHOTO = 'Photo of it'

export default function StopCheck({
  token, auditId, stop, index, total, observer, activity, nextStop, onChecked, onNotesSaved, onBack, onNext, onFlag, beforeWalk = false,
}: Props) {
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT)
  const [loaded, setLoaded] = useState(false)
  const [takingNotes, setTakingNotes] = useState(false)
  // The notetaker can go straight to the discussion and answer afterwards.
  const [talkFirst, setTalkFirst] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // One hidden camera input serves every question; these remember which one.
  const fileInputRef = useRef<HTMLInputElement>(null)
  const photoKeyRef = useRef<string | null>(null)
  const photoFiles = useRef<Record<string, File>>({})
  const [previews, setPreviews] = useState<Record<string, string>>({})

  const dictation = useDictation((transcript) => {
    update((prev) => ({ discussion: prev.discussion ? `${prev.discussion} ${transcript}` : transcript }))
  })

  // Restore whatever this walker already entered at this stop.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(stopDraftKey(token, stop.id))
      if (raw) {
        const saved = { ...EMPTY_DRAFT, ...(JSON.parse(raw) as Partial<Draft>) }
        // A photo that was mid-upload when the page closed has to be retaken.
        saved.photos = Object.fromEntries(
          Object.entries(saved.photos ?? {}).filter(([, ph]) => ph.status === 'done'),
        )
        setDraft(saved)
        if (saved.discussion && !saved.discussionSaved) setTakingNotes(true)
      }
    } catch { /* ignore */ }
    setLoaded(true)
  }, [token, stop.id])

  // The same stop open in two tabs: the newer change wins in both, and the
  // walker is told, instead of one tab quietly writing over the other (F30).
  const [otherTab, setOtherTab] = useState(false)
  useEffect(() => {
    const key = stopDraftKey(token, stop.id)
    function onStorage(e: StorageEvent) {
      if (e.key !== key || !e.newValue) return
      try {
        setDraft({ ...EMPTY_DRAFT, ...(JSON.parse(e.newValue) as Partial<Draft>) })
        setOtherTab(true)
      } catch { /* ignore */ }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [token, stop.id])

  // Takes a function so quick taps in a row each build on the last one.
  function update(patch: Partial<Draft> | ((prev: Draft) => Partial<Draft>)) {
    setDraft((prev) => {
      const next = { ...prev, ...(typeof patch === 'function' ? patch(prev) : patch) }
      try {
        localStorage.setItem(stopDraftKey(token, stop.id), JSON.stringify(next))
      } catch { /* ignore */ }
      return next
    })
  }

  function answer(key: string, value: Answer) {
    update((prev) => {
      const checks = { ...prev.checks }
      if (checks[key] === value) delete checks[key]
      else checks[key] = value
      return { checks }
    })
  }

  async function uploadPhoto(key: string, original: File) {
    photoFiles.current[key] = original
    setPreviews((prev) => ({ ...prev, [key]: URL.createObjectURL(original) }))
    update((prev) => ({ photos: { ...prev.photos, [key]: { status: 'uploading' } } }))
    const file = await shrinkPhoto(original)
    const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
    const path = `${auditId}/stops/${stop.id}-${key}-${Date.now()}-${cleanName}`
    const { error: upErr } = await supabase.storage
      .from('walk-audit-photos')
      .upload(path, file, { contentType: file.type })
    if (upErr) {
      update((prev) => ({ photos: { ...prev.photos, [key]: { status: 'failed' } } }))
      return
    }
    const { data } = supabase.storage.from('walk-audit-photos').getPublicUrl(path)
    update((prev) => ({ photos: { ...prev.photos, [key]: { status: 'done', path, url: data.publicUrl } } }))
  }

  function removePhoto(key: string) {
    delete photoFiles.current[key]
    update((prev) => {
      const photos = { ...prev.photos }
      delete photos[key]
      return { photos }
    })
  }


  const picked = useMemo(() => pickStopQuestions(stop), [stop])
  const answeredPicked = picked.filter((k) => draft.checks[k]).length
  const answeredCount = STOP_QUESTIONS.filter((q) => draft.checks[q.key]).length
  const unsaved = !draft.checked && answeredCount > 0

  function allYes() {
    update((prev) => {
      const checks = { ...prev.checks }
      for (const k of picked) if (!checks[k]) checks[k] = 'fine'
      return { checks }
    })
  }

  const othersChecked = (() => {
    const rows = activity.filter((a) => a.kind === 'stop_check')
    const named = new Set(rows.map((r) => r.observer_name?.trim().toLowerCase()).filter(Boolean))
    return named.size + rows.filter((r) => !r.observer_name?.trim()).length
  })()
  const noteTakers = [
    ...new Set(activity.filter((a) => a.kind === 'stop_discussion').map((a) => a.observer_name ?? 'Someone')),
  ]

  async function saveCheck(quiet = false): Promise<boolean> {
    // Two presses in the same instant save once.
    if (savingRef.current) return false
    if (Object.values(draft.photos).some((ph) => ph.status === 'uploading')) {
      if (!quiet) setError('A photo is still uploading. Give it a moment, then save.')
      return false
    }
    savingRef.current = true
    setSaving(true)
    if (!quiet) setError(null)
    try {
      const checks: Record<string, StopAnswer> = {}
      const unsure: string[] = []
      const fine: string[] = []
      const notes: Record<string, string> = {}
      const photos: Record<string, { url: string; path?: string }> = {}
      for (const q of STOP_QUESTIONS) {
        const a = draft.checks[q.key]
        if (!a) continue
        if (a === 'unsure') { unsure.push(q.key); continue }
        if (a === 'fine') { fine.push(q.key); continue }
        checks[q.key] = a
        const note = draft.notes[q.key]?.trim()
        if (a === 'no' && note) notes[q.key] = note
        const ph = draft.photos[q.key]
        if (a === 'no' && ph?.status === 'done' && ph.url) photos[q.key] = { url: ph.url, path: ph.path }
      }
      const answers: StopCheckAnswers & { unsure: string[]; fine: string[]; asked: string[] } = {
        stop_id: stop.id,
        stop_name: stop.name,
        walker_key: walkerKey() || undefined,
        checks,
        unsure,
        fine,
        asked: picked,
        notes,
        photos,
        skipped_sections: [],
      }
      const { data: accepted, error: rpcError } = await supabase.rpc('submit_walk_audit', {
        p_token: token,
        p_module: 'stop_check',
        p_observer: observer,
        p_answers: answers,
        p_pins: [],
        p_photos: Object.entries(photos).map(([key, ph]) => ({
          url: ph.url,
          path: ph.path,
          caption: [`${stop.name}: no to "${stopQuestionSentence(key)}"`, notes[key]].filter(Boolean).join('. '),
          lat: stop.lat,
          lng: stop.lng,
        })),
      })
      if (rpcError) throw rpcError
      if (!accepted) {
        setError('This walk audit link is no longer active. Check with your organizer.')
        return false
      }
      try { posthog.capture('walk_audit_stop_saved', { stop: index + 1, answered: Object.keys(checks).length, unsure: unsure.length, photos: Object.keys(photos).length }) } catch { /* analytics never blocks */ }
      update({ checked: true, pending: false })
      onChecked(stop.id)
      if (!quiet) window.scrollTo({ top: 0 })
      return true
    } catch (err) {
      console.error(err)
      if (!quiet) setError("That didn't save. Check your signal and try again. Your answers are still here.")
      return false
    } finally {
      savingRef.current = false
      setSaving(false)
    }
  }

  /**
   * Leaving a stop saves answers that weren't saved yet. With no signal the
   * walker still moves on: the answers stay on the phone and send the next
   * time this stop opens (audit P1: never trap someone on a corner).
   */
  async function leave(go: () => void) {
    if (unsaved) {
      const ok = await saveCheck(true)
      if (!ok) update({ pending: true })
    }
    go()
  }

  // Answers kept on the phone from a save that failed: send them now.
  const retried = useRef(false)
  const savingRef = useRef(false)
  useEffect(() => {
    if (!loaded || retried.current || !draft.pending || draft.checked) return
    retried.current = true
    void saveCheck(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, draft.pending, draft.checked])

  async function saveNotes() {
    if (!draft.discussion.trim()) return
    setSaving(true)
    setError(null)
    try {
      const answers: StopDiscussionAnswers = {
        stop_id: stop.id,
        stop_name: stop.name,
        notes: draft.discussion.trim(),
      }
      const { data: accepted, error: rpcError } = await supabase.rpc('submit_walk_audit', {
        p_token: token,
        p_module: 'stop_discussion',
        p_observer: observer,
        p_answers: answers,
        p_pins: [],
        p_photos: [],
      })
      if (rpcError) throw rpcError
      if (!accepted) {
        setError('This walk audit link is no longer active. Check with your organizer.')
        return
      }
      try { posthog.capture('walk_audit_group_notes_saved', { stop: index + 1 }) } catch { /* analytics never blocks */ }
      update({ discussionSaved: true })
      setTakingNotes(false)
      onNotesSaved(stop.id)
    } catch (err) {
      console.error(err)
      setError("That didn't save. Check your signal and try again. Your notes are still here.")
    } finally {
      setSaving(false)
    }
  }

  if (!loaded) return null

  const header = (
    <>
      <button
        onClick={() => void leave(onBack)}
        className="mb-2 inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-semibold text-blue"
      >
        <ArrowLeft size={16} weight="bold" /> Back to the map
      </button>
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy text-lg font-extrabold text-white">
          {index + 1}
        </span>
        <div className="min-w-0">
          <p className="text-[14px] font-semibold text-wa-muted">Stop {index + 1} of {total}</p>
          <h2 tabIndex={-1} data-view-heading className="text-lg font-bold leading-tight text-navy outline-none">{stop.name}</h2>
        </div>
      </div>
      {stop.note && (
        <p className="mt-3 rounded-lg bg-[#EBF0FD] px-3 py-2 text-[15px] text-[#1E3A8A]">{stop.note}</p>
      )}
    </>
  )

  // ── Part 2: talk it over ──
  if (draft.checked || talkFirst) {
    return (
      <>
        {header}
        {draft.checked ? (
          <p className="mt-4 flex items-center justify-between gap-3 text-[15px] font-semibold text-wa-olive">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle size={16} weight="fill" className="text-wa-good" /> Your answers are saved
            </span>
            <button onClick={() => { update({ checked: false }); setTalkFirst(false) }} className="min-h-[44px] font-semibold text-blue">
              Change them
            </button>
          </p>
        ) : (
          <>
            <button
              onClick={() => setTalkFirst(false)}
              className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-semibold text-blue"
            >
              <ArrowLeft size={16} weight="bold" /> Answer the questions
            </button>
            {unsaved && (
              <div role="status" className="mt-2 flex items-center justify-between gap-3 rounded-xl border border-wa-problem bg-[#FFF7ED] p-3">
                <p className="text-[15px] font-medium text-[#7C2D12]">{answeredCount} answer{answeredCount === 1 ? '' : 's'} not saved yet</p>
                <button onClick={() => void saveCheck()} disabled={saving} className="min-h-[44px] shrink-0 rounded-lg bg-blue px-4 text-[15px] font-bold text-white disabled:opacity-60">
                  {saving ? 'Saving…' : 'Save'}
                </button>
              </div>
            )}
          </>
        )}
        <button
          onClick={onFlag}
          className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 rounded-full border-2 border-wa-problem bg-white px-4 text-[15px] font-bold text-wa-problem"
        >
          <Camera size={18} weight="fill" /> Photo of this spot
        </button>

        <div className="mt-3 rounded-2xl bg-white p-5 shadow-sm">
          <p className="flex items-center gap-2 text-base font-bold text-navy">
            <ChatsCircle size={20} weight="fill" className="text-blue" />
            Talk it over as a group
          </p>
          <p className="mt-1 text-[15px] text-wa-body">About {STOP_TALK_MINUTES} minutes</p>
          <ul className="mt-3 space-y-2">
            {TALK_PROMPTS.map((p) => (
              <li key={p} className="rounded-lg bg-cream px-3 py-2.5 text-[15px] font-medium text-navy">{p}</li>
            ))}
          </ul>
        </div>

        <div className="mt-3 rounded-2xl bg-white p-5 shadow-sm">
          {draft.discussionSaved && !takingNotes ? (
            <>
              <p className="flex items-center gap-2 text-[15px] font-semibold text-wa-olive">
                <CheckCircle size={16} weight="fill" className="text-wa-good" /> Group notes saved
              </p>
              <p className="mt-2 max-w-[65ch] whitespace-pre-wrap text-[15px] text-wa-body">{draft.discussion}</p>
              <button
                onClick={() => { update({ discussionSaved: false }); setTakingNotes(true) }}
                className="mt-2 min-h-[44px] text-[15px] font-semibold text-blue"
              >
                Add more
              </button>
            </>
          ) : takingNotes ? (
            <>
              <label htmlFor={`group-notes-${stop.id}`} className="mb-2 flex items-center gap-2 text-[15px] font-bold text-navy">
                <NotePencil size={17} weight="regular" /> The group&apos;s notes
              </label>
              <div className="relative">
                <textarea
                  id={`group-notes-${stop.id}`}
                  value={draft.discussion}
                  onChange={(e) => update({ discussion: e.target.value })}
                  rows={6}
                  placeholder="What people said, in their words"
                  className="w-full rounded-lg border border-gray-500 bg-white px-3 py-2 pr-12 text-[16px] placeholder:text-[#6B7280] focus:border-blue focus:outline-none focus-visible:ring-2 focus-visible:ring-blue/40"
                />
                {dictation.supported && (
                  <button
                    type="button"
                    onClick={dictation.toggle}
                    aria-label={dictation.listening ? 'Stop dictating' : 'Dictate'}
                    className={`absolute right-1 top-1 flex h-10 w-10 items-center justify-center rounded-full transition ${
                      dictation.listening
                        ? 'motion-safe:animate-pulse bg-red-700 text-white'
                        : 'bg-gray-100 text-wa-muted hover:bg-blue/10 hover:text-blue'
                    }`}
                  >
                    <Microphone size={16} weight={dictation.listening ? 'fill' : 'regular'} />
                  </button>
                )}
              </div>
              <button
                onClick={saveNotes}
                disabled={saving || !draft.discussion.trim()}
                className="mt-2 min-h-[48px] w-full rounded-xl bg-blue text-[16px] font-bold text-white disabled:opacity-50"
              >
                {saving ? 'Saving…' : 'Save the group’s notes'}
              </button>
            </>
          ) : (
            <>
              <p className="flex items-center gap-2 text-[15px] font-bold text-navy">
                <UsersThree size={18} weight="regular" /> One person takes notes
              </p>
              {noteTakers.length > 0 ? (
                <p className="mt-1 text-[15px] text-wa-body">
                  {noteTakers.join(' and ')} saved notes for this stop.
                </p>
              ) : (
                <p className="mt-1 text-[15px] text-wa-body">
                  The notes go to the organizer with everyone&apos;s answers.
                </p>
              )}
              <button
                onClick={() => setTakingNotes(true)}
                className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-blue px-4 text-[15px] font-bold text-blue"
              >
                <NotePencil size={16} weight="bold" />
                {noteTakers.length > 0 ? 'Add notes too' : 'I’m taking notes'}
              </button>
            </>
          )}
        </div>

        {error && (
          <div role="alert" className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3">
            <p className="text-[15px] font-medium text-red-700">{error}</p>
          </div>
        )}

        <button
          onClick={() => void leave(onNext)}
          className="mt-4 flex w-full items-center justify-between rounded-xl bg-navy p-4 text-left text-white"
        >
          <span>
            <span className="block font-semibold">
              {nextStop ? `Walk to stop ${index + 2}` : 'Back to the map'}
            </span>
            <span className="block text-[15px] text-white/80">
              {nextStop ? nextStop.name : 'That was the last stop'}
            </span>
          </span>
          <ArrowRight size={18} weight="bold" className="shrink-0 text-lime" />
        </button>
      </>
    )
  }

  // ── Part 1: the yes/no check ──
  const minutes = pickMinutes(picked.length)

  const questionRow = (key: string) => {
    const a = draft.checks[key]
    const sentence = stopQuestionSentence(key)
    const btn = (value: Answer, label: string, on: string, also = false) => (
      <button
        type="button"
        aria-pressed={a === value || also}
        onClick={() => answer(key, value)}
        className={`h-11 rounded-lg border text-[15px] font-bold transition ${a === value || also ? on : 'border-gray-400 bg-white text-wa-body'}`}
      >
        {label}
      </button>
    )
    return (
      <div key={key} className="px-4 py-3">
        <p id={`q-${stop.id}-${key}`} className="text-[16px] leading-snug text-navy text-pretty">{sentence}</p>
        <div className="mt-2 grid grid-cols-3 gap-1.5" role="group" aria-labelledby={`q-${stop.id}-${key}`}>
          {btn('yes', 'Yes', 'border-[#1F5F3F] bg-wa-good text-white', a === 'fine')}
          {btn('no', 'No', 'border-[#92400E] bg-wa-problem text-white')}
          {btn('unsure', 'Not sure', 'border-wa-body bg-wa-muted text-white')}
        </div>
        {a === 'no' && (() => {
          const ph = draft.photos[key]
          const src = ph?.url ?? previews[key]
          const openCamera = () => {
            photoKeyRef.current = key
            fileInputRef.current?.click()
          }
          return (
            <div className="mt-2 flex items-stretch gap-2">
              {!ph ? (
                <button
                  type="button"
                  onClick={openCamera}
                  className="flex h-11 shrink-0 items-center gap-1.5 rounded-lg border border-blue bg-white px-3 text-[15px] font-bold text-blue"
                >
                  <Camera size={18} weight="fill" /> {COPY_ANSWER_PHOTO}
                </button>
              ) : ph.status === 'failed' ? (
                <button
                  type="button"
                  onClick={() => {
                    const file = photoFiles.current[key]
                    if (file) void uploadPhoto(key, file)
                    else openCamera()
                  }}
                  className="flex h-11 shrink-0 items-center gap-1.5 rounded-lg bg-red-50 px-3 text-[15px] font-bold text-red-700"
                >
                  <ArrowClockwise size={16} weight="bold" /> Retry
                </button>
              ) : (
                <span className="relative h-11 w-14 shrink-0">
                  <button
                    type="button"
                    onClick={openCamera}
                    aria-label="Retake the photo"
                    className="block h-11 w-14 overflow-hidden rounded-lg bg-gray-100"
                  >
                    {src && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={src}
                        alt=""
                        className={`h-full w-full object-cover ${ph.status === 'uploading' ? 'motion-safe:animate-pulse opacity-50' : ''}`}
                      />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => removePhoto(key)}
                    aria-label="Remove the photo"
                    className="absolute -right-4 -top-4 flex h-11 w-11 items-center justify-center"
                  >
                    <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-navy text-white">
                      <X size={12} weight="bold" />
                    </span>
                  </button>
                </span>
              )}
              <input
                aria-label={`What did you see? ${sentence}`}
                value={draft.notes[key] ?? ''}
                onChange={(e) => update((prev) => ({ notes: { ...prev.notes, [key]: e.target.value } }))}
                placeholder="What did you see?"
                className="h-11 min-w-0 flex-1 rounded-lg border border-gray-500 bg-white px-3 text-[16px] placeholder:text-[#6B7280] focus:border-blue focus:outline-none focus-visible:ring-2 focus-visible:ring-blue/40"
              />
            </div>
          )
        })()}
      </div>
    )
  }

  return (
    <>
      {header}
      {otherTab && (
        <p role="status" className="mt-3 rounded-xl bg-[#EBF0FD] p-3 text-[15px] font-medium text-navy">
          You changed these answers in another tab. This page now shows the newest ones.
        </p>
      )}
      <p className="mt-3 text-[15px] text-wa-body">
        {picked.length} questions, about {minutes} minute{minutes === 1 ? '' : 's'}. Answer what you can see from here.
        {othersChecked > 0 && !beforeWalk && (
          <span> {othersChecked} {othersChecked === 1 ? 'person has' : 'people have'} answered so far.</span>
        )}
      </p>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0]
          const key = photoKeyRef.current
          if (f && key) void uploadPhoto(key, f)
          e.target.value = ''
        }}
      />

      <div className="mt-3 divide-y divide-gray-100 overflow-hidden rounded-2xl bg-white shadow-sm">
        {picked.map(questionRow)}
      </div>
      {/* After the questions, so it reads as "I looked, the rest are fine", never as "skip this stop" */}
      {answeredPicked > 0 && answeredPicked < picked.length && (
        <button
          onClick={allYes}
          className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-gray-400 bg-white px-4 text-[15px] font-semibold text-navy"
        >
          <CheckCircle size={18} weight="fill" className="text-wa-good" /> I looked: the rest are fine
        </button>
      )}
      <button
        onClick={onFlag}
        className="mt-3 flex min-h-[52px] w-full items-center gap-2 rounded-2xl border-2 border-dashed border-wa-problem/60 bg-white px-4 text-left text-[15px] font-semibold text-navy"
      >
        <Camera size={18} weight="fill" className="shrink-0 text-wa-problem" /> {COPY_SOMETHING_ELSE}
      </button>

      <details className="group mt-3 overflow-hidden rounded-2xl bg-white shadow-sm">
        <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between px-4 text-[16px] font-semibold text-navy">
          More questions, if you have time
          <ArrowRight size={16} weight="bold" className="text-wa-muted transition group-open:rotate-90" />
        </summary>
        {STOP_SECTIONS.map((section) => {
          const qs = section.questions.filter((q) => !picked.includes(q.key))
          if (qs.length === 0) return null
          return (
            <div key={section.id}>
              <h3 className="bg-[#F4F6FA] px-4 py-2 text-[15px] font-bold text-navy">{section.nav}</h3>
              <div className="divide-y divide-gray-100">{qs.map((q) => questionRow(q.key))}</div>
            </div>
          )
        })}
      </details>

      {error && (
        <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3">
          <p className="text-[15px] font-medium text-red-700">{error}</p>
        </div>
      )}

      <button
        onClick={() => { setTalkFirst(true); window.scrollTo({ top: 0 }) }}
        className="mx-auto mt-4 flex min-h-[44px] items-center gap-1.5 text-[15px] font-semibold text-blue"
      >
        <NotePencil size={16} weight="bold" /> Writing down what the group says? Open group notes
      </button>
      {/* Save stays in reach: a bar at the bottom with the progress meter (F24) */}
      <div className="h-24" aria-hidden="true" />
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-gray-200 bg-white/95 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
        <div className="mx-auto flex max-w-[600px] items-center gap-3">
          <div className="min-w-0 flex-1" aria-live="polite">
            <p className="text-[15px] font-semibold text-navy">{answeredCount === 0 ? COPY_SAVE_HINT : `${answeredPicked} of ${picked.length} answered`}</p>
            <div
              className="mt-1 h-2 w-full overflow-hidden rounded-full bg-gray-200"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={picked.length}
              aria-valuenow={answeredPicked}
              aria-label="Questions answered"
            >
              <div className="h-full rounded-full bg-wa-good" style={{ width: `${(answeredPicked / Math.max(1, picked.length)) * 100}%` }} />
            </div>
          </div>
          <button
            onClick={() => void saveCheck()}
            disabled={saving || answeredCount === 0}
            className="min-h-[52px] shrink-0 rounded-xl bg-blue px-5 text-[16px] font-bold text-white disabled:opacity-50"
          >
            {saving ? 'Saving…' : 'Save answers'}
          </button>
        </div>
      </div>
    </>
  )
}
