'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import posthog from 'posthog-js'
import { useTurnstile } from '@/lib/useTurnstile'
import {
  ENJOY_LABEL, TABLING_ROLE, TIME_LABEL, matchSteps,
  type Enjoy, type Step, type TimeAnswer, type VolunteerAnswers,
} from '@/lib/volunteer/steps'

/**
 * The volunteer sign-up, one question per screen. Answers are kept for the
 * visit (sessionStorage) so a reload or a switched tab loses nothing. The
 * steps shown come from lib/volunteer/steps.ts, the same rules /api/volunteer
 * uses to tell Keith who needs a follow-up.
 */

const HEAD = '[font-family:var(--font-overpass),Trebuchet_MS,sans-serif] font-extrabold text-navy'
const BTN = 'inline-flex min-h-[52px] items-center justify-center rounded-full bg-[#2D6A4F] px-7 text-[17px] font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60'
const BTN_LINE = 'inline-flex min-h-[48px] items-center justify-center rounded-full border-[1.5px] border-[#2D6A4F] bg-white px-5 text-[16px] font-bold text-[#2D6A4F] hover:bg-[#EEF5F0]'
const BTN_BACK = 'inline-flex min-h-[52px] items-center justify-center rounded-full border-[1.5px] border-navy/25 bg-white px-6 text-[16px] text-navy hover:border-navy/50'
const INPUT = 'block min-h-[52px] w-full rounded-[12px] border-[1.5px] border-navy/25 bg-white px-4 text-[17px] text-navy placeholder:text-navy/60 focus:border-[#2D6A4F] focus:outline-none'
const CHIP = 'rounded-full bg-[#EEF5F0] px-3 py-1 text-[14px] font-bold text-[#2D6A4F]'
const DRAFT_KEY = 'gsi_volunteer_draft'
/** The results, kept for the visit so Back from a step's page shows them again (gate 2026-12-11). */
const DONE_KEY = 'gsi_volunteer_done'

const LANGUAGES = ['English', 'Español', 'Português', '中文', 'Kreyòl ayisyen', 'Tiếng Việt']
const ENJOYS: Enjoy[] = ['talking', 'organizing', 'together', 'behind']
const TIMES: { id: TimeAnswer; sub: string; share: number }[] = [
  { id: 'minutes', sub: 'Now and then, from your phone', share: 0.1 },
  { id: 'once', sub: 'One walk, ride or meeting', share: 0.4 },
  { id: 'monthly', sub: 'Something regular, when it suits you', share: 0.75 },
]
const QUESTIONS = 5

function track(event: `volunteer_${string}`, props?: Record<string, unknown>) {
  try { posthog.capture(event, { surface: 'web', ...props }) } catch { /* analytics never blocks */ }
}

type Draft = { step: number; answers: VolunteerAnswers; kids: boolean | null; otherLang: string; name: string; email: string; newsletter: boolean }
const EMPTY: Draft = {
  step: 0,
  answers: { liveTown: '', workTown: '', school: '', time: null, enjoy: [], languages: ['English'] },
  kids: null,
  otherLang: '',
  name: '',
  email: '',
  newsletter: false,
}

