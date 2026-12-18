'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { Bicycle, PersonSimpleWalk } from '@phosphor-icons/react'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import PhotoCredit from '@/components/PhotoCredit'
import AdvisorFlow, { PLAN_STEP, type PlanContext } from '@/components/commute/AdvisorFlow'
import StoreBadges from '@/components/StoreBadges'
import { townOf, type Town, type TownKey } from './towns'

/*
 * /shift/commute?town=malden: where the December 2026 per-town Meta ads
 * land (Shift/docs/programs/marketing/ads/download-experiments-2026-12/).
 * First screen (gate 12-16): the town's station photo with the ad's line
 * and its sum on a green panel, then the two addresses and the button, all
 * in the first phone screen. Under it, the ad's receipt as a sum and the
 * time bars. The advisor's plan carries the store badges, which fire
 * ShiftStoreClick with the ad's utm tags (StoreBadges).
 * Words: design:ux-copy 12-16 from the gate's blind reader.
 */

/** The ad's two bars, small, on the green panel: the first screen's picture made from the product. */
/**
 * The example trip drawn to scale (gate 12-16 r5: "two bars look like
 * default form styling"): the walk, then the line in its own colour from
 * station to station, over the drive at rush hour. One minute is the same
 * width on both rows.
 */
/** The bike town's ride, one bar from home to work, over the same drive bar. */
function BikeRow({ t }: { t: Town }) {
  const pct = (m: number) => `${(m / t.driveMax) * 100}%`
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-[1.0625rem] font-bold text-[#191A2E] sm:text-[1.1875rem]">
        <span className="whitespace-nowrap">By bike, door to door</span>
        <span className="tabular-nums text-[#2D6A4F]">{t.tMin} min</span>
      </div>
      <div className="relative mt-2.5 h-[12px]" aria-hidden>
        <Bicycle size={22} weight="bold" className="absolute -top-[5px] left-0 text-[#191A2E]" />
        <div className="absolute inset-y-0 left-[28px] rounded-full bg-[#2D6A4F]" style={{ width: `calc(${pct(t.tMin)} - 28px)` }} />
      </div>
      <p className="mt-1.5 text-[0.9375rem] leading-snug text-[#4A4D68]">{t.bike!.miles} miles: {t.bike!.via}</p>
    </div>
  )
}

function TripStrip({ t }: { t: Town }) {
  if (t.bike) return <BikeStrip t={t} />
  const span = t.driveMax
  const pct = (m: number) => `${(m / span) * 100}%`
  const from = t.station.replace(/ station$/, '')
  const head = 'flex items-baseline justify-between gap-3 text-[1.0625rem] font-bold text-[#191A2E] sm:text-[1.1875rem]'
  const dot = 'absolute top-1/2 h-[20px] w-[20px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[4px] bg-white'
  return (
    <div className="mt-4 flex flex-col gap-3 sm:mt-6 sm:gap-5" role="img" aria-label={`${t.walk}-minute walk to ${from}, then the ${t.line} to ${t.getOff}: ${t.tMin} minutes door to door. Driving at rush hour: ${t.driveMin} to ${t.driveMax} minutes.`}>
      <div>
        <div className={head}>
          <span className="whitespace-nowrap">{t.line}, door to door</span>
          <span className="tabular-nums text-[#2D6A4F]">{t.tMin} min</span>
        </div>
        {/* The boarding station sits over its dot, the stop you get off at under its dot. */}
        <div className="relative mt-1.5 h-[1.3rem] text-[0.9375rem] font-semibold leading-tight text-[#191A2E]" aria-hidden>
          <span className="absolute -translate-x-[10px] whitespace-nowrap" style={{ left: pct(t.walk) }}>{from}</span>
        </div>
        <div className="relative mt-1 h-[12px]" aria-hidden>
          <PersonSimpleWalk size={20} weight="bold" className="absolute -top-[4px] left-0 text-[#191A2E]" />
          <div className="absolute left-[22px] top-[4px] border-t-[3px] border-dotted border-[#191A2E]/55" style={{ width: `calc(${pct(t.walk)} - 26px)` }} />
          <div className="absolute inset-y-0 rounded-full" style={{ left: pct(t.walk), width: pct(t.tMin - t.walk), background: t.color }} />
          <div className={dot} style={{ left: pct(t.walk), borderColor: t.color }} />
          <div className={dot} style={{ left: pct(t.tMin), borderColor: t.color }} />
        </div>
        <div className="relative mt-1.5 h-[1.3rem] text-[0.9375rem] leading-tight text-[#4A4D68]" aria-hidden>
          <span className="absolute left-0 whitespace-nowrap">{t.walk} min</span>
          <span className="absolute translate-x-[10px] whitespace-nowrap font-semibold text-[#191A2E]" style={{ right: `calc(100% - ${pct(t.tMin)})` }}>{t.getOff}</span>
        </div>
      </div>
      <div>
        <div className={head}>
          <span className="whitespace-nowrap">Driving at rush hour</span>
          <span className="tabular-nums">{t.driveMin}-{t.driveMax} min</span>
        </div>
        <div className="relative mt-2.5 h-[12px]" aria-hidden>
          <div className="absolute inset-y-0 left-0 rounded-l-full bg-[#55576B]" style={{ width: pct(t.driveMin) }} />
          <div className="absolute inset-y-0 rounded-r-full bg-[#55576B]/35" style={{ left: pct(t.driveMin), width: pct(t.driveMax - t.driveMin) }} />
        </div>
        <div className="relative mt-1.5 h-[1.3rem] text-[0.9375rem] leading-tight text-[#4A4D68]" aria-hidden>
          <span className="absolute right-0 whitespace-nowrap">+{t.driveMax - t.driveMin} min in heavy traffic</span>
        </div>
      </div>
    </div>
  )
}

