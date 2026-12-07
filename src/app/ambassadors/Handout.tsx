'use client'

import Image from 'next/image'
import QRCode from 'qrcode'
import { useEffect, useState } from 'react'

/**
 * The Shift Ambassador handout: one printed letter page a volunteer hands to
 * someone at a market or school pickup. The QR code is the volunteer's own
 * friend link (shift.gogreenstreets.org/refer/<CODE>, whose landing page shows
 * the code and copies it on the way to the store), and the code is printed
 * too, for the sign-in screen's invite-code box.
 *
 * Copy: Shift docs/programs/volunteers/ambassador-kit-2026-12-07/copy.md (F),
 * written with copywriting-kit:landing-page-copy, three reader-test rounds.
 * The picture is the real app's commute plan (test account, Oct 2026).
 */

export function referLink(code: string) {
  return `https://shift.gogreenstreets.org/refer/${code}`
}

const HEAD = '[font-family:var(--font-overpass),Trebuchet_MS,sans-serif] font-extrabold text-navy'

/** The volunteer's QR code (their friend link), drawn as SVG so it prints sharp. */
export function QrCode({ code }: { code: string }) {
  const [qr, setQr] = useState<string | null>(null)
  useEffect(() => {
    QRCode.toString(referLink(code), { type: 'svg', margin: 0, color: { dark: '#191A2E', light: '#ffffff' } })
      .then(setQr)
      .catch(() => setQr(null))
  }, [code])
  return qr ? <div className="h-full w-full [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: qr }} /> : null
}

export default function Handout({ code, firstName }: { code: string; firstName: string }) {

  return (
    <article
      className="handout mx-auto w-full max-w-[720px] rounded-[18px] border border-navy/15 bg-white p-6 text-navy sm:p-9 print:max-w-none print:rounded-none print:border-0 print:p-0"
      aria-label="Your handout"
    >
      <h2 className={`${HEAD} text-[clamp(24px,4vw,32px)] leading-[1.1] text-balance`}>
        What does your trip to work or school cost by car, bus, bike or on foot?
      </h2>
      <p className="mt-3 text-[17px] leading-snug text-navy/85">
        Shift, a free app from Green Streets Initiative, a nonprofit in Somerville, shows you side by side.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-[200px_1fr] sm:items-start print:grid-cols-[190px_1fr]">
        <figure className="mx-auto w-[200px] sm:mx-0">
          <div className="overflow-hidden rounded-[14px] border border-navy/15">
            <Image src="/ambassadors/commute-plan.jpg" alt="Shift's plan for a trip from Commonwealth Ave to downtown Boston: leave by 7:42 AM on a bike, 18 minutes door to door, $0.44 a day" width={585} height={1020} className="h-auto w-full" />
          </div>
          <figcaption className="mt-1.5 text-[13px] leading-snug text-navy/75">A trip in Shift: Commonwealth Ave to downtown Boston</figcaption>
        </figure>

        <div>
          <ul className="grid gap-3 text-[17px] leading-snug">
            <li className="flex gap-2.5"><span aria-hidden className="mt-[9px] h-2 w-2 shrink-0 rounded-full bg-[#52B788]" />Tell it the trips you make every week. It shows the ways to get there, how long each takes, and what each costs over a year.</li>
            <li className="flex gap-2.5"><span aria-hidden className="mt-[9px] h-2 w-2 shrink-0 rounded-full bg-[#52B788]" />See when the next bus or train is coming, with live MBTA times.</li>
            <li className="flex gap-2.5"><span aria-hidden className="mt-[9px] h-2 w-2 shrink-0 rounded-full bg-[#52B788]" />Find Bluebikes nearby and a bike route on quieter streets and bike lanes.</li>
          </ul>

          <div className="mt-6 flex flex-col items-start gap-4 rounded-[14px] bg-[#F4F8EE] p-4 min-[480px]:flex-row min-[480px]:items-center min-[480px]:gap-5 print:flex-row print:items-center print:bg-white print:border print:border-navy/20">
            <div className="h-[140px] w-[140px] shrink-0 bg-white p-1.5 min-[480px]:h-[116px] min-[480px]:w-[116px]" role="img" aria-label="QR code to get Shift">
              <QrCode code={code} />
            </div>
            <div className="text-[15px] leading-snug">
              <p className="text-[17px] font-bold">Scan to get Shift.</p>
              <p className="mt-1">Free for iPhone and Android. You sign up with your email.</p>
              <p className="mt-2">
                When you sign in, enter invite code <strong className="whitespace-nowrap tracking-wide">{code}</strong>
                {firstName ? <> from {firstName}, a Green Streets volunteer.</> : <> from a Green Streets volunteer.</>}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-7">
        <p className="text-[15px] text-navy/85">Write down the trip you&apos;ll try, so you remember:</p>
        <div className="mt-6 border-b-2 border-dotted border-navy/40" />
      </div>

      <p className="mt-6 text-[14px] text-navy/75">gogreenstreets.org/shift</p>
    </article>
  )
}
