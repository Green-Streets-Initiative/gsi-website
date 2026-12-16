'use client'

import { useEffect, useRef, useState } from 'react'
import posthog from 'posthog-js'
import WeekGrid from '../../WeekGrid'
import PayDetails from '../../PayDetails'
import { amountFor, dollars, etDay, lengthLabel, longDay, money, rate, type Pay } from '../../pay-words'
import { DayPick, SuggestTimes, timeInWords, type LessonDay } from './PickDay'

/*
 * An instructor's answer to one free lesson request (Shift 01750), from the
 * two links in the ask email. A page rather than a one-click link, so a mail
 * scanner opening the link can't answer for them. The learner's contact
 * details show only after Yes.
 *
 * After Yes the same page holds "We had the lesson" (Shift 01870): the day,
 * and whether the learner is ready to ride on their own or would like company
 * the first time. Their answer picks what the learner is offered next. The
 * intro email and a reminder a week later link here with ?a=after, which puts
 * that step first.
 *
 * With pay on for the instructor (Shift 01940), that step is "Get paid": the
 * day, how long it ran and what's next. We work out the amount from their
 * rate and pay every Monday; the first time, they say how to be paid (PayPal
 * or a check). No invoice.
 *
 * Before the lesson, "When's your lesson?" takes the day and time they agreed
 * with the learner, and we email both a reminder the evening before (Shift
 * 01940; Keith 2026-12-07, after a learner said she'd miss one because she
 * forgot).
 */

type View = {
  ok: boolean
  state: 'open' | 'yes' | 'no' | 'expired' | 'closed' | 'not_found'
  learner?: {
    first: string
    place: string | null
    cells: string[]
    free: string
    note: string | null
    /** Shift 01969: the days they could do, the times the instructor suggested, and "write to me in April". */
    days?: LessonDay[]
    suggested?: string[]
    wait_until?: string | null
  }
  /** Suggesting times (Shift 01969): on while its switch is, with ?days=1, or when the learner picked days. */
  days_step?: boolean
  contact?: { name: string; email: string; phone: string | null; code: string | null } | null
  /** Whether the learner has agreed to the release (Shift 01954); null while no release is in force. */
  release?: { signed: boolean } | null
  teacher?: { hello: string; calls_first: boolean; manage_token: string }
  report?: Report | null
  today?: string
  pay?: Pay | null
  /** The instructor's rate, sent before Yes so the offer can name it (gate 2026-12-11). */
  rate?: Pick<Pay, 'hourly' | 'flat'> | null
  email?: string | null
  settled?: boolean
}

type Report = {
  day: string | null
  next: Next | null
  minutes?: number | null
  amount?: number | null
  due_on?: string | null
  paid_at?: string | null
  /** Days the learner didn't come, oldest first; the second cancels the free lesson (Keith 2026-12-07). */
  missed?: Miss[]
  ended?: boolean
  /** When they agreed to meet (Shift 01940), and whether the evening-before reminder went. */
  at?: string | null
  place?: string | null
  reminded?: boolean
  /** Posting the lesson on the League's site (Shift 01960); null while that step is off. */
  league?: { url: string | null; sent_at: string | null } | null
}

type Miss = { day: string; amount: number; due_on: string | null; paid_at: string | null }

type Next = 'alone' | 'company'

const BTN =
  'flex min-h-[56px] w-full items-center justify-center rounded-2xl px-6 text-[1.0625rem] font-bold transition-opacity hover:opacity-90 disabled:opacity-50'
const LINK = 'font-bold text-forest underline underline-offset-4 hover:opacity-80'
const CARD = 'rounded-[22px] bg-white p-6 sm:p-7'

async function call(body: Record<string, unknown>): Promise<View> {
  const res = await fetch('/api/free-lesson', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => null)
  if (!data?.state) throw new Error('failed')
  return data
}

const HEAD = '[font-family:var(--font-overpass),Trebuchet_MS,sans-serif] font-extrabold leading-tight text-navy'

/** What Green Streets pays, as an exact figure when the page has the instructor's rate (gate 2026-12-11, gate 7). */
function payWords(pay: Pick<Pay, 'hourly' | 'flat'> | null | undefined): string {
  if (pay?.hourly != null) return `Green Streets pays ${rate(pay.hourly)}.`
  if (pay?.flat != null) return `Green Streets pays ${dollars(pay.flat)} for the lesson.`
  return 'Green Streets pays your usual rate.'
}

/** "Tue, Nov 18" from 2026-11-18. */
function dayLabel(day: string): string {
  const [y, m, d] = day.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d, 12)).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' })
}

const NEXT_LABEL: Record<Next, string> = {
  alone: 'Ready to ride on their own',
  company: 'Wants someone to ride with the first time',
}

/**
 * The day a report starts on: the lesson's own day (Eastern) once it's today or past.
 * Blank when no time was set or it's still ahead, so the instructor picks it (gate 2026-12-11, gate 3).
 */
function reportDay(report: Pick<Report, 'at'>, today: string): string {
  const d = report.at ? etDay(report.at) : null
  return d && d <= today ? d : ''
}

/** YYYY-MM-DD plus n days. */
function addDays(day: string, n: number): string {
  const [y, m, d] = day.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d + n, 12)).toISOString().slice(0, 10)
}

/** "Sunday, December 13, at 10 AM" (Eastern). */
function atInWords(at: string): string {
  const d = new Date(at)
  const day = d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'America/New_York' })
  const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' }).replace(':00', '')
  return `${day}, at ${time}`
}

const FIELD = 'mt-1.5 min-h-[48px] w-full rounded-xl border-2 border-navy/15 bg-white px-3 text-[1.0625rem] text-navy'

/**
 * "When's your lesson with Anne?": the day and time they agreed, so we can
 * remind both the evening before (the hourly run sends from 5 PM Eastern).
 * Hidden once the lesson is reported or the free lesson has ended, and once
 * the time has passed, unless the learner missed it and a new time is due.
 */
