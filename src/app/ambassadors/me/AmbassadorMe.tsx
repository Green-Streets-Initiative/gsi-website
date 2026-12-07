'use client'

import { useEffect, useState, type FormEvent } from 'react'
import posthog from 'posthog-js'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'
import Handout, { QrCode, referLink } from '../Handout'

/**
 * gogreenstreets.org/ambassadors/me: a Shift Ambassador's own page. Sign in
 * with the Shift account's email (no new accounts here: shouldCreateUser is
 * off), then print the handout with your own QR code and see who joined with
 * your code (get_my_ambassador_people, Shift 01948: first name, joined, first
 * trip; never where anyone went).
 *
 * Copy: Shift docs/programs/volunteers/ambassador-kit-2026-12-07/copy.md (G).
 */

const HEAD = '[font-family:var(--font-overpass),Trebuchet_MS,sans-serif] font-extrabold text-navy'
const BTN = 'inline-flex min-h-[48px] items-center justify-center rounded-full bg-navy px-7 text-[16px] font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60'
const BTN_LINE = 'inline-flex min-h-[48px] items-center justify-center rounded-full border border-navy/25 bg-white px-6 text-[16px] font-semibold text-navy hover:border-navy/50'
const GET_SHIFT = 'https://shift.gogreenstreets.org/get'

/** Analytics never blocks; no names or emails in events. */
function track(event: `ambassador_${string}`, props?: Record<string, unknown>) {
  try { posthog.capture(event, { surface: 'web', ...props }) } catch { /* analytics never blocks */ }
}

type Person = { first_name: string; joined_at: string; first_trip_at: string | null }

function day(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export default function AmbassadorMe() {
  const [session, setSession] = useState<Session | null | undefined>(undefined)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  if (session === undefined) {
    return <p className="py-20 text-center text-[17px] text-navy/75">Loading…</p>
  }
  return session ? <SignedIn session={session} /> : <SignIn />
}

function SignIn() {
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState<string | null>(null)
  const [err, setErr] = useState<'none' | 'email' | 'account' | 'rate' | 'failed'>('none')

  // The training's finish screen keeps the sign-up email on this device, so it's filled in here.
  useEffect(() => {
    try {
      const kept = localStorage.getItem('gsi_ambassador_email')
      if (kept) setEmail(kept)
    } catch { /* storage blocked */ }
  }, [])

  async function send(e: FormEvent) {
    e.preventDefault()
    const addr = email.trim().toLowerCase()
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(addr)) return setErr('email')
    setBusy(true)
    setErr('none')
    const { error } = await supabase.auth.signInWithOtp({
      email: addr,
      options: { emailRedirectTo: `${window.location.origin}/ambassadors/me`, shouldCreateUser: false },
    })
    setBusy(false)
    if (error) {
      // "Signups not allowed for otp" is an email with no Shift account.
      const kind = /signup|not allowed|not found/i.test(error.message) ? 'account' : /seconds|rate/i.test(error.message) ? 'rate' : 'failed'
      setErr(kind)
      track('ambassador_signin_failed', { reason: kind })
      return
    }
    setSent(addr)
    track('ambassador_signin_link_sent')
  }

  return (
    <div className="mx-auto w-full max-w-[520px] py-10 md:py-16">
      <h1 className={`${HEAD} text-[clamp(30px,4.2vw,40px)] leading-[1.05]`}>Your ambassador page</h1>
      {sent ? (
        <div className="mt-5 rounded-[18px] border border-navy/10 bg-white p-6">
          <p className={`${HEAD} text-[22px]`}>Check your email</p>
          <p className="mt-2 text-[17px] leading-relaxed text-navy/85">
            We sent a sign-in link to <strong>{sent}</strong>.
          </p>
          <button type="button" onClick={() => setSent(null)} className="mt-3 min-h-[44px] text-[15px] font-semibold text-[#2D6A4F] underline underline-offset-2">
            Use a different email
          </button>
        </div>
      ) : (
        <>
          <p className="mt-3 text-[18px] leading-snug text-navy/85">
            Sign in with the email you use for Shift to make your handout and see who joined with your code.
          </p>
          <form onSubmit={send} className="mt-6 grid gap-4 rounded-[18px] border border-navy/10 bg-white p-6">
            <label htmlFor="amb-email" className="text-[15px] font-semibold text-navy">Email</label>
            <input
              id="amb-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="-mt-2 min-h-[48px] rounded-[12px] border border-navy/25 px-4 text-[17px] text-navy placeholder:text-navy/60 focus:border-navy focus:outline-none"
            />
            {err === 'email' && <p className="text-[15px] text-[#B42318]">Enter your email address.</p>}
            {err === 'account' && (
              <p className="text-[15px] leading-snug text-[#B42318]">
                We couldn&apos;t find a Shift account with that email. <a href={GET_SHIFT} className="font-semibold underline underline-offset-2">Get Shift</a> on your phone and sign up first, then come back here.
              </p>
            )}
            {err === 'rate' && <p className="text-[15px] text-[#B42318]">We just sent you a link. Wait a minute, then try again.</p>}
            {err === 'failed' && <p className="text-[15px] text-[#B42318]">That didn&apos;t go through. Try again, or email info@gogreenstreets.org.</p>}
            <button type="submit" className={BTN} disabled={busy}>{busy ? 'Sending…' : 'Email me a sign-in link'}</button>
          </form>
          <p className="mt-4 text-[15px] text-navy/80">
            No Shift account yet? <a href={GET_SHIFT} className="font-semibold text-[#2D6A4F] underline underline-offset-2">Get Shift</a> first.
          </p>
        </>
      )}
    </div>
  )
}

