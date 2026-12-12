'use client'

import { useEffect, useRef, useState } from 'react'
import posthog from 'posthog-js'
import { useTurnstile } from '@/lib/useTurnstile'

/** "Tell me about the next walk" or "I'd like to host one": the street and an email, sent to Keith. */
export default function HostForm() {
  const [place, setPlace] = useState('')
  const [email, setEmail] = useState('')
  const [kind, setKind] = useState<'notify' | 'host'>('notify')
  const [website, setWebsite] = useState('')
  const [state, setState] = useState<'idle' | 'busy' | 'sent' | 'error'>('idle')
  const { boxRef, prime, token } = useTurnstile()
  const sentRef = useRef<HTMLParagraphElement>(null)
  // On a phone the form collapses when it sends; bring the thank-you into view.
  useEffect(() => {
    if (state === 'sent') sentRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [state])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (state === 'busy') return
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
          : 'Thanks. We\u2019ll email you when a walk is scheduled near you.'}
      </p>
    )
  }

  return (
    <form onSubmit={submit} className="mt-5 space-y-4">
      <div role="radiogroup" aria-label="What you'd like" className="grid grid-cols-2 gap-2">
        {([
          ['notify', 'Email me about walks'],
          ['host', 'Host a walk'],
        ] as const).map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={kind === value}
            onClick={() => setKind(value)}
            className={`min-h-[52px] rounded-xl border-2 px-3 text-[16px] font-bold transition ${
              kind === value ? 'border-[#2966E5] bg-[#2966E5] text-white' : 'border-gray-400 bg-white text-[#191A2E]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <p className="text-[15px] text-[#374151]">
        {kind === 'host'
          ? 'You pick the street and invite neighbors. We draw the route, set the questions and take the results to the city with you.'
          : 'We email you once, when a walk is set near you.'}
      </p>
      <div className="space-y-1.5">
        <label htmlFor="host-place" className="block text-[15px] font-bold">{kind === 'host' ? 'The street you\u2019d like to walk' : 'Your neighborhood or nearest corner'}</label>
        <input
          id="host-place"
          required
          minLength={2}
          maxLength={300}
          value={place}
          onChange={(e) => setPlace(e.target.value)}
          onFocus={prime}
          placeholder="e.g. Broadway near Ball Square"
          className="w-full rounded-[10px] border border-gray-500 bg-white px-3 py-3 text-[16px] placeholder:text-[#6B7280] focus:border-[#2966E5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2966E5]/40"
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
          className="w-full rounded-[10px] border border-gray-500 bg-white px-3 py-3 text-[16px] focus:border-[#2966E5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2966E5]/40"
        />
      </div>
      {/* People never fill this in; a bot that does is ignored. */}
      <input type="text" value={website} onChange={(e) => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" name="website" />
      <div>
        <button
          type="submit"
          disabled={state === 'busy'}
          className="w-full rounded-xl bg-[#2966E5] py-3.5 text-[17px] font-bold text-white disabled:opacity-60"
        >
          {state === 'busy' ? 'Sending…' : kind === 'host' ? 'Send, and we\u2019ll write back within a week' : 'Email me when there\u2019s a walk'}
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
