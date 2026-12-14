'use client'

import { useEffect, useState } from 'react'
import { etDay, lengthLabel, longDay, money, monthDay, shortDay } from '../../pay-words'

/*
 * One instructor payment (Shift 01940). Keith pays in Cambridge Savings Bank
 * online banking, then taps "I've paid" here, which emails the instructor the
 * lessons it covers. A page rather than a link in the email, so a mail
 * scanner opening the link can't mark it paid.
 */

type Payout = {
  ok: boolean
  state: 'due' | 'paid' | 'not_found'
  name: string
  amount: number
  method: 'paypal' | 'check'
  to: string
  pay_name: string | null
  due_on: string
  paid_at: string | null
  w9: boolean
  set_at: string | null
  lessons: { first: string; name?: string; day: string; minutes: number | null; no_show?: boolean; amount: number }[]
}

const LINK = 'font-bold text-forest underline underline-offset-4 hover:opacity-80'
const CARD = 'rounded-[22px] bg-white p-6 sm:p-7'
const HEAD = '[font-family:var(--font-overpass),Trebuchet_MS,sans-serif] font-extrabold leading-tight text-navy'
const BTN =
  'flex min-h-[56px] w-full items-center justify-center rounded-2xl px-6 text-[1.0625rem] font-bold transition-opacity hover:opacity-90 disabled:opacity-50'

async function call(action: string, token: string): Promise<Payout> {
  const res = await fetch('/api/free-lesson', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, token }),
  })
  const data = await res.json().catch(() => null)
  if (!data?.state) throw new Error('failed')
  return data
}

/** The PayPal email or phone, or the mailing address, with a Copy button for pasting. */
function CopyValue({ value, copy = value, off = false }: { value: string; copy?: string; off?: boolean }) {
  const [copied, setCopied] = useState(false)
  if (off) return <span className="whitespace-pre-line break-all">{value}</span>
  return (
    <span className="flex flex-wrap items-baseline gap-x-3">
      <span className="whitespace-pre-line break-all">{value}</span>
      <button
        type="button"
        onClick={() => navigator.clipboard?.writeText(copy).then(() => setCopied(true), () => undefined)}
        className={`relative after:absolute after:-inset-x-2 after:-inset-y-3 after:content-[''] text-[0.9375rem] ${LINK}`}
      >
        {copied ? 'Copied' : 'Copy'}
      </button>
    </span>
  )
}

