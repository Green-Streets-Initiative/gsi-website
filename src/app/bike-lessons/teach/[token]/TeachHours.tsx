'use client'

import { useEffect, useState } from 'react'
import WeekGrid from '../../WeekGrid'
import PayDetails from '../../PayDetails'
import { etDay, lengthLabel, monthDay, money, shortDay, type Pay } from '../../pay-words'
import ReleaseText, { useLessonTerms, type Terms } from '../../ReleaseText'

/*
 * An instructor's usual teaching times (Shift 01750). Set once, from their
 * reply to Green Streets; they change them here only if they want to (Keith
 * 2026-11-12: no weekly posting). We ask them only about people free at these
 * times. Pausing stops new asks without losing the times.
 *
 * With pay on (Shift 01940) the page also holds how we pay them and their
 * lessons: what each paid, or when it will be paid. #pay is where the
 * "Choose how to get paid" email lands.
 *
 * Their League Cycling Instructor number, when their League membership runs
 * out, and the instructor terms (Shift 01954): at the top until they're in,
 * then one line at the bottom they can change.
 */

type Teacher = { name: string; org: string | null; hello: string; area: string; hours: string[]; calls_first: boolean; paused: boolean; active: boolean }

const LINK = 'font-bold text-forest underline underline-offset-4 hover:opacity-80'
const CARD = 'rounded-[22px] bg-white p-6 sm:p-7'
const HEAD = '[font-family:var(--font-overpass),Trebuchet_MS,sans-serif] font-extrabold leading-tight text-navy'

async function call(body: Record<string, unknown>) {
  const res = await fetch('/api/free-lesson', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => null)
  if (!data || (!data.ok && data.state !== 'not_found')) throw new Error('failed')
  return data as Loaded
}

type Lesson = {
  first: string
  token: string | null
  day: string | null
  minutes: number | null
  no_show?: boolean
  amount: number | null
  due_on: string | null
  paid_at: string | null
}
type Cert = { number: string | null; expires_on: string | null; agreed: boolean; agreed_at: string | null; terms: Terms | null }
type Loaded = { ok: boolean; teacher?: Teacher; cert?: Cert; pay?: Pay | null; email?: string | null; lessons?: Lesson[] }

const FIELD =
  'min-h-[48px] w-full rounded-xl border border-navy/15 bg-white px-4 py-3 text-[1rem] text-navy outline-none transition-colors focus:border-forest'
const todayET = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' })

/** Their League number, membership date and the terms: the form until it's done, then one line. */
function CertCard({ token, cert, onSaved }: { token: string; cert: Cert; onSaved: (d: Loaded) => void }) {
  const draft = useLessonTerms().teacher
  // The terms in force; on a ?terms=draft preview, the wording waiting for approval.
  const terms = cert.terms ?? draft
  const done = !!cert.number && !!cert.expires_on && cert.expires_on >= todayET() && (cert.agreed || !cert.terms)
  const [open, setOpen] = useState(!done)
  const [number, setNumber] = useState(cert.number ?? '')
  const [until, setUntil] = useState(cert.expires_on ?? '')
  const [agree, setAgree] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function save() {
    if (!/^[A-Za-z0-9-]{2,20}$/.test(number.replace(/\s+/g, ''))) return setError('Type your League Cycling Instructor number.')
    if (!until || until < todayET()) return setError('Pick the date your League membership runs out.')
    if (terms && !agree) return setError('Tick the box to agree to the terms.')
    setSaving(true)
    setError('')
    try {
      const res = await fetch('/api/free-lesson', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'teacher_cert', token, lci_number: number, lci_expires_on: until, terms: terms?.id ?? null }),
      })
      const d = await res.json().catch(() => null)
      if (res.status === 400) {
        setError(
          d?.error === 'number'
            ? 'Type your League Cycling Instructor number.'
            : d?.error === 'expires'
              ? 'Pick the date your League membership runs out.'
              : 'Tick the box to agree to the terms.',
        )
      } else if (d?.teacher) {
        onSaved(d)
        setOpen(false)
      } else setError('That didn’t save. Please try again.')
    } catch {
      setError('That didn’t save. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  if (!open) {
    return (
      <div className={`${CARD} flex items-start justify-between gap-4`}>
        <p className="text-[1.0625rem] leading-relaxed text-navy">
          <b>League Cycling Instructor {cert.number}</b>
          <span className="block text-[0.9375rem] text-navy/80">
            Membership good through {cert.expires_on ? monthDay(cert.expires_on) + ', ' + cert.expires_on.slice(0, 4) : ''}
            {cert.agreed && cert.agreed_at ? ` · Terms agreed ${monthDay(etDay(cert.agreed_at))}` : ''}
          </span>
        </p>
        <button type="button" onClick={() => setOpen(true)} className={`${LINK} min-h-[44px] shrink-0 text-[0.9375rem]`}>
          Change
        </button>
      </div>
    )
  }

  return (
    <div className={CARD}>
      <h2 className={`${HEAD} text-[1.5rem]`}>Your League certification</h2>
      <p className="mt-2 text-[1.0625rem] leading-relaxed text-navy">
        Add your League Cycling Instructor number and the date your League membership runs out.
      </p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-[0.9375rem] font-semibold text-navy">League Cycling Instructor number</span>
          <input
            type="text"
            value={number}
            onChange={(e) => {
              setNumber(e.target.value)
              setError('')
            }}
            inputMode="text"
            autoComplete="off"
            maxLength={20}
            className={FIELD}
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-[0.9375rem] font-semibold text-navy">League membership good through</span>
          <input
            type="date"
            value={until}
            min={todayET()}
            onChange={(e) => {
              setUntil(e.target.value)
              setError('')
            }}
            className={FIELD}
          />
        </label>
      </div>
      {terms && (
        <>
          <div className="mt-5">
            <ReleaseText terms={terms} titled />
          </div>
          <label className="mt-4 flex min-h-[48px] cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={agree}
              onChange={(e) => {
                setAgree(e.target.checked)
                setError('')
              }}
              className="mt-0.5 h-5 w-5 shrink-0 accent-forest"
            />
            <span className="text-[1.0625rem] font-semibold leading-snug text-navy">I agree to these terms.</span>
          </label>
        </>
      )}
      <button
        type="button"
        onClick={save}
        disabled={saving}
        className="mt-5 flex min-h-[56px] w-full items-center justify-center rounded-2xl bg-forest px-6 text-[1.0625rem] font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {saving ? 'Saving…' : 'Save'}
      </button>
      <p className="mt-3 min-h-[24px] text-[0.9375rem] font-semibold text-[#B42318]" role="alert">
        {error}
      </p>
    </div>
  )
}

