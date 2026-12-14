'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { ArrowDown, Clock, CurrencyDollar, Heartbeat } from '@phosphor-icons/react'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import PhotoCredit from '@/components/PhotoCredit'
import EmailSignup from '@/components/email/EmailSignup'
import AdvisorFlow, { PLAN_STEP, type PlanContext } from '@/components/commute/AdvisorFlow'
import JanuaryNumbers, { JanuaryCard, januaryPick, type JanuaryTile } from '@/components/january/JanuaryNumbers'
import { toneClass } from '@/components/events/EventsTone'
import '@/components/events/events-tone.css'
import type { Motivation } from '@/lib/types/commute'

/*
 * /january: "What's your resolution for January?" (Keith 2026-12-14, in
 * place of PLG L-32's trip-count pledge: a goal is easier to picture than a
 * number of trips). The reader picks goals (money, time, exercise), types the
 * trip they make most, and sees "Your January" in the commute advisor's own
 * numbers above the advisor's plan, sorted for their first goal. Then a
 * Monday email through January (topic january_checkins), or Shift.
 *
 * The flow is the Commute Advisor's (AdvisorFlow), sharing its saved trip,
 * so someone who planned there lands on their plan here and the other way
 * round. Words: copywriting-kit:landing-page-copy, three blind reader rounds
 * on 2026-12-14.
 */

const GOALS: { value: Motivation; label: string; Icon: typeof Clock }[] = [
  { value: 'money', label: 'Save money', Icon: CurrencyDollar },
  { value: 'time', label: 'Save time', Icon: Clock },
  { value: 'health', label: 'Be more active', Icon: Heartbeat },
]

const TRACK = { advisor_page: 'january' }
const GOALS_KEY = 'january-goals'

/*
 * The first screen's sample: a real trip, Davis Square to Kendall/MIT by
 * bike, arriving at 9 on a weekday, from /api/commute/recommend on
 * 2026-12-14 (bike 24 min door to door and $0.72 a day; driving 31 to 45
 * min and $1.84 a day before parking). The same trip as JanuaryBox's bars.
 */
const SAMPLE: JanuaryTile[] = [
  { goal: 'time', big: '21 minutes faster each way', line: 'Than driving in traffic: 15 hours back over January.' },
  { goal: 'health', big: '230 minutes a week on a bike', line: 'More than the 150 minutes a week health guidelines suggest.', meter: 1 },
  { goal: 'money', big: '$24 saved', line: 'Over 21 weekdays, against driving (gas and car wear, before parking).' },
]

/** What the Monday email's tip is about, for the way in they're looking at. */
function tipFor(key: string | null): string {
  if (key === 'bike' || key === 'ebike') return 'a winter tip for riding, like what to wear on a bike'
  if (key === 'walk') return 'a winter tip for walking, like shoes that grip on ice'
  return 'a tip for the T, like what to do when your train is late'
}