function SignedIn({ session }: { session: Session }) {
  const [code, setCode] = useState<string | null>(null)
  const [firstName, setFirstName] = useState('')
  const [people, setPeople] = useState<Person[] | null>(null)
  const [copied, setCopied] = useState(false)
  const [failed, setFailed] = useState(false)
  const [bigQr, setBigQr] = useState(false)
  const [canShare, setCanShare] = useState(false)
  useEffect(() => { setCanShare(typeof navigator !== 'undefined' && typeof navigator.share === 'function') }, [])

  useEffect(() => {
    let live = true
    Promise.all([
      supabase.rpc('generate_referral_code'),
      supabase.from('users').select('first_name').eq('id', session.user.id).maybeSingle(),
      supabase.rpc('get_my_ambassador_people'),
    ]).then(([c, u, p]) => {
      if (!live) return
      if (c.error || !c.data) setFailed(true)
      else setCode(String(c.data))
      setFirstName(((u.data as { first_name?: string } | null)?.first_name ?? '').trim())
      const list = (p.data as Person[] | null) ?? []
      setPeople(list)
      track('ambassador_page_viewed', { joined: list.length, made_trip: list.filter((x) => x.first_trip_at).length })
    })
    return () => { live = false }
  }, [session.user.id])

  async function copy() {
    if (!code) return
    try {
      await navigator.clipboard.writeText(referLink(code))
      setCopied(true)
      track('ambassador_link_copied')
      setTimeout(() => setCopied(false), 2500)
    } catch { /* clipboard blocked: the link is on screen to select */ }
  }

  async function share() {
    if (!code) return
    try {
      await navigator.share({ title: 'Shift', url: referLink(code) })
      track('ambassador_link_shared')
    } catch { /* closed the share sheet */ }
  }

  function print() {
    track('ambassador_handout_printed')
    window.print()
  }

  if (failed) {
    return (
      <div className="mx-auto max-w-[520px] py-16">
        <h1 className={`${HEAD} text-[32px]`}>Your ambassador page</h1>
        <p className="mt-3 text-[17px] text-navy/85">We couldn&apos;t load your invite code. Reload the page, or email info@gogreenstreets.org.</p>
      </div>
    )
  }

  return (
    <div className="grid gap-12 py-10 md:py-14">
      <div className="print:hidden">
        <h1 className={`${HEAD} text-[clamp(30px,4.2vw,40px)] leading-[1.05]`}>
          {firstName ? `${firstName}, here's your handout` : 'Your handout'}
        </h1>
        <p className="mt-3 max-w-[620px] text-[18px] leading-snug text-navy/85">
          It has your own QR code and invite code, and it prints on one sheet of letter paper, in color or
          black and white. Print a few, or show it on your phone.
        </p>
        <p className="mt-3 text-[16px] text-navy/85">
          What to say and how to get someone set up: <a href="/ambassadors" className="font-semibold text-[#2D6A4F] underline underline-offset-2">the ambassador kit</a>
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" onClick={print} className={BTN} disabled={!code}>Print your handout</button>
          <button type="button" onClick={() => { setBigQr(true); track('ambassador_qr_shown') }} className={BTN_LINE} disabled={!code}>Show my QR code</button>
        </div>
      </div>

      <div>{code ? <Handout code={code} firstName={firstName} /> : <p className="text-[17px] text-navy/75">Loading your code…</p>}</div>

      <section className="print:hidden" aria-labelledby="amb-link">
        <h2 id="amb-link" className={`${HEAD} text-[24px]`}>Your invite link</h2>
        <p className="mt-2 text-[17px] text-navy/85">The same link as your QR code, to text or email.</p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <code className="break-all rounded-[10px] bg-white px-3 py-2.5 text-[16px] text-navy ring-1 ring-navy/15">{code ? referLink(code) : '…'}</code>
          <button type="button" onClick={copy} className={BTN_LINE} disabled={!code}>{copied ? 'Copied' : 'Copy link'}</button>
          {canShare && <button type="button" onClick={share} className={BTN_LINE} disabled={!code}>Share</button>}
        </div>
      </section>

      <section className="print:hidden" aria-labelledby="amb-people">
        <h2 id="amb-people" className={`${HEAD} text-[24px]`}>People who joined with your code</h2>
        {people === null ? (
          <p className="mt-3 text-[17px] text-navy/75">Loading…</p>
        ) : people.length === 0 ? (
          <p className="mt-3 max-w-[620px] text-[17px] leading-snug text-navy/85">
            No one yet. When someone joins with your QR code or invite code, their first name shows up here.
          </p>
        ) : (
          <>
            <ul className="mt-4 divide-y divide-navy/10 overflow-hidden rounded-[16px] border border-navy/10 bg-white">
              {people.map((p, i) => (
                <li key={i} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-5 py-3.5 text-[17px]">
                  <span className="font-semibold text-navy">{p.first_name}</span>
                  <span className="text-navy/80">Joined {day(p.joined_at)}</span>
                  <span className={p.first_trip_at ? 'font-semibold text-[#2D6A4F]' : 'text-navy/75'}>
                    {p.first_trip_at ? 'Made a trip' : 'No trips yet'}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      {bigQr && code && <BigQr code={code} firstName={firstName} onClose={() => setBigQr(false)} />}

      <p className="text-[15px] text-navy/80 print:hidden">
        Questions? Email info@gogreenstreets.org.
      </p>
    </div>
  )
}

/** The QR code as big as the screen allows, for holding up a phone at a market table. */
function BigQr({ code, firstName, onClose }: { code: string; firstName: string; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div role="dialog" aria-modal="true" aria-label="Your QR code" className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-6 bg-white p-6 print:hidden">
      <p className={`${HEAD} text-center text-[26px] leading-tight`}>Scan to get Shift</p>
      <div className="aspect-square w-full max-w-[min(80vw,60vh)]"><QrCode code={code} /></div>
      <p className="text-center text-[19px] text-navy">
        Invite code <strong className="tracking-wide">{code}</strong>{firstName ? <> from {firstName}</> : null}
      </p>
      <button type="button" onClick={onClose} className={BTN} autoFocus>Done</button>
    </div>
  )
}