export default function PayoutPage({ token }: { token: string }) {
  const [p, setP] = useState<Payout | null>(null)
  const [justPaid, setJustPaid] = useState(false)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    call('payout_get', token).then(setP, () => setFailed(true))
  }, [token])

  async function act(action: 'payout_paid' | 'payout_w9') {
    setBusy(true)
    setFailed(false)
    try {
      const v = await call(action, token)
      setP(v)
      if (action === 'payout_paid') {
        setJustPaid(true)
        // The button and the steps above it go away; bring the receipt line into view.
        const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
        setTimeout(() => document.getElementById('payout')?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' }), 60)
      }
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  const error = failed && (
    <p className="mt-4 text-[0.9375rem] font-semibold text-[#B42318]" role="alert">
      Something went wrong. Please try again.
    </p>
  )

  if (!p) return <div className={CARD}>{error || <p className="text-[1.0625rem] text-navy/80">Loading…</p>}</div>
  if (!p.ok || p.state === 'not_found') {
    return (
      <div className={CARD}>
        <h1 className={`${HEAD} text-[1.75rem]`}>This link doesn’t work anymore</h1>
        <p className="mt-3 text-[1.0625rem] leading-relaxed text-navy">
          Write to <a href="mailto:info@gogreenstreets.org" className={LINK}>info@gogreenstreets.org</a>.
        </p>
      </div>
    )
  }

  const paid = p.state === 'paid'
  return (
    <div id="payout" className={`${CARD} scroll-mt-24`}>
      <h1 className={`${HEAD} text-[2rem]`}>
        {paid ? `You paid ${p.name} ${money(p.amount)}` : `Pay ${p.name} ${money(p.amount)}`}
      </h1>
      {!paid && (
        <p className="mt-2 text-[1.0625rem] leading-relaxed text-navy">
          You send the money from your bank. This page only records that you did and emails {p.name} a receipt.
        </p>
      )}
      {paid && (
        <p className="mt-2 text-[1.0625rem] leading-relaxed text-navy">
          {justPaid
            ? `We emailed ${p.name} a receipt for these lessons.`
            : `Paid on ${longDay(etDay(p.paid_at!))}.`}
        </p>
      )}

      <dl className="mt-5 grid grid-cols-[88px_minmax(0,1fr)] gap-x-3 gap-y-3 border-t border-navy/10 pt-5 text-[1.0625rem]">
        <dt className="font-semibold text-navy/80">Pay by</dt>
        <dd className="text-navy">{p.method === 'paypal' ? 'PayPal' : 'Check, mailed by Bill Pay'}</dd>
        <dt className="font-semibold text-navy/80">Send to</dt>
        <dd className="text-navy">
          <CopyValue value={p.to} off={paid} />
        </dd>
        {p.pay_name && (
          <>
            <dt className="font-semibold text-navy/80">Name</dt>
            <dd className="text-navy">
              <CopyValue value={p.pay_name} off={paid} />
              {p.method === 'paypal' && !paid && (
                <span className="mt-1 block text-[0.9375rem] leading-snug text-navy/80">
                  Before you send, check PayPal shows this name.
                </span>
              )}
            </dd>
          </>
        )}
        <dt className="font-semibold text-navy/80">Amount</dt>
        <dd className="font-bold tabular-nums text-navy">
          <CopyValue value={money(p.amount)} copy={p.amount.toFixed(2)} off={paid} />
        </dd>
        <dt className="font-semibold text-navy/80">W-9</dt>
        <dd className="text-navy">
          {p.w9 ? (
            'Received'
          ) : (
            <>
              {paid ? 'Not in yet. We only need it for the 1099 in January.' : `Not in yet. Pay ${p.name} anyway; we only need it for the 1099 in January.`}{' '}
              <button type="button" disabled={busy} onClick={() => act('payout_w9')} className={`relative after:absolute after:-inset-x-2 after:-inset-y-3 after:content-[''] text-[0.9375rem] ${LINK}`}>
                Mark W-9 received
              </button>
            </>
          )}
        </dd>
      </dl>
      {p.set_at && (
        <p className="mt-3 text-[0.9375rem] leading-relaxed text-navy/80">
          {p.name} typed in these details on {monthDay(etDay(p.set_at))}.
        </p>
      )}

      <h2 className="mt-6 text-[0.9375rem] font-semibold text-navy">Lessons {p.name} taught</h2>
      <ul className="mt-2 divide-y divide-navy/10 border-y border-navy/10">
        {p.lessons.map((l, i) => (
          <li key={i} className="flex items-baseline justify-between gap-4 py-2.5 text-[1.0625rem]">
            <span className="text-navy">
              <b>{l.name || l.first}</b> · {shortDay(l.day)}
              {l.no_show ? ' · didn’t show up' : l.minutes ? ` · ${lengthLabel(l.minutes)}` : ''}
            </span>
            <span className="shrink-0 font-bold tabular-nums text-navy">{money(l.amount)}</span>
          </li>
        ))}
      </ul>

      {!paid && (
        <>
          <p className="mt-5 text-[1.0625rem] leading-relaxed text-navy">
            {p.method === 'paypal'
              ? `First send ${money(p.amount)} from Green Streets’ PayPal account.`
              : 'First send the check with Bill Pay on Cambridge Savings Bank’s website.'}
          </p>
          <button type="button" disabled={busy} onClick={() => act('payout_paid')} className={`${BTN} mt-5 bg-forest text-white`}>
            {busy ? 'Saving…' : `I’ve paid ${p.name}`}
          </button>
          <p className="mt-3 text-[0.9375rem] leading-relaxed text-navy/80">This emails {p.name} a receipt for these lessons.</p>
        </>
      )}
      {error}
    </div>
  )
}
