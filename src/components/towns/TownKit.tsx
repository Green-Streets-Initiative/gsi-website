'use client'

import { useState } from 'react'
import { Check } from 'lucide-react'
import posthog from 'posthog-js'
import { gaEvent } from '@/lib/ga'
import AddressAutocomplete from '@/components/AddressAutocomplete'
import { useTurnstile } from '@/lib/useTurnstile'

/**
 * The order form for a town's getting-around kit (PLG L-31, lib/towns/kit.ts):
 * the home address (picked from the suggestions, so it is a real address), an
 * optional unit, and an email. /api/towns/kit-order saves it and emails GSI
 * the print links. Counted: town_kit_order {town, step: start | ordered | failed}.
 */
export default function TownKit({ townSlug, townName }: { townSlug: string; townName: string }) {
  const [address, setAddress] = useState('')
  const [picked, setPicked] = useState<{ placeId: string; lat: number; lng: number } | null>(null)
  const [unit, setUnit] = useState('')
  const [email, setEmail] = useState('')
  const [website, setWebsite] = useState('')
  const [started, setStarted] = useState(false)
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'already' | 'pick' | 'area' | 'error'>('idle')
  const { boxRef, prime, token } = useTurnstile()

  const track = (step: string, extra: Record<string, string> = {}) => {
    const props = { town: townSlug, step, ...extra }
    gaEvent('town_kit_order', props)
    try {
      posthog.capture('town_kit_order', props)
    } catch {
      /* analytics must never break the form */
    }
  }

  const start = () => {
    prime()
    if (!started) {
      setStarted(true)
      track('start')
    }
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (state === 'busy') return
    if (!picked) {
      setState('pick')
      return
    }
    setState('busy')
    try {
      const res = await fetch('/api/towns/kit-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ town: townSlug, townName, placeId: picked.placeId, unit, email: email.trim(), website, turnstile: await token() }),
      })
      const d = (await res.json().catch(() => ({}))) as { ok?: boolean; already?: boolean; error?: string }
      if (res.ok && d.ok) {
        setState(d.already ? 'already' : 'done')
        track('ordered')
        return
      }
      setState(d.error === 'area' ? 'area' : d.error === 'address' ? 'pick' : 'error')
      track('failed', { reason: d.error ?? String(res.status) })
    } catch {
      setState('error')
    }
  }

  if ((state === 'done' || state === 'already') && picked) {
    const nearby = `/nearby?lat=${picked.lat.toFixed(4)}&lng=${picked.lng.toFixed(4)}&utm_source=town_kit&utm_medium=web`
    return (
      <div className="rounded-[16px] bg-white p-6 shadow-[0_1px_2px_rgba(25,26,46,0.05),0_0_0_1px_rgba(25,26,46,0.06)]" role="status">
        <p className="flex items-center gap-2 text-[1.125rem] font-semibold text-forest">
          <Check size={20} aria-hidden /> {state === 'already' ? 'That home already has a kit coming.' : 'Ordered.'}
        </p>
        <p className="mt-2 text-[1rem] text-navy">It&apos;ll be in your mailbox within a week.</p>
        <a href={nearby} className="mt-4 inline-flex min-h-[48px] items-center rounded-full bg-navy px-6 text-[0.9375rem] font-semibold text-white hover:bg-navy/90">
          See what&apos;s near you now
        </a>
      </div>
    )
  }

  return (
    <form onSubmit={submit} onFocus={start} className="space-y-4" data-ph-capture-attribute-entry="town_kit_order">
      <div>
        <AddressAutocomplete
          label="Your home address"
          value={address}
          onChange={(v) => {
            setAddress(v)
            setPicked(null)
            if (state === 'pick' || state === 'area') setState('idle')
          }}
          onPlaceSelected={(p) => setPicked({ placeId: p.placeId, lat: p.lat, lng: p.lng })}
          placeholder="Start typing your street address"
        />
        {state === 'pick' && <p className="mt-1.5 text-[0.875rem] text-red-700" role="alert">Pick your address from the list as you type.</p>}
        {state === 'area' && <p className="mt-1.5 text-[0.875rem] text-red-700" role="alert">The kit covers Greater Boston. Try an address there.</p>}
      </div>
      <div className="grid gap-4 sm:grid-cols-[minmax(0,10rem)_minmax(0,1fr)]">
        <label className="block">
          <span className="block text-[0.9375rem] font-semibold text-navy">Apt or unit</span>
          <input
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            autoComplete="address-line2"
            placeholder="Optional"
            className="mt-1.5 w-full rounded-[12px] border border-navy/20 bg-white px-4 py-3 text-[1rem] text-navy outline-none placeholder:text-ink-soft focus:border-forest"
          />
        </label>
        <label className="block">
          <span className="block text-[0.9375rem] font-semibold text-navy">Email</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            placeholder="you@example.com"
            className="mt-1.5 w-full rounded-[12px] border border-navy/20 bg-white px-4 py-3 text-[1rem] text-navy outline-none placeholder:text-ink-soft focus:border-forest"
          />
        </label>
      </div>
      {/* People never fill this in; a bot that does is ignored. */}
      <input type="text" value={website} onChange={(e) => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" name="website" />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <button
          type="submit"
          disabled={state === 'busy'}
          className="inline-flex min-h-[48px] items-center rounded-full bg-navy px-7 text-[1rem] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {state === 'busy' ? 'Ordering…' : 'Mail me the kit'}
        </button>
        <p className="text-[0.9375rem] text-ink-soft">Free. In your mailbox within a week.</p>
      </div>
      {state === 'error' && <p className="text-[0.875rem] text-red-700" role="alert">That didn&apos;t go through. Try again in a minute.</p>}
      {/* Turnstile's checkbox appears here only when Cloudflare is unsure. */}
      <div ref={boxRef} />
    </form>
  )
}