function LessonTime({
  token, first, report, today, onSaved, daysStep = false,
}: {
  token: string
  first: string
  report: Report
  today: string
  onSaved: (v: View) => void
  /** Picking the day (Shift 01969): a change emails the learner the new day, time and place (gate review 2, must-fix 2). */
  daysStep?: boolean
}) {
  const atDay = report.at ? etDay(report.at) : null
  const atTime = report.at
    ? new Date(report.at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'America/New_York' })
    : ''
  const missed = report.missed ?? []
  const lastMiss = missed[missed.length - 1]
  const passed = !!atDay && atDay < today
  // After a miss on or after the set day, the instructor sets the new time.
  const again = !!lastMiss && (!atDay || lastMiss.day >= atDay)
  const [editing, setEditing] = useState(!report.at || passed)
  const [day, setDay] = useState(passed ? '' : (atDay ?? ''))
  const [time, setTime] = useState(passed ? '' : atTime)
  const [place, setPlace] = useState(passed ? '' : (report.place ?? ''))
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState<'day' | 'other' | null>(null)

  if (report.day || report.ended) return null
  if (passed && !again) return null

  async function save() {
    if (!day || !time) return
    setBusy(true)
    setFailed(null)
    try {
      const res = await fetch('/api/free-lesson', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'offer_time', token, day, time, place: place.trim(), league: !!report.league, days: daysStep }),
      })
      const data = await res.json().catch(() => null)
      if (res.status === 400 && data?.error === 'day') return setFailed('day')
      if (!data?.state) return setFailed('other')
      posthog.capture('lesson_time_set', { place: !!place.trim(), league: !!report.league })
      onSaved(data)
      setEditing(false)
    } catch {
      setFailed('other')
    } finally {
      setBusy(false)
    }
  }

  if (!editing && report.at && !passed) {
    const hourEt = Number(new Date().toLocaleString('en-US', { timeZone: 'America/New_York', hour: 'numeric', hour12: false }))
    const eve = addDays(atDay!, -1)
    const eveName = eve === today ? 'this' : longDay(eve).split(',')[0]
    const reminder = report.reminded
      ? `We emailed you both a reminder ${eve === today ? 'this evening' : `on ${eveName} evening`}.`
      : eve > today || (eve === today && hourEt < 21)
        ? `We’ll email you both a reminder ${eve === today ? 'this evening' : `on ${eveName} evening`}.`
        : null
    return (
      <div id="when" className={CARD}>
        <h2 className={`${HEAD} text-[1.375rem]`}>Your lesson with {first}</h2>
        <p className="mt-3 text-[1.25rem] font-extrabold leading-snug text-navy">{atInWords(report.at)}</p>
        {report.place && <p className="mt-1 text-[1.0625rem] leading-snug text-navy">At {report.place}</p>}
        {reminder && <p className="mt-2 text-[1.0625rem] leading-relaxed text-navy">{reminder}</p>}
        <button
          type="button"
          onClick={() => setEditing(true)}
          className={`relative after:absolute after:-inset-x-2 after:-inset-y-3 after:content-[''] mt-3 text-[0.9375rem] ${LINK}`}
        >
          Change
        </button>
      </div>
    )
  }

  return (
    <div id="when" className={CARD}>
      <h2 className={`${HEAD} text-[1.375rem]`}>{again ? `When’s ${first}’s new lesson?` : `When’s your lesson with ${first}?`}</h2>
      <p className="mt-2 text-[1.0625rem] leading-relaxed text-navy">
        {daysStep && report.at && !passed ? 'Change the day, time or place,' : <>Add the {again ? 'new ' : ''}day and time you two agreed,</>} and we’ll email you both a reminder the evening before, so {first} doesn’t
        forget.
      </p>
      <div className="mt-5 grid max-w-[420px] grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] sm:gap-3">
        <div>
          <label htmlFor="when-day" className="block text-[0.9375rem] font-semibold text-navy">Day</label>
          <input id="when-day" type="date" value={day} min={today} onChange={(e) => setDay(e.target.value)} className={FIELD} />
        </div>
        <div>
          <label htmlFor="when-time" className="block text-[0.9375rem] font-semibold text-navy">Time</label>
          <input id="when-time" type="time" step={900} value={time} onChange={(e) => setTime(e.target.value)} className={FIELD} />
        </div>
      </div>
      <label htmlFor="when-place" className="mt-4 block text-[0.9375rem] font-semibold text-navy">
        Where you’re meeting <span className="font-normal text-navy/80">(optional)</span>
      </label>
      <input
        id="when-place"
        type="text"
        maxLength={120}
        value={place}
        placeholder="Like Davis Sq T, Holland St side"
        onChange={(e) => setPlace(e.target.value)}
        className={`${FIELD} max-w-[420px] placeholder:text-navy/60`}
      />
      {report.at && !passed && (
        <p className="mt-4 text-[0.9375rem] leading-relaxed text-navy">
          {daysStep
            ? `When you save, we’ll email ${first} the new day, time and place. You’ll both get a reminder the evening before.`
            : `If you change the time, let ${first} know too. The reminder goes out for the new time.`}
        </p>
      )}
      <button type="button" disabled={busy || !day || !time} onClick={save} className={`${BTN} mt-6 bg-forest text-white`}>
        {busy ? 'Saving…' : 'Save'}
      </button>
      {failed && (
        <p className="mt-4 text-[0.9375rem] font-semibold text-[#B42318]" role="alert">
          {failed === 'day' ? 'Pick today or a later day.' : 'That didn’t save. Please try again.'}
        </p>
      )}
      {report.at && !passed && (
        <button
          type="button"
          onClick={() => setEditing(false)}
          className={`relative after:absolute after:-inset-x-2 after:-inset-y-3 after:content-[''] mt-4 text-[0.9375rem] ${LINK}`}
        >
          Keep {atInWords(report.at)}
        </button>
      )}
    </div>
  )
}

