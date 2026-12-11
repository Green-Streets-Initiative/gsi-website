'use client'

import { useEffect, useState } from 'react'
import posthog from 'posthog-js'
import DayCalendar from '../../DayCalendar'

/*
 * The learner's lesson page (Shift 01969). What it shows follows where their
 * lesson is: booked (the day first, with "Pick another day"), times the
 * instructor suggested (tap one and it's booked), days they picked (waiting
 * for the instructor), no time yet (pick days), or waiting until spring.
 * From the emails: ?at= preselects one suggested time, ?move=1 opens the day
 * picker, ?wait=1 offers waiting until spring first.
 */

type Day = { day: string; parts: string[] }
type View = {
  ok: boolean
  state: 'not_found' | 'closed' | 'asking' | 'done' | 'wait' | 'booked' | 'suggested' | 'waiting' | 'pick'
  first?: string
  teacher?: { name: string; org: string | null } | null
  at?: string | null
  place?: string | null
  suggested?: string[]
  days?: string[]
  pickable?: Day[]
  /** The learner's weekly times ('sat-am' …), when the function sends them: days outside them are gray, as on the form. */
  cells?: string[]
  wait_until?: string | null
  plan?: string
  error?: string
}

const H1 = '[font-family:var(--font-overpass),Trebuchet_MS,sans-serif] text-balance text-[clamp(1.75rem,4vw,2.25rem)] font-extrabold leading-[1.08] text-navy'
const H2 = '[font-family:var(--font-overpass),Trebuchet_MS,sans-serif] text-[1.375rem] font-extrabold leading-tight text-navy'
const CARD = 'rounded-3xl bg-white p-6 shadow-[0_1px_0_rgba(25,26,46,0.08)] sm:p-8'
const BTN =
  'flex min-h-[56px] w-full items-center justify-center rounded-2xl px-6 text-[1.0625rem] font-bold transition-opacity hover:opacity-90 disabled:opacity-50'
const LINK = 'font-bold text-forest underline underline-offset-4 hover:opacity-80'
/** A text link people act on: a 48px tall hit area around the 24px line, drawn by nothing (gate review 2, Next 3). */
const TAP = "relative after:absolute after:-inset-x-2 after:-inset-y-3 after:content-['']"
const BODY = 'text-[1.0625rem] leading-relaxed text-navy'
const NOTE = 'text-[0.9375rem] leading-relaxed text-navy/80'