function BikeStrip({ t }: { t: Town }) {
  const pct = (m: number) => `${(m / t.driveMax) * 100}%`
  const head = 'flex items-baseline justify-between gap-3 text-[1.0625rem] font-bold text-[#191A2E] sm:text-[1.1875rem]'
  return (
    <div className="mt-4 flex flex-col gap-3 sm:mt-6 sm:gap-5" role="img" aria-label={`By bike, ${t.tMin} minutes door to door, ${t.bike!.miles} miles on the ${t.bike!.via}. Driving at rush hour: ${t.driveMin} to ${t.driveMax} minutes.`}>
      <BikeRow t={t} />
      <div>
        <div className={head}>
          <span className="whitespace-nowrap">Driving at rush hour</span>
          <span className="tabular-nums">{t.driveMin}-{t.driveMax} min</span>
        </div>
        <div className="relative mt-2.5 h-[12px]" aria-hidden>
          <div className="absolute inset-y-0 left-0 rounded-l-full bg-[#55576B]" style={{ width: pct(t.driveMin) }} />
          <div className="absolute inset-y-0 rounded-r-full bg-[#55576B]/35" style={{ left: pct(t.driveMin), width: pct(t.driveMax - t.driveMin) }} />
        </div>
        <div className="relative mt-1.5 h-[1.3rem] text-[0.9375rem] leading-tight text-[#4A4D68]" aria-hidden>
          <span className="absolute right-0 whitespace-nowrap">+{t.driveMax - t.driveMin} min in heavy traffic</span>
        </div>
      </div>
    </div>
  )
}

/** The headline with its saving picked out in the app's lime. */
function Headline({ text }: { text: string }) {
  const m = text.match(/^(.*?)(\$\d+ a day cheaper)(.*)$/)
  if (!m) return <>{text}</>
  return <>{m[1]}<span className="text-[#2D6A4F]">{m[2]}</span>{m[3]}</>
}

/** Where the headline's saving comes from, as the ad's receipt shows it (gate 12-16: "So is the train free?"). */
function Sum({ t }: { t: Town }) {
  const row = 'flex items-baseline justify-between gap-3 text-[0.9375rem] leading-snug text-[#191A2E] sm:text-[1.0625rem]'
  return (
    <div className="rounded-[18px] bg-white p-4 shadow-[0_6px_18px_rgba(25,26,46,0.08)] sm:p-6">
      <h2 className="text-[1.0625rem] font-extrabold leading-snug text-[#191A2E] sm:text-[1.1875rem]">Where the ${t.save} comes from</h2>
      <div className="mt-3 flex flex-col gap-1.5">
        <div className={row}><span>Parking near work</span><span className="tabular-nums">${t.parking}.00</span></div>
        <div className={row}><span>Gas, both ways</span><span className="tabular-nums">${t.gas}</span></div>
        <div className={`${row} border-t border-[rgba(25,26,46,0.12)] pt-1.5 font-bold`}><span>Driving, a day</span><span className="tabular-nums">${t.car}</span></div>
        {t.bike
          ? <div className={`${row} mt-2`}><span>Bike: tires and tune-ups, per workday</span><span className="tabular-nums">${t.bike.upkeep}</span></div>
          : <div className={`${row} mt-2`}><span>{t.line}: a $90 monthly pass, per workday</span><span className="tabular-nums">$4.16</span></div>}
        <div className={`${row} border-t border-[rgba(25,26,46,0.12)] pt-1.5 font-bold text-[#2D6A4F]`}><span>You save, a day</span><span className="tabular-nums">${(Number(t.car) - Number(t.bike ? t.bike.upkeep : 4.16)).toFixed(2)}</span></div>
      </div>
    </div>
  )
}

