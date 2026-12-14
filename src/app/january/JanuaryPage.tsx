'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Clock, CurrencyDollar, Heartbeat } from '@phosphor-icons/react'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import PhotoCredit from '@/components/PhotoCredit'
import StoreBadges from '@/components/StoreBadges'
import EmailSignup from '@/components/email/EmailSignup'
import AdvisorFlow, { PLAN_STEP, type PlanContext } from '@/components/commute/AdvisorFlow'
import JanuaryNumbers, { januaryPick } from '@/components/january/JanuaryNumbers'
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
    <div className={`${toneClass('light')} grid gap-3`}>
      <EmailSignup
        topic="january_checkins"
        source="january"
        details={{ filters: { goals, way: key, line } }}
        title="A Monday email for January"
        lede="The week's weather and a winter tip for the way you picked, like what to wear on a bike. One click stops it."
        cta="Email me on Mondays"
        done="Check your inbox and tap Confirm. The first one comes Monday, January 4."
        track={{ way: key, goals: goals.join(',') }}
        className="!bg-white"
      />
      <div className="rounded-2xl border border-[rgba(25,26,46,0.12)] bg-white p-4">
        <p className="text-[15px] leading-relaxed text-[#191A2E]">
          <span className="font-bold">Want to see your January add up?</span> Shift, our free app, adds up your walks, rides and T trips.
        </p>
        <StoreBadges placement="january" className="mt-3" />
      </div>
    </div>
  )
}

export default function JanuaryPage() {
  const [goals, setGoals] = useState<Motivation[]>([])
  const [step, setStep] = useState(1)
  const toggle = (g: Motivation) => setGoals((cur) => (cur.includes(g) ? cur.filter((x) => x !== g) : [...cur, g]))
  const onPlan = step === PLAN_STEP

  return (
    <div className="street advisor-root">
      <Nav variant="light" />
      <main className="bg-[#F4F8EE]" style={{ paddingTop: '60px' }}>
        {onPlan ? (
          <h1 className="sr-only">Your January</h1>
        ) : (
          <div className="mx-auto grid max-w-[1080px] items-center gap-6 px-4 pb-6 pt-8 sm:px-8 lg:grid-cols-[1fr_1fr] lg:gap-10 lg:pt-12">
            <div>
              <h1 className="font-headline text-[clamp(2.25rem,5.5vw,3.75rem)] font-extrabold leading-[1.02] tracking-[-0.015em] text-[#191A2E]">
                What&apos;s your resolution for January?
              </h1>
              <p className="mt-4 max-w-[34rem] text-[17px] leading-relaxed text-[#4A4D68]">
                Pick a goal, add the trip you make most, and see what January would look like by T, bike or on foot. Free from Green Streets Initiative, a Massachusetts nonprofit.
              </p>
            </div>
            <figure className="m-0">
              <Image
                src="/images/january/davis-square-january.jpg"
                alt="Davis Square in Somerville on a sunny January day, the brick sidewalk shoveled clear"
                width={1000}
                height={750}
                priority
                sizes="(min-width: 1024px) 520px, 100vw"
                className="aspect-[4/3] w-full rounded-[14px] object-cover lg:aspect-[16/11]"
              />
              <figcaption className="mt-1.5 text-[13px] leading-snug text-[#5B6075]">
                Davis Square, Somerville, in January.{' '}
                <PhotoCredit
                  text="Photo: Melikamp / Wikimedia Commons, CC BY-SA 3.0, cropped"
                  url="https://commons.wikimedia.org/wiki/File:Davis-square-january-2009.jpg"
                />
              </figcaption>
            </figure>
          </div>
        )}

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
        <div className="h-16" />
      </main>
      <Footer variant="light" />
    </div>
  )
}
