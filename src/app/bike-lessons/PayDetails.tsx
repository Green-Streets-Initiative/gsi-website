'use client'

import { useState } from 'react'
import { MAIL_TO, PAYER, W9_URL, type Pay } from './pay-words'

/*
 * "How should we pay you?" (Shift 01940). PayPal to an email or phone, or a
 * check our bank mails: no bank account numbers, no tax ID. Asked once, on
 * the lesson page after the first report, and kept on the instructor's
 * teaching page to change. The W-9 is asked here but never holds pay (Keith
 * 2026-12-06).
 */

type Method = 'paypal' | 'check'

const LINK = 'font-bold text-forest underline underline-offset-4 hover:opacity-80'
const HEAD = '[font-family:var(--font-overpass),Trebuchet_MS,sans-serif] font-extrabold leading-tight text-navy'
const FIELD =
  'mt-1.5 w-full rounded-xl border-2 border-navy/15 bg-white px-3 text-[1.0625rem] text-navy placeholder:text-navy/60 focus:border-forest focus:outline-none'

const METHODS: { id: Method; title: string; line: string }[] = [
  { id: 'paypal', title: 'PayPal', line: 'To the email or phone number on your PayPal account. It arrives the day we send it.' },
  { id: 'check', title: 'Check in the mail', line: 'Our bank mails it on the Monday we pay. It usually arrives within a week.' },
]

const ERRORS: Record<string, string> = {
  name: 'Enter your full name.',
  paypal: 'Enter the email or phone number you use with PayPal.',
  check: 'Enter the address where we should mail the check.',
  failed: 'That didn’t save. Please try again.',
}