/** Between the result headline and its buttons: the parking counted, and the app. */
function ResultNotes({ ctx, t }: { ctx: PlanContext; t: Town }) {
  const p = ctx.parkingPerDay ?? 0
  return (
    <div className="flex flex-col gap-2.5">
      <p className="text-[0.9375rem] leading-snug text-[#191A2E]">
        {p > 0
          ? `This counts $${p} a day to park. Pay a different price? Change it below.`
          : 'This counts free parking at your work. If you pay to park, tap Change something.'}
      </p>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <p className="text-[0.9375rem] font-bold leading-snug text-[#191A2E]">{t.bike ? 'Get Shift free: it plans your ride to work and counts every trip you bike.' : <>Get Shift free: each weekday morning it shows your trip to work with that morning&rsquo;s bus and train delays and times.</>}</p>
        <StoreBadges height={36} />
      </div>
    </div>
  )
}

const SHOTS = [
  { src: '/images/shift-commute/app-around-you.jpg', w: 580, h: 610, alt: 'The Shift app: the next bus in 2 minutes and the next train in 6, with the walk to each stop', cap: 'Next buses and trains near you, live, with the walk to each stop.', capBike: undefined as string | undefined },
  { src: '/images/shift-app/reward-catalog-local-shops.png', w: 640, h: 810, alt: "The Shift app's rewards: Gracie's Ice Cream in Somerville, Cleenland in Cambridge, Flour Bakery in Boston", cap: 'Bus and train trips unlock rewards at local shops.', capBike: 'Bike, bus and train trips unlock rewards at local shops.' },
]

