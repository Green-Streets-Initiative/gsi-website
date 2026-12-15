import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { CONTAINER } from '@/app/move-in/sign'
import HostForm from './HostForm'

/*
 * gogreenstreets.org/walk-audits: where a new volunteer joins a walk audit
 * (Keith 2026-12-11, option A of the walk audit review). The volunteer
 * sign-up (/get-involved) links here for people who like organizing or
 * behind-the-scenes work.
 *
 * Personas: `volunteer` (proposed) joins a listed walk or asks to host one;
 * `event-goer` joins a walk. Listed walks come from get_listed_walk_audits
 * (Shift 01976): an audit shows here when an admin sets `listed` and its date
 * is today or later. With none listed, the page leads with hosting.
 */

export const metadata: Metadata = {
  title: 'Walk audits: walk a street with neighbors | Green Streets Initiative',
  description:
    'Walk a street with neighbors for about an hour, answer up to 8 quick questions at each stop on your phone, and the organizer takes what you found to the city. Join a walk, or ask about one near you.',
  alternates: { canonical: 'https://www.gogreenstreets.org/walk-audits' },
  openGraph: {
    title: 'Walk a street with neighbors and tell the city what needs fixing',
    description: 'Walk a street with neighbors for about an hour. The organizer takes what you found to the city.',
    url: 'https://www.gogreenstreets.org/walk-audits',
    siteName: 'Green Streets Initiative',
    type: 'website',
    images: [{ url: 'https://www.gogreenstreets.org/images/walk-audits/walk-audit-phone-v3.jpg', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Walk a street with neighbors and tell the city what needs fixing',
    description: 'Walk a street with neighbors for about an hour. The organizer takes what you found to the city.',
    images: ['https://www.gogreenstreets.org/images/walk-audits/walk-audit-phone-v3.jpg'],
  },
}


interface ListedWalk {
  title: string
  area_label: string | null
  city: string | null
  scheduled_for: string
  starts_at: string | null
  meet_place: string | null
  organizer_name: string | null
  org_name: string | null
  participant_token: string
}

// The walk itself on a phone: stop 1's yes-or-no questions (a screenshot of
// /walk-audit on the test audit, retaken 2026-12-12; cropped above the second question so it ends cleanly).
const PHONE = {
  src: '/images/walk-audits/stop-questions-phone-v5.jpg',
  w: 914,
  h: 1040,
  alt: 'A phone showing stop 1 of a walk audit: the first yes-or-no question about the corner, answered Yes',
}

// Words through the copy step (build plan, Tue Dec 15).
const COPY_WHAT_IT_IS = 'A walk audit is a group walk where neighbors check how a street works for people walking.'
const COPY_INTRO = 'About an hour. You stop at a few places, answer up to 8 quick questions at each one on your phone and take photos. No app to download. Afterward, the walk\u2019s leader takes what the group found to the city.'
const COPY_PICTURE_CAPTION = 'What you\u2019ll see on your phone'
const COPY_DATA_LEAD = 'On a town committee or a walking or biking group?'
const COPY_DATA_LINK = 'Get the results of every walk audit'

const TEST_AUDIT_ID = 'a709603b-1edb-4d3a-becd-9168373e56a3'

function tile(date: string) {
  const [y, m, d] = date.split('-').map(Number)
  const day = new Date(y, m - 1, d)
  return {
    month: day.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
    day: d,
    weekday: day.toLocaleDateString('en-US', { weekday: 'short' }),
  }
}

function timeLabel(t: string | null): string {
  const m = t?.match(/^(\d{1,2}):(\d{2})/)
  if (!m) return ''
  const h = Number(m[1])
  return `${h % 12 || 12}${m[2] === '00' ? '' : `:${m[2]}`} ${h < 12 ? 'AM' : 'PM'}`
}

export default async function WalkAuditsPage({ searchParams }: { searchParams: Promise<{ preview?: string }> }) {
  const db = createServerSupabaseClient()
  const { data } = await db.rpc('get_listed_walk_audits')
  const walks = (Array.isArray(data) ? data : []) as ListedWalk[]
  // On a local dev server only, ?preview=1 lists the test audit so the
  // "Walk audits coming up" list can be checked without listing a walk publicly.
  if (process.env.NODE_ENV === 'development' && (await searchParams).preview === '1' && walks.length === 0) {
    const { data: t } = await db.from('walk_audits')
      .select('title, area_label, city, scheduled_for, starts_at, meet_place, organizer_name, org_name, participant_token')
      .eq('id', TEST_AUDIT_ID).maybeSingle()
    if (t?.scheduled_for) walks.push(t as ListedWalk)
  }

  // Local dev only: ?preview=error shows the form's error line without sending;
  // ?preview=sent sends nothing but fires the form's event with test: true.
  const previewMode = process.env.NODE_ENV === 'development' ? (await searchParams).preview : undefined
  const previewError = previewMode === 'error'
  const previewSent = previewMode === 'sent'

  // Framed as a picture of the phone, with a caption and a soft bottom edge,
  // so it never reads as a live form (reviews 13 and 15).
  const picture = (sizes: string, max: string) => (
    <figure className={`mx-auto w-full ${max}`}>
      <figcaption className="mb-2 text-center text-[15px] font-semibold text-navy">{COPY_PICTURE_CAPTION}</figcaption>
      <div className="relative overflow-hidden rounded-[28px] border-[6px] border-navy bg-white shadow-md">
        <Image src={PHONE.src} alt={PHONE.alt} width={PHONE.w} height={PHONE.h} priority className="h-auto w-full" sizes={sizes} />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-b from-white/0 to-white" />
      </div>
    </figure>
  )
  const phonePicture = <div className="md:hidden">{picture('340px', 'max-w-[340px]')}</div>

  return (
    <>
      <Nav variant="light" street />
      <main className="bg-white pt-[60px] text-navy">
        {/* Extra room at the foot keeps this form apart from the footer's newsletter sign-up (review 14 Next 5). */}
        <section className={`${CONTAINER} grid gap-8 pb-16 pt-8 md:grid-cols-[1.1fr_1fr] md:gap-12 md:pb-24 md:pt-14`}>
          <div className="space-y-8">
            <div className="space-y-4">
              <h1 className="font-(family-name:--font-headline) text-[2rem] font-extrabold leading-[1.1] md:text-[2.75rem]">
                Walk a street with neighbors and tell the city what needs fixing
              </h1>
              <p className="max-w-[34rem] text-[17px] leading-relaxed text-wa-body">
                {COPY_WHAT_IT_IS} {COPY_INTRO}
              </p>
            </div>
            {walks.length > 0 && (
              <div>
                <h2 className="font-(family-name:--font-headline) text-[1.5rem] font-extrabold">Walk audits coming up</h2>
                <ul className="mt-4 space-y-3">
                  {walks.map((w) => {
                    const t = tile(w.scheduled_for)
                    const time = timeLabel(w.starts_at)
                    return (
                      <li key={w.participant_token}>
                        <Link
                          href={`/walk-audit/${w.participant_token}`}
                          className="flex items-center gap-4 rounded-2xl border border-gray-300 p-4 transition-colors hover:border-blue"
                        >
                          <div className="w-[58px] shrink-0 overflow-hidden rounded-[10px] border-2 border-navy text-center" aria-hidden>
                            <div className="bg-navy py-0.5 text-[13px] font-bold text-white">{t.month}</div>
                            <div className="font-(family-name:--font-headline) pb-0.5 pt-1 text-[22px] font-extrabold">{t.day}</div>
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-[17px] font-bold">{w.title}</p>
                            <p className="text-[15px] font-semibold text-navy">{t.weekday}{time ? ` at ${time}` : ''}</p>
                            {(w.meet_place || w.area_label) && (
                              <p className="text-[15px] text-wa-body">
                                Meet at {w.meet_place ?? w.area_label}{w.city ? `, ${w.city}` : ''}
                              </p>
                            )}
                          </div>
                          <span className="shrink-0 text-[15px] font-bold text-blue">Join</span>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}
            {/* Phones: the walk itself. With walks listed it sits between them and
                the form (gate reviews 3 and 4); with none, the form comes first
                so the one thing to do is on the first screen (review 10 Next 4). */}
            {walks.length > 0 && phonePicture}
            <div className="rounded-2xl bg-[#F4F6FA] p-6">
              <h2 className="font-(family-name:--font-headline) text-[1.5rem] font-extrabold">
                {walks.length > 0 ? 'No walk audit near you?' : 'Join a walk audit, or host one'}
              </h2>
              <HostForm previewError={previewError} previewSent={previewSent} volunteerLine={walks.length === 0} />
            </div>
            {walks.length === 0 && phonePicture}
            <p className="text-[15px] text-wa-body">
              {COPY_DATA_LEAD}{' '}
              <Link href="/data" className="font-semibold text-blue underline underline-offset-2">{COPY_DATA_LINK}</Link>
            </p>
          </div>
          <div className="hidden md:sticky md:top-24 md:block md:self-start">{picture('(min-width: 768px) 400px, 360px', 'max-w-[400px]')}</div>
        </section>
      </main>
      <Footer variant="light" />
    </>
  )
}