export default function PayDetails({
  pay,
  email,
  save,
  lead = false,
}: {
  pay: Pay
  /** Their email on file, to start the PayPal box with. */
  email: string | null
  /** Saves; resolves to false when the server refused a field. */
  save: (d: { method: Method; to: string; name: string }) => Promise<'ok' | 'to' | 'name' | 'failed'>
  lead?: boolean
}) {
  const [editing, setEditing] = useState(!pay.method)
  const [method, setMethod] = useState<Method | null>(pay.method ?? 'paypal')
  const [name, setName] = useState(pay.name ?? '')
  const [paypal, setPayPal] = useState(pay.method === 'paypal' ? pay.to ?? '' : email ?? '')
  const [address, setAddress] = useState(pay.method === 'check' ? pay.to ?? '' : '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const Title = lead ? 'h1' : 'h2'
  const size = lead ? 'text-[1.75rem]' : 'text-[1.375rem]'

  async function submit() {
    if (!method) return
    const to = method === 'paypal' ? paypal.trim() : address.trim()
    if (name.trim().length < 2) return setError('name')
    if (method === 'paypal' ? to.length < 5 : to.replace(/\s/g, '').length < 10) return setError(method)
    setBusy(true)
    setError(null)
    const out = await save({ method, to, name: name.trim() })
    setBusy(false)
    if (out === 'ok') setEditing(false)
    else setError(out === 'to' ? method : out)
  }

  const w9 = !pay.w9 && (
    <p className="mt-5 border-t border-navy/10 pt-4 text-[0.9375rem] leading-relaxed text-navy">
      We need a W-9 from you so we can send you a 1099 tax form in January. Fill in{' '}
      <a href={W9_URL} target="_blank" rel="noopener noreferrer" className={LINK}>the IRS form</a>{' '}
      and email it to <a href={`mailto:${PAYER}?subject=W-9`} className={LINK}>{PAYER}</a>, or mail it to {MAIL_TO}. We pay
      you every Monday whether or not it’s in.
    </p>
  )

  if (!editing && pay.method && pay.to) {
    return (
      <div id="pay" className="scroll-mt-24 rounded-[22px] bg-white p-6 sm:p-7">
        <Title className={`${HEAD} ${size}`}>How we pay you</Title>
        <p className="mt-3 whitespace-pre-line text-[1.0625rem] leading-relaxed text-navy">
          {pay.method === 'paypal'
            ? `We’ll pay you by PayPal to ${pay.to}.`
            : `We’ll mail your checks to ${pay.name ? `${pay.name}, ` : ''}${pay.to.replace(/\s*\n\s*/g, ', ')}.`}
        </p>
        <button type="button" onClick={() => setEditing(true)} className={`relative after:absolute after:-inset-x-2 after:-inset-y-3 after:content-[''] mt-3 text-[0.9375rem] ${LINK}`}>
          Change
        </button>
        {w9}
      </div>
    )
  }

  return (
    <div id="pay" className="scroll-mt-24 rounded-[22px] bg-white p-6 sm:p-7">
      <Title className={`${HEAD} ${size}`}>How should we pay you?</Title>
      <p className="mt-2 text-[1.0625rem] leading-relaxed text-navy">
        We’ll pay every lesson this way. You can change it whenever you like.
      </p>

      <fieldset className="mt-5">
        <legend className="sr-only">How to pay you</legend>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {METHODS.map((m) => {
            const on = method === m.id
            return (
              <label
                key={m.id}
                className={`flex cursor-pointer flex-col rounded-2xl border-2 px-4 py-3.5 transition-colors ${
                  on ? 'border-forest bg-forest/[0.06]' : 'border-navy/15 bg-white hover:border-navy/30'
                }`}
              >
                <input
                  type="radio"
                  name="pay-method"
                  value={m.id}
                  checked={on}
                  onChange={() => {
                    setMethod(m.id)
                    setError(null)
                  }}
                  className="sr-only"
                />
                <span className="flex items-center gap-2 text-[1.0625rem] font-bold text-navy">
                  <span
                    aria-hidden
                    className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${on ? 'border-forest' : 'border-navy/30'}`}
                  >
                    {on && <span className="h-2.5 w-2.5 rounded-full bg-forest" />}
                  </span>
                  {m.title}
                </span>
                <span className="mt-1 text-[0.9375rem] leading-snug text-navy/80">{m.line}</span>
              </label>
            )
          })}
        </div>
      </fieldset>

      {method && (
        <div className="mt-5">
          <label htmlFor="pay-name" className="block text-[0.9375rem] font-semibold text-navy">Your full name</label>
          <input
            id="pay-name"
            value={name}
            autoComplete="name"
            onChange={(e) => setName(e.target.value)}
            className={`${FIELD} min-h-[48px]`}
            aria-invalid={error === 'name'}
          />
          {method === 'paypal' ? (
            <>
              <label htmlFor="pay-paypal" className="mt-4 block text-[0.9375rem] font-semibold text-navy">
                Email or phone number for PayPal
              </label>
              <input
                id="pay-paypal"
                value={paypal}
                inputMode="email"
                autoComplete="email"
                onChange={(e) => setPayPal(e.target.value)}
                className={`${FIELD} min-h-[48px]`}
                aria-invalid={error === 'paypal'}
              />
            </>
          ) : (
            <>
              <label htmlFor="pay-address" className="mt-4 block text-[0.9375rem] font-semibold text-navy">Mailing address</label>
              <textarea
                id="pay-address"
                value={address}
                rows={3}
                autoComplete="street-address"
                onChange={(e) => setAddress(e.target.value)}
                className={`${FIELD} py-2.5 leading-snug`}
                aria-invalid={error === 'check'}
              />
            </>
          )}
          <button
            type="button"
            onClick={submit}
            disabled={busy}
            className="mt-5 flex min-h-[56px] w-full items-center justify-center rounded-2xl bg-forest px-6 text-[1.0625rem] font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {busy ? 'Saving…' : 'Save'}
          </button>
        </div>
      )}
      <p className="mt-3 min-h-[1px] text-[0.9375rem] font-semibold text-[#B42318]" role="alert">
        {error ? ERRORS[error] : null}
      </p>
      {w9}
    </div>
  )
}