const ET = 'America/New_York'
const etToday = () => new Date().toLocaleDateString('en-CA', { timeZone: ET })
const WEEKDAY = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']
const plusDays = (day: string, n: number) => {
  const d = new Date(`${day}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

function when(at: string) {
  const d = new Date(at)
  return {
    weekday: d.toLocaleDateString('en-US', { weekday: 'long', timeZone: ET }),
    date: d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: ET }),
    month: d.toLocaleDateString('en-US', { month: 'short', timeZone: ET }).toUpperCase(),
    num: d.toLocaleDateString('en-US', { day: 'numeric', timeZone: ET }),
    short: d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: ET }),
    time: d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: ET }).replace(':00', ''),
  }
}
const longDate = (day: string) =>
  new Date(`${day}T12:00:00Z`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' })

async function call(body: Record<string, unknown>): Promise<View> {
  const res = await fetch('/api/free-lesson', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => null)
  if (!data?.state) throw new Error(String(res.status))
  return data as View
}

/** The day as a calendar tile, then the time: the first thing a booked learner sees. */
function DateTile({ at }: { at: string }) {
  const w = when(at)
  return (
    // The tile grows with the text, and at large text the date moves under it and wraps, so 200% text
    // isn't clipped (gate review 2, Next 4). 11rem keeps it beside the tile at normal size on a 375px phone.
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
      <div className="flex min-h-[76px] min-w-[68px] shrink-0 flex-col items-center justify-center gap-1 rounded-2xl bg-forest px-2 py-2 text-white">
        <span className="text-[0.8125rem] font-bold tracking-wide">{w.month}</span>
        <span className="text-[2rem] font-extrabold leading-none tabular-nums">{w.num}</span>
      </div>
      <div className="min-w-0 flex-[1_1_11rem]">
        <p className="break-words text-[1.25rem] font-extrabold leading-snug text-navy">{w.weekday}, <span className="inline-block max-w-full">{w.date}</span></p>
        <p className="text-[1.125rem] font-semibold text-navy">at {w.time}</p>
      </div>
    </div>
  )
}

export default function LessonTimePage({ token, at, move, wait }: { token: string; at: string | null; move: boolean; wait: boolean }) {
  const [view, setView] = useState<View | null>(null)
  const [loadFailed, setLoadFailed] = useState(false)
  const [picking, setPicking] = useState(move)
  const [chosen, setChosen] = useState<string | null>(at)
  const [days, setDays] = useState<Set<string>>(new Set())
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState('')

  useEffect(() => {
    call({ action: 'time_get', token }).then(setView, () => setLoadFailed(true))
  }, [token])

  const act = async (body: Record<string, unknown>, event: string, props: Record<string, unknown> = {}) => {
    setBusy(true)
    setFailed('')
    try {
      const v = await call({ ...body, token })
      if (v.error === 'gone') setFailed('That time isn’t available anymore. Pick another time, or pick other days.')
      else {
        try {
          posthog.capture(event, props)
        } catch {
          /* analytics must never break the page */
        }
      }
      setView(v)
      setPicking(false)
      setDays(new Set())
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch {
      setFailed('That didn’t save. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  if (loadFailed || view?.state === 'not_found') {
    return (
      <div className={CARD}>
        <h1 className={H1}>This link isn’t working</h1>
        <p className={`${BODY} mt-3`}>
          Reply to any email about your lesson, or write to{' '}
          <a href="mailto:info@gogreenstreets.org" className={LINK}>info@gogreenstreets.org</a>, and we’ll sort it out.
        </p>
      </div>
    )
  }
  if (!view) return <div className={`${CARD} h-[320px] animate-pulse`} aria-busy="true" />

  const teacher = view.teacher?.name ?? 'your instructor'
  const Teacher = teacher.charAt(0).toUpperCase() + teacher.slice(1)
  const error = failed && (
    <p className="mt-4 text-[0.9375rem] font-semibold text-[#B42318]" role="alert">{failed}</p>
  )

  // The days they can pick: three weeks, the form's rule (gate review 2, Next 6): a part of the day the
  // instructor teaches that is also one of the learner's weekly times, when we have those. Moving a booked
  // lesson, its own day is gray: that's the day they can't make.
  const pickable = view.pickable ?? []
  const parts = new Map(pickable.map((d) => [d.day, d.parts]))
  const cells = view.cells ?? []
  const bookedDay = view.state === 'booked' && view.at ? new Date(view.at).toLocaleDateString('en-CA', { timeZone: ET }) : null
  const dayOpen = (d: string) => {
    if (d === bookedDay) return false
    const wd = WEEKDAY[new Date(`${d}T12:00:00Z`).getUTCDay()]
    return (parts.get(d) ?? []).some((p) => !cells.length || cells.includes(`${wd}-${p}`))
  }
  const from = plusDays(etToday(), 2)
  const to = pickable.length ? pickable[pickable.length - 1].day : plusDays(etToday(), 22)
  const picked = [...days].filter(dayOpen).sort()
  const noTeach = pickable.some((d) => d.parts.length === 0)
  const bookedGray = !!bookedDay && pickable.some((d) => d.day === bookedDay)
  const outsideTimes = cells.length > 0 && pickable.some((d) => d.day !== bookedDay && d.parts.length > 0 && !dayOpen(d.day))
  const dayPicker = (
    <div>
      <p className={`${BODY} mb-3`}>
        {/* The form's words (gate 2026-12-11 #3, #11): the same ask, and the other times said up front. */}
        Tap the days you could do, two or three if you can. {Teacher} will pick one, or send you a few other times if none of
        them work. You’ll hear by email.
        {outsideTimes
          ? ` Gray days don’t work for you or for ${teacher}.`
          : noTeach && bookedGray
            ? ` Gray days are your lesson day and days ${teacher} doesn’t teach.`
            : noTeach
              ? ` Gray days are days ${teacher} doesn’t teach.`
              : bookedGray
                ? ' You can’t pick the day of your current lesson, so it’s gray.'
                : null}
      </p>
      <DayCalendar
        from={from}
        to={to}
        open={dayOpen}
        picked={days}
        onToggle={(d) =>
          setDays((prev) => {
            const next = new Set(prev)
            if (next.has(d)) next.delete(d)
            else next.add(d)
            return next
          })
        }
        dayLetters={['M', 'T', 'W', 'T', 'F', 'S', 'S']}
        month={(d) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', timeZone: 'UTC' })}
        label={longDate}
      />
      {picked.length > 0 && (
        <ul className="mt-4 flex flex-col gap-1">
          {picked.map((d) => (
            <li key={d} className="text-[1rem] text-navy">
              <span className="font-bold">{longDate(d)}</span>
            </li>
          ))}
        </ul>
      )}
      <button
        type="button"
        disabled={busy || !picked.length}
        onClick={() => act({ action: 'time_days', days: picked }, 'lesson_days_picked', { days: picked.length, from: view.state })}
        className={`${BTN} mt-5 bg-forest text-white`}
      >
        {busy ? 'Sending…' : picked.length ? `Send ${picked.length === 1 ? 'this day' : `these ${picked.length} days`}` : 'Tap the days you could do'}
      </button>
    </div>
  )
  const waitCard = (lead: boolean) => (
    <div className={lead ? CARD : 'mt-6 border-t border-navy/10 pt-5'}>
      {lead && <h2 className={H2}>Rather wait until spring?</h2>}
      <p className={`${lead ? `${BODY} mt-2` : NOTE}`}>
        {lead ? `We’ll let ${teacher} know, and write to you in April so you can pick days.` : 'Rather wait until spring? '}
        {!lead && (
          <button type="button" disabled={busy} onClick={() => act({ action: 'time_wait' }, 'lesson_wait_spring', { from: view.state })} className={`${TAP} ${LINK}`}>
            Remind me in April
          </button>
        )}
      </p>
      {lead && (
        <button type="button" disabled={busy} onClick={() => act({ action: 'time_wait' }, 'lesson_wait_spring', { from: view.state })} className={`${BTN} mt-5 border-2 border-navy/15 bg-white text-navy`}>
          Remind me in April
        </button>
      )}
    </div>
  )

  switch (view.state) {
    case 'asking':
      return (
        <div className={CARD}>
          <h1 className={H1}>We’re still finding your instructor</h1>
          <p className={`${BODY} mt-3`}>We’ll email you as soon as one says yes, usually within two days.</p>
        </div>
      )
    case 'closed':
      return (
        <div className={CARD}>
          <h1 className={H1}>This lesson is no longer open</h1>
          <p className={`${BODY} mt-3`}>
            Still want a lesson?{' '}
            <a href="/bike-lessons" className={LINK}>Ask for a free lesson</a>, and we’ll find you an instructor.
          </p>
        </div>
      )
    case 'done':
      return (
        <div className={CARD}>
          <h1 className={H1}>You’ve had your lesson with {teacher}</h1>
          <p className={`${BODY} mt-3`}>
            Ready to ride on your own?{' '}
            {view.plan && <a href={view.plan} className={LINK}>Plan your first ride</a>}
          </p>
        </div>
      )
    case 'wait':
      return (
        <div className="flex flex-col gap-4">
          <div className={CARD}>
            <h1 className={H1}>We’ll write to you in April</h1>
            <p className={`${BODY} mt-3`}>
              Then you can pick days for your lesson with {teacher}. Want to ride sooner after all? Pick days now.
            </p>
            {error}
          </div>
          <div className={CARD}>{dayPicker}</div>
        </div>
      )
    case 'booked': {
      const w = when(view.at!)
      return (
        <div className="flex flex-col gap-4">
          <div className={CARD}>
            <h1 className={H1}>Your lesson with {teacher}</h1>
            <div className="mt-5"><DateTile at={view.at!} /></div>
            {view.place && <p className={`${BODY} mt-4`}>Meet at <span className="font-bold">{view.place}</span></p>}
            <p className={`${NOTE} mt-4`}>Bring your bike and a helmet. We’ll email you a reminder the evening before.</p>
            {error}
            {!picking && (
              <p className={`${NOTE} mt-5 border-t border-navy/10 pt-5`}>
                Can’t make {w.weekday}, or the weather looks bad?{' '}
                <button type="button" onClick={() => setPicking(true)} className={`${TAP} ${LINK}`}>Move your lesson</button>
              </p>
            )}
          </div>
          {picking && (
            <div className={CARD}>
              <h2 className={`${H2} mb-3`}>Move your lesson</h2>
              {dayPicker}
              {waitCard(false)}
            </div>
          )}
        </div>
      )
    }
    case 'suggested': {
      const times = view.suggested ?? []
      const sel = times.find((x) => chosen && new Date(x).getTime() === new Date(chosen).getTime()) ?? times[0]
      return (
        <div className="flex flex-col gap-4">
          <div className={CARD}>
            <h1 className={H1}>Pick a time for your lesson with {teacher}</h1>
            <fieldset className="mt-5">
              <legend className="sr-only">Times {teacher} can do</legend>
              <div className="flex flex-col gap-2">
                {times.map((x) => {
                  const w = when(x)
                  const on = x === sel
                  return (
                    <label
                      key={x}
                      className={`flex min-h-[56px] cursor-pointer items-center gap-3 rounded-2xl border-2 bg-white px-4 py-3 transition-colors ${on ? 'border-forest' : 'border-navy/15 hover:border-forest/60'}`}
                    >
                      <input type="radio" name="lesson-time" checked={on} onChange={() => setChosen(x)} className="h-5 w-5 shrink-0 accent-forest" />
                      <span className="text-[1.0625rem] font-bold text-navy">{w.weekday}, {w.date}, <span className="whitespace-nowrap">at {w.time}</span></span>
                    </label>
                  )
                })}
              </div>
            </fieldset>
            <button
              type="button"
              disabled={busy || !sel}
              onClick={() => act({ action: 'time_pick', at: sel }, 'lesson_time_picked', { nth: times.indexOf(sel) + 1, of: times.length })}
              className={`${BTN} mt-5 bg-forest text-white ring-4 ring-forest/20`}
            >
              {busy ? 'Booking…' : sel ? `Book ${when(sel).short} at ${when(sel).time}` : 'Book'}
            </button>
            {error}
            {!picking && (
              <p className={`${NOTE} mt-5`}>
                None of these work?{' '}
                <button type="button" onClick={() => setPicking(true)} className={`${TAP} ${LINK}`}>Pick other days</button>
              </p>
            )}
          </div>
          {picking && (
            <div className={CARD}>
              <h2 className={`${H2} mb-3`}>Pick other days</h2>
              {dayPicker}
              {waitCard(false)}
            </div>
          )}
        </div>
      )
    }
    case 'waiting':
      return (
        <div className="flex flex-col gap-4">
          <div className={CARD}>
            <h1 className={H1}>{teacher} is picking one of your days</h1>
            <ul className="mt-4 flex flex-col gap-1">
              {(view.days ?? []).map((d) => (
                <li key={d} className="text-[1.0625rem] font-bold text-navy">{longDate(d)}</li>
              ))}
            </ul>
            <p className={`${BODY} mt-4`}>We’ll email you as soon as {teacher} books one, or sends you a few other times to choose from.</p>
            {error}
            {!picking && (
              <p className={`${NOTE} mt-5 border-t border-navy/10 pt-5`}>
                Plans changed?{' '}
                <button type="button" onClick={() => setPicking(true)} className={`${TAP} ${LINK}`}>Pick different days</button>
              </p>
            )}
          </div>
          {picking && (
            <div className={CARD}>
              <h2 className={`${H2} mb-3`}>Pick different days</h2>
              {dayPicker}
              {waitCard(false)}
            </div>
          )}
        </div>
      )
    default:
      // pick: no time yet, so the days are the page (or spring, from "We'll write to you in April").
      return (
        <div className="flex flex-col gap-4">
          {wait && waitCard(true)}
          <div className={CARD}>
            <h1 className={H1}>Pick days for your lesson with {teacher}</h1>
            <div className="mt-4">{dayPicker}</div>
            {error}
            {!wait && waitCard(false)}
          </div>
        </div>
      )
  }
}
