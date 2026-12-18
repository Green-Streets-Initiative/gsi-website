'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Bike, CheckCircle2, MailCheck, MapPin, UsersRound, type LucideIcon } from 'lucide-react'
import AddressAutocomplete from '@/components/AddressAutocomplete'
import { toneClass } from '@/components/events/EventsTone'
import { Button, Card, Field, Input, Notice, Spinner, cx } from '@/components/organizers/ui'
import NextSteps from '@/components/together/NextSteps'
import PinMap, { type Pin } from '@/components/together/PinMap'
import { Chip } from '@/components/together/bits'
import { PHOTOS, PhotoBand } from '@/components/together/photos'
import { trackAdConversion } from '@/lib/ad-pixels'
import { gaEvent } from '@/lib/ga'
import { translator, withLang, type SiteLocale } from '@/lib/site-i18n'
import { togetherStrings } from '@/lib/site-strings/together'
import { togetherStartStrings } from '@/lib/site-strings/together-start'
import { supabase } from '@/lib/supabase'
import {
  acceptTerms, hasAcceptedTerms, myMatches, mySignUps, savePlace, saveExtras, saveSignUp, track,
  type PartnerTime, type PartnerWay, type PracticeSlot,
} from '@/lib/together'
import { finishAsk, startAsk, takeAsk, utmFromUrl, type AskPlace, type AskWhen } from '@/lib/together-start'
import '@/components/events/events-tone.css'

/**
 * gogreenstreets.org/together/start (Keith 2026-11-19, the beginners bet,
 * docs/programs/marketing/bets/together-learners.md). Since 2026-12-17
 * (Keith: "Collect less info upfront", Shift 02011) three questions and no
 * sign-in to send: your street or nearest corner, when you're free, email.
 * The answers wait in together_start_asks; when a guide lives within 3
 * miles, notify-partner-matches emails a sign-in link that comes back here
 * with ?ask=, and the sign-up is saved through the same calls as /together,
 * so matching works exactly as in the app.
 */
type Phase = 'checking' | 'form' | 'asked' | 'sent' | 'finishing' | 'done'
type Place = { address: string; lat: number | null; lng: number | null; placeId: string | null }
const EMPTY: Place = { address: '', lat: null, lng: null, placeId: null }
const WHEN: { id: AskWhen; key: 'when_weekday_morning' | 'when_weekday_evening' | 'when_weekend' }[] = [
  { id: 'weekday_morning', key: 'when_weekday_morning' },
  { id: 'weekday_evening', key: 'when_weekday_evening' },
  { id: 'weekend', key: 'when_weekend' },
]
/** The sign-up's times and other times for what they picked (02011): weekends and evenings are other times too. */
function whenTimes(when: AskWhen[]): { times: PartnerTime[]; slots: PracticeSlot[] } {
  const times = new Set<PartnerTime>()
  const slots = new Set<PracticeSlot>()
  if (when.includes('weekday_morning')) times.add('morning')
  if (when.includes('weekday_evening')) { times.add('evening'); slots.add('weekday_evening') }
  if (when.includes('weekend')) { times.add('morning'); slots.add('weekend_morning'); slots.add('weekend_afternoon') }
  return { times: Array.from(times), slots: Array.from(slots) }
}
const STEPS: { key: 'how_1' | 'how_2' | 'how_3'; Icon: LucideIcon }[] = [
  { key: 'how_1', Icon: MapPin },
  { key: 'how_2', Icon: UsersRound },
  { key: 'how_3', Icon: Bike },
]

/**
 * Where the bike volunteers live, as neighborhood centers (never anyone's
 * home): the two areas the ads run in (beginners bet, 2026-11-19).
 */
const AREAS: Pin[] = [
  { lat: 42.3796, lng: -71.0935, kind: 'match', label: 'Union Sq' },
  { lat: 42.3967, lng: -71.1224, kind: 'match', label: 'Davis' },
  { lat: 42.4084, lng: -71.0537, kind: 'match', label: 'Everett' },
  { lat: 42.4251, lng: -71.0662, kind: 'match', label: 'Malden' },
  { lat: 42.3487, lng: -71.1527, kind: 'match', label: 'Brighton' },
  { lat: 42.3097, lng: -71.1151, kind: 'match', label: 'JP' },
  { lat: 42.3001, lng: -71.0617, kind: 'match', label: 'Dorchester' },
]