/** Under the result: what the app adds, in two real app screens. */
function AppOffer({ bike }: { bike?: boolean }) {
  return (
    <div className="rounded-[14px] border border-[rgba(45,106,79,0.25)] bg-[#F4F8EE] p-3.5 sm:p-4">
      <h3 className="text-[1.0625rem] font-extrabold leading-snug text-[#191A2E] sm:text-[1.1875rem]">Shift is free, from a Massachusetts nonprofit</h3>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {SHOTS.map((x) => (
          <figure key={x.src} className="m-0">
            <Image src={x.src} alt={x.alt} width={x.w} height={x.h} className="aspect-[4/5] w-full rounded-[12px] object-cover object-top" />
            <figcaption className="mt-1.5 text-[0.9375rem] leading-snug text-[#191A2E]">{bike && x.capBike ? x.capBike : x.cap}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  )
}

export default function CommuteAdPage({ town }: { town: TownKey }) {
  const t = townOf(town)
  const [step, setStep] = useState(1)
  const onPlan = step === PLAN_STEP
  const wasOnPlan = useRef(false)
  useEffect(() => {
    if (wasOnPlan.current && !onPlan) {
      requestAnimationFrame(() => {
        const el = document.getElementById('your-trip')
        if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 72, behavior: 'instant' })
      })
    }
    if (!wasOnPlan.current && onPlan) window.scrollTo({ top: 0, behavior: 'instant' })
    wasOnPlan.current = onPlan
  }, [onPlan])
  const place = t.station.replace(/ station$/, '')

  return (
    <div className="street advisor-root">
      <Nav variant="light" />
      <main className="bg-[#F4F8EE]" style={{ paddingTop: '60px' }}>
        {onPlan && <h1 className="sr-only">Your times and costs</h1>}
        {/* One grid for every step so the advisor stays mounted. */}
        <div className={onPlan ? '' : 'mx-auto grid max-w-[1120px] grid-cols-[minmax(0,1fr)] items-start lg:grid-cols-[1.1fr_1fr] lg:gap-x-12 lg:px-8 lg:pt-10'}>
          {!onPlan && (
            <div className="lg:col-start-1 lg:row-start-1">
              {/* The comparison set straight on the page (gate 12-16 r7: the navy slab read as a builder card). */}
              <div className="px-4 pb-2 pt-5 text-[#191A2E] sm:px-8 lg:px-0 lg:pt-2">
                <h1 className="break-words font-headline text-[clamp(1.75rem,4.6vw,3.25rem)] font-extrabold leading-[1.04] tracking-[-0.01em]">
                  <Headline text={t.headline} />
                </h1>
                {!t.generic && <TripStrip t={t} />}
                {/* Phone: the app itself on the first screen (gate 12-16 r8), in place of the intro line. */}
                <div className="mt-4 flex items-center gap-3 sm:hidden">
                  <Image src="/images/shift-commute/app-around-you.jpg" alt="The Shift app showing the next bus and train near you" width={580} height={610} priority className="h-[60px] w-[57px] shrink-0 rounded-[10px] object-cover object-top shadow-[0_4px_12px_rgba(25,26,46,0.12)]" />
                  <StoreBadges height={34} />
                </div>
              </div>
            </div>
          )}
          <div className={onPlan ? '' : 'lg:col-start-2 lg:row-span-2 lg:row-start-1'}>
            {!onPlan && (
              <p className="mx-4 mt-3 hidden max-w-[34rem] sm:block text-[1rem] leading-snug text-[#191A2E] sm:mx-8 sm:mt-4 sm:text-[1.0625rem] lg:mx-0 lg:mt-0 lg:text-[1.1875rem]">
                {t.generic
                  ? 'Type your home and work to see your own way to the station and the trains on your next workday, next to your drive.'
                  : t.bike
                    ? 'That’s one Jamaica Plain example. Type your home and work to see your own ride, your garage price and your drive on your next workday.'
                    : `That’s one ${place} example. Type your home and work to see your own way to the station, your garage price and the trains on your next workday.`}
              </p>
            )}
            <div id="your-trip" className={onPlan ? 'min-h-[100svh] scroll-mt-20' : 'mt-3 scroll-mt-20 lg:-mx-8'}>
              <AdvisorFlow
                variant="public"
                trackProps={{ advisor_page: 'shift_commute', ad_town: town }}
                onStepChange={setStep}
                presetMotivation="time"
                presetParking={t.generic ? null : t.parking}
                beforeActions={(ctx) => <ResultNotes ctx={ctx} t={t} />}
                compareWith="drive"
                underHeadline={() => <AppOffer bike={!!t.bike} />}
                hideAppCard
                hideTryIt
                compactStep1
                labels={{
                  home: 'Where you live',
                  homePlaceholder: 'Street address',
                  work: 'Where you work',
                  workPlaceholder: 'Office address',
                  button: 'See my times and costs',
                  pickFromList: 'Pick each address from the list to go on.',
                  way: 'How you go',
                  privacy: 'From Green Streets Initiative, a Massachusetts nonprofit. Your addresses stay in this browser and are only used to look up your trip.',
                }}
              />
            </div>
            {!onPlan && (
              <div className="mx-4 mt-4 hidden items-center gap-3 sm:mx-8 sm:flex lg:mx-0">
                <Image src="/images/shift-commute/app-around-you.jpg" alt="The Shift app showing the next bus and train near you" width={580} height={610} className="h-[96px] w-[92px] shrink-0 rounded-[12px] object-cover object-top shadow-[0_4px_12px_rgba(25,26,46,0.12)]" />
                <div className="flex flex-col gap-2">
                <p className="text-[0.9375rem] font-bold leading-snug text-[#191A2E]">Rather not type? Shift, our free app, shows your trip to work each weekday morning with that morning&rsquo;s trains.</p>
                <StoreBadges height={36} />
                </div>
              </div>
            )}
          </div>
          {!onPlan && !t.generic && (
            <div className="mx-4 mt-8 flex max-w-[640px] flex-col gap-3 sm:mx-8 lg:col-start-1 lg:row-start-2 lg:mx-0 lg:mt-8">
              <figure className="flex flex-col gap-2">
                <div className="relative aspect-[3/2] overflow-hidden rounded-[16px] bg-[#3a4148]">
                  <Image
                    src={t.photo}
                    alt={t.alt}
                    fill
                    priority
                    sizes="(min-width: 1024px) 600px, 100vw"
                    className="object-cover"
                    style={{ objectPosition: t.objectPosition, filter: t.photoFilter }}
                  />
                </div>
                <figcaption className="break-words text-[0.9375rem] leading-snug text-[#4A4D68] [&_*]:!whitespace-normal">
                  {t.station}. <PhotoCredit text={t.credit} url={t.creditUrl} />
                </figcaption>
              </figure>
              <Sum t={t} />
              {!t.bike && <p className="text-[0.9375rem] leading-snug text-[#4A4D68]">This example walks {t.walk} minutes from home to {t.station}. If you would drive and park at the station, put in your own trip above.</p>}
              <p className="text-[0.9375rem] leading-snug text-[#4A4D68]">{t.basis}</p>
            </div>
          )}
        </div>
        {!onPlan && t.generic && (
          <figure className="mx-auto mt-8 flex max-w-[1120px] flex-col gap-2 px-4 sm:px-8">
            <div className="relative aspect-[3/2] max-w-[640px] overflow-hidden rounded-[16px] bg-[#3a4148]">
              <Image src={t.photo} alt={t.alt} fill sizes="(min-width: 768px) 640px, 100vw" className="object-cover" style={{ objectPosition: t.objectPosition }} />
            </div>
            <figcaption className="break-words text-[0.9375rem] leading-snug text-[#4A4D68] [&_*]:!whitespace-normal">
              <PhotoCredit text={t.credit} url={t.creditUrl} />
            </figcaption>
          </figure>
        )}
        <div className="h-16" />
      </main>
      <Footer variant="light" newsletter={false} />
    </div>
  )
}
