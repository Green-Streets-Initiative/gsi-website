import Link from 'next/link'
import { ArrowRight } from '@phosphor-icons/react/dist/ssr'

/*
 * The way into /january from the "How to pay for the T" guide and the home
 * page (Keith 2026-12-14). One real trip as bars so the reader sees what the
 * page gives before they click.
 *
 * The minutes are the commute advisor's answer for Davis Square to
 * Kendall/MIT, arriving 9:00 AM on a weekday, asked on 2026-12-14
 * (/api/commute/recommend): Red Line 16, bike 24 (protected lane), driving
 * 31 on a clear morning and up to 45 in traffic. Re-ask before changing them.
 *
 * Words: copywriting-kit:landing-page-copy, three blind reader rounds
 * (2026-12-14); the readers asked for a comparison and "no email needed".
 */

const TRIP: { way: string; minutes: number; upTo?: number; color: string }[] = [
  { way: 'Red Line', minutes: 16, color: '#DA291C' },
  { way: 'Bike', minutes: 24, color: '#2D6A4F' },
  { way: 'Driving', minutes: 31, upTo: 45, color: '#5B6075' },
]
const SCALE = 45

/** The boxes come down when January is over (Eastern time, end of Jan 31, 2027). */
export const JANUARY_ENDS = Date.parse('2027-02-01T05:00:00Z')

/** The guide box: English T-fare guide only, until January ends. */
/** The boxes into /january (home page, T-fare guide) show once the page has passed its review. */
export const JANUARY_BOXES_ON = false

/** The home page shows its box in English until January ends. */
export function showJanuaryHomeBox(locale: string): boolean {
  return JANUARY_BOXES_ON && locale === 'en' && Date.now() < JANUARY_ENDS
}

export function showJanuaryBox(locale: string, slug: string): boolean {
  return JANUARY_BOXES_ON && locale === 'en' && slug === 'how-to-pay-for-the-t' && Date.now() < JANUARY_ENDS
}

const WORDS = {
  guide: {
    title: 'See your January on the T',
    line: 'Type your trip to see your minutes and dollars for the month. No email needed.',
  },
  home: {
    title: 'See your January by T, bike or on foot',
    line: 'Pick a goal, type your trip and see your minutes and dollars for the month. No email needed.',
  },
}

export default function JanuaryBox({ placement, className = '' }: { placement: 'guide' | 'home'; className?: string }) {
  const w = WORDS[placement]
  return (
    <aside className={`rounded-[14px] border border-[rgba(25,26,46,0.12)] bg-white p-5 sm:p-6 ${className}`}>
      <div className="grid gap-5 md:grid-cols-[1fr_1fr] md:items-center md:gap-8">
        <div>
          <h2 className="font-headline text-[1.5rem] font-extrabold leading-tight text-[#191A2E] sm:text-[1.75rem]">{w.title}</h2>
          <p className="mt-2 text-[17px] leading-relaxed text-[#4A4D68]">{w.line}</p>
          <Link
            href={`/january?from=${placement}`}
            className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#2D6A4F] px-5 text-[1rem] font-bold text-white transition-colors hover:bg-[#1F4D3A]"
          >
            Try my trip
            <ArrowRight size={18} weight="bold" aria-hidden />
          </Link>
        </div>
        <figure className="m-0">
          <figcaption className="mb-3 text-[15px] font-semibold text-[#191A2E]">Davis station to Kendall/MIT station, door to door, arriving at 9 on a weekday</figcaption>
          <ul className="space-y-2.5">
            {TRIP.map((r) => (
              <li key={r.way} className="grid grid-cols-[4.75rem_1fr] items-center gap-3">
                <span className="text-[15px] text-[#191A2E]">{r.way}</span>
                <span className="relative block h-7">
                  {r.upTo && (
                    <span className="absolute inset-y-0 left-0 rounded-[6px] bg-[#5B6075]/20" style={{ width: `${(r.upTo / SCALE) * 100}%` }} aria-hidden />
                  )}
                  <span className="absolute inset-y-0 left-0 rounded-[6px]" style={{ width: `${(r.minutes / SCALE) * 100}%`, background: r.color }} aria-hidden />
                  <span className="absolute inset-y-0 left-2 flex items-center text-[14px] font-bold text-white">
                    {r.upTo ? `${r.minutes} to ${r.upTo} min` : `${r.minutes} min`}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </figure>
      </div>
    </aside>
  )
}
