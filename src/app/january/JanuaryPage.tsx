'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import Image from 'next/image'
import { ArrowDown, Clock, CurrencyDollar, Heartbeat } from '@phosphor-icons/react'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import PhotoCredit from '@/components/PhotoCredit'
import EmailSignup from '@/components/email/EmailSignup'
import AdvisorFlow, { PLAN_STEP, type PlanContext } from '@/components/commute/AdvisorFlow'
import JanuaryNumbers, { JanuaryCard, JanuaryPrint, januaryPick, januaryTiles, type JanuaryTile } from '@/components/january/JanuaryNumbers'
import { toneClass } from '@/components/events/EventsTone'
import '@/components/events/events-tone.css'
import type { AdvisorResult, Motivation } from '@/lib/types/commute'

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
const PARKING_KEY = 'january-parking'

/*
 * The first screen's sample: Davis station to Kendall/MIT station by bike,
 * arriving at 9 on a weekday. The tiles come from the same advisor answer
 * and the same januaryTiles as a visitor's own result, so the sample never
 * says something the page won't say for that trip (gate 12-15). SAMPLE is
 * only the first paint: the advisor's answer on 2026-12-15 (bike 27 min door
 * to door and $0.86 a day; driving 28 to 40 min and $1.90 a day).
 */
const SAMPLE_TRIP = { from: { lat: 42.39674, lng: -71.12169 }, to: { lat: 42.36249, lng: -71.08617 } }
const SAMPLE_GOALS: Motivation[] = ['time', 'health', 'money']
const SAMPLE: JanuaryTile[] = [
  { goal: 'time', big: '13 minutes faster each way', line: 'Than driving in traffic: 9 hours back over January.' },
  { goal: 'health', big: '260 minutes a week on a bike', line: 'More than the 150 minutes a week health guidelines suggest.', meter: 1 },
  { goal: 'money', big: '$22 saved', line: 'Over 21 weekdays: $18 in bike upkeep, against $40 driving (gas and car wear).' },
]