/** The last ask sent from this browser, so an expired link can be re-sent in one tap (Keith 2026-12-17: the Dec 8 ask was lost at the email). */
const ASK_STORE = 'together_start_ask'
type StoredAsk = { id: string; email: string; locale: string; at: number }
function rememberAsk(a: StoredAsk) {
  try { localStorage.setItem(ASK_STORE, JSON.stringify(a)) } catch { /* private window */ }
}
/** The kept ask while the server still has it (30 days), else null. */
function keptAsk(): StoredAsk | null {
  try {
    const a = JSON.parse(localStorage.getItem(ASK_STORE) ?? 'null') as StoredAsk | null
    return a?.id && a.email && Date.now() - a.at < 29 * 864e5 ? a : null
  } catch { return null }
}
function forgetAsk() {
  try { localStorage.removeItem(ASK_STORE) } catch { /* storage blocked */ }
}

function asPlace(p: Place): AskPlace {
  return { address: p.address, lat: p.lat!, lng: p.lng!, placeId: p.placeId }
}

export default function Start({ locale }: { locale: SiteLocale }) {
  const t = translator(togetherStartStrings, locale)
  const tt = translator(togetherStrings, locale)
  const [phase, setPhase] = useState<Phase>('checking')
  const [userId, setUserId] = useState<string | null>(null)
  const [signedInAs, setSignedInAs] = useState<string | null>(null)
  const [termsDone, setTermsDone] = useState(false)
  const [home, setHome] = useState<Place>(EMPTY)
  type Lookup = 'idle' | 'pending' | 'failed'
  const [homeLookup, setHomeLookup] = useState<Lookup>('idle')
  const [when, setWhen] = useState<AskWhen[]>([])
  /** People near them who offered to go with someone (a count, from start_together_ask). */
  const [near, setNear] = useState(0)
  const [email, setEmail] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  /** Which field an error belongs to: it shows under that field (1Password does this; polish 2026-11-19). */
  const [errAt, setErrAt] = useState<'home' | 'when' | 'email' | 'terms' | null>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [sentAsk, setSentAsk] = useState<string | null>(null)
  /** An expired link whose answers are still saved: offer a new link instead of the form again. */
  const [retry, setRetry] = useState<StoredAsk | null>(null)
  const [resent, setResent] = useState<'idle' | 'busy' | 'done' | 'rate'>('idle')
  const [matches, setMatches] = useState(0)
  const ran = useRef(false)
  const begun = useRef(false)

  function begin() {
    if (begun.current) return
    begun.current = true
    gaEvent('together_start_begin', utmFromUrl())
    track('together_start_begin', utmFromUrl())
  }

  /** Signed in with the ask's email: save it as the person's sign-up and show what we found. */
  async function finish(id: string, uid: string) {
    setPhase('finishing')
    const got = await takeAsk(id)
    if (!got.ok) {
      setNotice(t(got.reason === 'not_found' ? 'not_found' : 'failed'))
      setPhase('form')
      return
    }
    try {
      if (got.ask.claimed) {
        // Opened the link again: the sign-up is already saved.
        forgetAsk()
        setMatches((await myMatches()).length)
        setPhase('done')
        return
      }
      if (!(await hasAcceptedTerms(uid))) await acceptTerms()
      const work = got.ask.work
      const [homeId, workId, mine] = await Promise.all([
        savePlace(uid, { label: 'Home', ...got.ask.home }),
        work ? savePlace(uid, { label: 'Work', ...work }) : Promise.resolve(null),
        mySignUps().catch(() => null),
      ])
      // Someone who already asked in the app keeps what they said there; this adds the way and times they picked here.
      const before = mine?.trips.find((r) => r.kind === 'newcomer')
      // The old ask (before 02011) had weekday mornings only.
      const { times, slots } = got.ask.when.length ? whenTimes(got.ask.when) : { times: ['morning' as PartnerTime], slots: [] as PracticeSlot[] }
      const r = await saveSignUp({
        kind: 'newcomer',
        modes: Array.from(new Set([...got.ask.modes, ...(before?.modes ?? [])])) as PartnerWay[],
        homeId,
        workId: workId ?? before?.destination_location_id ?? null,
        days: Array.from(new Set([...(before?.days ?? []), ...got.ask.days])),
        times: Array.from(new Set<PartnerTime>([...(before?.time_of_day ?? []), ...times])),
        carpoolRole: null,
        arriveBy: null,
        leaveAt: null,
        note: before?.note ?? null,
        languages: before?.languages ?? [],
      })
      if (!r.ok) {
        track('together_start_failed', { reason: r.reason })
        setNotice(t('failed'))
        setPhase('form')
        return
      }
      // Weekends and evenings are other times; saving them runs matching again.
      let found = r.matches
      if (slots.length) {
        const x = await saveExtras('newcomer', Array.from(new Set([...(before?.practice_slots ?? []), ...slots])), null)
        if (x.ok) found = Math.max(found, x.matches)
      }
      await finishAsk(id)
      forgetAsk()
      setMatches(found)
      track('together_signup_saved', { kind: 'newcomer', from: 'start', matches: found, no_work: !workId })
      // The Ad Grant's Shift Together result (Keith 2026-11-13), the same event /together sends.
      gaEvent('together_signup_saved', { kind: 'newcomer', from: 'start' })
      setPhase('done')
    } catch {
      setNotice(t('failed'))
      setPhase('form')
    }
  }

  useEffect(() => {
    if (ran.current) return
    ran.current = true
    ;(async () => {
      const params = new URLSearchParams(window.location.search)
      const tokenHash = params.get('token_hash')
      const type = params.get('type')
      const ask = params.get('ask')
      let linkFailed = false
      if (tokenHash && (type === 'email' || type === 'magiclink')) {
        const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: 'email' })
        linkFailed = !!error
      }
      for (const k of ['token_hash', 'type', 'ask']) params.delete(k)
      const rest = params.toString()
      window.history.replaceState({}, '', window.location.pathname + (rest ? `?${rest}` : ''))
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        setUserId(session.user.id)
        setSignedInAs(session.user.email ?? null)
        hasAcceptedTerms(session.user.id).then(setTermsDone).catch(() => {})
        if (ask) return finish(ask, session.user.id)
      } else if (ask || linkFailed) {
        // Answers still saved from this browser: one tap sends a new link to the same email.
        const kept = keptAsk()
        if (kept && (!ask || kept.id === ask)) {
          setRetry(kept)
          track('together_start_expired', { kept: true })
        } else {
          setNotice(t('expired'))
          track('together_start_expired', { kept: false })
        }
      }
      setPhase('form')
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once on arrival
  }, [])

  function clearError(field: typeof errAt) {
    if (errAt === field) {
      setErr(null)
      setErrAt(null)
    }
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    begin()
    if (busy || homeLookup === 'pending') return
    const addr = (signedInAs ?? email).trim().toLowerCase()
    const form = e.currentTarget
    function fail(at: typeof errAt, key: Parameters<typeof t>[0]) {
      setErrAt(at)
      setErr(t(key))
      requestAnimationFrame(() => {
        const field = form.querySelector<HTMLElement>(`[data-field="${at}"]`)
        field?.querySelector<HTMLElement>('input, button')?.focus({ preventScroll: true })
        field?.scrollIntoView({ block: 'center' })
      })
    }
    function blocked(reason: NonNullable<typeof errAt>, detail: 'empty' | 'unselected' | 'invalid' | 'unchecked' | 'failed') {
      const props = { reason, detail }
      track('together_start_blocked', props)
      gaEvent('together_start_blocked', props)
      fail(reason, `need_${reason}`)
    }
    if (home.lat == null) return blocked('home', homeLookup === 'failed' ? 'failed' : home.address.trim() ? 'unselected' : 'empty')
    if (!when.length) return blocked('when', 'empty')
    if (addr.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(addr)) return blocked('email', addr ? 'invalid' : 'empty')
    if (!termsDone && !agreed) return blocked('terms', 'unchecked')
    setBusy(true)
    setErr(null)
    setErrAt(null)
    setNotice(null)
    const utm = utmFromUrl()
    const saved = await startAsk({ email: addr, home: asPlace(home), modes: ['bike'], when, utm, locale })
    if (!saved.ok) {
      setBusy(false)
      track('together_start_failed', { reason: saved.reason })
      const at = saved.reason === 'home' || saved.reason === 'when' || saved.reason === 'email' ? saved.reason : null
      return fail(at, at ? (`need_${at}` as const) : 'failed')
    }
    // The ask the ads pay for: answers saved, before the email link (Meta custom conversion "TogetherAsk").
    trackAdConversion('TogetherAsk', { utm_source: utm.utm_source, utm_content: utm.utm_content })
    gaEvent('together_start_sent', utm)
    track('together_start_sent', { ...utm, signed_in: !!userId, near: saved.near, when })
    if (userId) {
      setBusy(false)
      return finish(saved.id, userId)
    }
    // No sign-in now (02011): the email with the sign-in link comes when
    // someone near them can go, within minutes when someone already lives near.
    setBusy(false)
    rememberAsk({ id: saved.id, email: addr, locale, at: Date.now() })
    setSentTo(addr)
    setNear(saved.near)
    setPhase('asked')
    // The "Check your email" card, not the top of the page: on a phone the card sits under the photo.
    requestAnimationFrame(() => cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  /** The sign-in link that comes back here with the saved answers. */
  function sendLink(addr: string, askId: string) {
    const back = new URL(withLang(`/together/start?ask=${askId}`, locale), window.location.origin)
    return supabase.auth.signInWithOtp({ email: addr, options: { emailRedirectTo: back.toString() } })
  }

  /** "Send the link again" on the sent card, and "Send me a new link" after an expired one. */
  async function resend(addr: string, askId: string, from: 'sent' | 'expired') {
    if (resent === 'busy') return
    setResent('busy')
    const { error } = await sendLink(addr, askId)
    const rate = !!error && /seconds|rate limit/i.test(error.message)
    track('together_start_resent', { from, ok: !error })
    if (error && !rate) {
      setResent('idle')
      setNotice(t('failed'))
      return
    }
    setResent(rate ? 'rate' : 'done')
    if (from === 'expired') {
      setRetry(null)
      setSentTo(addr)
      setSentAsk(askId)
      setPhase('sent')
      requestAnimationFrame(() => cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
    }
  }

  const [sentBefore, sentAfter = ''] = t('sent_body').split('{email}')

  let card
  if (phase === 'checking' || phase === 'finishing') {
    card = <Spinner label={phase === 'finishing' ? t('finishing') : tt('shell.opening')} />
  } else if (phase === 'asked') {
    card = (
      <div>
        {near > 0 ? <MailCheck className="h-8 w-8 text-(--ev-accent)" aria-hidden /> : <CheckCircle2 className="h-8 w-8 text-(--ev-accent)" aria-hidden />}
        <h2 className="mt-3 font-display text-[24px] font-extrabold">
          {near > 1 ? t('asked_near_other', { count: near }) : near === 1 ? t('asked_near_one') : t('asked_none_title')}
        </h2>
        <p className="mt-2 text-[17px] leading-relaxed text-(--ev-ink-85)">{near > 0 ? t('asked_near_body') : t('asked_none_body')}</p>
        {/* How far we look: a circle around their corner (mockup B screen 3). */}
        <svg viewBox="0 -16 230 186" className="mx-auto mt-4 w-full max-w-[260px]" role="img" aria-label={`${t('circle_miles')} · ${t('circle_you')}`}>
          <circle cx="115" cy="85" r="78" fill="var(--ev-panel)" stroke="var(--ev-accent)" strokeWidth="2" strokeDasharray="6 6" />
          <circle cx="115" cy="85" r="40" fill="var(--ev-panel)" stroke="var(--ev-line)" />
          <circle cx="115" cy="85" r="9" fill="var(--ev-ink)" />
          <text x="115" y="114" textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--ev-ink)">{t('circle_you')}</text>
          <text x="115" y="-2" textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--ev-accent)">{t('circle_miles')}</text>
        </svg>
        <p className="mt-2 text-[16px] text-(--ev-ink-85)"><strong>{sentTo}</strong></p>
        <button type="button" onClick={() => { forgetAsk(); setPhase('form'); setSentTo(null) }} className="mt-1 min-h-[44px] text-[16px] font-semibold text-(--ev-accent) underline">
          {t('other_email')}
        </button>
      </div>
    )
  } else if (phase === 'sent') {
    card = (
      <div>
        <MailCheck className="h-8 w-8 text-(--ev-accent)" aria-hidden />
        <h2 className="mt-3 font-display text-[24px] font-extrabold">{t('sent_title')}</h2>
        <p className="mt-2 text-[17px] leading-relaxed text-(--ev-ink-85)">{sentBefore}<strong>{sentTo}</strong>{sentAfter}</p>
        <p className="mt-2 text-[16px] leading-relaxed text-(--ev-ink-85)">{tt('signin.look_for')}</p>
        {resent === 'done' || resent === 'rate' ? (
          <p className="mt-3 text-[16px] font-semibold" role="status">{resent === 'done' ? tt('signin.resent') : t('rate')}</p>
        ) : null}
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1">
          {sentTo && sentAsk ? (
            <Button variant="secondary" busy={resent === 'busy'} onClick={() => void resend(sentTo, sentAsk, 'sent')}>{tt('signin.resend')}</Button>
          ) : null}
          <button type="button" onClick={() => { setPhase('form'); setSentTo(null); setSentAsk(null) }} className="min-h-[44px] text-[16px] font-semibold text-(--ev-accent) underline">
            {t('other_email')}
          </button>
        </div>
      </div>
    )
  } else if (phase === 'form' && retry) {
    const [before, after = ''] = t('expired_saved').split('{email}')
    card = (
      <div>
        <MailCheck className="h-8 w-8 text-(--ev-accent)" aria-hidden />
        <p className="mt-3 text-[17px] leading-relaxed text-(--ev-ink-85)">{before}<strong>{retry.email}</strong>{after}</p>
        {notice ? <div className="mt-3"><Notice tone="warn">{notice}</Notice></div> : null}
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1">
          <Button variant="primary" busy={resent === 'busy'} onClick={() => void resend(retry.email, retry.id, 'expired')}>{t('new_link')}</Button>
          <button type="button" onClick={() => { forgetAsk(); setRetry(null) }} className="min-h-[44px] text-[16px] font-semibold text-(--ev-accent) underline">
            {t('other_email')}
          </button>
        </div>
      </div>
    )
  } else if (phase === 'done') {
    card = matches > 0 ? (
      <div>
        <CheckCircle2 className="h-8 w-8 text-(--ev-accent)" aria-hidden />
        <h2 className="mt-3 font-display text-[24px] font-extrabold">{matches === 1 ? t('found_one') : t('found_many', { count: matches })}</h2>
        <p className="mt-2 text-[17px] leading-relaxed text-(--ev-ink-85)">{t('found_body')}</p>
        <Link href={withLang('/together/matches', locale)} className="mt-4 inline-flex min-h-[48px] items-center rounded-full bg-(--ev-accent) px-6 text-[17px] font-bold text-white">
          {t('see_matches')}
        </Link>
      </div>
    ) : (
      <div>
        <CheckCircle2 className="h-8 w-8 text-(--ev-accent)" aria-hidden />
        <h2 className="mt-3 font-display text-[24px] font-extrabold">{t('waiting_title')}</h2>
        <p className="mt-2 text-[17px] leading-relaxed text-(--ev-ink-85)">{t('waiting_body')}</p>
        <Link href={withLang('/together', locale)} className="mt-4 inline-flex min-h-[44px] items-center text-[16px] font-semibold text-(--ev-accent) underline">
          {t('see_signup')}
        </Link>
      </div>
    )
  } else {
    card = (
      <form onSubmit={submit} onChange={begin} className="grid gap-5" noValidate>
        <h2 className="font-display text-[22px] font-extrabold">{t('form_title')}</h2>
        {notice ? <Notice tone="warn">{notice}</Notice> : null}
        {/* Who sees what, before anyone types a street (mockup B, Keith 2026-12-17). */}
        <div className="rounded-2xl border border-(--ev-line) bg-(--ev-panel) p-4" aria-label={t('ex_title')}>
          <p className="text-[15px] font-bold">{t('ex_title')}</p>
          <div className="mt-3 flex items-center gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-(--ev-accent) font-display text-[20px] font-extrabold text-white" aria-hidden>D</span>
            <span className="flex-1">
              <span className="block text-[18px] font-bold leading-tight">Dana</span>
              <span className="block text-[15px] text-(--ev-ink-80)">{t('ex_town')}</span>
            </span>
            <span className="text-right">
              <span className="block font-display text-[24px] font-extrabold leading-none text-(--ev-accent)">0.8</span>
              <span className="block text-[14px] text-(--ev-ink-80)">{t('ex_miles')}</span>
            </span>
          </div>
          <p className="mt-2 text-[14px] text-(--ev-ink-80)">{t('ex_note')}</p>
        </div>
        <div data-field="home">
          <Field label={t('home')} hint={t('home_hint')} error={errAt === 'home' ? err : homeLookup === 'failed' ? t('need_home') : null}>
            <AddressAutocomplete
              value={home.address}
              onChange={(a) => { clearError('home'); setHome({ ...EMPTY, address: a }) }}
              onPlaceSelected={(p) => setHome({ address: p.address, lat: p.lat, lng: p.lng, placeId: p.placeId })}
              label={t('home')} hideLabel
              includeAreas
              onLookup={setHomeLookup}
              placeholder={t('home_placeholder')}
            />
          </Field>
        </div>
        <div data-field="when">
          <Field label={t('when')} error={errAt === 'when' ? err : null}>
            <div className="flex flex-wrap gap-2">
              {WHEN.map((w) => (
                <Chip key={w.id} on={when.includes(w.id)} onClick={() => { begin(); clearError('when'); setWhen((v) => (v.includes(w.id) ? v.filter((x) => x !== w.id) : [...v, w.id])) }}>
                  {t(w.key)}
                </Chip>
              ))}
            </div>
          </Field>
        </div>
        {signedInAs ? (
          <p className="text-[16px] text-(--ev-ink-85)">{t('signed_in_as', { email: signedInAs })}</p>
        ) : (
          <div data-field="email">
            <Field label={t('email')} hint={t('email_hint')} htmlFor="start-email" error={errAt === 'email' ? err : null}>
              <Input id="start-email" type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => { clearError('email'); setEmail(e.target.value) }} placeholder="you@example.com" />
            </Field>
          </div>
        )}
        {termsDone ? null : (
          <label data-field="terms" className="flex items-start gap-3 rounded-xl bg-(--ev-panel) p-4 text-[15px] leading-snug">
            <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0" checked={agreed} onChange={(e) => { clearError('terms'); setAgreed(e.target.checked) }} />
            <span>
              {tt('terms')}{' '}
              <a href="/terms" target="_blank" rel="noreferrer" className="font-semibold underline">{tt('terms_link')}</a>
            </span>
          </label>
        )}
        {err && (!errAt || errAt === 'terms') ? <Notice tone="off">{err}</Notice> : null}
        <div className="grid gap-2">
          <Button type="submit" variant="primary" busy={busy || homeLookup === 'pending'}>{t('submit')}</Button>
          <p className="text-[15px] leading-snug text-(--ev-ink-80)">{signedInAs ? t('after_signed_in') : t('after')}</p>
        </div>
      </form>
    )
  }

  return (
    <div className={cx('min-h-[70dvh] bg-(--ev-bg) text-(--ev-ink)', toneClass('light'))}>
      <div className="mx-auto grid w-full max-w-[1040px] grid-cols-1 gap-8 px-4 pb-16 pt-6 sm:px-6 sm:pt-8 md:grid-cols-[1.1fr_1fr] md:items-start md:gap-x-12">
        {/* Phone: the photo, the promise, the form, then what happens next. Wide: promise and steps left, form right. */}
        <div className="grid gap-4 md:col-start-1 md:row-start-1">
          <PhotoBand photo={PHOTOS.gilman} alt={t('photo_alt')} place={t('photo_place')} creditLabel={t('photo_by', { who: PHOTOS.gilman.credit })}
            className="h-[120px] sm:h-[220px] md:h-[260px]" priority sizes="(min-width: 1040px) 560px, 100vw" />
          <h1 className="font-display text-[clamp(30px,4.2vw,44px)] font-extrabold leading-[1.05] text-balance">{t('title')}</h1>
          <p className="text-[clamp(18px,2vw,21px)] font-semibold leading-snug text-(--ev-ink-85)">{t('lead')}</p>
        </div>
        <div ref={cardRef} className="grid scroll-mt-20 content-start gap-6 md:col-start-2 md:row-span-2 md:row-start-1">
          <Card className="shadow-(--ev-shadow)">{card}</Card>
          {/* Nobody within 3 miles yet: what to do meanwhile, the same block as /together (never just "we'll email you"). */}
          {(phase === 'done' && matches === 0) || (phase === 'asked' && near === 0) ? <NextSteps kind="newcomer" ways={['bike']} source="saved" locale={locale} /> : null}
        </div>
        <section aria-labelledby="start-how" className="md:col-start-1 md:row-start-2">
          <h2 id="start-how" className="mb-4 font-display text-[22px] font-extrabold">{t('how')}</h2>
          <ol className="grid gap-3">
            {STEPS.map(({ key, Icon }, i) => (
              <li key={key} className="flex items-center gap-3 text-[17px] font-semibold">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-(--ev-panel) text-(--ev-accent)" aria-hidden>
                  <Icon className="h-5 w-5" />
                </span>
                <span><span className="sr-only">{i + 1}. </span>{t(key)}</span>
              </li>
            ))}
          </ol>
          <PinMap pins={AREAS} title={t('map_title')} caption={t('where')} className="mt-6" width={400} height={400} boxClassName="aspect-square" minZoom={10} />
        </section>
      </div>
    </div>
  )
}
