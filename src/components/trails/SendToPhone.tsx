'use client'

import { useState } from 'react'
import { Check, Smartphone } from 'lucide-react'
import posthog from 'posthog-js'
import { gaEvent } from '@/lib/ga'
import StoreBadges from '@/components/StoreBadges'
import { useTurnstile } from '@/lib/useTurnstile'

/**
 * "Send this trail to my phone" (PLG L-29, Keith 2026-11-30), under the map on
 * trail pages (/trails/<id>) and roam pages (/shift/roams/<id>).
 *
 * On a computer: one button, then an email box. /api/trails/send-to-phone
 * emails a link to this page (?from=phone). On a phone: the store badges,
 * which copy SHIFTFROM:trail:<id> so Shift's setup opens on this route
 * (lib/app-handoff), and "Open in Shift" for people who have the app. The
 * badges lead on phones: none of 120 phone visitors in November had the app
 * open from a trail page, and a shift:// link does nothing without it.
 *
 * Counted: trail_send_to_phone {trail, page, step: open | sent | failed} and
 * trail_open_in_shift. The 4-week read is in docs/strategy/plg-backlog.md.
 */

export type SendToPhoneLabels = {
  send: string
  email: string
  placeholder: string
  submit: string
  busy: string
  hint: string
  sent: string
  limit: string
  error: string
  get: string
  open: string
}

function track(event: string, props: Record<string, string>) {
  gaEvent(event, props)
  try {
    posthog.capture(event, props)
  } catch {
    /* analytics must never break the form */
  }
}

export default function SendToPhone({ id, page, roamId, iosUrl, androidUrl, labels, phone = true }: {
  /** The trail's id on /trails/<id>, or the roam's id on /shift/roams/<id>. */
  id: string
  page: 'trail' | 'roam'
  /** The route the app opens (shift://community/roam-detail); none hides "Open in Shift". */
  roamId: string | null
  iosUrl: string
  androidUrl: string
  labels: SendToPhoneLabels
  /** Show the phone block (false where the page already has store badges beside the map). */
  phone?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [website, setWebsite] = useState('')
  const [state, setState] = useState<'idle' | 'busy' | 'sent' | 'limit' | 'error'>('idle')
  const { boxRef, prime, token } = useTurnstile()
  const props = { trail: id, page }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (state === 'busy') return
    setState('busy')
    try {
      const res = await fetch('/api/trails/send-to-phone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, page, email: email.trim(), website, turnstile: await token() }),
      })
      if (res.ok) {
        setState('sent')
        track('trail_send_to_phone', { ...props, step: 'sent', method: 'email' })
        return
      }
      setState(res.status === 429 ? 'limit' : 'error')
      track('trail_send_to_phone', { ...props, step: 'failed', reason: String(res.status) })
    } catch {
      setState('error')
    }
  }

  return (
    <div className={phone ? 'mt-4' : 'mt-4 hidden md:block'}>
      {/* Computer: send it to the phone. */}
      <div className="hidden md:block">
        {state === 'sent' ? (
          <p className="flex items-center gap-2 text-[1rem] font-semibold text-forest" role="status">
            <Check size={18} aria-hidden /> {labels.sent}
          </p>
        ) : !open ? (
          <button
            type="button"
            onClick={() => {
              setOpen(true)
              track('trail_send_to_phone', { ...props, step: 'open' })
            }}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-navy px-6 text-[0.9375rem] font-semibold text-white transition-colors hover:bg-navy/90"
          >
            <Smartphone size={17} aria-hidden /> {labels.send}
          </button>
        ) : (
          <form onSubmit={submit} className="max-w-[460px]" data-ph-capture-attribute-entry="trail_send_to_phone">
            <label htmlFor={`stp-${id}`} className="block text-[0.9375rem] font-semibold text-navy">{labels.email}</label>
            <div className="mt-2 flex gap-2">
              <input
                id={`stp-${id}`}
                type="email"
                required
                autoFocus
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onFocus={prime}
                placeholder={labels.placeholder}
                className="min-w-0 flex-1 rounded-full border border-navy/20 bg-white px-4 py-3 text-[0.9375rem] text-navy outline-none placeholder:text-ink-soft focus:border-forest"
              />
              {/* People never fill this in; a bot that does is ignored. */}
              <input type="text" value={website} onChange={(e) => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" name="website" />
              <button
                type="submit"
                disabled={state === 'busy'}
                className="shrink-0 rounded-full bg-navy px-6 py-3 text-[0.9375rem] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {state === 'busy' ? labels.busy : labels.submit}
              </button>
            </div>
            <p className="mt-2 text-[0.875rem] text-ink-soft">{labels.hint}</p>
            {state === 'limit' && <p className="mt-1 text-[0.875rem] text-red-700" role="alert">{labels.limit}</p>}
            {state === 'error' && <p className="mt-1 text-[0.875rem] text-red-700" role="alert">{labels.error}</p>}
            {/* Turnstile's checkbox appears here only when Cloudflare is unsure. */}
            <div ref={boxRef} />
          </form>
        )}
      </div>

      {/* Phone: get the app on this trail, or open it in the app. */}
      {phone && <div className="md:hidden">
        <p className="text-[1rem] font-semibold text-navy">{labels.get}</p>
        <StoreBadges iosUrl={iosUrl} androidUrl={androidUrl} height={44} placement={`${page}_phone`} className="mt-3" />
        {roamId && (
          <a
            href={`shift://community/roam-detail?roamId=${encodeURIComponent(roamId)}`}
            onClick={() => track('trail_open_in_shift', props)}
            className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 text-[0.9375rem] font-semibold text-forest underline-offset-4 hover:underline"
          >
            <Smartphone size={15} aria-hidden /> {labels.open}
          </a>
        )}
      </div>}
    </div>
  )
}