function useSampleTiles(): JanuaryTile[] {
  const [tiles, setTiles] = useState<JanuaryTile[]>(SAMPLE)
  useEffect(() => {
    const ctrl = new AbortController()
    const q = new URLSearchParams({
      origin_lat: String(SAMPLE_TRIP.from.lat), origin_lng: String(SAMPLE_TRIP.from.lng),
      dest_lat: String(SAMPLE_TRIP.to.lat), dest_lng: String(SAMPLE_TRIP.to.lng),
      arrive_by: '09:00', vehicle: 'gas', days_per_week: '5', parking_daily: '0', motivation: 'health',
    })
    fetch(`/api/commute/recommend?${q}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((plan: AdvisorResult | null) => {
        if (!plan?.modes?.bike) return
        const out = januaryTiles({ plan, pick: 'bike', daysPerWeek: 5, motivation: 'health', noCar: false, bikeRideMinutes: null }, SAMPLE_GOALS)
        if (out) setTiles(out.tiles.map((t) => ({ ...t, line: t.line.replace(' Paying to park? Tap Change something to add it.', '') })))
      })
      .catch(() => { /* the first paint's numbers stay */ })
    return () => ctrl.abort()
  }, [])
  return tiles
}

/** The Monday email's box, in the words of the way in they're looking at. */
function boxFor(key: string | null, line: string | null): { title: string; lede: ReactNode } {
  // The first email's tip, quoted from the guide it sends (the approved
  // guide library), so the reader sees what they get before giving an address.
  const [title, first] = key === 'bike' || key === 'ebike'
    ? ['Thinking of biking? Get a tip each Monday in January.', "Dress for 15°F warmer than it is. You'll warm up within five minutes of riding."]
    : key === 'walk'
      ? ['Thinking of walking? Get a tip each Monday in January.', 'Slip-on traction cleats, about $20 to $30 at hardware stores, stretch over any boots and make icy blocks feel ordinary.']
      : [`Thinking of trying the ${line ?? 'T'}? Get a tip each Monday in January.`, 'When the train is late or a line is closed, your best backup is usually a bus that runs near your line, a Bluebike, or the commuter rail.']
  return {
    title,
    lede: (
      <>
        <span className="mt-3 block border-l-[3px] border-[#2D6A4F] pl-3 text-[#191A2E]">
          <b>The first one:</b> {first}
        </span>
        <span className="mt-3 block">
          Four short emails from Green Streets Initiative, a Massachusetts nonprofit, starting January 4, each with the week&apos;s weather. One click stops them.
        </span>
      </>
    ),
  }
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

/** What parking costs at the other end, a day: what the money answer turns on. */
const PARKING: { value: number; label: string }[] = [
  { value: 0, label: 'Free' },
  { value: 10, label: '$10' },
  { value: 20, label: '$20' },
  { value: 30, label: '$30' },
  { value: 40, label: '$40' },
]

function ParkingChips({ value, onPick }: { value: number | null; onPick: (v: number) => void }) {
  return (
    <fieldset className="mb-6">
      <legend className="mb-1 text-[1.125rem] font-bold text-[#191A2E]">If you drove, what would parking cost a day?</legend>
      <p className="mb-3 text-[15px] leading-snug text-[#4A4D68]">At the place you go most. Pick the closest.</p>
      <div className="flex flex-wrap gap-2">
        {PARKING.map((p) => {
          const on = value === p.value
          return (
            <button
              key={p.value}
              type="button"
              aria-pressed={on}
              onClick={() => onPick(p.value)}
              className={`inline-flex min-h-[44px] min-w-[64px] items-center justify-center rounded-full border-[1.5px] px-4 text-[1rem] font-semibold transition-colors ${
                on ? 'border-[#2D6A4F] bg-[#2D6A4F] text-white' : 'border-[rgba(25,26,46,0.18)] bg-white text-[#191A2E] hover:border-[rgba(25,26,46,0.35)]'
              }`}
            >
              {p.label}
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
  const box = boxFor(key, line)
  return (
    <div className={`${toneClass('light')} mb-5`}>
      <EmailSignup
        topic="january_checkins"
        source="january"
        details={{ filters: { goals, way: key, line } }}
        title={box.title}
        lede={box.lede}
        cta="Email me the tips"
        done="Check your inbox for an email from Green Streets Initiative and tap Confirm. The first tip comes Monday, January 4."
        track={{ way: key, goals: goals.join(',') }}
        // Their next step after the numbers: a heading-size title and a
        // solid button, so it reads as the thing to do (Keith 12-15).
        className="!border-[#2D6A4F]/30 !bg-white !p-5 [&_form]:max-w-[480px] [&>p:first-child]:!text-[1.1875rem] [&>p:first-child]:!leading-snug [&_button[type=submit]]:!border-[#2D6A4F] [&_button[type=submit]]:!bg-[#2D6A4F] [&_button[type=submit]]:!text-[1rem] [&_button[type=submit]]:!text-white [&_button[type=submit]:hover]:!bg-[#1B4332]"
      />
    </div>
  )
}

export default function JanuaryPage() {
  const [goals, setGoals] = useState<Motivation[]>([])
  const sampleTiles = useSampleTiles()
  const [step, setStep] = useState(1)
  const [parking, setParking] = useState<number | null>(null)
  const onPlan = step === PLAN_STEP
  // Back from the plan ("Change something"), the hero comes back above the
  // form, so the flow's own scroll lands at the page top: go to the form.
  const wasOnPlan = useRef(false)
  useEffect(() => {
    if (wasOnPlan.current && !onPlan) {
      requestAnimationFrame(() => {
        const el = document.getElementById('your-trip')
        if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 72, behavior: 'instant' })
      })
    }
    wasOnPlan.current = onPlan
  }, [onPlan])
  // A returning visitor keeps their goals (the trip itself is the advisor's saved session).
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(GOALS_KEY) ?? '[]')
      if (Array.isArray(saved)) setGoals(saved.filter((g): g is Motivation => GOALS.some((x) => x.value === g)))
      const park = Number(localStorage.getItem(PARKING_KEY))
      if (localStorage.getItem(PARKING_KEY) != null && PARKING.some((p) => p.value === park)) setParking(park)
    } catch { /* nothing saved */ }
  }, [])
  const pickParking = (v: number) => {
    setParking(v)
    try { localStorage.setItem(PARKING_KEY, String(v)) } catch { /* private mode */ }
  }
  const toggle = (g: Motivation) => setGoals((cur) => {
    const next = cur.includes(g) ? cur.filter((x) => x !== g) : [...cur, g]
    try { localStorage.setItem(GOALS_KEY, JSON.stringify(next)) } catch { /* private mode */ }
    return next
  })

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
            <figure className="m-0">
              <Image
                src="/images/january/davis-square-january.jpg"
                alt="Davis Square in Somerville on a sunny January day, the brick sidewalk shoveled clear"
                width={1000}
                height={750}
                priority
                sizes="(min-width: 1024px) 520px, 100vw"
                className="hidden aspect-[16/10] w-[88%] rounded-[14px] object-cover lg:block"
              />
              <JanuaryCard
                id="january-sample"
                heading="Davis to Kendall by bike, in January"
                tiles={sampleTiles}
                oneColumn
                className="relative !mb-0 shadow-[0_18px_40px_rgba(25,26,46,0.22)] lg:-mt-28 lg:ml-auto lg:w-[72%] [&_dt]:!text-[1.5rem] [&_h2]:!text-[1.375rem]"
              />
              <figcaption className="mt-2 text-[13px] leading-snug text-[#5B6075] lg:mt-3">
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
          step1Top={(
            <>
              <GoalChips goals={goals} onToggle={toggle} />
              {goals.includes('money') && <ParkingChips value={parking} onPick={pickParking} />}
            </>
          )}
          presetParking={parking}
          labels={{
            title: 'Your trip',
            home: 'Where you start',
            homePlaceholder: 'Home, or a nearby corner or station',
            work: 'Where you go most',
            workPlaceholder: 'Work, school or the gym',
            button: 'Try my trip',
            pick: 'Best for you',
            emissions: 'Pollution cut',
          }}
          winter
          compareWith="drive"
          printTop={(ctx) => <JanuaryPrint ctx={ctx} goals={goals} />}
          planTop={(ctx) => (
            <>
              <JanuaryNumbers ctx={ctx} goals={goals} />
              {/* Right under their numbers, where a phone shows it first (Keith 12-15: lost at the bottom). */}
              <KeepGoing ctx={ctx} goals={goals} />
            </>
          )}
        />
        </div>
        <div className="h-16" />
      </main>
      <Footer variant="light" newsletter={false} />
    </div>
  )
}