function GoalChips({ goals, onToggle }: { goals: Motivation[]; onToggle: (g: Motivation) => void }) {
  return (
    <fieldset className="mb-6">
      <legend className="mb-3 text-[1.125rem] font-bold text-[#191A2E]">Your goal</legend>
      <div className="flex flex-wrap gap-2">
        {GOALS.map(({ value, label, Icon }) => {
          const on = goals.includes(value)
          return (
            <button
              key={value}
              type="button"
              aria-pressed={on}
              onClick={() => onToggle(value)}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border-[1.5px] px-4 text-[1rem] font-semibold transition-colors ${
                on ? 'border-[#2D6A4F] bg-[#2D6A4F] text-white' : 'border-[rgba(25,26,46,0.18)] bg-white text-[#191A2E] hover:border-[rgba(25,26,46,0.35)]'
              }`}
            >
              <Icon size={18} weight="regular" aria-hidden />
              {label}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}

function KeepGoing({ ctx, goals }: { ctx: PlanContext; goals: Motivation[] }) {
  const key = januaryPick(ctx)
  const line = key === 'transit' || key === 'bus' ? ctx.plan.transit_legs[0]?.route_name ?? null : null
  return (
    <div className={toneClass('light')}>
      <EmailSignup
        topic="january_checkins"
        source="january"
        details={{ filters: { goals, way: key, line } }}
        title="A Monday email for January"
        lede={`The week's weather in Boston and ${tipFor(key)}. One click stops it.`}
        cta="Email me on Mondays"
        done="Check your inbox and tap Confirm. The first one comes Monday, January 4."
        track={{ way: key, goals: goals.join(',') }}
        className="!bg-white"
      />
    </div>
  )
}

export default function JanuaryPage() {
  const [goals, setGoals] = useState<Motivation[]>([])
  const [step, setStep] = useState(1)
  const onPlan = step === PLAN_STEP
  // A returning visitor keeps their goals (the trip itself is the advisor's saved session).
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(GOALS_KEY) ?? '[]')
      if (Array.isArray(saved)) setGoals(saved.filter((g): g is Motivation => GOALS.some((x) => x.value === g)))
    } catch { /* nothing saved */ }
  }, [])
  const toggle = (g: Motivation) => setGoals((cur) => {
    const next = cur.includes(g) ? cur.filter((x) => x !== g) : [...cur, g]
    try { localStorage.setItem(GOALS_KEY, JSON.stringify(next)) } catch { /* private mode */ }
    return next
  })
  // On the plan the January card leads, so the page opens at the top.
  useEffect(() => { if (onPlan) window.scrollTo({ top: 0 }) }, [onPlan])

  return (
    <div className="street advisor-root">
      <Nav variant="light" />
      <main className="bg-[#F4F8EE]" style={{ paddingTop: '60px' }}>
        {onPlan ? (
          <h1 className="sr-only">Your January</h1>
        ) : (
          <div className="mx-auto grid max-w-[1080px] items-center gap-8 px-4 pb-8 pt-8 sm:px-8 lg:grid-cols-[1fr_1fr] lg:gap-12 lg:pt-12">
            <div>
              <h1 className="font-headline text-[clamp(2.25rem,5.5vw,3.75rem)] font-extrabold leading-[1.02] tracking-[-0.015em] text-[#191A2E]">
                What&apos;s your resolution for January?
              </h1>
              <p className="mt-4 max-w-[34rem] text-[17px] leading-relaxed text-[#4A4D68]">
                Pick a goal, add the trip you make most, and see what January would look like by T, bike or on foot. Free from Green Streets Initiative, a Massachusetts nonprofit.
              </p>
              <a
                href="#your-trip"
                className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#2D6A4F] px-6 text-[1.0625rem] font-bold text-white transition-colors hover:bg-[#1B4332]"
              >
                Try my trip
                <ArrowDown size={18} weight="bold" aria-hidden />
              </a>
            </div>
            <figure className="relative m-0 lg:pb-24">
              <Image
                src="/images/january/davis-square-january.jpg"
                alt="Davis Square in Somerville on a sunny January day, the brick sidewalk shoveled clear"
                width={1000}
                height={750}
                priority
                sizes="(min-width: 1024px) 520px, 100vw"
                className="hidden aspect-[4/3] w-full rounded-[14px] object-cover lg:block lg:w-[82%]"
              />
              <JanuaryCard
                id="january-sample"
                heading="A January on a bike"
                tiles={SAMPLE}
                oneColumn
                className="!mb-0 shadow-[0_18px_40px_rgba(25,26,46,0.22)] lg:absolute lg:bottom-0 lg:right-0 lg:w-[64%] [&_dt]:!text-[1.5rem] [&_h2]:!text-[1.375rem]"
              />
              <figcaption className="mt-2 text-[13px] leading-snug text-[#5B6075] lg:mt-3 lg:max-w-[34%]">
                Davis station to Kendall/MIT station by bike, arriving at 9 on a weekday.{' '}
                <span className="hidden lg:inline">
                  Davis Square in January.{' '}
                  <PhotoCredit
                    text="Photo: Melikamp / Wikimedia Commons, CC BY-SA 3.0, cropped"
                    url="https://commons.wikimedia.org/wiki/File:Davis-square-january-2009.jpg"
                  />
                </span>
              </figcaption>
            </figure>
          </div>
        )}

        <div id="your-trip" className="scroll-mt-20">
        <AdvisorFlow
          variant="public"
          persistSession
          trackProps={TRACK}
          onStepChange={setStep}
          presetMotivation={goals[0] ?? null}
          costsOpenAtStart
          step1Top={<GoalChips goals={goals} onToggle={toggle} />}
          labels={{
            title: 'Your trip',
            home: 'Where you start',
            homePlaceholder: 'Home, or a nearby corner or station',
            work: 'Where you go most',
            workPlaceholder: 'Work, school or the gym',
            button: 'Try my trip',
          }}
          planTop={(ctx) => <JanuaryNumbers ctx={ctx} goals={goals} />}
          afterPlan={(ctx) => <KeepGoing ctx={ctx} goals={goals} />}
        />
        </div>
        <div className="h-16" />
      </main>
      <Footer variant="light" newsletter={false} />
    </div>
  )
}
