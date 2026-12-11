'use client'

import { useEffect, useState } from 'react'
import posthog from 'posthog-js'
import { siteDate, translator, withLang, type SiteLocale } from '@/lib/site-i18n'
import { bikeLessonsStrings } from '@/lib/site-strings/bike-lessons'
import ReleaseText, { useLessonTerms } from '../ReleaseText'

/*
 * The release for a free street lesson (Shift 01954). Without a token it is
 * the release to read (linked from the release itself and the instructor
 * terms). With the learner's token (from the email that says who will teach
 * them) it asks them to agree, for anyone who asked before the release
 * existed or from an older app, and leads with who is teaching them.
 */

const H1 = '[font-family:var(--font-overpass),Trebuchet_MS,sans-serif] text-balance text-[clamp(1.75rem,4vw,2.25rem)] font-extrabold leading-[1.08] text-navy'
const ASK =
  'inline-flex min-h-[48px] items-center justify-center rounded-full bg-forest px-6 text-[1rem] font-bold text-white hover:opacity-90'
const LINK = 'font-bold text-forest underline underline-offset-4 hover:opacity-80'



type View = { state: 'loading' } | { state: 'missing' } | { state: 'ok'; first: string | null; teacher: string | null; area: string | null; league: string | null; signed: boolean; at?: string | null; place?: string | null; suggested?: boolean }

// Where the lesson stands (gate review 7): booked, times suggested by email, or not set yet.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const toView = (d: any): View => ({ state: 'ok', first: d.first ?? null, teacher: d.teacher ?? null, area: d.area ?? null, league: d.league ?? null, signed: !!d.signed, at: d.at ?? null, place: d.place ?? null, suggested: !!d.suggested })