export default function VolunteerSignup() {
  const [d, setD] = useState<Draft>(EMPTY)
  const [loaded, setLoaded] = useState(false)
  const [honeypot, setHoneypot] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [steps, setSteps] = useState<Step[] | null>(null)
  const { boxRef, prime, token } = useTurnstile()
  // Once the box is ticked, the "check the box" line has done its job.
  useEffect(() => {
    const clear = () => setError((e) => (e === CHECK_FIRST ? PRESS_AGAIN : e))
    document.addEventListener('turnstile-solved', clear)
    return () => document.removeEventListener('turnstile-solved', clear)
  }, [])
  const headRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    try {
      const done = sessionStorage.getItem(DONE_KEY)
      const raw = sessionStorage.getItem(DRAFT_KEY)
      // Restored after hydration on purpose: the server renders the empty form.
      if (done) {
        const saved = JSON.parse(done) as { d: Draft; steps: Step[] }
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setD({ ...EMPTY, ...saved.d })
        setSteps(saved.steps)
      } else if (raw) setD({ ...EMPTY, ...JSON.parse(raw) })
    } catch { /* storage blocked: start fresh */ }
    setLoaded(true)
  }, [])
  useEffect(() => {
    if (!loaded) return
    try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify(d)) } catch { /* storage blocked */ }
  }, [d, loaded])

  const a = d.answers
  const set = (patch: Partial<VolunteerAnswers>) => {
    setError('')
    setD((x) => ({ ...x, answers: { ...x.answers, ...patch } }))
  }
  const go = (step: number) => {
    setError('')
    setD((x) => ({ ...x, step }))
    track('volunteer_step', { step })
    requestAnimationFrame(() => {
      headRef.current?.focus({ preventScroll: true })
      window.scrollTo({ top: 0 })
    })
  }

  const canNext = [
    !!a.liveTown.trim(),
    d.kids === false || (d.kids === true && !!a.school.trim()),
    !!a.time,
    a.enjoy.length > 0,
    a.languages.length > 0 || !!d.otherLang.trim(),
  ][d.step] ?? true

  function languages() {
    return [...a.languages, ...(d.otherLang.trim() ? [d.otherLang.trim()] : [])]
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (!d.name.trim()) return setError('Enter your name.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())) return setError('Enter your email address.')
    setSubmitting(true)
    const answers: VolunteerAnswers = { ...a, school: d.kids ? a.school : '', languages: languages() }
    // Cloudflare's check gives no answer while it waits for a click: say so, beside the button, instead of sending
    // something the server will refuse.
    const turnstile = await token({ early: true })
    if (!turnstile) {
      setSubmitting(false)
      return setError(CHECK_FIRST)
    }
    try {
      const res = await fetch('/api/volunteer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: d.name.trim(),
          email: d.email.trim(),
          answers,
          newsletter: d.newsletter,
          website: honeypot || undefined,
          turnstile,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.error || 'That didn’t go through. Try again, or email info@gogreenstreets.org.')
        setSubmitting(false)
        return
      }
      const matched = matchSteps(answers)
      setSteps(matched)
      track('volunteer_signed_up', { steps: matched.map((s) => s.id), time: answers.time })
      try {
        sessionStorage.setItem(DONE_KEY, JSON.stringify({ d: { ...d, answers }, steps: matched }))
        sessionStorage.removeItem(DRAFT_KEY)
      } catch { /* storage blocked */ }
      requestAnimationFrame(() => { headRef.current?.focus(); window.scrollTo({ top: 0 }) })
    } catch {
      setError('That didn’t go through. Try again, or email info@gogreenstreets.org.')
    }
    setSubmitting(false)
  }

  if (steps) {
    return (
      <>
      <Shell map={false}>
        <Results
          headRef={headRef}
          steps={steps}
          d={{ ...d, answers: { ...a, school: d.kids ? a.school : '', languages: languages() } }}
          token={token}
          boxRef={boxRef}
          onRestart={() => {
            try { sessionStorage.removeItem(DONE_KEY) } catch { /* storage blocked */ }
            setSteps(null)
            setD(EMPTY)
            go(0)
          }}
        />
      </Shell>
      </>
    )
  }

  const onLast = d.step >= QUESTIONS

  return (
    <>
    <Shell>
      {d.step === 0 && <Welcome />}

      <div className="mb-6" aria-hidden="true">
        <div className="flex gap-1.5">
          {Array.from({ length: QUESTIONS }, (_, i) => (
            <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= Math.min(d.step, QUESTIONS - 1) ? 'bg-[#2D6A4F]' : 'bg-navy/10'}`} />
          ))}
        </div>
        <p className="mt-2 text-[14px] text-navy/80">{onLast ? 'Last step' : `${d.step + 1} of ${QUESTIONS}`}</p>
      </div>

      {d.step === 0 && (
        <Question headRef={headRef} title="Where do you live and work?" level={2}>
          <label className="grid gap-1.5 text-[15px] font-semibold text-navy">
            Town you live in
            <input className={INPUT} value={a.liveTown} onChange={(e) => set({ liveTown: e.target.value })} autoComplete="address-level2" />
          </label>
          <label className="grid gap-1.5 text-[15px] font-semibold text-navy">
            Town you work in
            <input className={INPUT} value={a.workTown} onChange={(e) => set({ workTown: e.target.value })} />
            <span className="text-[14px] font-normal text-navy/80">We’ll suggest a team challenge you could start there. Leave it blank if you work from home.</span>
          </label>
        </Question>
      )}

      {d.step === 1 && (
        <Question headRef={headRef} title="Do you have kids in a local school?">
          <div className="grid grid-cols-2 gap-3" role="group" aria-label="Kids in a local school">
            <Choice on={d.kids === true} onClick={() => setD((x) => ({ ...x, kids: true }))}>Yes</Choice>
            <Choice on={d.kids === false} onClick={() => setD((x) => ({ ...x, kids: false }))}>No</Choice>
          </div>
          {d.kids && (
            <label className="grid gap-1.5 text-[15px] font-semibold text-navy">
              Which school?
              <input className={INPUT} value={a.school} onChange={(e) => set({ school: e.target.value })} placeholder="School name" autoFocus />
              <span className="text-[14px] font-normal text-navy/80">We’ll suggest a walking route near it.</span>
            </label>
          )}
        </Question>
      )}

      {d.step === 2 && (
        <Question headRef={headRef} title="How much time do you have?" sub="We’ll start you with something that fits.">
          <div className="grid gap-3" role="radiogroup" aria-label="Time you have">
            {TIMES.map((t) => (
              <Choice key={t.id} on={a.time === t.id} onClick={() => set({ time: t.id })} role="radio">
                <span className="flex items-center gap-4">
                  <Dial share={t.share} on={a.time === t.id} />
                  <span className="grid text-left">
                    <strong className="text-[17px]">{TIME_LABEL[t.id]}</strong>
                    <span className="text-[15px] font-normal text-navy/80">{t.sub}</span>
                  </span>
                </span>
              </Choice>
            ))}
          </div>
        </Question>
      )}

      {d.step === 3 && (
        <Question headRef={headRef} title="What do you enjoy?" sub="Pick any.">
          <div className="grid grid-cols-2 gap-3" role="group" aria-label="What you enjoy">
            {ENJOYS.map((id) => (
              <Choice
                key={id}
                on={a.enjoy.includes(id)}
                pressed
                onClick={() => set({ enjoy: a.enjoy.includes(id) ? a.enjoy.filter((x) => x !== id) : [...a.enjoy, id] })}
              >
                <span className="grid justify-items-center gap-2 py-1 text-center">
                  <EnjoyIcon id={id} />
                  <span className="text-[16px]">{ENJOY_LABEL[id]}</span>
                </span>
              </Choice>
            ))}
          </div>
        </Question>
      )}

      {d.step === 4 && (
        <Question headRef={headRef} title="Which languages do you speak?" sub="Pick any.">
          <div className="flex flex-wrap gap-2.5" role="group" aria-label="Languages">
            {LANGUAGES.map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={a.languages.includes(l)}
                onClick={() => set({ languages: a.languages.includes(l) ? a.languages.filter((x) => x !== l) : [...a.languages, l] })}
                className={`min-h-[48px] rounded-full px-5 text-[16px] text-navy ${a.languages.includes(l) ? 'border-2 border-[#2D6A4F] bg-[#DCEBE1] font-bold' : 'border-[1.5px] border-navy/25 bg-white'}`}
              >
                {l}
              </button>
            ))}
          </div>
          <label className="grid gap-1.5 text-[15px] font-semibold text-navy">
            Another language
            <input className={INPUT} value={d.otherLang} onChange={(e) => setD((x) => ({ ...x, otherLang: e.target.value }))} />
          </label>
        </Question>
      )}

      {!onLast && error && <p role="alert" className="mt-5 text-[15px] font-semibold text-[#B42318]">{error}</p>}

      {onLast ? (
        <form onSubmit={submit} onFocus={prime} noValidate>
          <Question headRef={headRef} title="How do we reach you?" sub="We’ll email you only about these ways to help.">
            <div className="absolute -left-[9999px]" aria-hidden="true">
              <input type="text" name="website" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
            </div>
            <label className="grid gap-1.5 text-[15px] font-semibold text-navy">
              Your name
              <input className={INPUT} value={d.name} onChange={(e) => setD((x) => ({ ...x, name: e.target.value }))} autoComplete="name" required />
            </label>
            <label className="grid gap-1.5 text-[15px] font-semibold text-navy">
              Email
              <input className={INPUT} type="email" value={d.email} onChange={(e) => setD((x) => ({ ...x, email: e.target.value }))} autoComplete="email" required />
            </label>
            <label className="flex min-h-[44px] items-center gap-3 text-[16px] text-navy">
              <input type="checkbox" checked={d.newsletter} onChange={(e) => setD((x) => ({ ...x, newsletter: e.target.checked }))} className="h-5 w-5 shrink-0 accent-[#2D6A4F]" />
              Also send me the Green Streets newsletter
            </label>
          </Question>
          <Nav onBack={() => go(QUESTIONS - 1)}>
            <button type="submit" className={`${BTN} flex-1`} disabled={submitting}>{submitting ? 'Sending…' : 'Show me ways to help'}</button>
          </Nav>
          {/* Cloudflare's person check: invisible unless it needs a click, then it shows right under the button. */}
          <div ref={boxRef} className="mt-3" />
          {error && <p role="alert" className={`mt-3 text-[15px] font-semibold ${error === PRESS_AGAIN ? 'text-[#2D6A4F]' : 'text-[#B42318]'}`}>{error}</p>}
        </form>
      ) : (
        <Nav onBack={d.step > 0 ? () => go(d.step - 1) : undefined}>
          <button type="button" className={`${BTN} flex-1`} onClick={() => (canNext ? go(d.step + 1) : setError(NEED[d.step] ?? ''))}>Next</button>
        </Nav>
      )}
    </Shell>
    </>
  )
}

/* ── Layout pieces ── */

function Shell({ children, map = true }: { children: ReactNode; map?: boolean }) {
  return (
    <div className="mx-auto grid w-full max-w-[1120px] gap-12 px-5 pb-14 pt-8 md:pt-12 lg:grid-cols-[minmax(0,560px)_minmax(0,1fr)] lg:px-8">
      <div className="min-w-0">{children}</div>
      {map && <RouteMap className="hidden content-start lg:sticky lg:top-24 lg:grid lg:self-start" />}
    </div>
  )
}

/** Said once the box is ticked, in place of CHECK_FIRST. */
const PRESS_AGAIN = 'Done. Now press the button again.'

/** Said beside the button when Cloudflare's check is waiting for a click. */
const CHECK_FIRST = 'Check the “Verify you are human” box, then press again. If you don’t see it, email info@gogreenstreets.org.'

/** What each question still needs, said when Next is pressed too early. */
const NEED = [
  'Enter the town you live in.',
  'Choose Yes or No, and name the school if Yes.',
  'Choose how much time you have.',
  'Choose at least one.',
  'Choose a language, or type one in.',
]

/** The welcome on question 1: what this is, and the kinds of help, in pictures (gate 2026-12-11). */
const MAP = {
  src: '/images/volunteer/school-route-medford.jpg',
  alt: 'A walking route on a map, from Medford Square to Roberts Elementary, 18 minutes',
}

/** One real picture, large: a walking route to a school, drawn by our route planner (gate 2026-12-12). */
function RouteMap({ className = '' }: { className?: string }) {
  return (
    <figure className={`m-0 grid gap-2 ${className}`}>
      <div className="relative aspect-[16/9] overflow-hidden rounded-[18px] border border-navy/10 bg-[#EEF5F0] lg:aspect-[4/3]">
        <Image src={MAP.src} alt={MAP.alt} fill priority sizes="(min-width: 1024px) 480px, 100vw" className="object-cover" />
        <span className="absolute left-3 top-3 max-w-[68%] rounded-full bg-white/95 px-3 py-1 text-[14px] font-bold text-navy shadow-sm">
          Medford Square to Roberts Elementary · 18 min walk
        </span>
      </div>
      <figcaption className="text-[14px] text-navy/80">
        A school route a volunteer could walk and check. Map © OpenStreetMap contributors © CARTO
      </figcaption>
    </figure>
  )
}

/** The welcome on question 1: what this is, and (on phones) the route map. */
function Welcome() {
  return (
    <div className="mb-8">
      <h1 className={`${HEAD} text-[clamp(32px,5.5vw,46px)] leading-[1.05]`}>Volunteer with Green Streets</h1>
      <p className="mt-3 text-[18px] leading-snug text-navy/85">
        We&apos;re a Massachusetts nonprofit helping people try walking, biking and the T. Answer five quick questions
        and leave your email to see the ways to help that fit you.
      </p>
      <RouteMap className="mt-5 lg:hidden" />
    </div>
  )
}

function Question({ title, sub, children, headRef, level = 1 }: { title: string; sub?: string; children: ReactNode; headRef: React.RefObject<HTMLHeadingElement | null>; level?: 1 | 2 }) {
  const H = level === 1 ? 'h1' : 'h2'
  return (
    <div className="grid gap-5">
      <div className="grid gap-2">
        <H ref={headRef} tabIndex={-1} className={`${HEAD} ${level === 1 ? 'text-[clamp(28px,5vw,38px)]' : 'text-[clamp(26px,4.5vw,32px)]'} leading-[1.08] outline-none`}>{title}</H>
        {sub && <p className="text-[17px] text-navy/85">{sub}</p>}
      </div>
      {children}
    </div>
  )
}

function Nav({ onBack, children }: { onBack?: () => void; children: ReactNode }) {
  return (
    <div className="mt-8 flex gap-3 border-t border-navy/10 pt-5">
      {onBack && <button type="button" className={BTN_BACK} onClick={onBack}>Back</button>}
      {children}
    </div>
  )
}

function Choice({ on, onClick, children, role, pressed }: { on: boolean; onClick: () => void; children: ReactNode; role?: 'radio'; pressed?: boolean }) {
  return (
    <button
      type="button"
      role={role}
      aria-checked={role === 'radio' ? on : undefined}
      aria-pressed={pressed || !role ? on : undefined}
      onClick={onClick}
      className={`relative min-h-[60px] rounded-[14px] p-4 pr-11 text-left text-[17px] text-navy transition-colors ${on ? 'border-2 border-[#2D6A4F] bg-[#DCEBE1] font-bold' : 'border-2 border-navy/15 bg-white hover:border-navy/35'}`}
    >
      {children}
      {on && (
        <span className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-[#2D6A4F]" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </span>
      )}
    </button>
  )
}

/** A small ring filled to the share of time each answer means. */
function Dial({ share, on }: { share: number; on: boolean }) {
  const c = 2 * Math.PI * 17
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true" className="shrink-0">
      <circle cx="20" cy="20" r="17" fill="none" stroke={on ? '#D3E4D9' : '#E6E8EE'} strokeWidth="5" />
      <circle cx="20" cy="20" r="17" fill="none" stroke="#2D6A4F" strokeWidth="5" strokeDasharray={`${c * share} ${c}`} transform="rotate(-90 20 20)" />
    </svg>
  )
}

function EnjoyIcon({ id }: { id: Enjoy }) {
  const s = { fill: 'none', stroke: '#2D6A4F', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  return (
    <svg width="32" height="32" viewBox="0 0 24 24" aria-hidden="true">
      {id === 'talking' && <path {...s} d="M4 5h12v8H9l-4 3v-3H4z M18 9h2v8h-1v3l-3-3h-5" />}
      {id === 'organizing' && <path {...s} d="M4 6h16M4 12h10M4 18h7M16 16l2 2 4-5" />}
      {id === 'together' && <><circle {...s} cx="6" cy="16" r="3.5" /><circle {...s} cx="18" cy="16" r="3.5" /><path {...s} d="M6 16l4-7h5l3 7M10 9l2 7" /></>}
      {id === 'behind' && <><rect {...s} x="4" y="5" width="16" height="11" rx="1.5" /><path {...s} d="M9 20h6M12 16v4" /></>}
    </svg>
  )
}

/* ── Results ── */

type Card = { time: string; title: string; line: string; extra?: string; href?: string; action?: string; note?: string }

function cardFor(step: Step, a: VolunteerAnswers): Card {
  const town = a.liveTown.trim() || 'your town'
  switch (step.id) {
    case 'moments':
      return { time: '5 minutes', title: 'Help a friend who’s moving or starting a new job', line: 'Show them every way to get there: walking, biking, the T. We have free maps and planners to send.', href: '/get-involved/tools', action: 'See what to send' }
    case 'together':
      return { time: '1–2 hours, once', title: 'Go along on someone’s first trip', line: 'Walk, bike or ride the T with a neighbor trying it for the first time. We introduce you through Shift Together, our free buddy program.', href: '/together?kind=guide', action: 'See how it works' }
    case 'team-challenge':
      return { time: '15 minutes', title: 'Start a team challenge at work', line: 'Set up a walking, biking and transit challenge for your team.', href: '/shift/employers/challenge', action: 'Set it up' }
    case 'safe-route':
      return { time: 'One Saturday morning', extra: 'Background check first', title: `Walk and check the route to ${a.school.trim()}`, line: 'Walk the streets kids use, with another volunteer, and note what needs fixing. We turn your notes into a route guide for families.', note: 'We’ll email you to pick a Saturday, and send the state’s background check form (CORI) for anyone working near kids.' }
    case 'walk-audit':
      return { time: 'About an hour', title: `Join a walk audit in ${town}`, line: 'Walk a few blocks with neighbors and rate each one on your phone.', href: '/walk-audits', action: 'See upcoming walks' }
    case 'stories':
      return { time: 'One event', title: 'Collect stories for What Moves Us', line: 'Ask people how they got started, and record what they say.', note: 'We’ll email you before the next event.' }
  }
}

/** The line under the results heading, true for whatever steps came back (gate 2026-12-12). */
function introFor(steps: Step[], a: VolunteerAnswers): string {
  if (steps.length === 1) return 'It takes a few minutes, whenever it comes up.'
  if (steps[0].id === 'safe-route' && a.time === 'minutes') return 'You named a school, so the school walk comes first. The next ones take minutes.'
  return 'The first fits your answers best. Pick any one to start.'
}

function Results({
  steps, d, token, boxRef, headRef, onRestart,
}: {
  steps: Step[]
  d: Draft
  token: (opts?: { early?: boolean }) => Promise<string>
  boxRef: React.RefObject<HTMLDivElement | null>
  onRestart: () => void
  headRef: React.RefObject<HTMLHeadingElement | null>
}) {
  // Results only render in the browser (after the restore effect), so reading storage here is safe.
  const saved = (() => {
    try { return JSON.parse(sessionStorage.getItem(DONE_KEY) || '{}') as { table?: 'done'; trainingPath?: string | null } } catch { return {} }
  })()
  const [table, setTable] = useState<'idle' | 'sending' | 'done' | 'error'>(saved.table ?? 'idle')
  const [tableError, setTableError] = useState('')
  useEffect(() => {
    // Ticking the box is the retry, so the earlier failure line goes.
    const clear = () => {
      setTableError((e) => (e ? PRESS_AGAIN : e))
      setTable((t) => (t === 'error' ? 'idle' : t))
    }
    document.addEventListener('turnstile-solved', clear)
    return () => document.removeEventListener('turnstile-solved', clear)
  }, [])
  const [trainingPath, setTrainingPath] = useState<string | null>(saved.trainingPath ?? null)
  const first = d.name.trim().split(/\s+/)[0]

  async function askToTable() {
    setTable('sending')
    setTableError('')
    const turnstile = await token({ early: true })
    if (!turnstile) {
      setTableError(CHECK_FIRST)
      return setTable('error')
    }
    try {
      const res = await fetch('/api/volunteer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: d.name.trim(), email: d.email.trim(), answers: d.answers, roles: [TABLING_ROLE], turnstile }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setTableError(typeof data.error === 'string' ? data.error : '')
        return setTable('error')
      }
      const path = typeof data.trainingPath === 'string' ? data.trainingPath : null
      setTrainingPath(path)
      setTable('done')
      try {
        const cur = JSON.parse(sessionStorage.getItem(DONE_KEY) || '{}')
        sessionStorage.setItem(DONE_KEY, JSON.stringify({ ...cur, table: 'done', trainingPath: path }))
      } catch { /* storage blocked */ }
      track('volunteer_tabling_asked')
    } catch {
      setTable('error')
    }
  }

  return (
    <div>
      <h1 ref={headRef} tabIndex={-1} className={`${HEAD} text-[clamp(28px,5vw,40px)] leading-[1.08] outline-none`}>
        {first ? `Ways you can help, ${first}` : 'Ways you can help'}
      </h1>
      <p className="mt-3 text-[17px] text-navy/85">{introFor(steps, d.answers)}</p>

      <ol className="mt-8 grid list-none p-0">
        {steps.map((s, i) => {
          const c = cardFor(s, d.answers)
          return (
            <li key={s.id} className="flex gap-4">
              <div className="flex flex-col items-center" aria-hidden="true">
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[16px] font-bold ${i === 0 ? 'bg-[#2D6A4F] text-white' : 'border-2 border-[#2D6A4F] text-[#2D6A4F]'}`}>{i + 1}</span>
                <span className="w-[3px] flex-1 bg-[#D3E4D9]" />
              </div>
              <div className="grid flex-1 content-start gap-2 pb-8">
                <div className="flex flex-wrap gap-2">
                  <span className={CHIP}>{c.time}</span>
                  {c.extra && <span className="rounded-full bg-[#FFF1D6] px-3 py-1 text-[14px] font-bold text-[#7A4B00]">{c.extra}</span>}
                </div>
                <h2 className={`${HEAD} text-[21px] leading-tight`}>{c.title}</h2>
                <p className="text-[16px] leading-snug text-navy/85">{c.line}</p>
                {c.href && c.action && (
                  <Link href={c.href} className={i === 0 ? `${BTN} justify-self-start !min-h-[48px] !text-[16px]` : `${BTN_LINE} justify-self-start`} onClick={() => track('volunteer_step_opened', { step: s.id })}>
                    {c.action}
                  </Link>
                )}
                {c.note && <p className="text-[15px] font-semibold text-[#2D6A4F]">{c.note}</p>}
              </div>
            </li>
          )
        })}
        <li className="flex gap-4">
          <div className="flex flex-col items-center" aria-hidden="true">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-dashed border-[#9DB8A6] bg-cream">
              <svg width="16" height="16" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" fill="none" stroke="#2D6A4F" strokeWidth="2.5" strokeLinecap="round" /></svg>
            </span>
          </div>
          <div className="grid flex-1 gap-2 rounded-[16px] bg-cream p-5">
            <p className="text-[15px] text-navy/80">If you’d like to do more</p>
            <div className="flex flex-wrap gap-2"><span className={CHIP}>2–4 hours a month</span></div>
            <h2 className={`${HEAD} text-[21px] leading-tight`}>Staff our table at a market or event</h2>
            <p className="text-[16px] leading-snug text-navy/85">At farmers markets and town events. Your first time is with Keith Anderson, our executive director.</p>
            {table === 'done' ? (
              trainingPath ? (
                <div className="grid gap-2">
                  <p className="text-[16px] font-semibold text-navy">Your training is ready. It takes about 15 minutes.</p>
                  <Link href={trainingPath} className={`${BTN} justify-self-start !min-h-[48px] !text-[16px]`}>Start your training</Link>
                </div>
              ) : (
                <p className="text-[16px] font-semibold text-[#2D6A4F]">Thanks. Keith will email you to plan your first outing.</p>
              )
            ) : (
              <button type="button" onClick={askToTable} disabled={table === 'sending'} className={`${BTN_LINE} justify-self-start`}>
                {table === 'sending' ? 'Sending…' : 'I’d like to table'}
              </button>
            )}
            {table !== 'done' && <div ref={boxRef} />}
            {table === 'error' && <p role="alert" className="text-[15px] text-[#B42318]">{tableError || 'That didn’t go through. Try again, or email info@gogreenstreets.org.'}</p>}
            {table === 'idle' && tableError === PRESS_AGAIN && <p role="status" className="text-[15px] font-semibold text-[#2D6A4F]">{PRESS_AGAIN}</p>}
          </div>
        </li>
      </ol>
      {!steps.some((s) => s.id === 'walk-audit') && (
        <p className="mt-6 text-[16px] leading-snug text-navy/85">
          Also: walk a street with neighbors for about an hour and tell the city what needs fixing.{' '}
          <Link href="/walk-audits" className="font-semibold text-[#2D6A4F] underline underline-offset-2" onClick={() => track('volunteer_step_opened', { step: 'walk-audit-line' })}>
            See walk audits
          </Link>
        </p>
      )}
      <p className="mt-4 text-[15px] text-navy/80">
        Not you, or want to change an answer?{' '}
        <button type="button" onClick={onRestart} className="font-semibold text-[#2D6A4F] underline underline-offset-2">Start over</button>
      </p>
    </div>
  )
}
