import type { Metadata } from 'next'
import Image from 'next/image'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import { BUTTON, CONTAINER } from '../move-in/sign'

/**
 * The Shift Ambassador kit (2026-12-07): what a volunteer who signed up for
 * the role on /get-involved needs to go out the same week. One action: make
 * your handout (/ambassadors/me). Reached from the end of the training and
 * from the ambassador page, so noindex and not in the sitemap.
 *
 * Copy: Shift docs/programs/volunteers/ambassador-kit-2026-12-07/copy.md (E),
 * written with copywriting-kit:landing-page-copy, three reader-test rounds.
 * Persona: the ambassador is `car-light-regular`; the people they talk to are
 * `first-timer`, `family` and `fed-up-commuter`.
 */

export const metadata: Metadata = {
  title: 'Shift Ambassador kit | Green Streets Initiative',
  description: 'Your handout, what to say, and how to get someone set up with Shift.',
  robots: { index: false, follow: false },
}

const HEAD = '[font-family:var(--font-overpass),Trebuchet_MS,sans-serif] font-extrabold text-navy'
const BODY = 'text-[17px] leading-[1.5] text-navy/85'

const BEFORE = [
  'Get Shift on your own phone and plan a trip with it.',
  'Make your handout with your own QR code. Print a few, or show it on your phone.',
  'Plan where and when with Keith Anderson, our executive director. He’ll email you after you sign up to set up a call.',
]

const SAY = [
  '“Is there a short trip you make most weeks, like to school, the store or work?”',
  '“Have you ever done that one on foot, by bike, or on the bus or train?”',
  '“There’s a free app called Shift that shows you the ways to get there. Want to look at that trip together?”',
]

const YES = [
  'They scan your QR code and download Shift. It’s free.',
  'They sign in and enter the invite code from your handout.',
  'They type where they’re going and see the ways there.',
  'Ask them to try it once this week.',
]

function Steps({ items }: { items: string[] }) {
  return (
    <ol className="mt-5 grid gap-3">
      {items.map((t, i) => (
        <li key={i} className={`flex gap-3 ${BODY}`}>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy text-[15px] font-bold text-white">{i + 1}</span>
          <span className="pt-0.5">{t}</span>
        </li>
      ))}
    </ol>
  )
}

export default function AmbassadorKitPage() {
  return (
    <>
      <Nav variant="light" />
      <main className="bg-cream pt-[60px]">
        <div className={`${CONTAINER} grid gap-14 py-10 md:gap-20 md:py-16`}>
          {/* Hero: the one action, beside the kind of place ambassadors go. */}
          <section className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_480px] lg:items-center">
            <div>
              <h1 className={`${HEAD} text-[clamp(34px,5vw,52px)] leading-[1.03]`}>Shift Ambassador kit</h1>
              <p className="mt-4 max-w-[560px] text-[clamp(18px,2vw,21px)] font-semibold leading-snug text-navy/85">
                Your handout, what to say, and how to get someone set up.
              </p>
              <a href="/ambassadors/me" className={`${BUTTON} mt-7`}>Make your handout</a>
              <nav aria-label="On this page" className="mt-6 flex flex-wrap gap-2">
                {[['#before', 'Before your first time out'], ['#say', 'What to say'], ['#yes', 'When they say yes']].map(([href, label]) => (
                  <a key={href} href={href} className="inline-flex min-h-[44px] items-center rounded-full border border-navy/20 bg-white px-4 text-[15px] font-semibold text-navy hover:border-navy/45">{label}</a>
                ))}
              </nav>
            </div>
            <figure className="overflow-hidden rounded-[18px] border border-navy/10 bg-white">
              <div className="relative h-[170px] sm:h-[280px] lg:h-[320px]">
                <Image src="/organizer-kit/walk-ride-day-2014.jpg" alt="People with bikes talking by a tent on Boston City Hall Plaza at Walk/Ride Day" fill priority className="object-cover object-[50%_55%]" sizes="(min-width: 1024px) 480px, 100vw" />
              </div>
              <figcaption className="px-4 pb-3 pt-2.5 text-[14px] text-navy/75">Walk/Ride Day, City Hall Plaza, Boston. Photo: MassDOT</figcaption>
            </figure>
          </section>

          <section id="before" aria-labelledby="before-h" className="scroll-mt-20">
            <h2 id="before-h" className={`${HEAD} text-[clamp(26px,3.4vw,34px)]`}>Before your first time out</h2>
            <Steps items={BEFORE} />
          </section>

          <section id="say" aria-labelledby="say-h" className="scroll-mt-20 rounded-[22px] bg-navy px-6 py-8 sm:px-10 sm:py-10">
            <h2 id="say-h" className="[font-family:var(--font-overpass),Trebuchet_MS,sans-serif] text-[clamp(26px,3.4vw,34px)] font-extrabold text-white">What to say</h2>
            <ul className="mt-5 grid gap-4">
              {SAY.map((t, i) => (
                <li key={i} className="border-l-4 border-[#BAF14D] pl-4 text-[19px] leading-snug text-white">{t}</li>
              ))}
            </ul>
            <p className="mt-6 text-[17px] text-white/85">A “no” is fine. Give them your handout and thank them.</p>
          </section>

          <section id="yes" aria-labelledby="yes-h" className="scroll-mt-20 grid grid-cols-1 gap-8 md:grid-cols-[1fr_260px] md:items-start">
            <div>
              <h2 id="yes-h" className={`${HEAD} text-[clamp(26px,3.4vw,34px)]`}>When they say yes</h2>
              <Steps items={YES} />
              <p className={`mt-6 max-w-[640px] ${BODY}`}>
                Your ambassador page shows the first name of each person who joined with your code, when they joined, and
                whether they&apos;ve made a trip. It never shows where they went.
              </p>
              <a href="/ambassadors/me" className={`${BUTTON} mt-6`}>Make your handout</a>
              <p className="mt-5 text-[15px] text-navy/80">Questions? Email info@gogreenstreets.org.</p>
            </div>
            <figure className="mx-auto w-[220px] md:mx-0 md:w-[240px]">
              <div className="overflow-hidden rounded-[18px] border border-navy/15">
                <Image src="/ambassadors/commute-plan.jpg" alt="Shift's plan for a trip from Commonwealth Ave to downtown Boston: leave by 7:42 AM on a bike, 18 minutes door to door" width={585} height={1020} className="h-auto w-full" />
              </div>
              <figcaption className="mt-2 text-[14px] leading-snug text-navy/75">A trip in Shift: Commonwealth Ave to downtown Boston</figcaption>
            </figure>
          </section>
        </div>
      </main>
      <Footer />
    </>
  )
}