/** One line to type on the League's form, with a button that copies it. */
function CopyRow({ label, value, note }: { label: string; value: string; note?: string }) {
  const [copied, setCopied] = useState(false)
  // When the browser blocks the clipboard, select the words so the instructor can copy them by hand (gate r4 next 4).
  const [manual, setManual] = useState(false)
  const text = useRef<HTMLParagraphElement>(null)
  function byHand() {
    const sel = window.getSelection()
    if (text.current && sel) {
      const range = document.createRange()
      range.selectNodeContents(text.current)
      sel.removeAllRanges()
      sel.addRange(range)
    }
    setManual(true)
  }
  return (
    <div className="flex items-start gap-3 border-t border-navy/10 py-3">
      <div className="min-w-0 flex-1">
        <p className="text-[0.9375rem] font-semibold text-navy/80">{label}</p>
        <p ref={text} className="break-words text-[1.0625rem] leading-snug text-navy">{value}</p>
        {note && <p className="mt-1 text-[0.9375rem] leading-snug text-navy/80">{note}</p>}
        {manual && (
          <p className="mt-1 text-[0.9375rem] font-semibold leading-snug text-navy" role="status">
            Selected. Press {/Mac|iPhone|iPad/.test(navigator.userAgent) ? '⌘-C' : 'Ctrl-C'} to copy.
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={() => {
          if (!navigator.clipboard) return byHand()
          navigator.clipboard.writeText(value).then(() => {
            setManual(false)
            setCopied(true)
            setTimeout(() => setCopied(false), 1500)
          }, byHand)
        }}
        aria-label={`Copy ${label.toLowerCase()}`}
        className="min-h-[44px] shrink-0 rounded-full border border-navy/20 bg-white px-4 text-[0.9375rem] font-bold text-navy hover:border-forest"
      >
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  )
}

/**
 * "Post this lesson on the League site" (Shift 01960; the League, 2026-12-09):
 * an instructor's League insurance covers the lesson once it is posted on
 * bikeleague.org and the learner signs the League's waiver. We fill in what to
 * type, they paste back the lesson's sign-up link, and we email it to the
 * learner (and put it in the evening-before reminder).
 */
function LeagueStep({
  token, first, report, onSaved,
}: {
  token: string
  first: string
  report: Report
  onSaved: (v: View) => void
}) {
  const league = report.league
  const [editing, setEditing] = useState(!league?.url)
  const [url, setUrl] = useState(league?.url ?? '')
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState<'url' | 'other' | null>(null)
  if (!league || !report.at || report.day || report.ended) return null
  const at = new Date(report.at)
  const date = at.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'America/New_York' })
  const time = at.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' })

  async function save() {
    if (!url.trim()) return setFailed('url')
    setBusy(true)
    setFailed(null)
    try {
      const res = await fetch('/api/free-lesson', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'offer_league', token, url: url.trim() }),
      })
      const data = await res.json().catch(() => null)
      if (res.status === 400 && data?.error === 'url') return setFailed('url')
      if (!data?.state) return setFailed('other')
      posthog.capture('lesson_league_posted', { resent: !!report.league?.sent_at })
      onSaved(data)
      setEditing(false)
    } catch {
      setFailed('other')
    } finally {
      setBusy(false)
    }
  }

  if (!editing && league.url) {
    return (
      <div id="league" className={CARD}>
        <h2 className={`${HEAD} text-[1.375rem]`}>Posted on the League site</h2>
        <p className="mt-2 text-[1.0625rem] leading-relaxed text-navy">
          {league.sent_at
            ? `Done. We emailed ${first} the link to sign the League’s waiver, and it’s in ${first}’s reminder the evening before.`
            : `Saved. We couldn’t email ${first} just now; the link is in ${first}’s reminder the evening before.`}
        </p>
        <button
          type="button"
          onClick={() => setEditing(true)}
          className={`relative after:absolute after:-inset-x-2 after:-inset-y-3 after:content-[''] mt-3 text-[0.9375rem] ${LINK}`}
        >
          Change link
        </button>
      </div>
    )
  }

  return (
    <div id="league" className={CARD}>
      <h2 className={`${HEAD} text-[1.375rem]`}>Post this lesson on the League site</h2>
      <p className="mt-2 text-[1.0625rem] leading-relaxed text-navy">
        The League’s insurance covers you for this lesson once it’s posted on the League’s site and {first} signs the League’s waiver
        (<a href="https://bikeleague.org/ridesmart/become-instructor/faq/" target="_blank" rel="noopener" className={LINK}>the League’s rules</a>).
        Copy what’s below into the League’s form, then paste the lesson’s sign-up link here and we’ll email it to {first}.
      </p>
      <div className="mt-4">
        <CopyRow label="Title" value="Private bike lesson" />
        <CopyRow label="Date" value={date} />
        <CopyRow label="Time" value={time} />
        {/* Where the lesson meets, as the instructor typed it; the learner's own town stays off the public map (gate r4 must-fix 2). */}
        {report.place ? (
          <CopyRow label="Where" value={report.place} note="Where you’ll meet. Add the town so the League’s map can place it, and use a public spot." />
        ) : (
          <div className="border-t border-navy/10 py-3">
            <p className="text-[0.9375rem] font-semibold text-navy/80">Where</p>
            <p className="text-[1.0625rem] leading-snug text-navy">
              Type where you’ll meet, with the town, at a public spot. The League shows classes on a public map.
            </p>
          </div>
        )}
        <CopyRow label="Cost" value="Free" />
        <CopyRow label="Class size" value="1" note="If the League’s form asks how many can sign up." />
        {/* No learner name: the League shows classes on a public map. The learner opens this listing from our email, so it tells them to sign up (gate r4 must-fix 1). */}
        <CopyRow
          label="Description"
          value="A private one-on-one lesson booked through Green Streets Initiative. If Green Streets emailed you this link, this is your lesson: fill in the form below."
        />
      </div>
      <a
        href="https://connect.bikeleague.org/"
        target="_blank"
        rel="noopener"
        className={`${BTN} mt-4 border-2 border-forest bg-white text-center text-forest`}
      >
        Open the League site
      </a>
      <label htmlFor="league-url" className="mt-5 block text-[0.9375rem] font-semibold text-navy">Sign-up link for this lesson</label>
      <input
        id="league-url"
        type="url"
        inputMode="url"
        value={url}
        placeholder="bikeleague.org/class-registration/?event=…"
        onChange={(e) => {
          setUrl(e.target.value)
          setFailed(null)
        }}
        aria-invalid={failed === 'url' || undefined}
        aria-describedby={failed ? 'league-url-err' : undefined}
        className={`${FIELD} placeholder:text-navy/60`}
      />
      {failed && (
        <p id="league-url-err" className="mt-2 text-[0.9375rem] font-semibold text-[#B42318]" role="alert">
          {failed === 'url'
            ? 'We can’t use that link. Copy the whole link from your class’s page on the League site, including the code after ?event='
            : 'That didn’t save. Please try again.'}
        </p>
      )}
      <button type="button" disabled={busy} onClick={save} className={`${BTN} mt-4 bg-forest text-white`}>
        {busy ? 'Sending…' : `Email it to ${first}`}
      </button>
      {league.url && (
        <button
          type="button"
          onClick={() => {
            setUrl(league.url ?? '')
            setFailed(null)
            setEditing(false)
          }}
          className={`relative after:absolute after:-inset-x-2 after:-inset-y-3 after:content-[''] mt-4 text-[0.9375rem] ${LINK}`}
        >
          Keep the link you sent
        </button>
      )}
    </div>
  )
}