export default function ReleaseAgree({ token, locale = 'en' }: { token?: string; locale?: SiteLocale }) {
  const t = translator(bikeLessonsStrings, locale)
  const { release, ready } = useLessonTerms()
  const [view, setView] = useState<View>(token ? { state: 'loading' } : { state: 'ok', first: null, teacher: null, area: null, league: null, signed: false })
  const [agreed, setAgreed] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  // Which control the message is about, so it shows there and gets focus (gate 2026-12-09 #3).
  const [errAt, setErrAt] = useState<'agree' | null>(null)

  useEffect(() => {
    if (!token) return
    fetch('/api/free-lesson', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'release_get', token }),
    })
      .then((r) => r.json())
      .then((d) => setView(d?.ok ? toView(d) : { state: 'missing' }))
      .catch(() => setView({ state: 'missing' }))
  }, [token])

  async function agree(e: React.FormEvent) {
    e.preventDefault()
    if (!release || !token) return
    // Lessons are for adults only (Keith 2026-12-09): the agree box confirms 18 or older.
    const fail = (msg: string, at: 'agree') => {
      setError(msg)
      setErrAt(at)
      requestAnimationFrame(() => document.getElementById(`release-${at}`)?.focus())
    }
    if (!agreed) return fail(t('lessons.err_release'), 'agree')
    setErrAt(null)
    setSending(true)
    try {
      const res = await fetch('/api/free-lesson', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'release_agree',
          token,
          release: { terms: release.id, signer: 'self', parent_name: null },
        }),
      })
      const d = await res.json().catch(() => null)
      if (res.ok && d?.ok) {
        setView(toView(d))
        try {
          posthog.capture('lesson_release_agreed', { source: 'page', signer: 'self', terms: release.id })
        } catch {
          /* analytics must never break the page */
        }
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
      else setError(t('lessons.err_failed'))
    } catch {
      setError(t('lessons.err_failed'))
    } finally {
      setSending(false)
    }
  }

  if (view.state === 'missing') return <p className="text-[1rem] leading-[1.55] text-navy">{t('lessons.release_missing')}</p>
  if (!ready || view.state === 'loading') return <div className="h-[320px] animate-pulse rounded-xl bg-navy/5" aria-hidden="true" />
  if (!release) return <p className="text-[1rem] leading-[1.55] text-navy">{t('lessons.release_missing')}</p>

  const teacher = view.state === 'ok' ? view.teacher : null
  const at = view.state === 'ok' && view.at ? view.at : null
  const place = view.state === 'ok' && view.place ? view.place : null
  const when = at ? siteDate(locale, at, { weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' }) : null
  const suggested = view.state === 'ok' && !at && !!view.suggested
  const nextLine = teacher && when
    ? (place ? t('lessons.release_booked_at', { teacher, when, place }) : t('lessons.release_booked', { teacher, when }))
    : teacher && suggested ? t('lessons.release_suggested', { teacher })
    : teacher ? t('lessons.release_next_named', { teacher }) : t('lessons.release_next')
  const doneLine = teacher && when
    ? (place ? t('lessons.release_done_booked_at', { teacher, when, place }) : t('lessons.release_done_booked', { teacher, when }))
    : teacher && suggested ? t('lessons.release_done_suggested', { teacher })
    : teacher ? t('lessons.release_done_named', { teacher }) : t('lessons.release_done_body')
  if (token && view.signed) {
    return (
      <div className="rounded-2xl border border-forest/30 bg-forest/10 px-5 py-4">
        <p className="text-[1.125rem] font-bold leading-snug text-forest">{t('lessons.release_done')}</p>
        <p className="mt-2 text-[1rem] leading-[1.55] text-navy">
          {doneLine}
        </p>
        <p className="mt-2 text-[1rem] leading-[1.55] text-navy">
          {t('lessons.release_again')}{' '}
          <a href={withLang('/bike-lessons/release', locale)} className="font-semibold text-forest underline underline-offset-2">
            gogreenstreets.org/bike-lessons/release
          </a>
        </p>
      </div>
    )
  }

  const since = release.since ? siteDate(locale, release.since, { month: 'long', day: 'numeric', year: 'numeric' }) : null
  const lessonsHref = withLang('/bike-lessons', locale)

  // To read: its title, the day it came into use, the words, and the way to ask for a lesson.
  if (!token) {
    return (
      <article>
        <h1 className={H1}>{release.title}</h1>
        <p className="mt-2 text-[1rem] text-navy/80">
          {since ? t('lessons.release_since', { date: since }) : t('lessons.release_draft')}
        </p>
        <p className="mt-1 text-[1rem] text-navy">
          {t('lessons.release_asked_yet')} <a href={lessonsHref} className={LINK}>{t('lessons.release_ask')}</a>
        </p>
        {locale !== 'en' && <p className="mt-4 text-[1rem] leading-[1.55] text-navy">{t('lessons.release_english')}</p>}
        <div className="mt-4 rounded-2xl bg-white px-[16px] py-4 sm:px-6">
          <ReleaseText terms={release} />
        </div>
        <a href={lessonsHref} className={`${ASK} mt-6 w-full sm:w-auto`}>{t('lessons.release_ask')}</a>
      </article>
    )
  }

  return (
    <form onSubmit={agree} noValidate>
      <h1 className={H1}>{teacher ? t('lessons.release_teacher_title', { teacher }) : t('lessons.release_page_title')}</h1>
      {teacher && view.state === 'ok' && view.league && view.area && (
        <p className="mt-2 text-[1.0625rem] leading-[1.55] text-navy">
          {t('lessons.release_teacher_who', { teacher, area: view.area })}{' '}
          <a href={view.league} target="_blank" rel="noopener" className={LINK}>
            {t('lessons.teacher_listing', { name: teacher })}
          </a>
        </p>
      )}
      <p className="mt-2 text-[1.0625rem] leading-[1.55] text-navy">{t('lessons.release_teacher_lede')}</p>
      <div className="mt-5 rounded-2xl bg-white px-[16px] py-4 sm:px-6">
        <p className="text-[1.0625rem] font-bold leading-snug text-navy">{release.title}</p>
        <ReleaseText terms={release} />
      </div>
      {locale !== 'en' && <p className="mt-2 text-[0.9375rem] leading-snug text-navy/80">{t('lessons.release_english')}</p>}
      {(
        <>
          <label className="mt-4 flex min-h-[48px] cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              id="release-agree"
              aria-describedby={errAt === 'agree' ? 'release-agree-err' : undefined}
              checked={agreed}
              onChange={(e) => {
                setAgreed(e.target.checked)
                setError('')
                    setErrAt(null)
              }}
              className="mt-0.5 h-5 w-5 shrink-0 accent-forest"
            />
            <span className="text-[1rem] font-semibold leading-snug text-navy">{t('lessons.release_agree')}</span>
          </label>
          {error && errAt === 'agree' && (
            <p id="release-agree-err" className="mt-2 text-[0.9375rem] font-semibold text-[#B42318]" role="alert">
              {error}
            </p>
          )}
          <p className="mt-4 text-[1rem] leading-[1.55] text-navy">
            {nextLine}
          </p>
          <button
            type="submit"
            disabled={sending}
            className="mt-4 min-h-[48px] w-full rounded-full bg-forest px-6 text-[1rem] font-bold text-white hover:opacity-90 disabled:opacity-50"
          >
            {t('lessons.release_send')}
          </button>
          {error && !errAt && (
            <p className="mt-2 text-[0.9375rem] font-semibold text-[#B42318]" role="alert">
              {error}
            </p>
          )}
        </>
      )}
    </form>
  )
}
