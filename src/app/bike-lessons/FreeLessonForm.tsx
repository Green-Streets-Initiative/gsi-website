'use client'

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import posthog from 'posthog-js'
import { Check, NavigationArrow } from '@phosphor-icons/react'
import { gaEvent } from '@/lib/ga'
import { trackAdConversion } from '@/lib/ad-pixels'
import { siteDate, translator, type SiteLocale } from '@/lib/site-i18n'
import { bikeLessonsStrings } from '@/lib/site-strings/bike-lessons'
import { emailSuggestion } from '@/lib/email-typo'
import ReleaseText, { useLessonTerms } from './ReleaseText'
import DayCalendar, { SEVEN_GRID, SEVEN_SCROLL, SEVEN_TAP, SEVEN_TILE } from './DayCalendar'

/*
 * The free 1:1 street lesson, matched to an instructor (Shift 01750, Keith
 * 2026-11-12, sketch B "Your week"). The learner types their ZIP or town and
 * taps when they're free; the instructors who reach them show up,
 * with how many of those times each teaches, best fit first. They ask
 * one; the free-lessons function emails that instructor a Yes / Can't, and
 * on a no or two days of silence asks the next who fits. Instructors' usual
 * hours come from Green Streets, never weekly posting.
 *
 * Far away or all taken, it says so and offers the next-best thing. Shift
 * comes after, in `after`. Labels follow `locale`
 * (src/lib/site-strings/bike-lessons.ts); what the form sends is the same in
 * every language.
 */

const FIELD =
  'min-h-[48px] w-full rounded-xl border border-navy/15 bg-white px-4 py-3 text-[1rem] text-navy outline-none transition-colors placeholder:text-ink-soft focus:border-forest'
const LABEL = 'mb-1 block text-[0.9375rem] font-semibold text-navy'
const LINK = 'font-bold text-forest underline underline-offset-4 hover:opacity-80'
const NOTE = 'text-[1rem] leading-[1.55] text-navy'

const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const
const PARTS = ['am', 'pm', 'eve'] as const
/** Which field a failed check is about, so its message shows there. */
const FIELD_OF: Record<string, string> = {
  place: 'lesson-place', place_unknown: 'lesson-place', name: 'lesson-name',
  email: 'lesson-email', email_typo: 'lesson-email', phone: 'lesson-phone', release: 'lesson-agree', days: 'lesson-days',
}
/** Forest, the one accent on GSI pages (blue is Shift's; brown was retired 2026-10-12). */
const FOREST = '#2D6A4F'

type Teacher = { id: string; name: string; org: string | null; area: string; hours: string[]; calls_first: boolean; league?: string | null }
type Status = 'idle' | 'sending' | 'sent' | 'already' | 'far' | 'full' | 'error'
type Look = { state: 'none' } | { state: 'looking' } | { state: 'bad' } | { state: 'ok'; place: string; teachers: Teacher[]; left: number; days?: boolean }

