import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { Bike, CalendarDays, Footprints, Landmark, Lock, Mail, TrainFront } from 'lucide-react'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import { MEDIA_BASE } from '@/lib/media'
import { CONTAINER, GSI_FONT } from '../../move-in/sign'
import PhoneFrame from '../../shift/_components/PhoneFrame'
import Actions from '../town-challenge/Actions'

/**
 * Every way Green Streets works with a Massachusetts city or town, for town
 * staff (persona `town-staff`). Asset 2 of the Municipality Program.
 *
 * Copy: docs/programs/municipalities/drafts/2026-12-for-towns-page-copy.md in
 * the Shift repo (landing-page-copy skill, three blind reader rounds,
 * 2026-12-08). No prices on the page (Keith 2026-11-12): the cost comes in the
 * proposal after a call. It leads with the Town Challenge because readers
 * ranked the Uber and Lyft fee money and the under-$10,000 line first.
 *
 * Built on top of towns/2026-11-town-challenge-v2: it reuses that page's
 * Actions and booking link, and links to /programs/town-challenge, so it goes
 * live with v2 or after it. Not indexed until Keith approves it.
 */

export const metadata: Metadata = {
  title: 'For Massachusetts cities and towns | Green Streets Initiative',
  description:
    'A three-month resident challenge you can pay for with your Uber and Lyft fee money, resident stories on video, and a free town page and digest.',
  openGraph: {
    title: 'A resident challenge you can pay for with your Uber and Lyft fee money',
    description:
      'A three-month resident challenge you can pay for with your Uber and Lyft fee money, resident stories on video, and a free town page and digest.',
    url: 'https://www.gogreenstreets.org/programs/for-towns',
    images: [{ url: '/images/shift-app/employer-prizes-2026-10.png', alt: 'A challenge in the Shift app with its gift card' }],
  },
  twitter: { card: 'summary_large_image', images: ['/images/shift-app/employer-prizes-2026-10.png'] },
  robots: { index: false, follow: false },
}

const HEAD = '[font-family:var(--font-overpass),Trebuchet_MS,sans-serif] font-extrabold text-navy'

/** Two residents from past studies, in their own words (consent per What Moves Us). */
const STORIES = [
  {
    name: 'Yeylin',
    where: 'Everett student, 2023',
    quote: 'Riding the bus gives me time to read.',
    src: `${MEDIA_BASE}/videos/everett-schools/703c7d_c703f18eae7a41ada71e506107b84008.mp4`,
  },
  {
    name: 'Maliah',
    where: 'Cambridge, Frisoli Youth Center, 2023',
    quote: null,
    src: `${MEDIA_BASE}/videos/frisoli-youth-center/703c7d_3c901e20efaf45978ac0328a2510781c.mp4`,
  },
]

function Section({ id, title, children, className = '' }: { id: string; title: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={`scroll-mt-28 py-12 md:py-14 ${className}`}>
      <h2 className={`${HEAD} text-[clamp(1.75rem,3.4vw,2.375rem)] leading-[1.08]`}>{title}</h2>
      <div className="mt-6">{children}</div>
    </section>
  )
}

