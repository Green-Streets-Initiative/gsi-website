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

/** "Not sure" stays on the phone and goes out as its own list, so answers.checks stays yes/no. */
type Answer = StopAnswer | 'unsure'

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

export default function StopCheck({
  token, auditId, stop, index, total, observer, activity, nextStop, onChecked, onNotesSaved, onBack, onNext, onFlag,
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
  const morePicked = useMemo(() => STOP_QUESTIONS.filter((q) => !picked.includes(q.key)), [picked])
  const answeredPicked = picked.filter((k) => draft.checks[k]).length
  const answeredCount = STOP_QUESTIONS.filter((q) => draft.checks[q.key]).length
  const unsaved = !draft.checked && answeredCount > 0

  function allYes() {
    update((prev) => {
      const checks = { ...prev.checks }
      for (const k of picked) if (!checks[k]) checks[k] = 'yes'
      return { checks }
    })
  }

  const othersChecked = activity.filter((a) => a.kind === 'stop_check').length
  const noteTakers = [
    ...new Set(activity.filter((a) => a.kind === 'stop_discussion').map((a) => a.observer_name ?? 'Someone')),
  ]

  async function saveCheck(): Promise<boolean> {
    if (Object.values(draft.photos).some((ph) => ph.status === 'uploading')) {
      setError('A photo is still uploading. Give it a moment, then save.')
      return false
    }
    setSaving(true)
    setError(null)
    try {
      const checks: Record<string, StopAnswer> = {}
      const unsure: string[] = []
      const notes: Record<string, string> = {}
      const photos: Record<string, { url: string; path?: string }> = {}
      for (const q of STOP_QUESTIONS) {
        const a = draft.checks[q.key]
        if (!a) continue
        if (a === 'unsure') { unsure.push(q.key); continue }
        checks[q.key] = a
        const note = draft.notes[q.key]?.trim()
        if (a === 'no' && note) notes[q.key] = note
        const ph = draft.photos[q.key]
        if (a === 'no' && ph?.status === 'done' && ph.url) photos[q.key] = { url: ph.url, path: ph.path }
      }
      const answers: StopCheckAnswers & { unsure: string[]; asked: string[] } = {
        stop_id: stop.id,
        stop_name: stop.name,
        walker_key: walkerKey() || undefined,
        checks,
        unsure,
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
        setError('This audit link is no longer active. Check with your organizer.')
        return false
      }
      try { posthog.capture('walk_audit_stop_saved', { stop: index + 1, answered: Object.keys(checks).length, unsure: unsure.length, photos: Object.keys(photos).length }) } catch { /* analytics never blocks */ }
      update({ checked: true })
      onChecked(stop.id)
      window.scrollTo({ top: 0 })
      return true
    } catch (err) {
      console.error(err)
      setError("That didn't save. Check your signal and try again. Your answers are still here.")
      return false
    } finally {
      setSaving(false)
    }
  }

  /** Leaving a stop saves answers that weren't saved yet, so nothing is lost by moving on. */
  async function leave(go: () => void) {
    if (unsaved) {
      const ok = await saveCheck()
      if (!ok) return
    }
    go()
  }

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
        setError('This audit link is no longer active. Check with your organizer.')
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
        className="mb-2 inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-semibold text-[#2966E5]"
      >
        <ArrowLeft size={16} weight="bold" /> Back to the map
      </button>
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#191A2E] text-lg font-extrabold text-white">
          {index + 1}
        </span>
        <div className="min-w-0">
          <p className="text-[14px] font-semibold text-[#4B5563]">Stop {index + 1} of {total}</p>
          <h2 tabIndex={-1} data-view-heading className="text-lg font-bold leading-tight text-[#191A2E] outline-none">{stop.name}</h2>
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
          <p className="mt-4 flex items-center justify-between gap-3 text-[15px] font-semibold text-[#3D5407]">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle size={16} weight="fill" className="text-[#2C7A52]" /> Your answers are saved
            </span>
            <button onClick={() => { update({ checked: false }); setTalkFirst(false) }} className="min-h-[44px] font-semibold text-[#2966E5]">
              Change them
            </button>
          </p>
        ) : (
          <>
            <button
              onClick={() => setTalkFirst(false)}
              className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-semibold text-[#2966E5]"
            >
              <ArrowLeft size={16} weight="bold" /> Answer the questions
            </button>
            {unsaved && (
              <div role="status" className="mt-2 flex items-center justify-between gap-3 rounded-xl border border-[#B45309] bg-[#FFF7ED] p-3">
                <p className="text-[15px] font-medium text-[#7C2D12]">{answeredCount} answer{answeredCount === 1 ? '' : 's'} not saved yet</p>
                <button onClick={() => void saveCheck()} disabled={saving} className="min-h-[44px] shrink-0 rounded-lg bg-[#2966E5] px-4 text-[15px] font-bold text-white disabled:opacity-60">
                  {saving ? 'Saving…' : 'Save'}
                </button>
              </div>
            )}
          </>
        )}
        <button
          onClick={onFlag}
          className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 rounded-full border-2 border-[#B45309] bg-white px-4 text-[15px] font-bold text-[#B45309]"
        >
          <Camera size={18} weight="fill" /> Photo of this spot
        </button>

        <div className="mt-3 rounded-2xl bg-white p-5 shadow-sm">
          <p className="flex items-center gap-2 text-base font-bold text-[#191A2E]">
            <ChatsCircle size={20} weight="fill" className="text-[#2966E5]" />
            Talk it over as a group
          </p>
          <p className="mt-1 text-[15px] text-[#374151]">About {STOP_TALK_MINUTES} minutes</p>
          <ul className="mt-3 space-y-2">
            {TALK_PROMPTS.map((p) => (
              <li key={p} className="rounded-lg bg-[#F4F8EE] px-3 py-2.5 text-[15px] font-medium text-[#191A2E]">{p}</li>
            ))}
          </ul>
        </div>

        <div className="mt-3 rounded-2xl bg-white p-5 shadow-sm">
          {draft.discussionSaved && !takingNotes ? (
            <>
              <p className="flex items-center gap-2 text-[15px] font-semibold text-[#3D5407]">
                <CheckCircle size={16} weight="fill" className="text-[#2C7A52]" /> Group notes saved
              </p>
              <p className="mt-2 max-w-[65ch] whitespace-pre-wrap text-[15px] text-[#374151]">{draft.discussion}</p>
              <button
                onClick={() => { update({ discussionSaved: false }); setTakingNotes(true) }}
                className="mt-2 min-h-[44px] text-[15px] font-semibold text-[#2966E5]"
              >
                Add more
              </button>
            </>
          ) : takingNotes ? (
            <>
              <label htmlFor={`group-notes-${stop.id}`} className="mb-2 flex items-center gap-2 text-[15px] font-bold text-[#191A2E]">
                <NotePencil size={17} weight="regular" /> The group&apos;s notes
              </label>
              <div className="relative">
                <textarea
                  id={`group-notes-${stop.id}`}
                  value={draft.discussion}
                  onChange={(e) => update({ discussion: e.target.value })}
                  rows={6}
                  placeholder="What people said, in their words"
                  className="w-full rounded-lg border border-gray-500 bg-white px-3 py-2 pr-12 text-[16px] focus:border-[#2966E5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2966E5]/40"
                />
                {dictation.supported && (
                  <button
                    type="button"
                    onClick={dictation.toggle}
                    aria-label={dictation.listening ? 'Stop dictating' : 'Dictate'}
                    className={`absolute right-1 top-1 flex h-10 w-10 items-center justify-center rounded-full transition ${
                      dictation.listening
                        ? 'motion-safe:animate-pulse bg-red-700 text-white'
                        : 'bg-gray-100 text-[#4B5563] hover:bg-[#2966E5]/10 hover:text-[#2966E5]'
                    }`}
                  >
                    <Microphone size={16} weight={dictation.listening ? 'fill' : 'regular'} />
                  </button>
                )}
              </div>
              <button
                onClick={saveNotes}
                disabled={saving || !draft.discussion.trim()}
                className="mt-2 min-h-[48px] w-full rounded-xl bg-[#2966E5] text-[16px] font-bold text-white disabled:opacity-50"
              >
                {saving ? 'Saving…' : 'Save the group’s notes'}
              </button>
            </>
          ) : (
            <>
              <p className="flex items-center gap-2 text-[15px] font-bold text-[#191A2E]">
                <UsersThree size={18} weight="regular" /> One person takes notes
              </p>
              {noteTakers.length > 0 ? (
                <p className="mt-1 text-[15px] text-[#374151]">
                  {noteTakers.join(' and ')} saved notes for this stop.
                </p>
              ) : (
                <p className="mt-1 text-[15px] text-[#374151]">
                  The notes go to the organizer with everyone&apos;s answers.
                </p>
              )}
              <button
                onClick={() => setTakingNotes(true)}
                className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#2966E5] px-4 text-[15px] font-bold text-[#2966E5]"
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
          className="mt-4 flex w-full items-center justify-between rounded-xl bg-[#191A2E] p-4 text-left text-white"
        >
          <span>
            <span className="block font-semibold">
              {nextStop ? `Walk to stop ${index + 2}` : 'Back to the map'}
            </span>
            <span className="block text-[15px] text-white/80">
              {nextStop ? nextStop.name : 'That was the last stop'}
            </span>
          </span>
          <ArrowRight size={18} weight="bold" className="shrink-0 text-[#BAF14D]" />
        </button>
      </>
    )
  }

  // ── Part 1: the yes/no check ──
  const minutes = pickMinutes(picked.length)

  const questionRow = (key: string) => {
    const a = draft.checks[key]
    const sentence = stopQuestionSentence(key)
    const btn = (value: Answer, label: string, on: string) => (
      <button
        type="button"
        aria-pressed={a === value}
        onClick={() => answer(key, value)}
        className={`h-11 rounded-lg border text-[15px] font-bold transition ${a === value ? on : 'border-gray-400 bg-white text-[#374151]'}`}
      >
        {label}
      </button>
    )
    return (
      <div key={key} className="px-4 py-3">
        <p id={`q-${stop.id}-${key}`} className="text-[16px] leading-snug text-[#191A2E] text-pretty">{sentence}</p>
        <div className="mt-2 grid grid-cols-3 gap-1.5" role="group" aria-labelledby={`q-${stop.id}-${key}`}>
          {btn('yes', 'Yes', 'border-[#1F5F3F] bg-[#2C7A52] text-white')}
          {btn('no', 'No', 'border-[#92400E] bg-[#B45309] text-white')}
          {btn('unsure', 'Not sure', 'border-[#374151] bg-[#4B5563] text-white')}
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
                  className="flex h-11 shrink-0 items-center gap-1.5 rounded-lg border border-[#2966E5] bg-white px-3 text-[15px] font-bold text-[#2966E5]"
                >
                  <Camera size={18} weight="fill" /> Photo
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
                    className="absolute -right-2.5 -top-2.5 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-[#191A2E] text-white"
                  >
                    <X size={12} weight="bold" />
                  </button>
                </span>
              )}
              <input
                aria-label={`What did you see? ${sentence}`}
                value={draft.notes[key] ?? ''}
                onChange={(e) => update((prev) => ({ notes: { ...prev.notes, [key]: e.target.value } }))}
                placeholder="What did you see? (optional)"
                className="h-11 min-w-0 flex-1 rounded-lg border border-gray-500 bg-white px-3 text-[16px] focus:border-[#2966E5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2966E5]/40"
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
      <p className="mt-3 text-[15px] text-[#374151]">
        {picked.length} questions, about {minutes} minute{minutes === 1 ? '' : 's'}. Answer what you can see from here.
        {othersChecked > 0 && (
          <span> {othersChecked} {othersChecked === 1 ? 'person has' : 'people have'} answered so far.</span>
        )}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          onClick={onFlag}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border-2 border-[#B45309] bg-white px-4 text-[15px] font-bold text-[#B45309]"
        >
          <Camera size={18} weight="fill" /> Photo of this spot
        </button>
        {answeredPicked < picked.length && (
          <button
            onClick={allYes}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-gray-400 bg-white px-4 text-[15px] font-semibold text-[#191A2E]"
          >
            <CheckCircle size={18} weight="fill" className="text-[#2C7A52]" /> The rest look fine
          </button>
        )}
      </div>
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

      <details className="group mt-3 overflow-hidden rounded-2xl bg-white shadow-sm">
        <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between px-4 text-[16px] font-semibold text-[#191A2E]">
          More questions, if you have time ({morePicked.length})
          <ArrowRight size={16} weight="bold" className="text-[#4B5563] transition group-open:rotate-90" />
        </summary>
        {STOP_SECTIONS.map((section) => {
          const qs = section.questions.filter((q) => !picked.includes(q.key))
          if (qs.length === 0) return null
          return (
            <div key={section.id}>
              <h3 className="bg-[#F4F6FA] px-4 py-2 text-[15px] font-bold text-[#191A2E]">{section.nav}</h3>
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
        onClick={() => void saveCheck()}
        disabled={saving || answeredCount === 0}
        className="mt-4 w-full rounded-xl bg-[#2966E5] py-4 text-base font-bold text-white disabled:opacity-50"
      >
        {saving ? 'Saving…' : 'Save my answers'}
      </button>
      <p className="mt-2 text-center text-[15px] text-[#374151]" aria-live="polite">
        {answeredPicked} of {picked.length} answered
      </p>
      <button
        onClick={() => { setTalkFirst(true); window.scrollTo({ top: 0 }) }}
        className="mx-auto mt-2 flex min-h-[44px] items-center gap-1.5 text-[15px] font-semibold text-[#2966E5]"
      >
        <NotePencil size={16} weight="bold" /> Taking notes for the group? Go to the discussion
      </button>
    </>
  )
}