/** Their lessons, newest first: paid, being paid, or waiting on the length. */
function Lessons({ lessons, payday }: { lessons: Lesson[]; payday: string }) {
  return (
    <div className="rounded-[22px] bg-white p-6 sm:p-7">
      <h2 className={`${HEAD} text-[1.375rem]`}>Your lessons</h2>
      {lessons.length === 0 ? (
        <p className="mt-3 text-[1.0625rem] leading-relaxed text-navy">Lessons you’ve taught will show here.</p>
      ) : (
        <ul className="mt-3 divide-y divide-navy/10 border-y border-navy/10">
          {lessons.map((l, i) => (
            <li key={`${l.token ?? ""}-${l.day ?? ""}-${i}`} className="flex items-start justify-between gap-4 py-3">
              <div className="min-w-0">
                <p className="text-[1.0625rem] font-bold text-navy">{l.first}</p>
                <p className="text-[0.9375rem] text-navy/80">
                  {l.day ? [shortDay(l.day), l.no_show ? 'Didn’t show up' : lengthLabel(l.minutes)].filter(Boolean).join(' · ') : 'No lesson date yet'}
                </p>
              </div>
              <div className="shrink-0 text-right">
                {l.amount !== null ? (
                  <>
                    <p className="text-[1.0625rem] font-bold tabular-nums text-navy">{money(l.amount)}</p>
                    <p className={`text-[0.9375rem] ${l.paid_at ? 'font-semibold text-forest' : 'text-navy/80'}`}>
                      {l.paid_at ? `Paid ${monthDay(etDay(l.paid_at))}` : `Paying ${monthDay(l.due_on ?? payday)}`}
                    </p>
                  </>
                ) : l.token ? (
                  <a href={`/bike-lessons/offer/${l.token}?a=after`} className={`relative after:absolute after:-inset-x-2 after:-inset-y-3 after:content-[''] text-[0.9375rem] ${LINK}`}>
                    {l.day ? 'Add the length' : 'Add the lesson'}
                  </a>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default function TeachHours({ token }: { token: string }) {
  const [teacher, setTeacher] = useState<Teacher | null | 'missing'>(null)
  const [extra, setExtra] = useState<Omit<Loaded, 'ok' | 'teacher'>>({})
  const [cert, setCert] = useState<Cert | null>(null)
  const [hours, setHours] = useState<Set<string>>(new Set())
  const [calls, setCalls] = useState(false)
  const [paused, setPaused] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [failed, setFailed] = useState(false)

  const load = (t: Teacher, d?: Loaded) => {
    if (d) setExtra({ pay: d.pay ?? null, email: d.email ?? null, lessons: d.lessons ?? [] })
    if (d?.cert) setCert(d.cert)
    setTeacher(t)
    setHours(new Set(t.hours))
    setCalls(t.calls_first)
    setPaused(t.paused)
  }

  useEffect(() => {
    call({ action: 'teacher_get', token }).then(
      (d) => (d.teacher ? load(d.teacher, d) : setTeacher('missing')),
      () => setFailed(true),
    )
  }, [token])

  const changed = () => {
    setSaved(false)
    setFailed(false)
  }

  async function save() {
    setSaving(true)
    setFailed(false)
    try {
      const d = await call({ action: 'teacher_save', token, hours: [...hours], calls_first: calls, paused })
      if (d.teacher) load(d.teacher, d)
      setSaved(true)
    } catch {
      setFailed(true)
    } finally {
      setSaving(false)
    }
  }

  if (teacher === 'missing') {
    return (
      <div className={CARD}>
        <h1 className={`${HEAD} text-[1.75rem]`}>This link has expired</h1>
        <p className="mt-3 text-[1.0625rem] leading-relaxed text-navy">
          Write to <a href="mailto:info@gogreenstreets.org" className={LINK}>info@gogreenstreets.org</a> for a new one.
        </p>
      </div>
    )
  }
  if (!teacher) {
    return <div className={CARD}><p className="text-[1.0625rem] text-navy/80">{failed ? 'Something went wrong. Please reload the page.' : 'Loading…'}</p></div>
  }

  const pay = extra.pay
  const certDone = !!cert?.number && !!cert.expires_on && cert.expires_on >= todayET() && (cert.agreed || !cert.terms)
  const certCard = cert && <CertCard key={`${cert.number}-${cert.agreed_at}`} token={token} cert={cert} onSaved={(d) => d.teacher && load(d.teacher, d)} />
  return (
    <div className="flex flex-col gap-4">
      {!certDone && certCard}
      <div className={CARD}>
        <h1 className={`${HEAD} text-[2rem]`}>Hi {teacher.hello}. When do you teach?</h1>
        <p className="mt-2 text-[1.0625rem] leading-relaxed text-navy">
          We only ask you about people who are free at these times.
        </p>

        <div className="mt-6">
          <WeekGrid
            cells={hours}
            onToggle={(cell) => {
              changed()
              setHours((prev) => {
                const next = new Set(prev)
                if (next.has(cell)) next.delete(cell)
                else next.add(cell)
                return next
              })
            }}
          />
          <p className="mt-2 text-[0.875rem] text-navy/80">
            {hours.size} of 21 times · tap to change
          </p>
        </div>

        <label className="mt-6 flex cursor-pointer items-start gap-3 rounded-2xl bg-cream px-4 py-3">
          <input
            type="checkbox"
            checked={calls}
            onChange={(e) => {
              changed()
              setCalls(e.target.checked)
            }}
            className="mt-0.5 h-5 w-5 shrink-0 accent-forest"
          />
          <span className="text-[1.0625rem] leading-snug text-navy">
            <b>I call each student before we book.</b>
            <span className="block text-[0.9375rem] text-navy/80">We’ll ask learners for a phone number.</span>
          </span>
        </label>
        <label className="mt-3 flex cursor-pointer items-start gap-3 rounded-2xl bg-cream px-4 py-3">
          <input
            type="checkbox"
            checked={paused}
            onChange={(e) => {
              changed()
              setPaused(e.target.checked)
            }}
            className="mt-0.5 h-5 w-5 shrink-0 accent-forest"
          />
          <span className="text-[1.0625rem] leading-snug text-navy">
            <b>Pause new requests</b>
            <span className="block text-[0.9375rem] text-navy/80">Your times stay saved for when you’re back.</span>
          </span>
        </label>

        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="mt-6 flex min-h-[56px] w-full items-center justify-center rounded-2xl bg-forest px-6 text-[1.0625rem] font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {saving ? 'Saving…' : 'Save my times'}
        </button>
        <p className="mt-3 min-h-[24px] text-[0.9375rem] font-semibold" aria-live="polite">
          {saved && <span className="text-forest">Saved. Thanks!</span>}
          {failed && <span className="text-[#B42318]">That didn’t save. Please try again.</span>}
        </p>
        {!teacher.active && (
          <p className="mt-2 text-[0.9375rem] leading-relaxed text-navy/80">
            Green Streets switches on your requests once we’ve talked. Questions?{' '}
            <a href="mailto:info@gogreenstreets.org" className={LINK}>info@gogreenstreets.org</a>
          </p>
        )}
      </div>
      {pay && (
        <>
          <Lessons lessons={extra.lessons ?? []} payday={pay.payday} />
          <PayDetails
            pay={pay}
            email={extra.email ?? null}
            ids={{ manage: token }}
            onView={(d) => {
              const data = d as { teacher?: unknown; pay?: Pay | null; email?: string | null; lessons?: Lesson[] } | null
              if (!data?.teacher) return false
              setExtra({ pay: data.pay ?? null, email: data.email ?? null, lessons: data.lessons ?? [] })
              return true
            }}
            save={async (d) => {
              const res = await fetch('/api/free-lesson', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'pay_save', manage: token, ...d }),
              })
              const data = await res.json().catch(() => null)
              if (res.status === 400) return data?.error === 'name' ? 'name' : 'to'
              if (!data?.teacher) return 'failed'
              setExtra({ pay: data.pay ?? null, email: data.email ?? null, lessons: data.lessons ?? [] })
              return 'ok'
            }}
          />
        </>
      )}
      {certDone && certCard}
    </div>
  )
}
