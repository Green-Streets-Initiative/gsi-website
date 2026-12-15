'use client'

import { useEffect, useRef, useState } from 'react'
import posthog from 'posthog-js'
import { useTurnstile } from '@/lib/useTurnstile'

/** "Tell me about the next walk" or "I'd like to host one": the street and an email, sent to Keith. */
// Words through the copy step (build plan, Tue Dec 15).
const COPY_TOWNS = 'We run walk audits in Somerville. Live somewhere else?'
const COPY_TOWNS_LINK = 'Host a walk audit there with us'
// For someone arriving from volunteer sign-up (gate review 16 Next 5).
const COPY_VOLUNTEER = 'Signed up to volunteer? Leave your email, and we\u2019ll invite you to the next walk audit near you.'
const CHOICES = [
  { value: 'notify', label: 'Email me', sub: 'when a walk audit is near you' },
  { value: 'host', label: 'Host a walk audit', sub: 'on a street you pick' },
] as const

export default function HostForm({ previewError = false, previewSent = false, volunteerLine = true }: { previewError?: boolean; previewSent?: boolean; volunteerLine?: boolean }) {
  const [place, setPlace] = useState('')
  const [email, setEmail] = useState('')
  const [kind, setKind] = useState<'notify' | 'host'>('notify')
  const [website, setWebsite] = useState('')
  // previewError: a local dev server only (?preview=error), so a reviewer can
  // see the error beside its button without sending anything.
  const [state, setState] = useState<'idle' | 'busy' | 'sent' | 'error'>(previewError ? 'error' : 'idle')
  const { boxRef, prime, token } = useTurnstile()
  const sentRef = useRef<HTMLParagraphElement>(null)
  const placeRef = useRef<HTMLInputElement>(null)
  // A volunteer who just signed up at /get-involved (same tab) arrives with
  // their email and town already given: fill them in (build plan, review 2 Next 7).
  useEffect(() => {
    try {
      const done = JSON.parse(sessionStorage.getItem('gsi_volunteer_done') || '{}') as { d?: { email?: string; answers?: { liveTown?: string } } }
      const e = done.d?.email?.trim()
      const town = done.d?.answers?.liveTown?.trim()
      if (e) setEmail((x) => x || e)
      if (town) setPlace((x) => x || town)
    } catch { /* storage blocked */ }
  }, [])
  // On a phone the form collapses when it sends; bring the thank-you into view.
  useEffect(() => {
    if (state === 'sent') sentRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [state])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (state === 'busy') return
    // Local dev only (?preview=error): pressing the button shows the error again and sends nothing (review 16 Next 1).
    if (previewError) {
      setState('error')
      return
    }
    // Local dev only (?preview=sent): no request, no email; the event fires
    // with test: true so a reviewer can see it in PostHog or the console.
    if (previewSent) {
      try { posthog.capture('walk_audit_request_sent', { kind, test: true }) } catch { /* analytics never blocks */ }
      console.info('[analytics] walk_audit_request_sent', { kind, test: true })
      setState('sent')
      return
    }
    setState('busy')
    try {
      const res = await fetch('/api/walk-audits/host', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind, place: place.trim(), email: email.trim(), website, turnstile: await token() }),
      })
      setState(res.ok ? 'sent' : 'error')
      if (res.ok) {
        try { posthog.capture('walk_audit_request_sent', { kind }) } catch { /* analytics never blocks */ }
      }
    } catch {
      setState('error')
    }
  }

  if (state === 'sent') {
    return (
      <p ref={sentRef} role="status" className="mt-5 scroll-mt-24 text-[16px] font-semibold text-[#1F6B45]">
        {kind === 'host'
          ? 'Thanks. We\u2019ll email you within a week to plan the route.'
          : 'Thanks. We\u2019ll email you when a walk audit is scheduled near you.'}
      </p>
    )
  }

  return (
    <form onSubmit={submit} className="mt-5 space-y-4">
      {volunteerLine && <p className="text-[16px] text-wa-body">{COPY_VOLUNTEER}</p>}
      <p className="text-[16px] text-wa-body">
        {COPY_TOWNS}{' '}
        <button
          type="button"
          onClick={() => { setKind('host'); placeRef.current?.focus() }}
          className="font-semibold text-blue underline underline-offset-2 focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
        >
          {COPY_TOWNS_LINK}
        </button>
      </p>
      {/* A two-way switch, not two action buttons (review 12 Next 3); each side
          says what it means, and the focus ring sits outside (review 15 Next 4). */}
      <fieldset>
        <legend className="sr-only">What would you like?</legend>
        <div className="grid grid-cols-2 gap-1 rounded-2xl border border-gray-300 bg-white p-1">
          {CHOICES.map((c) => (
            <label
              key={c.value}
              className={`flex min-h-[60px] cursor-pointer flex-col items-center justify-center rounded-xl px-2 py-2 text-center transition has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-[5px] has-[:focus-visible]:outline-blue ${
                kind === c.value ? 'bg-navy text-white' : 'text-navy hover:bg-[#F4F6FA]'
              }`}
            >
              <input
                type="radio"
                name="walk-audit-kind"
                value={c.value}
                checked={kind === c.value}
                onChange={() => setKind(c.value)}
                className="sr-only"
              />
              <span className="text-[16px] font-bold">{c.label}</span>
              <span className={`text-[14px] ${kind === c.value ? 'text-white/85' : 'text-wa-body'}`}>{c.sub}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <p className="text-[15px] text-wa-body">
        {kind === 'host'
          ? 'You pick the street and invite neighbors. We plan the route with you, and the walk audit takes about an hour. Then we go to the city together.'
          : 'We email you once, when a walk audit is set near you.'}
      </p>
      <div className="space-y-1.5">
        <label htmlFor="host-place" className="block text-[15px] font-bold">{kind === 'host' ? 'The street you\u2019d like to walk' : 'Your neighborhood or nearest corner'}</label>
        <input
          ref={placeRef}
          id="host-place"
          required
          minLength={2}
          maxLength={300}
          value={place}
          onChange={(e) => setPlace(e.target.value)}
          onFocus={prime}
          placeholder="e.g. Broadway near Ball Square"
          className="w-full rounded-[10px] border border-gray-500 bg-white px-3 py-3 text-[16px] placeholder:text-[#6B7280] focus:border-blue focus:outline-none focus-visible:ring-2 focus-visible:ring-blue/40"
        />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="host-email" className="block text-[15px] font-bold">Your email</label>
        <input
          id="host-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onFocus={prime}
          className="w-full rounded-[10px] border border-gray-500 bg-white px-3 py-3 text-[16px] focus:border-blue focus:outline-none focus-visible:ring-2 focus-visible:ring-blue/40"
        />
      </div>
      {/* People never fill this in; a bot that does is ignored. */}
      <input type="text" value={website} onChange={(e) => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" name="website" />
      <div>
        <button
          type="submit"
          disabled={state === 'busy'}
          className="w-full rounded-xl bg-blue px-5 py-3.5 text-[17px] font-bold text-white text-balance disabled:opacity-60"
        >
          {state === 'busy' ? 'Sending…' : kind === 'host' ? 'Ask to host a walk audit' : 'Email me when there\u2019s a walk audit'}
        </button>
        {state === 'error' && (
          <p role="alert" className="mt-2 text-[15px] text-red-700">That didn&apos;t send. Try again, or email keith@gogreenstreets.org.</p>
        )}
      </div>
      {/* Turnstile's checkbox appears here only when Cloudflare is unsure. */}
      <div ref={boxRef} />
    </form>
  )
}