/** "We had the lesson": the day (today unless changed) and one tap for what's next. */
function LessonReport({
  token, first, report, today, lead, onSaved,
}: {
  token: string
  first: string
  report: { day: string | null; next: Next | null; at?: string | null }
  today: string
  lead: boolean
  onSaved: (v: View) => void
}) {
  const [editing, setEditing] = useState(!report.day)
  const [day, setDay] = useState(report.day ?? reportDay(report, today))
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  // Before the lesson day, the form waits behind one line, as "Get paid" does (gate review 2, Next 12).
  const [early, setEarly] = useState(false)

  async function save(next: Next) {
    setBusy(true)
    setFailed(false)
    try {
      onSaved(await call({ action: 'offer_report', token, day, next }))
      setEditing(false)
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  const Title = lead ? 'h1' : 'h2'
  const size = lead ? 'text-[1.75rem]' : 'text-[1.375rem]'
  if (!editing && report.day && report.next) {
    return (
      <div id="after" className={CARD}>
        <Title className={`${HEAD} ${size}`}>Thanks for teaching {first}</Title>
        <dl className="mt-4 grid grid-cols-[96px_minmax(0,1fr)] gap-x-3 gap-y-2 text-[1.0625rem]">
          <dt className="font-semibold text-navy/80">Lesson</dt>
          <dd className="text-navy">{dayLabel(report.day)}</dd>
          <dt className="font-semibold text-navy/80">Next</dt>
          <dd className="text-navy">{NEXT_LABEL[report.next]}</dd>
        </dl>
        <p className="mt-4 text-[1.0625rem] leading-relaxed text-navy">
          We’ll email {first} to ask how it went, and suggest a next step that fits.
        </p>
        <button type="button" onClick={() => setEditing(true)} className={`relative after:absolute after:-inset-x-2 after:-inset-y-3 after:content-[''] mt-4 text-[0.9375rem] ${LINK}`}>
          Change
        </button>
      </div>
    )
  }
  const atDay = report.at ? etDay(report.at) : null
  if (!report.day && atDay && atDay > today && !early) {
    return (
      <div id="after" className={CARD}>
        <Title className={`${HEAD} ${size}`}>After the lesson</Title>
        <p className="mt-2 text-[1.0625rem] leading-relaxed text-navy">
          Come back here after the lesson on {longDay(atDay)}, and tell us how it went.
        </p>
        <button type="button" onClick={() => setEarly(true)} className={`relative after:absolute after:-inset-x-2 after:-inset-y-3 after:content-[''] mt-3 text-[0.9375rem] ${LINK}`}>
          Had the lesson already? Tell us now
        </button>
      </div>
    )
  }
  return (
    <div id="after" className={CARD}>
      <Title className={`${HEAD} ${size}`}>{lead ? `Did you and ${first} have your lesson?` : 'After the lesson'}</Title>
      <p className="mt-2 text-[1.0625rem] leading-relaxed text-navy">
        Tell us once you’ve had it, so we can ask {first} how it went and know to expect your invoice.
      </p>
      <label htmlFor="lesson-day" className="mt-5 block text-[0.9375rem] font-semibold text-navy">
        Lesson day
      </label>
      <input
        id="lesson-day"
        type="date"
        value={day}
        max={today}
        onChange={(e) => setDay(e.target.value)}
        className="mt-1.5 min-h-[48px] w-full max-w-[220px] rounded-xl border-2 border-navy/15 bg-white px-3 text-[1.0625rem] text-navy"
      />
      <p className="mt-5 text-[0.9375rem] font-semibold text-navy">What’s next for {first}?</p>
      <div className="mt-2 flex flex-col gap-3">
        {(['alone', 'company'] as Next[]).map((n) => (
          <button
            key={n}
            type="button"
            disabled={busy || !day}
            onClick={() => save(n)}
            className={`${BTN} border-2 ${report.next === n ? 'border-forest bg-forest text-white' : 'border-forest/30 bg-white text-forest'}`}
          >
            {NEXT_LABEL[n]}
          </button>
        ))}
      </div>
      {failed && (
        <p className="mt-4 text-[0.9375rem] font-semibold text-[#B42318]" role="alert">
          That didn’t save. Please try again.
        </p>
      )}
      <p className="mt-4 text-[0.9375rem] leading-relaxed text-navy/80">Your answer picks what we suggest to {first} next.</p>
    </div>
  )
}

const LENGTHS = [60, 90, 120, 150, 180]
const HOURS: Record<number, string> = { 60: '1 hr', 90: '1½ hr', 120: '2 hr', 150: '2½ hr', 180: '3 hr' }
const CHIP = 'min-h-[48px] rounded-xl border-2 px-2 text-[1.0625rem] font-bold transition-colors'

/** When and how this lesson is paid, in one sentence. */
function payStatus(r: Pick<Report, 'paid_at' | 'due_on'>, pay: Pay): string {
  if (r.paid_at) return `Paid on ${longDay(etDay(r.paid_at))}.`
  const day = longDay(r.due_on ?? pay.payday)
  if (!pay.method) return `Tell us how to pay you below, and it goes out ${day}.`
  return pay.method === 'paypal' ? `We’ll pay you on ${day}, by PayPal to ${pay.to}.` : `We’ll mail a check on ${day}.`
}

/** "Get paid for Anne's lesson": the day, how long it ran, what's next. */
function PayReport({
  token, first, report, today, pay, lead, onSaved,
}: {
  token: string
  first: string
  report: Report
  today: string
  pay: Pay
  lead: boolean
  onSaved: (v: View) => void
}) {
  const reported = !!(report.day && report.next && report.amount !== null && report.amount !== undefined)
  // "Anne didn't show up" (Keith 2026-12-07): an hour's pay, and no lesson counted.
  // A second miss cancels the learner's free lesson.
  const missed = report.missed ?? []
  const ended = !!report.ended
  const [editing, setEditing] = useState(!reported && !ended)
  const [mode, setMode] = useState<'lesson' | 'no_show'>('lesson')
  const [missedDay, setMissedDay] = useState(reportDay(report, today))
  const canNoShow = pay.no_show !== null && pay.no_show !== undefined && !report.day && !ended
  const [day, setDay] = useState(report.day ?? reportDay(report, today))
  const known = report.minutes ?? null
  const [minutes, setMinutes] = useState<number | null>(known)
  const [other, setOther] = useState(known !== null && !LENGTHS.includes(known))
  const [next, setNext] = useState<Next | null>(report.next)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const [settled, setSettled] = useState(false)
  // Before the lesson day, the form waits behind one line (the reader test: "do I have to fill this in first?").
  const [early, setEarly] = useState(false)

  const hourly = pay.hourly !== null
  const amount = amountFor(pay, minutes)
  const ready = !!day && !!next && (!hourly || (minutes !== null && minutes >= 15 && minutes <= 480))

  async function save() {
    if (mode === 'lesson' && !ready) return
    setBusy(true)
    setFailed(false)
    try {
      const v = mode === 'no_show'
        ? await call({ action: 'offer_no_show', token, day: missedDay })
        : await call({ action: 'offer_report', token, day, next, ...(hourly ? { minutes } : {}) })
      setSettled(!!v.settled)
      // "from" is weekly when they came from the Sunday email (02008), so we can see whether it gets lessons reported.
      posthog.capture('lesson_pay_reported', {
        no_show: mode === 'no_show',
        from: new URLSearchParams(window.location.search).get('from') ?? null,
      })
      onSaved(v)
      setEditing(false)
      setMode('lesson')
      // No way to pay them yet: bring "How should we pay you?" into view so it isn't missed below the fold.
      if (v.pay && !v.pay.method) {
        const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
        setTimeout(() => document.getElementById('pay')?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' }), 60)
      }
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  const Title = lead ? 'h1' : 'h2'
  const size = lead ? 'text-[1.75rem]' : 'text-[1.375rem]'

  const change = !report.paid_at && (
    <button type="button" onClick={() => setEditing(true)} className={`relative after:absolute after:-inset-x-2 after:-inset-y-3 after:content-[''] mt-3 text-[0.9375rem] ${LINK}`}>
      Change
    </button>
  )

  const missList = (
    <ul className="mt-4 divide-y divide-navy/10 border-y border-navy/10 text-[1.0625rem]">
      {missed.map((m) => (
        <li key={m.day} className="flex items-baseline justify-between gap-3 py-2">
          <span className="text-navy">{dayLabel(m.day)} · didn’t show up</span>
          <span className="font-bold tabular-nums text-navy">{money(m.amount)}</span>
        </li>
      ))}
    </ul>
  )
  const lastMiss = missed[missed.length - 1]
  const unpaid = missed.filter((m) => !m.paid_at)
  /** "paying Monday, Dec 7" or "paid Dec 7", for a line that already names the amount. */
  const missWhen = (m: Miss) => (m.paid_at ? `paid ${longDay(etDay(m.paid_at))}` : `paying ${longDay(m.due_on ?? pay.payday)}`)

  if (!editing && !reported && lastMiss) {
    return (
      <div id="after" className={CARD}>
        <Title className={`${HEAD} ${size}`}>{ended ? `${first} missed a second lesson` : `${first} didn’t show up`}</Title>
        {missList}
        <p className="mt-4 rounded-2xl bg-cream px-4 py-3 text-[1.0625rem] leading-relaxed text-navy">
          {unpaid.length > 1 && <b className="tabular-nums">{money(unpaid.reduce((t, m) => t + m.amount, 0))} in all. </b>}
          {payStatus(lastMiss, pay)}
        </p>
        <p className="mt-4 text-[1.0625rem] leading-relaxed text-navy">
          {ended
            ? `We’ve emailed ${first} that the free lesson is cancelled, so Green Streets won’t book more lessons for ${first}. You keep the pay for both days. If ${first} gets back to us with a reason, we’ll tell you.`
            : `We’ve emailed ${first} to pick a new day. ${first}’s reply comes to your email.`}
        </p>
        {!ended && (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className={`relative after:absolute after:-inset-x-2 after:-inset-y-3 after:content-[''] mt-3 text-[0.9375rem] ${LINK}`}
          >
            Had the new lesson? Get paid for it
          </button>
        )}
      </div>
    )
  }

  if (!editing && reported) {
    return (
      <div id="after" className={CARD}>
        <Title className={`${HEAD} ${size}`}>Thanks for teaching {first}</Title>
        <dl className="mt-4 grid grid-cols-[96px_minmax(0,1fr)] gap-x-3 gap-y-2 text-[1.0625rem]">
          <dt className="font-semibold text-navy/80">Lesson</dt>
          <dd className="text-navy">{dayLabel(report.day!)}</dd>
          {report.minutes ? (
            <>
              <dt className="font-semibold text-navy/80">Length</dt>
              <dd className="text-navy">{lengthLabel(report.minutes)}</dd>
            </>
          ) : null}
          <dt className="font-semibold text-navy/80">Pay</dt>
          <dd className="font-bold tabular-nums text-navy">{money(report.amount!)}</dd>
          <dt className="font-semibold text-navy/80">Next</dt>
          <dd className="text-navy">{NEXT_LABEL[report.next!]}</dd>
        </dl>
        <p className="mt-4 rounded-2xl bg-cream px-4 py-3 text-[1.0625rem] leading-relaxed text-navy">{payStatus(report, pay)}</p>
        {missed.map((m) => (
          <p key={m.day} className="mt-3 text-[0.9375rem] leading-relaxed text-navy">
            Plus <b className="tabular-nums">{money(m.amount)}</b> for {dayLabel(m.day)}, when {first} didn’t show up.
          </p>
        ))}
        {settled && (
          <p className="mt-3 text-[0.9375rem] leading-relaxed text-navy">
            This lesson is already being paid, so its length can’t change. If it’s wrong, write to{' '}
            <a href="mailto:info@gogreenstreets.org" className={LINK}>info@gogreenstreets.org</a>.
          </p>
        )}
        {!report.paid_at && (
          <button type="button" onClick={() => setEditing(true)} className={`relative after:absolute after:-inset-x-2 after:-inset-y-3 after:content-[''] mt-3 text-[0.9375rem] ${LINK}`}>
            Change
          </button>
        )}
      </div>
    )
  }

  const failedLine = failed && (
    <p className="mt-4 text-[0.9375rem] font-semibold text-[#B42318]" role="alert">
      That didn’t save. Please try again.
    </p>
  )

  if (mode === 'no_show' && canNoShow) {
    const owed = pay.no_show!
    return (
      <div id="after" className={CARD}>
        <Title className={`${HEAD} ${size}`}>{first} didn’t show up</Title>
        <p className="mt-2 text-[1.0625rem] leading-relaxed text-navy">
          If {first} didn’t come, or cancelled at the last minute, you still get{' '}
          {hourly ? 'one hour’s pay, ' : ''}
          <b className="tabular-nums">{money(owed)}</b>. We take your word for it, and we pay every Monday.
        </p>
        {missed.length > 0 && (
          <p className="mt-3 rounded-2xl bg-cream px-4 py-3 text-[1.0625rem] leading-relaxed text-navy">
            {first} also missed {dayLabel(lastMiss!.day)}, so this would be the second missed lesson. We’ll email {first}{' '}
            that the free lesson is cancelled, and Green Streets won’t book more lessons for {first}. The {money(pay.no_show!)}{' '}
            is yours either way. If {first} gets back to us with a reason, we’ll tell you.
          </p>
        )}
        <label htmlFor="missed-day" className="mt-5 block text-[0.9375rem] font-semibold text-navy">
          The day you were meant to meet
        </label>
        <input
          id="missed-day"
          type="date"
          value={missedDay}
          max={today}
          onChange={(e) => setMissedDay(e.target.value)}
          className="mt-1.5 min-h-[48px] w-full max-w-[220px] rounded-xl border-2 border-navy/15 bg-white px-3 text-[1.0625rem] text-navy"
        />
        <button type="button" disabled={busy || !missedDay} onClick={save} className={`${BTN} mt-6 bg-forest text-white`}>
          {busy ? 'Saving…' : `Get paid ${money(owed)}`}
        </button>
        {failedLine}
        <button
          type="button"
          onClick={() => setMode('lesson')}
          className={`relative after:absolute after:-inset-x-2 after:-inset-y-3 after:content-[''] mt-4 text-[0.9375rem] ${LINK}`}
        >
          We had the lesson after all
        </button>
      </div>
    )
  }

  const atDay = report.at ? etDay(report.at) : null
  if (atDay && atDay > today && !lastMiss && !early) {
    return (
      <div id="after" className={CARD}>
        <Title className={`${HEAD} ${size}`}>Get paid for {first}’s lesson</Title>
        <p className="mt-2 text-[1.0625rem] leading-relaxed text-navy">
          After the lesson on {longDay(atDay)}, come back here and tell us how long it ran. We pay every Monday.
        </p>
        <button
          type="button"
          onClick={() => setEarly(true)}
          className={`relative after:absolute after:-inset-x-2 after:-inset-y-3 after:content-[''] mt-3 text-[0.9375rem] ${LINK}`}
        >
          Had the lesson already? Get paid now
        </button>
      </div>
    )
  }

  return (
    <div id="after" className={CARD}>
      <Title className={`${HEAD} ${size}`}>Get paid for {first}’s lesson</Title>
      <p className="mt-2 text-[1.0625rem] leading-relaxed text-navy">
        {hourly ? 'Tell us the day and how long it ran.' : 'Tell us the day.'} We pay every Monday, for lessons you’ve told us about by 9 AM that day.
      </p>
      {lastMiss && (
        <p className="mt-3 rounded-2xl bg-cream px-4 py-3 text-[0.9375rem] leading-relaxed text-navy">
          {first} didn’t show up on {dayLabel(lastMiss.day)}: <b className="tabular-nums">{money(lastMiss.amount)}</b>,{' '}
          {missWhen(lastMiss)}.
        </p>
      )}

      <label htmlFor="lesson-day" className="mt-5 block text-[0.9375rem] font-semibold text-navy">
        Lesson day
      </label>
      <input
        id="lesson-day"
        type="date"
        value={day}
        max={today}
        onChange={(e) => setDay(e.target.value)}
        className="mt-1.5 min-h-[48px] w-full max-w-[220px] rounded-xl border-2 border-navy/15 bg-white px-3 text-[1.0625rem] text-navy"
      />

      {hourly && (
        <fieldset className="mt-5">
          <legend className="text-[0.9375rem] font-semibold text-navy">How long was it?</legend>
          <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6">
            {LENGTHS.map((m) => {
              const on = !other && minutes === m
              return (
                <button
                  key={m}
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    setOther(false)
                    setMinutes(m)
                  }}
                  className={`${CHIP} ${on ? 'border-forest bg-forest text-white' : 'border-navy/15 bg-white text-navy hover:border-navy/30'}`}
                >
                  {HOURS[m]}
                </button>
              )
            })}
            <button
              type="button"
              aria-pressed={other}
              onClick={() => {
                setOther(true)
                setMinutes(null)
              }}
              className={`${CHIP} ${other ? 'border-forest bg-forest text-white' : 'border-navy/15 bg-white text-navy hover:border-navy/30'}`}
            >
              Other
            </button>
          </div>
          {other && (
            <div className="mt-3">
              <label htmlFor="lesson-minutes" className="block text-[0.9375rem] font-semibold text-navy">Minutes</label>
              <input
                id="lesson-minutes"
                type="number"
                inputMode="numeric"
                min={15}
                max={480}
                step={5}
                value={minutes ?? ''}
                onChange={(e) => setMinutes(e.target.value ? Math.round(Number(e.target.value)) : null)}
                className="mt-1.5 min-h-[48px] w-full max-w-[140px] rounded-xl border-2 border-navy/15 bg-white px-3 text-[1.0625rem] text-navy"
              />
            </div>
          )}
        </fieldset>
      )}

      <div aria-live="polite">
        {amount !== null && (hourly ? minutes : true) ? (
          <p className="mt-4 rounded-2xl bg-cream px-4 py-3 text-[1.0625rem] text-navy">
            <span className="text-[1.25rem] font-extrabold tabular-nums">{money(amount)}</span>{' '}
            {hourly ? `for ${lengthLabel(minutes)} at ${rate(pay.hourly!)}` : 'for the lesson'}
          </p>
        ) : null}
      </div>

      <fieldset className="mt-5">
        <legend className="text-[0.9375rem] font-semibold text-navy">What’s next for {first}?</legend>
        <div className="mt-2 flex flex-col gap-2">
          {(['alone', 'company'] as Next[]).map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={next === n}
              onClick={() => setNext(n)}
              className={`min-h-[52px] rounded-2xl border-2 px-4 py-3 text-left text-[1.0625rem] font-bold leading-snug transition-colors ${
                next === n ? 'border-forest bg-forest text-white' : 'border-navy/15 bg-white text-navy hover:border-navy/30'
              }`}
            >
              {NEXT_LABEL[n]}
            </button>
          ))}
        </div>
        <p className="mt-2 text-[0.9375rem] leading-relaxed text-navy/80">We use this to suggest {first}’s next step.</p>
      </fieldset>

      <button type="button" disabled={busy || !ready} onClick={save} className={`${BTN} mt-6 bg-forest text-white`}>
        {busy ? 'Saving…' : amount !== null && ready ? `Get paid ${money(amount)}` : 'Get paid'}
      </button>
      {failedLine}
      {canNoShow && (
        <button
          type="button"
          onClick={() => setMode('no_show')}
          className={`relative after:absolute after:-inset-x-2 after:-inset-y-3 after:content-[''] mt-4 text-[0.9375rem] ${LINK}`}
        >
          {first} didn’t show up?
        </button>
      )}
    </div>
  )
}

export default function OfferAnswer({
  token, from, league = false, daysPreview = false,
}: { token: string; from: 'yes' | 'no' | 'after' | null; league?: boolean; daysPreview?: boolean }) {
  const [view, setView] = useState<View | null>(null)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  // Suggesting their own times instead of one of the learner's days (Shift 01969).
  const [suggesting, setSuggesting] = useState(false)
  const [addTime, setAddTime] = useState(false)
  // "Get paid" waits until a lesson time is set (gate 2026-12-11, gate 3); this opens it early.
  const [payOpen, setPayOpen] = useState(false)
  // "Can't take this one" asks once before it declines, from the email (?a=no) or the page (gate review 2, Next 2).
  const [confirmNo, setConfirmNo] = useState(from === 'no')

  useEffect(() => {
    call({ action: 'offer_get', token, ...(league ? { league: true } : {}), ...(daysPreview ? { days: true } : {}) }).then(setView, () => setFailed(true))
  }, [token, league, daysPreview])
  const saved = (v: View) => {
    setView(v)
    setSuggesting(false)
    setAddTime(false)
  }

  async function answer(a: 'yes' | 'no') {
    setBusy(true)
    setFailed(false)
    try {
      setView(await call({ action: 'offer_answer', token, answer: a }))
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  const retry = failed && (
    <p className="mt-4 text-[0.9375rem] font-semibold text-[#B42318]" role="alert">
      Something went wrong. Please try again, or write to{' '}
      <a href="mailto:info@gogreenstreets.org" className={LINK}>
        info@gogreenstreets.org
      </a>
      .
    </p>
  )

  if (!view) {
    return <div className={CARD}>{failed ? retry : <p className="text-[1.0625rem] text-navy/80">Loading…</p>}</div>
  }
  if (!view.ok || view.state === 'not_found' || !view.learner || !view.teacher) {
    return (
      <div className={CARD}>
        <h1 className="[font-family:var(--font-overpass),Trebuchet_MS,sans-serif] text-[1.75rem] font-extrabold leading-tight text-navy">This link has expired</h1>
        <p className="mt-3 text-[1.0625rem] leading-relaxed text-navy">
          Write to <a href="mailto:info@gogreenstreets.org" className={LINK}>info@gogreenstreets.org</a> and we’ll sort it out.
        </p>
      </div>
    )
  }

  const { learner: l, teacher: t, contact: c } = view
  const hours = (
    <p className="mt-6 text-[0.9375rem] leading-relaxed text-navy/80">
      Your usual times or area changed?{' '}
      <a href={`/bike-lessons/teach/${t.manage_token}`} className={LINK}>
        Update them here
      </a>
      .
    </p>
  )

  if (view.state === 'yes' && c) {
    // From the after-lesson link, the report leads and stays on top once saved.
    const lead = from === 'after'
    const pay = view.pay
    // Reporting the lesson waits until there's a lesson to report: a time is set, it's been
    // reported, or the learner missed one. The after-lesson link (?a=after) opens it regardless.
    const r0 = view.report
    const hasLesson = !!r0 && !!(r0.at || r0.day || r0.ended || (r0.missed?.length ?? 0) > 0)
    const showReport = hasLesson || lead || payOpen
    const report = view.report && view.today && showReport && (pay ? (
      <PayReport key={view.report.at ?? ''} token={token} first={l.first} report={view.report} today={view.today} pay={pay} lead={lead} onSaved={setView} />
    ) : (
      <LessonReport key={view.report.at ?? ''} token={token} first={l.first} report={{ day: view.report.day, next: view.report.next, at: view.report.at }} today={view.today} lead={lead} onSaved={setView} />
    ))
    // Before the lesson: when it is, for the evening-before reminder.
    const lessonTime = view.report && view.today && (
      <LessonTime key={`${view.report.at ?? ''}-${view.report.missed?.length ?? 0}`} token={token} first={l.first} report={view.report} today={view.today} onSaved={setView} daysStep={!!view.days_step} />
    )
    // Picking the day (Shift 01969), while no time is set: one of the learner's days, times they're
    // choosing between, spring, or suggesting times.
    const open = !!view.report && !view.report.at && !view.report.day && !view.report.ended
    const waiting = view.days_step && open ? (l.suggested ?? []) : []
    // Once they've sent their own times, the learner is choosing among those: no day picker (gate review 2, must-fix 1).
    const pickDays = view.days_step && open && !waiting.length ? (l.days ?? []) : []
    const when = !view.days_step || !open || !view.today ? lessonTime
      : l.wait_until ? (
        <div className={CARD}>
          <h2 className={`${HEAD} text-[1.375rem]`}>{l.first} would like to wait until spring</h2>
          <p className="mt-2 text-[1.0625rem] leading-relaxed text-navy">We’ll write to {l.first} in April, and email you the days {l.first} picks then. You don’t need to do anything for now.</p>
        </div>
      )
      : suggesting ? (
        <div className={CARD}>
          <SuggestTimes<View> token={token} first={l.first} today={view.today} cells={l.cells} answer={false} onSaved={saved} onCancel={() => setSuggesting(false)} />
        </div>
      )
      : pickDays.length ? (
        <div id="when" className={CARD}>
          <h2 className={`${HEAD} mb-4 text-[1.375rem]`}>Pick a day for {l.first}’s lesson</h2>
          <DayPick<View> token={token} first={l.first} days={pickDays} answer={false} preview={daysPreview} onSaved={saved} onSuggest={() => setSuggesting(true)} />
        </div>
      )
      : waiting.length ? (
        <div id="when" className="flex flex-col gap-4">
          <div className={CARD}>
            <h2 className={`${HEAD} text-[1.375rem]`}>Waiting for {l.first} to pick a time</h2>
            <ul className="mt-3 flex flex-col gap-1 text-[1.0625rem] font-bold text-navy">
              {waiting.map((x) => <li key={x}>{timeInWords(x)}</li>)}
            </ul>
            <p className="mt-3 text-[1.0625rem] leading-relaxed text-navy">We emailed {l.first} these times. When {l.first} picks one, we’ll email you.</p>
            <div className="mt-3 flex flex-wrap gap-x-5">
              <button type="button" onClick={() => setSuggesting(true)} className={`${LINK} min-h-[44px] text-[0.9375rem]`}>Suggest different times</button>
              <button type="button" onClick={() => setAddTime((x) => !x)} className={`${LINK} min-h-[44px] text-[0.9375rem]`}>Add a time you and {l.first} agreed by email</button>
            </div>
          </div>
          {addTime && lessonTime}
        </div>
      )
      : (
        <div className="flex flex-col gap-4">
          {lessonTime}
          <div className={CARD}>
            <h2 className={`${HEAD} text-[1.375rem]`}>No time agreed yet?</h2>
            <p className="mt-2 text-[1.0625rem] leading-relaxed text-navy">Suggest up to three times. {l.first} taps one and it’s booked.</p>
            <button type="button" onClick={() => setSuggesting(true)} className={`${BTN} mt-5 border-2 border-navy/15 bg-white text-navy`}>Suggest times</button>
          </div>
        </div>
      )
    // Once the time is set: post it on the League's site and send the learner its sign-up link.
    const post = view.report && (
      <LeagueStep key={view.report.league?.url ?? 'none'} token={token} first={l.first} report={view.report} onSaved={setView} />
    )
    // The first time they've reported, how to pay them comes right after.
    const askPay = pay && !pay.method && view.report?.amount !== null && view.report?.amount !== undefined && (
      <PayDetails
        pay={pay}
        email={view.email ?? null}
        ids={{ token }}
        onView={(d) => {
          if (!(d as { state?: string } | null)?.state) return false
          setView(d as typeof view)
          return true
        }}
        save={async (d) => {
          const res = await fetch('/api/free-lesson', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'pay_save', token, ...d }),
          })
          const data = await res.json().catch(() => null)
          if (res.status === 400) return data?.error === 'name' ? 'name' : 'to'
          if (!data?.state) return 'failed'
          setView(data)
          return 'ok'
        }}
      />
    )
    // Which step the lesson is at, for the line at the top of the card.
    const booked = !!view.days_step && !!view.report?.at
    const spring = !!view.days_step && open && !!l.wait_until
    const picking = pickDays.length > 0
    const timesSent = !!view.days_step && (l.suggested?.length ?? 0) > 0
    const Reach = lead ? 'h2' : 'h1'
    const details = (
      <div className={CARD}>
        <Reach className={`${HEAD} ${lead ? 'text-[1.375rem]' : 'text-[1.75rem]'}`}>
          Thanks, {t.hello}. Here’s how to reach {l.first}.
        </Reach>
        <dl className="mt-5 grid grid-cols-[96px_minmax(0,1fr)] gap-x-3 gap-y-3 border-t border-navy/10 pt-5 text-[1.0625rem]">
          <dt className="font-semibold text-navy/80">Name</dt>
          <dd className="text-navy">{c.name}</dd>
          <dt className="font-semibold text-navy/80">Email</dt>
          <dd className="break-all">
            <a href={`mailto:${c.email}`} className={LINK}>{c.email}</a>
          </dd>
          {c.phone && (
            <>
              <dt className="font-semibold text-navy/80">Phone</dt>
              <dd>
                <a href={`tel:${c.phone.replace(/[^\d+]/g, '')}`} className={LINK}>{c.phone}</a>
              </dd>
            </>
          )}
          {view.release && (
            <>
              {/* "Is that a waiver? Will anyone tell me?" (instructor reader, gate 2026-12-11). */}
              <dt className="font-semibold text-navy/80">Release</dt>
              <dd className={view.release.signed ? 'font-semibold text-forest' : 'font-semibold text-[#B42318]'}>
                {view.release.signed
                  ? `${l.first} signed the release`
                  : `${l.first} hasn’t signed the release (the waiver for this lesson) yet. We’ve emailed ${l.first} the link, and we’ll email you when ${l.first} signs. Teach only once ${l.first} has signed.`}
              </dd>
            </>
          )}
          {c.code && !pay && (
            <>
              <dt className="font-semibold text-navy/80">Code</dt>
              <dd className="font-mono font-bold tracking-wider text-navy">{c.code}</dd>
            </>
          )}
        </dl>
        <p className="mt-5 text-[1.0625rem] leading-relaxed text-navy">
          {/* Picking the day (Shift 01969): the line follows the card below it (gate 2026-12-11, gate 8). */}
          {booked
            ? `We’ve sent ${l.first} the day and time, and emailed you these details too.`
            : spring
              ? `You don’t need to set a time yet. We’ll ask ${l.first} for new days in the spring and send them to you.`
              : picking
                ? `Pick one of ${l.first}’s days below, and we’ll send ${l.first} the day and time. We’ve emailed you these details too.`
                : timesSent
                  ? `We’ve sent ${l.first} your times, and emailed you these details too.`
                  : <>
                  {t.calls_first && c.phone
                    ? `Give ${l.first} a call to pick a time.`
                    : c.phone
                      ? `Email ${l.first} to pick a time, or call if email isn’t reaching them.`
                      : `Email ${l.first} to pick a time.`} We’ve told them
                  you’ll be in touch, and emailed you these details too.
                </>}{' '}
          {pay
            ? lead
              ? ''
              : 'After the lesson, tell us the day and how long it ran on this page, and we’ll pay you. You don’t need to send an invoice.'
            : 'Put the code on your invoice to Green Streets.'}
        </p>
        {view.report && !showReport && !booked && !spring && !picking && !timesSent && (
          <button
            type="button"
            onClick={() => {
              setPayOpen(true)
              setTimeout(() => document.getElementById('after')?.scrollIntoView({ block: 'start' }), 60)
            }}
            className={`relative after:absolute after:-inset-x-2 after:-inset-y-3 after:content-[''] mt-3 text-[0.9375rem] ${LINK}`}
          >
            {pay ? `Had the lesson already? Get paid for it` : 'Had the lesson already? Tell us'}
          </button>
        )}
        {hours}
      </div>
    )
    return (
      <div className="flex flex-col gap-4">
        {lead ? <>{report}{askPay}{when}{post}{details}</> : <>{details}{when}{post}{report}{askPay}</>}
      </div>
    )
  }

  if (view.state !== 'open') {
    const msg =
      view.state === 'no'
        ? ['Thanks for letting us know', `We’ll ask another instructor for ${l.first}.`]
        : view.state === 'expired'
        ? ['We asked another instructor', `Two days passed, so ${l.first}’s request moved on. Thanks for teaching with us.`]
        : ['Another instructor is teaching', `${l.first} is taken care of. Thanks for teaching with us.`]
    return (
      <div className={CARD}>
        <h1 className="[font-family:var(--font-overpass),Trebuchet_MS,sans-serif] text-[1.75rem] font-extrabold leading-tight text-navy">{msg[0]}</h1>
        <p className="mt-3 text-[1.0625rem] leading-relaxed text-navy">{msg[1]}</p>
        {hours}
      </div>
    )
  }

  if (confirmNo) {
    return (
      <div className={CARD}>
        <h1 className="[font-family:var(--font-overpass),Trebuchet_MS,sans-serif] text-[2rem] font-extrabold leading-tight text-navy">
          Can’t teach {l.first}?
        </h1>
        <p className="mt-2 text-[1.0625rem] leading-relaxed text-navy">We’ll ask another instructor near {l.first} instead.</p>
        <div className="mt-6 flex flex-col gap-3">
          <button type="button" disabled={busy} onClick={() => answer('no')} className={`${BTN} bg-navy text-white`}>
            {busy ? 'Sending…' : 'Yes, ask someone else'}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setConfirmNo(false)
              window.scrollTo({ top: 0 })
            }}
            className={`${BTN} border-2 border-navy/15 bg-white text-navy`}
          >
            Go back to {l.first}’s request
          </button>
        </div>
        {retry}
      </div>
    )
  }

  // The learner picked days (Shift 01969): one tap books one, which is the Yes; or suggest other times.
  const askDays = l.days ?? []
  if (askDays.length || suggesting) {
    return (
      <div className={CARD}>
        <h1 className="[font-family:var(--font-overpass),Trebuchet_MS,sans-serif] text-[2rem] font-extrabold leading-tight text-navy">
          Can you teach {l.first}?
        </h1>
        <p className="mt-2 text-[1.0625rem] leading-relaxed text-navy">
          A lesson on real streets{l.place ? `, near ${l.place}` : ''}, as long as you think it needs. {payWords(view.pay ?? view.rate)}
        </p>
        {l.note && (
          <blockquote className="mt-5 rounded-2xl bg-cream px-4 py-3 text-[1.0625rem] leading-relaxed text-navy">“{l.note}”</blockquote>
        )}
        <div className="mt-6">
          {suggesting || !askDays.length ? (
            <>
              <SuggestTimes<View> token={token} first={l.first} today={view.today ?? ''} cells={l.cells} answer onSaved={saved} onCancel={askDays.length ? () => setSuggesting(false) : undefined} />
              <p className="mt-4 text-[0.9375rem] leading-snug text-navy">Times that work for {l.first} each week: {l.free}</p>
            </>
          ) : (
            <DayPick<View> token={token} first={l.first} days={askDays} answer preview={daysPreview} onSaved={saved} onSuggest={() => setSuggesting(true)} />
          )}
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={() => setConfirmNo(true)}
          className={`${BTN} mt-3 border-2 border-navy/15 bg-white text-navy`}
        >
          Can’t take this one
        </button>
        {retry}
        <p className="mt-4 text-[0.9375rem] leading-relaxed text-navy/80">
          If you don’t answer in two days, we’ll ask another instructor.
        </p>
        {hours}
      </div>
    )
  }

  return (
    <div className={CARD}>
      <h1 className="[font-family:var(--font-overpass),Trebuchet_MS,sans-serif] text-[2rem] font-extrabold leading-tight text-navy">
        Can you teach {l.first}?
      </h1>
      <p className="mt-2 text-[1.0625rem] leading-relaxed text-navy">
        A lesson on real streets{l.place ? `, near ${l.place}` : ''}, as long as you think it needs. {payWords(view.pay ?? view.rate)}
      </p>

      <div className="mt-6">
        <p className="mb-2 text-[0.9375rem] font-semibold text-navy">Times that work for {l.first} each week</p>
        {l.cells.length ? <WeekGrid cells={l.cells} /> : null}
        <p className="mt-2 text-[0.9375rem] leading-snug text-navy">{l.free}</p>
      </div>
      {l.note && (
        <blockquote className="mt-5 rounded-2xl bg-cream px-4 py-3 text-[1.0625rem] leading-relaxed text-navy">“{l.note}”</blockquote>
      )}

      <div className="mt-7 flex flex-col gap-3">
        <button
          type="button"
          disabled={busy}
          onClick={() => answer('yes')}
          className={`${BTN} bg-forest text-white ring-4 ring-forest/20`}
        >
          Yes, I’ll set a time
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => setConfirmNo(true)}
          className={`${BTN} border-2 border-navy/15 bg-white text-navy`}
        >
          Can’t take this one
        </button>
      </div>
      {retry}
      <p className="mt-4 text-[0.9375rem] leading-relaxed text-navy/80">
        Yes shows you how to reach {l.first}. No answer in two days, and we ask someone else.
      </p>
      {hours}
    </div>
  )
}