export default function ForTownsPage() {
  const pay: [typeof Landmark, string, ReactNode][] = [
    [
      Landmark,
      'Uber and Lyft fee money.',
      <>
        State law lets you spend it on &ldquo;programs that support alternative modes of transportation&rdquo; (Chapter 187 of
        the Acts of 2016), and it can go in your December 31 report as a planned use. Chapter 101 of the Acts of 2026 keeps
        the fee coming in after this year.
      </>,
    ],
    [Footprints, 'Mass in Motion,', 'if your city or town has a program.'],
    [Bike, 'A local sponsor.', 'A bank, credit union or shop can pay for the gift cards.'],
  ]

  return (
    <div className="street min-h-screen bg-cream text-navy" style={{ fontFamily: GSI_FONT }}>
      <Nav variant="light" street />

      {/* Hero: the offer readers ranked first, and the yes. */}
      <section className="bg-cream pt-[60px]">
        <div className={`${CONTAINER} pb-4 pt-6 md:pt-10`}>
          <div className="grid items-center gap-8 rounded-[24px] bg-forest px-5 pb-8 pt-7 text-white sm:px-10 sm:pb-10 sm:pt-9 md:grid-cols-[1fr_230px] lg:gap-12">
            <div>
              <h1 className="[font-family:var(--font-overpass),Trebuchet_MS,sans-serif] text-[clamp(2rem,4.4vw,3.125rem)] font-extrabold leading-[1.04] tracking-[-0.01em] text-white">
                A resident challenge you can pay for with your Uber and Lyft fee money
              </h1>
              <p className="mt-5 max-w-[620px] text-[1.125rem] leading-[1.55] text-white/90">
                Green Streets, a Massachusetts nonprofit, runs a three-month challenge that gets residents walking, biking and
                taking the bus and train, then hands you a one-page summary of their trips for your December 31 Uber and Lyft fee report or a
                grant.
              </p>
              <div className="mt-7">
                <Actions town={null} slug={null} light />
              </div>
            </div>
            <figure className="mx-auto w-[150px] md:w-[230px]">
              <PhoneFrame
                src="/images/shift-app/employer-prizes-2026-10.png"
                alt="A challenge in Shift: a $15 gift card a member won for reaching the trip goal"
                className="w-full"
                priority
              />
              <figcaption className="mt-3 text-center text-[14px] leading-snug text-white/85">
                A challenge in Shift this fall, with its gift card.
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <main className={CONTAINER}>
        <Section id="challenge" title="How the challenge works">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-[18px] bg-white px-6 py-6">
              <p className="flex items-center gap-2 text-[1.125rem] font-bold text-navy">
                <TrainFront className="h-5 w-5 text-forest" aria-hidden /> For residents
              </p>
              <p className="mt-3 text-[1.0625rem] leading-[1.6] text-navy/85">
                Residents join Shift, our free app for iPhone and Android, in English, Spanish, Portuguese and Chinese. It
                records each walk, bike ride and bus or train trip by GPS, with its distance.
              </p>
              <p className="mt-3 text-[1.0625rem] leading-[1.6] text-navy/85">
                Each month, residents who make 12 trips that month on foot, by bike or by bus and train get a gift card from a
                local shop. Residents who are just starting out get one for walking, biking or taking transit on 5 different
                days.
              </p>
            </div>
            <div className="rounded-[18px] border-2 border-forest/30 bg-white px-6 py-6">
              <p className="flex items-center gap-2 text-[1.125rem] font-bold text-navy">
                <CalendarDays className="h-5 w-5 text-forest" aria-hidden /> What we do, and what you do
              </p>
              <p className="mt-3 text-[1.0625rem] leading-[1.6] text-navy/85">
                We set it up with your city&rsquo;s name, print about 500 posters and flyers in English, Spanish and
                Portuguese, promote it by email, app notices, social posts and Google ads paid for by our Google nonprofit
                grant, bring a table to one of your events and send the gift cards. Your staff share the announcement, pick
                the event and choose the months with us.
              </p>
            </div>
          </div>
          <p className="mt-6 max-w-[720px] text-[1.0625rem] leading-[1.6] text-navy/80">
            It builds on Walk/Ride Day, the monthly statewide challenge we already run in Shift with gift card drawings.
          </p>
          <a
            href="/programs/town-challenge"
            className="mt-6 inline-flex min-h-[48px] items-center justify-center rounded-full border border-navy/25 px-6 text-[16px] font-bold text-navy transition-colors hover:bg-navy/[0.05]"
          >
            See the challenge in full
          </a>
        </Section>

        <Section id="pay" title="How you pay for it" className="border-t border-navy/10">
          <p className="max-w-[720px] text-[1.125rem] font-bold leading-[1.55] text-navy">
            Each agreement stays under $10,000 for its whole term, so you can buy it directly, like any purchase under that
            line in state purchasing law (Chapter 30B).
          </p>
          <ul className="mt-6 grid gap-4 md:grid-cols-3">
            {pay.map(([Icon, lead, rest]) => (
              <li key={lead} className="rounded-[18px] bg-white px-6 py-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-forest/10 text-forest">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <p className="mt-4 text-[1.0625rem] leading-[1.6] text-navy/85">
                  <b className="text-navy">{lead}</b> {rest}
                </p>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="private" title="What you get, and what stays private" className="border-t border-navy/10">
          <ul className="grid gap-4 md:grid-cols-2">
            <li className="flex gap-3 rounded-[18px] bg-white px-6 py-6">
              <Mail className="mt-1 h-5 w-5 shrink-0 text-forest" aria-hidden />
              <p className="text-[1.0625rem] leading-[1.6] text-navy/85">
                The summary: how many residents took part, the trips they made and how far, and how they got there.
              </p>
            </li>
            <li className="flex gap-3 rounded-[18px] bg-white px-6 py-6">
              <Lock className="mt-1 h-5 w-5 shrink-0 text-forest" aria-hidden />
              <p className="text-[1.0625rem] leading-[1.6] text-navy/85">
                Each resident&rsquo;s trips, routes and home stay private. Nothing we send names a resident, so you can post it
                or release it on a records request.
              </p>
            </li>
          </ul>
        </Section>

        <Section id="other" title="Other ways we work with cities and towns" className="border-t border-navy/10">
          {/* Resident stories: the work Everett and Cambridge paid for, with two of the residents themselves. */}
          <div className="grid gap-8 md:grid-cols-[1fr_1fr]">
            <div>
              <h3 className={`${HEAD} text-[1.5rem] leading-tight`}>Resident stories on video</h3>
              <p className="mt-3 text-[1.0625rem] leading-[1.6] text-navy/85">
                Residents tell their own stories, in their own languages, about a project, a street or how they get around.
                You get a report, a short highlight video and a public page. The Everett Planning Department hired us in 2023
                to find out how its students get to school: a survey from kindergarten to 12th grade, 19 video conversations
                with students, staff and parents, and a final report. Half of students walk, and they named Santilli Circle,
                Broadway and Ferry Street as the streets that worried them.
              </p>
              <p className="mt-3 text-[1.0625rem] leading-[1.6] text-navy/85">
                In Cambridge, the Public Health Department and the Sasaki Foundation paid for our survey of more than 200 young
                people and video conversations with 19 of them. Twelve of the 19 wanted to bike, but only two mainly got around
                by bike.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <a href="/programs/what-moves-us/everett-schools" className="inline-flex min-h-[44px] items-center font-bold text-forest underline underline-offset-4">Everett schools study</a>
                <a href="/programs/what-moves-us/frisoli-youth-center" className="inline-flex min-h-[44px] items-center font-bold text-forest underline underline-offset-4">Cambridge youth study</a>
              </div>
            </div>
            <ul className="grid gap-4 sm:grid-cols-2">
              {STORIES.map((s) => (
                <li key={s.name} className="overflow-hidden rounded-[18px] border border-navy/10 bg-white">
                  <div className="relative w-full pb-[100%]">
                    <video controls preload="metadata" className="absolute inset-0 h-full w-full bg-black object-contain" src={`${s.src}#t=2`} />
                  </div>
                  <div className="px-4 py-3">
                    {s.quote && <p className="text-[15px] leading-[1.5] text-navy">&ldquo;{s.quote}&rdquo;</p>}
                    <p className="mt-1 text-[14px] font-bold text-navy/75">{s.name}, {s.where}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <div className="rounded-[18px] bg-white px-6 py-6">
              <h3 className={`${HEAD} text-[1.5rem] leading-tight`}>A full year</h3>
              <p className="mt-3 text-[1.0625rem] leading-[1.6] text-navy/85">
                The challenge in the spring and the fall, plus a resident story project or two walk audits with residents, plus
                a short report on residents&rsquo; trips every three months once enough of them use Shift.
              </p>
            </div>
            <div className="rounded-[18px] bg-white px-6 py-6">
              <h3 className={`${HEAD} text-[1.5rem] leading-tight`}>Free</h3>
              <p className="mt-3 text-[1.0625rem] leading-[1.6] text-navy/85">
                A page on gogreenstreets.org for your city with local events, and an email digest residents can sign up for
                that lists your posted public meetings, surveys and hearings about streets and transit. We pick them up from
                your website.
              </p>
              <a href="/shift/towns" className="mt-3 inline-flex min-h-[44px] items-center font-bold text-forest underline underline-offset-4">See the town pages</a>
            </div>
          </div>
        </Section>

        <section id="book" className="mb-14 rounded-[24px] bg-forest px-6 py-8 text-white sm:px-10">
          <h2 className="[font-family:var(--font-overpass),Trebuchet_MS,sans-serif] text-[clamp(1.5rem,3vw,2.125rem)] font-extrabold leading-[1.1] text-white">
            Book a 30-minute call
          </h2>
          <p className="mt-3 max-w-[620px] text-[1.0625rem] leading-[1.55] text-white/90">
            On the call we pick the months and the goals. After it, we send a short proposal with the cost.
          </p>
          <div className="mt-6"><Actions town={null} slug={null} light /></div>
        </section>
      </main>

      <Footer variant="light" />
    </div>
  )
}
