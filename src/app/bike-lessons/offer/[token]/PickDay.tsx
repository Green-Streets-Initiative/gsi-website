'use client'

import { useState } from 'react'
import posthog from 'posthog-js'

/*
 * Picking the day for a free lesson (Shift 01969, Keith 2026-12-10). The
 * learner taps the days they could do; here the instructor books one with a
 * start time, or suggests up to three times of their own for the learner to
 * pick. Before Yes, booking or suggesting is the Yes. After Yes, the same
 * cards take the days a learner picked later (to move the lesson, after the
 * five-day check-in, or in spring).
 */

export type LessonDay = { day: string; parts: string[] }

const BTN =
  'flex min-h-[56px] w-full items-center justify-center rounded-2xl px-6 text-[1.0625rem] font-bold transition-opacity hover:opacity-90 disabled:opacity-50'
const LINK = 'font-bold text-forest underline underline-offset-4 hover:opacity-80'
const FIELD =
  'min-h-[48px] w-full rounded-xl border border-navy/15 bg-white px-4 py-3 text-[1rem] text-navy outline-none transition-colors focus:border-forest'
const LABEL = 'block text-[0.9375rem] font-semibold text-navy'
/** Day and time side by side on a phone: less padding, so "10:00 AM" and "mm/dd/yyyy" both fit. */
const FIELD_TIGHT =
  'min-h-[48px] w-full rounded-xl border border-navy/15 bg-white px-2.5 py-3 text-[1rem] text-navy outline-none transition-colors focus:border-forest'

const PART_WORD: Record<string, string> = { am: 'morning', pm: 'afternoon', eve: 'evening' }
/** A start time to begin from, for the first part of the day they're free. */
const START: Record<string, string> = { am: '10:00', pm: '14:00', eve: '18:00' }

/** "Saturday, December 13" from 2026-12-13. */
export function longDate(day: string): string {
  return new Date(`${day}T12:00:00Z`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' })
}
/** "Sat, Dec 13". */
function shortDate(day: string): string {
  return new Date(`${day}T12:00:00Z`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' })
}
/** "10 AM" from "10:00". */
function clock(time: string): string {
  const [h, m] = time.split(':').map(Number)
  const ampm = h < 12 ? 'AM' : 'PM'
  const hh = h % 12 === 0 ? 12 : h % 12
  return m ? `${hh}:${String(m).padStart(2, '0')} ${ampm}` : `${hh} ${ampm}`
}
/** "Saturday, December 13, at 10 AM" from a timestamp. */
export function timeInWords(at: string): string {
  const d = new Date(at)
  const day = d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'America/New_York' })
  const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' }).replace(':00', '')
  return `${day}, at ${time}`
}
/**
 * "Dana is free in the morning or afternoon", or "Dana is free any time" for all three: the one wording
 * for a day's free parts (gate review 2, Next 6). The new-days email should say the same.
 */
export function freeWords(first: string, parts: string[]): string {
  const known = PART_ORDER.filter((p) => parts.includes(p))
  return known.length === PART_ORDER.length ? `${first} is free any time` : `${first} is free in the ${known.map((p) => PART_WORD[p]).join(' or ')}`
}
const startFor = (d: LessonDay | undefined) => START[d?.parts[0] ?? 'am'] ?? '10:00'

const WEEKDAY = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']
const PART_ORDER = ['am', 'pm', 'eve']

