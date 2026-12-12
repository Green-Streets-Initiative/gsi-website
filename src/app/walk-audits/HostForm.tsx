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
          className="w-full rounded-[10px] border border-gray-400 bg-white px-3 py-3 text-[16px] placeholder:text-[#6B7280] focus:border-[#2966E5] focus:outline-none"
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
          className="w-full rounded-[10px] border border-gray-400 bg-white px-3 py-3 text-[16px] focus:border-[#2966E5] focus:outline-none"
        />
      </div>
      {/* People never fill this in; a bot that does is ignored. */}
      <input type="text" value={website} onChange={(e) => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" name="website" />
      <button
        type="submit"
        disabled={state === 'busy'}
        className="w-full rounded-xl bg-[#2966E5] py-3.5 text-[17px] font-bold text-white disabled:opacity-60"
      >
        {state === 'busy' ? 'Sending…' : kind === 'host' ? 'I\u2019d like to host a walk' : 'Email me about walks near me'}
      </button>
      <p className="text-[14px] text-[#4B5563]">
        {kind === 'host'
          ? 'You pick the street and get a few neighbors together. We set up the route and the questions, and help you take the results to the city. We\u2019ll write back within a week.'
          : 'One email when a walk is scheduled near you. Nothing else.'}
      </p>
      <button
        type="button"
        onClick={() => setKind(kind === 'host' ? 'notify' : 'host')}
        className="min-h-[44px] text-[15px] font-semibold text-[#2966E5] underline"
      >
        {kind === 'host' ? 'Just email me when there\u2019s a walk instead' : 'Or host a walk on your street'}
      </button>
      {state === 'error' && (
        <p role="alert" className="text-[15px] text-red-700">That didn&apos;t send. Try again, or email keith@gogreenstreets.org.</p>
      )}
      {/* Turnstile's checkbox appears here only when Cloudflare is unsure. */}
      <div ref={boxRef} />
    </form>
  )
}