/** Days a learner can pick: from two days out, for three weeks (Shift 01969: the function checks the same window). */
const WINDOW_FROM = 2
const WINDOW_TO = 22
const WEEKDAY = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const
const etToday = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' })
const plusDays = (day: string, n: number) => {
  const d = new Date(`${day}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}
const weekdayOf = (day: string) => WEEKDAY[new Date(`${day}T12:00:00Z`).getUTCDay()]

export default function FreeLessonForm({
  buttonClass,
  leagueUrl,
  after,
  intro,
  locale = 'en',
}: {
  buttonClass: string
  leagueUrl?: string
  after?: ReactNode
  /** The form's instructions: shown over the form and gone once the request is sent (gate 2026-12-11 #13). */
  intro?: ReactNode
  locale?: SiteLocale
}) {
  const t = translator(bikeLessonsStrings, locale)
  const sp = locale === 'zh-Hans' ? '' : ' '
  const dayShort = t('lessons.days').split(',')
  const dayLong = t('lessons.days_long').split(',')
  const partLong = t('lessons.parts_long').split(',')

  const [place, setPlace] = useState('')
  const [look, setLook] = useState<Look>({ state: 'none' })
  const [cells, setCells] = useState<Set<string>>(new Set())
  const [picked, setPicked] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  // A likely typo in the email's domain (…@gmail.comt): asked about once the field is left or on Send.
  const typo = useMemo(() => emailSuggestion(email), [email])
  const [typoShown, setTypoShown] = useState(false)
  const [keptEmail, setKeptEmail] = useState('')
  const askTypo = typo !== null && typoShown && keptEmail !== email.trim()
  const [phone, setPhone] = useState('')
  const [note, setNote] = useState('')
  const [website, setWebsite] = useState('')
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState('')
  const [errAt, setErrAt] = useState<string | null>(null)
  const [askedName, setAskedName] = useState('')
  const [showWho, setShowWho] = useState(false)
  const [noteOpen, setNoteOpen] = useState(false)
  const [source, setSource] = useState('')
  const [locating, setLocating] = useState(false)
  const [geoErr, setGeoErr] = useState(false)
  // The release (Shift 01954): shown and required only while one is in force.
  const { release } = useLessonTerms()
  const [agreed, setAgreed] = useState(false)
  // ?test=1: a rehearsal for reviewers. The function checks everything and saves nothing, emails no one,
  // and nothing is counted (the events print to the console instead).
  const [test, setTest] = useState(false)
  // Picking days (Shift 01969): on while its switch is, or with ?days=1 for the gate reviewer.
  const [daysPreview, setDaysPreview] = useState(false)
  const [days, setDays] = useState<Set<string>>(new Set())
  const seq = useRef(0)
  // The ZIP a shared location turned into: already looked up, so typing it in doesn't look it up again.
  const resolved = useRef('')
  const placeInput = useRef<HTMLInputElement>(null)
  const box = useRef<HTMLDivElement>(null)

  // The answer replaces a tall form; keep it in view rather than leave them further down the page.
  useEffect(() => {
    if (status === 'sent' || status === 'already' || status === 'far' || status === 'full') {
      box.current?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    }
  }, [status])

  // Where this visit came from (an ad, a partner's newsletter), so each request names its channel.
  // Kept for the tab, so a language switch or a second look at the page keeps it.
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search)
      // A ZIP from the link (the getting-around kit's card): looked up at once, so they see who teaches there.
      const zip = params.get('zip')
      if (zip && /^\d{5}$/.test(zip)) setPlace(zip)
      if (params.get('test') === '1') setTest(true)
      if (params.get('days') === '1') setDaysPreview(true)
      const raw = params.get('utm_source') || sessionStorage.getItem('gsi_lesson_src') || ''
      const clean = raw.toLowerCase().replace(/[^a-z0-9_.-]/g, '').slice(0, 30)
      if (clean) {
        setSource(clean)
        sessionStorage.setItem('gsi_lesson_src', clean)
      }
    } catch {
      /* private mode: no source, the request still goes */
    }
  }, [])

  // Who reaches this place: looked up as they type (a ZIP is enough), or at once from the button.
  const lookup = async (q: string) => {
    const n = ++seq.current
    setLook({ state: 'looking' })
    try {
      const res = await fetch('/api/free-lesson', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'match', place: q }),
      })
      const data = await res.json().catch(() => null)
      if (n !== seq.current) return
      if (!res.ok || !data?.ok) return setLook({ state: 'bad' })
      setLook({ state: 'ok', place: q, teachers: data.teachers ?? [], left: data.left ?? 0, days: data.days === true })
    } catch {
      if (n === seq.current) setLook({ state: 'bad' })
    }
  }

  useEffect(() => {
    const q = place.trim()
    if (q.length < 3) {
      setLook({ state: 'none' })
      return
    }
    if (q === resolved.current) return
    const timer = setTimeout(() => lookup(q), 600)
    return () => clearTimeout(timer)
  }, [place])

  const findNow = () => {
    const q = place.trim()
    if (q.length < 3) return placeInput.current?.focus()
    lookup(q)
  }

  // Their location, rounded to about a block, turned into a ZIP by the function. The ZIP fills the box,
  // so the instructor sees a ZIP as with a typed one, never a point.
  const locateMe = () => {
    setGeoErr(false)
    if (!navigator.geolocation) return setGeoErr(true)
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const n = ++seq.current
        setLook({ state: 'looking' })
        try {
          const res = await fetch('/api/free-lesson', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'match',
              lat: Math.round(pos.coords.latitude * 1000) / 1000,
              lng: Math.round(pos.coords.longitude * 1000) / 1000,
            }),
          })
          const data = await res.json().catch(() => null)
          if (n !== seq.current) return
          if (!res.ok || !data?.ok || typeof data.place !== 'string') {
            setLook({ state: 'none' })
            setGeoErr(true)
            return
          }
          resolved.current = data.place
          setPlace(data.place)
          clearError()
          setLook({ state: 'ok', place: data.place, teachers: data.teachers ?? [], left: data.left ?? 0, days: data.days === true })
        } catch {
          if (n === seq.current) {
            setLook({ state: 'none' })
            setGeoErr(true)
          }
        } finally {
          setLocating(false)
        }
      },
      () => {
        setLocating(false)
        setGeoErr(true)
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 5 * 60_000 },
    )
  }

  const teachers = look.state === 'ok' ? look.teachers : []
  const ranked = useMemo(() => {
    const fits = (x: Teacher) => x.hours.filter((h) => cells.has(h)).length
    // With a release to agree to, only instructors in the League's directory teach (01958), as the
    // server does once the release is in force; the draft preview behaves the same.
    return teachers
      .filter((x) => !release || !!x.league)
      .map((x) => ({ ...x, fits: fits(x) }))
      .sort((a, b) => b.fits - a.fits)
  }, [teachers, cells, release])
  // The best fit is picked until they pick someone themselves.
  const chosen = ranked.find((x) => x.id === picked) ?? ranked.find((x) => x.fits > 0) ?? null
  const teaches = (cell: string) => ranked.find((x) => x.hours.includes(cell))
  // The days they can pick: in the window, on a weekday where a time they tapped is one the instructor teaches.
  const askDays = look.state === 'ok' && (look.days === true || daysPreview)
  const dayFrom = askDays ? plusDays(etToday(), WINDOW_FROM) : ''
  const dayTo = askDays ? plusDays(etToday(), WINDOW_TO) : ''
  const dayOpen = (day: string) => {
    const wd = weekdayOf(day)
    return !!chosen && PARTS.some((p) => cells.has(`${wd}-${p}`) && chosen.hours.includes(`${wd}-${p}`))
  }
  // Days picked for one instructor or set of times drop out when those change.
  const pickedDays = [...days].filter((d) => d >= dayFrom && d <= dayTo && dayOpen(d)).sort()
  const toggleDay = (day: string) => {
    clearError()
    setDays((prev) => {
      const next = new Set(prev)
      if (next.has(day)) next.delete(day)
      else next.add(day)
      return next
    })
  }
  // "Gray times have no instructor near you" only when some time is gray (gate 2026-12-09 #2).
  const anyGray = DAYS.some((d) => PARTS.some((p) => !teaches(`${d}-${p}`)))

  const clearError = () => {
    if (status === 'error') setStatus('idle')
    setErrAt(null)
  }
  const fieldErr = (id: string) =>
    status === 'error' && errAt === id ? (
      <span id={`${id}-err`} className="mt-1 block text-[0.9375rem] font-semibold text-[#B42318]" role="alert">
        {error}
      </span>
    ) : null
  const fail = (msg: string, reason = 'other') => {
    setStatus('error')
    setError(msg)
    // The message shows beside the field it is about, and that field gets focus (gate 2026-12-09 #2).
    const at = FIELD_OF[reason.replace(/^server_/, '')] ?? null
    setErrAt(at)
    if (at) requestAnimationFrame(() => document.getElementById(at)?.focus())
    // Counted so a form that stops working shows up as errors, not silence (Nov 13 to 17: 0 of 6 finished).
    try {
      posthog.capture('free_lesson_form_error', { reason })
    } catch {
      /* analytics must never break the form */
    }
  }
  const toggle = (cell: string) => {
    clearError()
    setCells((prev) => {
      const next = new Set(prev)
      if (next.has(cell)) next.delete(cell)
      else next.add(cell)
      return next
    })
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (look.state !== 'ok') return fail(t(look.state === 'bad' ? 'lessons.err_place_unknown' : 'lessons.err_place'), 'place')
    if (!cells.size) return fail(t('lessons.err_cells'), 'cells')
    if (!chosen) return fail(t('lessons.err_teacher'), 'teacher')
    if (askDays && !pickedDays.length) return fail(t('lessons.err_days'), 'days')
    if (!name.trim()) return fail(t('lessons.err_name'), 'name')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return fail(t('lessons.err_email'), 'email')
    if (typo && keptEmail !== email.trim()) {
      setTypoShown(true)
      return fail(t('lessons.typo_check'), 'email_typo')
    }
    // Required for an instructor who calls first; otherwise optional, but a number typed has to be whole.
    if ((chosen.calls_first || phone.trim()) && phone.replace(/\D/g, '').length < 10) return fail(t('lessons.err_phone', { name: chosen.name }), 'phone')
    if (release && !agreed) return fail(t('lessons.err_release'), 'release')
    setStatus('sending')
    try {
      const res = await fetch('/api/free-lesson', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'claim',
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          place: look.place,
          cells: [...cells],
          ...(askDays ? { days: pickedDays } : {}),
          teacher: chosen.id,
          note: note.trim(),
          source,
          website,
          ...(test ? { test: true } : {}),
          ...(release ? { release: { terms: release.id, signer: 'self', parent_name: null } } : {}),
        }),
      })
      const data = await res.json().catch(() => null)
      const state = data?.state
      if (res.ok && (state === 'sent' || state === 'already' || state === 'far' || state === 'full')) {
        setAskedName(data?.teacher?.name ?? chosen.name)
        setStatus(state)
        if (test) {
          console.info('[test] would count', state === 'sent' ? 'free_lesson_code_requested' : 'free_lesson_code_unavailable', { state })
          if (release) console.info('[test] would count lesson_release_agreed', { source: 'form', signer: 'self' })
          return
        }
        // The release went with the request (the function keeps it with the words shown).
        if (release) {
          try {
            posthog.capture('lesson_release_agreed', { source: 'form', signer: 'self', terms: release.id })
          } catch {
            /* analytics must never break the form */
          }
        }
        // Only a request sent to an instructor is a result for the ads; the rest are tracked apart.
        if (state === 'sent') {
          gaEvent('free_lesson_code_requested')
          // The Meta and Reddit pixels too, so a lesson ad can pay for requests rather than visits.
          trackAdConversion('FreeLessonRequested', { source: source || undefined })
        }
        if (state !== 'sent') gaEvent('free_lesson_code_unavailable', { state })
        // PostHog too, so the weekly search and ads scoreboard counts a lesson request (SEO hyp-20).
        try {
          posthog.capture(state === 'sent' ? 'free_lesson_code_requested' : 'free_lesson_code_unavailable', { state })
        } catch {
          /* analytics must never break the form */
        }
        return
      }
      if (res.ok && state === 'no_fit') return fail(t('lessons.err_teacher'), 'server_no_fit')
      if (data?.error === 'name') return fail(t('lessons.err_name'), 'server_name')
      if (data?.error === 'email') return fail(t('lessons.err_email'), 'server_email')
      if (data?.error === 'phone') return fail(t('lessons.err_phone', { name: chosen.name }), 'server_phone')
      if (data?.error === 'availability') return fail(t('lessons.err_cells'), 'server_cells')
      if (data?.error === 'place') return fail(t('lessons.err_place_unknown'), 'server_place')
      if (data?.error === 'release') return fail(t('lessons.err_release'), 'server_release')
      fail(t('lessons.err_failed'), `server_${res.status}`)
    } catch {
      fail(t('lessons.err_failed'), 'network')
    }
  }

  if (status === 'sent') {
    return (
      <div role="status" ref={box}>
        <p className="text-[1.125rem] font-bold leading-snug text-forest">{t('lessons.sent_title', { name: name.trim().split(/\s+/)[0] })}</p>
        <p className={`${NOTE} mt-2`}>{t(askDays && pickedDays.length ? 'lessons.sent_days' : 'lessons.sent_asked', { teacher: askedName })}</p>
        <p className="mt-2 text-[0.9375rem] leading-relaxed text-navy/80">
          {test ? t('lessons.test_mode') : t('lessons.sent_code', { email: email.trim() })}
        </p>
        {after}
      </div>
    )
  }

  if (status === 'already') {
    return (
      <div role="status" ref={box}>
        <p className="text-[1.125rem] font-bold leading-snug text-forest">{t('lessons.already_title')}</p>
        <p className={`${NOTE} mt-2`}>{t('lessons.already_body')}</p>
        {after}
      </div>
    )
  }

  const farNote = (
    <p className={NOTE}>
      {t('lessons.far_body')}
      {leagueUrl && (
        <>
          {sp}{t('lessons.far_league')}{sp}
          <a href={leagueUrl} target="_blank" rel="noopener noreferrer" className={LINK}>
            {t('lessons.far_link')}
          </a>
        </>
      )}
    </p>
  )
  const fullNote = (
    <p className={NOTE}>
      {t('lessons.full_body')}{sp}
      <a href="#classes" className={LINK}>
        {t('lessons.full_link')}
      </a>
    </p>
  )

  if (status === 'far') return <div role="status" ref={box}>{farNote}</div>
  if (status === 'full') return <div role="status" ref={box}>{fullNote}</div>

  const far = look.state === 'ok' && !teachers.length
  const full = look.state === 'ok' && teachers.length > 0 && look.left <= 0
  const ready = look.state === 'ok' && teachers.length > 0 && !full

  return (
    <form onSubmit={submit} noValidate>
      {intro}
      <label htmlFor="lesson-place" className={LABEL}>{t('lessons.label_place')}</label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id="lesson-place"
          ref={placeInput}
          type="text"
          inputMode="text"
          value={place}
          onChange={(e) => {
            setPlace(e.target.value)
            setGeoErr(false)
            clearError()
          }}
          onKeyDown={(e) => {
            // Enter looks them up; it never sends a half-filled request.
            if (e.key === 'Enter') {
              e.preventDefault()
              findNow()
            }
          }}
          placeholder={t('lessons.placeholder_place')}
          autoComplete="postal-code"
          required
          className={`${FIELD} min-w-0 sm:flex-1`}
        />
        {look.state !== 'ok' && (
          <button type="button" onClick={findNow} className={`${buttonClass} shrink-0`}>
            {t('lessons.find_button')}
          </button>
        )}
      </div>
      {look.state !== 'ok' && (
        <button
          type="button"
          onClick={locateMe}
          disabled={locating}
          className={`${LINK} mt-1 inline-flex min-h-[44px] items-center gap-1.5 text-[0.9375rem]`}
        >
          <NavigationArrow size={18} weight="bold" aria-hidden="true" className="-scale-x-100" />
          {locating ? t('lessons.locating') : t('lessons.use_location')}
        </button>
      )}
      <p className="min-h-[22px] text-[0.9375rem] leading-snug text-navy/80" aria-live="polite">
        {look.state === 'looking' && t('lessons.place_looking')}
        {look.state === 'bad' && <span className="font-semibold text-[#B42318]">{t('lessons.err_place_unknown')}</span>}
        {geoErr && look.state !== 'bad' && <span className="font-semibold text-[#B42318]">{t('lessons.err_location')}</span>}
      </p>
      {look.state !== 'bad' && fieldErr('lesson-place')}

      {far && <div className="mt-2">{farNote}</div>}
      {full && <div className="mt-2">{fullNote}</div>}

      {ready && (
        <>
          <fieldset className="mt-3">
            <legend className={LABEL}>{t('lessons.label_availability')}</legend>
            <p className="mb-2 text-[0.9375rem] leading-snug text-navy/80">
              {t('lessons.when_hint')}
              {anyGray && <> {t('lessons.when_gray')}</>}
            </p>
            {/* No label column, so each time is a 44px target on a phone (gate 2026-12-11 #8): the part of
                day heads its row, and the grid scrolls sideways at large text (SEVEN_*, DayCalendar). */}
            <div className={SEVEN_SCROLL}>
              <div className={SEVEN_GRID} role="group">
                {DAYS.map((d, i) => (
                  <span key={d} className="text-center text-[0.9375rem] font-semibold text-navy/80" aria-hidden="true">
                    {dayShort[i]}
                  </span>
                ))}
                {PARTS.map((p, pi) => (
                  <div key={p} className="contents">
                    <span className="col-span-7 mt-1 px-[2px] text-[0.9375rem] font-semibold text-navy/80" aria-hidden="true">
                      {partLong[pi].charAt(0).toUpperCase() + partLong[pi].slice(1)}
                    </span>
                    {DAYS.map((d, di) => {
                      const cell = `${d}-${p}`
                      const on = cells.has(cell)
                      const by = ready ? teaches(cell) : undefined
                      // Only times an instructor near them teaches can be picked; the rest are gray.
                      const off = !by && !on
                      return (
                        <button
                          key={cell}
                          type="button"
                          onClick={() => toggle(cell)}
                          disabled={off}
                          aria-pressed={on}
                          aria-label={`${dayLong[di]} ${partLong[pi]}`}
                          className={`${SEVEN_TAP} ${off ? 'cursor-default' : ''}`}
                        >
                          <span
                            className={`${SEVEN_TILE} ${
                              on ? 'border-forest bg-forest text-white' : off ? 'border-transparent bg-navy/[0.06]' : 'border-forest/40 bg-white group-hover:border-forest'
                            }`}
                          >
                            {on && <Check size={20} weight="bold" aria-hidden="true" />}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                ))}
              </div>
            </div>
          </fieldset>

          {cells.size > 0 && chosen && !showWho && (
            <div className="mt-5 flex items-start gap-3">
              <Initial name={chosen.name} />
              <div className="min-w-0">
                <p className="text-[1rem] leading-snug text-navy">
                  <span className="font-bold">{t('lessons.ask_first', { name: chosen.name })}</span>{' '}
                  <span className="text-navy/80">
                    {t(chosen.league ? 'lessons.chosen_why' : 'lessons.chosen_area', { name: chosen.name, area: chosen.area })}
                  </span>
                </p>
                {chosen.league && (
                  <a href={chosen.league} target="_blank" rel="noopener" className={`${LINK} mt-1 inline-flex min-h-[44px] items-center text-[0.9375rem]`}>
                    {t('lessons.teacher_listing', { name: chosen.name })}
                  </a>
                )}
                {ranked.length > 1 && (
                  <button type="button" onClick={() => setShowWho(true)} className={`${LINK} mt-1 min-h-[44px] text-[0.9375rem]`}>
                    {t('lessons.pick_other')}
                  </button>
                )}
              </div>
            </div>
          )}

          {cells.size > 0 && !chosen && (
            <p className={`${NOTE} mt-4 font-semibold`} role="status">{t('lessons.no_fit')}</p>
          )}

          {cells.size > 0 && (showWho || !chosen) && (
            <fieldset className="mt-5">
              <legend className={LABEL}>{t('lessons.who_title')}</legend>
              <div className="flex flex-col gap-2">
                {ranked.map((x) => {
                  const sel = chosen?.id === x.id
                  return (
                    <label
                      key={x.id}
                      className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 bg-white px-3 py-3 transition-colors ${sel ? 'border-forest' : 'border-transparent'}`}
                    >
                      <input
                        type="radio"
                        name="teacher"
                        value={x.id}
                        checked={sel}
                        onChange={() => {
                          setPicked(x.id)
                          clearError()
                        }}
                        className="mt-2.5 h-5 w-5 shrink-0 accent-forest"
                      />
                      <Initial name={x.name} />
                      <span className="flex min-w-0 flex-1 flex-col gap-1">
                        <span className="text-[1rem] font-bold leading-snug text-navy">
                          {x.name}
                          {x.org && <span className="font-normal text-navy/80"> · {x.org}</span>}
                        </span>
                        {/* Where they teach (gate 2026-12-09 #3). */}
                        {x.area && <span className="text-[0.9375rem] leading-snug text-navy/80">{t('lessons.teaches_in', { area: x.area })}</span>}
                        <span className="flex flex-wrap items-center gap-2">
                          <FitMeter fits={x.fits} of={cells.size} />
                          <span className="text-[0.9375rem] font-semibold text-navy">
                            {x.fits ? t('lessons.fits', { n: x.fits }) : t('lessons.fits_none')}
                          </span>
                          {x.calls_first && (
                            <span className="rounded-full bg-forest/10 px-2 py-0.5 text-[0.9375rem] font-bold text-[#1F4D3A]">
                              {t('lessons.calls_first')}
                            </span>
                          )}
                        </span>
                      </span>
                    </label>
                  )
                })}
              </div>
            </fieldset>
          )}

          {askDays && chosen && cells.size > 0 && (
            <fieldset id="lesson-days" tabIndex={-1} className="mt-6 outline-none" aria-describedby="lesson-days-hint">
              <legend className={LABEL}>{t('lessons.days_label')}</legend>
              <p id="lesson-days-hint" className="mb-2 text-[0.9375rem] leading-snug text-navy/80">
                {t('lessons.days_hint', { name: chosen.name })} {t('lessons.days_gray', { name: chosen.name })}
              </p>
              <DayCalendar
                from={dayFrom}
                to={dayTo}
                open={dayOpen}
                picked={days}
                onToggle={toggleDay}
                dayLetters={dayShort}
                month={(d) => siteDate(locale, `${d}T12:00:00Z`, { month: 'long', timeZone: 'UTC' })}
                label={(d) => siteDate(locale, `${d}T12:00:00Z`, { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' })}
              />
              {fieldErr('lesson-days')}
            </fieldset>
          )}

          {chosen && cells.size > 0 && (
            <>
              {/* Lessons are for adults only (Keith 2026-12-09); the agree box confirms 18 or older. */}
              <label className="mt-4 block">
                <span className={LABEL}>{t('lessons.label_name')}</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value)
                    clearError()
                  }}
                  id="lesson-name"
                  autoComplete="name"
                  maxLength={80}
                  required
                  aria-invalid={errAt === 'lesson-name' || undefined}
                  aria-describedby={errAt === 'lesson-name' ? 'lesson-name-err' : undefined}
                  className={FIELD}
                />
                {fieldErr('lesson-name')}
              </label>
              <label className="mt-3 block">
                <span className={LABEL}>{t('lessons.label_email')}</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    clearError()
                  }}
                  onBlur={() => setTypoShown(true)}
                  placeholder="you@email.com"
                  id="lesson-email"
                  autoComplete="email"
                  required
                  aria-invalid={errAt === 'lesson-email' || undefined}
                  aria-describedby={errAt === 'lesson-email' ? 'lesson-email-err' : askTypo ? 'lesson-email-typo' : undefined}
                  className={FIELD}
                />
                {fieldErr('lesson-email')}
              </label>
              {askTypo && typo && (
                <div id="lesson-email-typo" className="mt-2 rounded-xl bg-forest/10 px-4 py-3">
                  <p className="text-[1rem] leading-[1.55] text-navy">
                    {t('lessons.typo_ask_a')} <b className="break-all">{typo}</b>?
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEmail(typo)
                        clearError()
                        try {
                          posthog.capture('free_lesson_email_typo', { choice: 'fixed' })
                        } catch {
                          /* analytics must never break the form */
                        }
                      }}
                      className="min-h-[44px] rounded-full bg-forest px-4 text-[0.9375rem] font-bold text-white hover:opacity-90"
                    >
                      {t('lessons.typo_fix')}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setKeptEmail(email.trim())
                        clearError()
                        try {
                          posthog.capture('free_lesson_email_typo', { choice: 'kept' })
                        } catch {
                          /* analytics must never break the form */
                        }
                      }}
                      className="min-h-[44px] rounded-full border border-navy/20 bg-white px-4 text-[0.9375rem] font-bold text-navy hover:border-forest"
                    >
                      {t('lessons.typo_keep')}
                    </button>
                  </div>
                </div>
              )}
              {/* Everyone gets the box (Evan, 2026-12-01: a number helps when email isn't getting through);
                  required only for an instructor who calls first. Instructors see it after they say yes. */}
              <label className="mt-3 block">
                <span className={LABEL}>
                  {t('lessons.label_phone')}
                  {!chosen?.calls_first && <span className="font-normal text-navy/80"> {t('lessons.optional')}</span>}
                </span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value)
                    clearError()
                  }}
                  id="lesson-phone"
                  autoComplete="tel"
                  maxLength={30}
                  required={!!chosen?.calls_first}
                  aria-invalid={errAt === 'lesson-phone' || undefined}
                  aria-describedby={errAt === 'lesson-phone' ? 'lesson-phone-err' : undefined}
                  className={FIELD}
                />
                {fieldErr('lesson-phone')}
                <span className="mt-1 block text-[0.9375rem] leading-snug text-navy/80">
                  {chosen?.calls_first
                    ? t('lessons.phone_why', { name: chosen.name })
                    : t('lessons.phone_share')}
                </span>
              </label>
              {/* Optional, so it stays a link: the long note was where one learner stalled (Nov 13 to 17). */}
              {noteOpen ? (
                <label className="mt-3 block">
                  <span className={LABEL}>
                    {t('lessons.label_note')} <span className="font-normal text-navy/80">{t('lessons.optional')}</span>
                  </span>
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder={t('lessons.placeholder_note')}
                    rows={2}
                    maxLength={500}
                    autoFocus
                    className={`${FIELD} resize-y`}
                  />
                </label>
              ) : (
                <p className="mt-2 text-[0.9375rem] text-navy/80">
                  <button type="button" onClick={() => setNoteOpen(true)} className={`${LINK} min-h-[44px]`}>
                    {t('lessons.add_note', { name: chosen.name })}
                  </button>{' '}
                  {t('lessons.optional')}
                </p>
              )}
            </>
          )}

          {/* People never fill this in; a bot that does is ignored. */}
          <input
            type="text"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
            name="website"
          />
          {chosen && cells.size > 0 && release && (
            <fieldset className="mt-5 min-w-0">
              <legend className="sr-only">{release.title}</legend>
              <ReleaseText terms={release} opener={t('lessons.release_open')} />
              {locale !== 'en' && (
                <p className="mt-2 text-[0.9375rem] leading-snug text-navy/80">{t('lessons.release_english')}</p>
              )}
              <label className="mt-4 flex min-h-[48px] cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  id="lesson-agree"
                  aria-invalid={errAt === 'lesson-agree' || undefined}
                  aria-describedby={errAt === 'lesson-agree' ? 'lesson-agree-err' : undefined}
                  checked={agreed}
                  onChange={(e) => {
                    setAgreed(e.target.checked)
                    clearError()
                  }}
                  className="mt-0.5 h-5 w-5 shrink-0 accent-forest"
                />
                <span className="text-[1rem] font-semibold leading-snug text-navy">{t('lessons.release_agree')}</span>
              </label>
              {fieldErr('lesson-agree')}
            </fieldset>
          )}
          {chosen && cells.size > 0 && (
            <>
              {test && (
                <p className="mt-4 rounded-xl bg-navy/[0.06] px-4 py-2 text-[0.9375rem] font-semibold text-navy" role="note">
                  {t('lessons.test_mode')}
                </p>
              )}
              <button type="submit" disabled={status === 'sending'} className={`${buttonClass} mt-4 w-full disabled:opacity-50`}>
                {status === 'sending' ? t('lessons.sending') : t('lessons.send_to', { name: chosen.name })}
              </button>
              {/* With the day step, the same story as over the calendar and on the sent screen (gate 2026-12-11 #2, #3). */}
              <p className="mt-3 text-[0.9375rem] leading-relaxed text-navy/80">{t(askDays ? 'lessons.form_note_days' : 'lessons.form_note')}</p>
            </>
          )}
          {status === 'error' && !errAt && (
            <p className="mt-2 text-[0.9375rem] font-semibold text-[#B42318]" role="alert">
              {error}
            </p>
          )}
        </>
      )}
    </form>
  )
}

/** How many of their times this instructor teaches, as a small meter. */
function FitMeter({ fits, of }: { fits: number; of: number }) {
  const n = Math.min(Math.max(of, 1), 7)
  const on = Math.min(fits, n)
  return (
    <span className="inline-flex gap-[3px]" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <span key={i} className="h-2 w-3 rounded-[3px]" style={{ background: i < on ? FOREST : '#E3E6DE' }} />
      ))}
    </span>
  )
}

/** The instructor's initial. */
function Initial({ name }: { name: string }) {
  return (
    <span
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest text-[1.0625rem] font-bold text-white"
      aria-hidden="true"
    >
      {name.trim().slice(0, 1).toUpperCase()}
    </span>
  )
}