/** YYYY-MM-DD plus n days. */
function plusDays(day: string, n: number): string {
  const d = new Date(`${day}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

/**
 * The first day after `after` that fits the learner's weekly times ('mon-am' … 'sun-eve'),
 * with a start time in the first part of that day they're free. Null when they gave none.
 */
function nextFit(after: string, cells: string[]): Slot | null {
  if (!after || !cells.length) return null
  for (let i = 1; i <= 14; i++) {
    const day = plusDays(after, i)
    const wd = WEEKDAY[new Date(`${day}T12:00:00Z`).getUTCDay()]
    const part = PART_ORDER.find((p) => cells.includes(`${wd}-${p}`))
    if (part) return { day, time: START[part] }
  }
  return null
}

async function post(body: Record<string, unknown>) {
  const res = await fetch('/api/free-lesson', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => null)
  return { res, data }
}

/**
 * One of the learner's days and a start time. `answer`: this is the Yes
 * (before it); otherwise it sets the time after Yes.
 */
export function DayPick<V>({
  token,
  first,
  days,
  answer,
  preview,
  onSaved,
  onSuggest,
}: {
  token: string
  first: string
  days: LessonDay[]
  answer: boolean
  preview: boolean
  onSaved: (v: V) => void
  onSuggest: () => void
}) {
  const [day, setDay] = useState(days[0]?.day ?? '')
  const [time, setTime] = useState(startFor(days[0]))
  const [place, setPlace] = useState('')
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  async function book() {
    if (!day || !time) return
    setBusy(true)
    setFailed(false)
    try {
      const { data } = await post(
        answer
          ? { action: 'offer_answer', token, answer: 'yes', day, time, place: place.trim() }
          : { action: 'offer_time', token, day, time, place: place.trim(), book: true, ...(preview ? { days: true } : {}) },
      )
      if (!data?.state) return setFailed(true)
      posthog.capture('lesson_day_booked', { with_yes: answer, nth: days.findIndex((d) => d.day === day) + 1, of: days.length })
      onSaved(data as V)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <fieldset>
        <legend className="mb-2 text-[1.0625rem] font-bold text-navy">Pick one of {first}’s days</legend>
        <div className="flex flex-col gap-2">
          {days.map((d) => {
            const on = d.day === day
            return (
              <label
                key={d.day}
                className={`flex min-h-[56px] cursor-pointer items-center gap-3 rounded-2xl border-2 bg-white px-4 py-3 transition-colors ${on ? 'border-forest' : 'border-navy/15 hover:border-forest/60'}`}
              >
                <input
                  type="radio"
                  name="lesson-day"
                  value={d.day}
                  checked={on}
                  onChange={() => {
                    setDay(d.day)
                    setTime(startFor(d))
                  }}
                  className="h-5 w-5 shrink-0 accent-forest"
                />
                <span className="flex min-w-0 flex-col">
                  <span className="text-[1.0625rem] font-bold leading-snug text-navy">{longDate(d.day)}</span>
                  {d.parts.length > 0 && (
                    <span className="text-[0.9375rem] leading-snug text-navy/80">{freeWords(first, d.parts)}</span>
                  )}
                </span>
              </label>
            )
          })}
        </div>
      </fieldset>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,180px)_minmax(0,1fr)] sm:gap-3">
        <div>
          <label htmlFor="pick-time" className={LABEL}>Start time</label>
          <input id="pick-time" type="time" step={900} value={time} onChange={(e) => setTime(e.target.value)} className={FIELD} />
        </div>
        <div>
          <label htmlFor="pick-place" className={LABEL}>
            Where you’ll meet <span className="font-normal text-navy/80">(optional)</span>
          </label>
          <input
            id="pick-place"
            type="text"
            maxLength={120}
            value={place}
            placeholder="Like Davis Sq T, Holland St side"
            onChange={(e) => setPlace(e.target.value)}
            className={`${FIELD} placeholder:text-navy/60`}
          />
        </div>
      </div>

      <button type="button" disabled={busy || !day || !time} onClick={book} className={`${BTN} mt-6 bg-forest text-white ring-4 ring-forest/20`}>
        {busy ? 'Booking…' : `Book ${shortDate(day)} at ${clock(time)}`}
      </button>
      <button type="button" disabled={busy} onClick={onSuggest} className={`${BTN} mt-3 flex-col gap-0.5 border-2 border-navy/15 bg-white py-3 text-navy`}>
        <span>Suggest your own times</span>
        <span className="text-[0.9375rem] font-normal text-navy/80">{first} taps one to book it</span>
      </button>
      {failed && (
        <p className="mt-4 text-[0.9375rem] font-semibold text-[#B42318]" role="alert">
          That didn’t save. Please try again, or write to{' '}
          <a href="mailto:info@gogreenstreets.org" className={LINK}>info@gogreenstreets.org</a>.
        </p>
      )}
      <p className="mt-4 text-[0.9375rem] leading-relaxed text-navy/80">
        Booking sends {first} the day and time. We email you both a reminder the evening before.
      </p>
    </div>
  )
}

type Slot = { day: string; time: string }

/** Up to three times of the instructor's own; the learner taps one and it's booked. */
export function SuggestTimes<V>({
  token,
  first,
  today,
  cells = [],
  answer,
  onSaved,
  onCancel,
}: {
  token: string
  first: string
  today: string
  /** The learner's weekly times, so the first suggestion starts on a day that fits (gate 2026-12-11, gate 3). */
  cells?: string[]
  answer: boolean
  onSaved: (v: V) => void
  onCancel?: () => void
}) {
  const [slots, setSlots] = useState<Slot[]>(() => [nextFit(today, cells) ?? { day: '', time: '10:00' }])
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState<'day' | 'other' | null>(null)
  const tomorrow = today ? plusDays(today, 1) : ''
  const ready = slots.every((s) => s.day && s.time)
  const set = (i: number, k: keyof Slot, v: string) => setSlots((prev) => prev.map((s, j) => (j === i ? { ...s, [k]: v } : s)))

  async function send() {
    if (!ready) return
    setBusy(true)
    setFailed(null)
    try {
      const { res, data } = await post({ action: 'offer_suggest', token, slots })
      if (res.status === 400 && data?.error === 'day') return setFailed('day')
      if (!data?.state) return setFailed('other')
      posthog.capture('lesson_times_suggested', { with_yes: answer, times: slots.length })
      onSaved(data as V)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch {
      setFailed('other')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div id="suggest">
      <h2 className="[font-family:var(--font-overpass),Trebuchet_MS,sans-serif] text-[1.375rem] font-extrabold leading-tight text-navy">
        Suggest times for {first}
      </h2>
      <p className="mt-2 text-[1.0625rem] leading-relaxed text-navy">
        Add up to three. {first} taps one to book it, and we’ll email you which one.
      </p>
      <div className="mt-5 flex flex-col gap-4">
        {slots.map((s, i) => (
          <div key={i} className="grid max-w-[420px] grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-2">
            <div>
              <label htmlFor={`slot-day-${i}`} className={LABEL}>Day</label>
              <input id={`slot-day-${i}`} type="date" min={tomorrow} value={s.day} onChange={(e) => set(i, 'day', e.target.value)} className={FIELD_TIGHT} />
            </div>
            <div>
              <label htmlFor={`slot-time-${i}`} className={LABEL}>Time</label>
              <input id={`slot-time-${i}`} type="time" step={900} value={s.time} onChange={(e) => set(i, 'time', e.target.value)} className={FIELD_TIGHT} />
            </div>
          </div>
        ))}
      </div>
      {slots.length < 3 && (
        <button
          type="button"
          onClick={() =>
            setSlots((prev) => {
              // The next day that fits after the last one filled in, else a blank day at the last time.
              const last = prev[prev.length - 1]
              return [...prev, nextFit(last?.day || today, cells) ?? { day: '', time: last?.time ?? '10:00' }]
            })
          }
          className={`${LINK} mt-3 min-h-[44px] text-[0.9375rem]`}
        >
          Add another time
        </button>
      )}
      <button type="button" disabled={busy || !ready} onClick={send} className={`${BTN} mt-5 bg-forest text-white`}>
        {busy ? 'Sending…' : slots.length > 1 ? `Send ${first} these times` : `Send ${first} this time`}
      </button>
      {onCancel && (
        <button type="button" onClick={onCancel} className={`${LINK} mt-3 min-h-[44px] text-[0.9375rem]`}>
          Back to {first}’s days
        </button>
      )}
      {failed && (
        <p className="mt-4 text-[0.9375rem] font-semibold text-[#B42318]" role="alert">
          {failed === 'day' ? 'Pick a day between tomorrow and two months from now.' : 'That didn’t send. Please try again.'}
        </p>
      )}
    </div>
  )
}
