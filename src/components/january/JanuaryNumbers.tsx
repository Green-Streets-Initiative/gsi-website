'use client'

import type { PlanContext } from '@/components/commute/AdvisorFlow'
import { CAR_MODES, fmtMoney, headlineSubject, modePhrase } from '@/lib/employer/commute-costs'
import type { AdvisorResult, Motivation } from '@/lib/types/commute'
import { BIKE_LOCK_MINUTES, LINKPASS_MONTHLY } from '@/lib/commute-constants'

/*
 * "Your January": the plan's own numbers over the month, for the way in the
 * reader is looking at (the open row, else the plan's pick; never a car row).
 * Every figure is the advisor's (cost_per_day, minutes, walking legs) times
 * January's days of trips; nothing is estimated here. The reader's goals
 * pick and order the tiles; with none picked, money, time and exercise show.
 *
 * Words: copywriting-kit:landing-page-copy, reader-tested 2026-12-14
 * (scratchpad january/reader-view-3.md).
 */

/** The month this page is for. */
const YEAR = 2027
const MONTH = 0
/** Health guidelines' weekly minutes of moderate activity (CDC, adults). */
const WEEKLY_ACTIVE_GOAL = 150

/** Days in January with a trip: Monday first, as many weekdays as the reader travels (5 = the 21 weekdays of January 2027). */
export function januaryTripDays(daysPerWeek: number): number {
  const d = Math.min(7, Math.max(1, Math.round(daysPerWeek)))
  let n = 0
  for (let day = 1; day <= 31; day++) {
    const dow = (new Date(YEAR, MONTH, day).getDay() + 6) % 7 // Monday 0 … Sunday 6
    if (dow < d) n++
  }
  return n
}

/** The way in the numbers describe: the open row unless it needs a car, else the plan's pick. */
export function januaryPick(ctx: PlanContext): string | null {
  const { plan, pick } = ctx
  if (plan.modes[pick] && !CAR_MODES.includes(pick)) return pick
  return headlineSubject(plan)
}

/** Minutes on foot or on a bike for one trip of this way in. */
function activeMinutesPerTrip(plan: AdvisorResult, key: string, bikeRideMinutes: number | null): number | null {
  const m = plan.modes[key]
  if (!m || m.minutes == null) return null
  if (key === 'walk') return m.minutes
  // Riding time, the figure the plan's bike text gives; door to door less locking up until it loads.
  if (key === 'bike') return bikeRideMinutes ?? Math.max(1, m.minutes - BIKE_LOCK_MINUTES)
  if (key === 'ebike') return Math.max(1, m.minutes - BIKE_LOCK_MINUTES)
  if (key === 'transit' || key === 'bus') {
    const before = plan.transit_legs.reduce((sum, l) => sum + (l.walk_before_minutes ?? 0), 0)
    const after = plan.transit_walk_after_minutes ?? 0
    const total = before + after
    return total > 0 ? total : null
  }
  if (key === 'bike_ride' && m.combo) return m.combo.walk_from_minutes ?? null
  return null
}

/**
 * What the way in costs over January. On the T: tapping each ride or a
 * monthly LinkPass, whichever is less (a pass is a calendar month, so it
 * isn't spread over days the way the advisor's daily figure is).
 */
function januaryCost(way: AdvisorResult['modes'][string], key: string, days: number): { dollars: number; how: string } {
  if ((key === 'transit' || key === 'bus') && way.fare_per_trip != null && way.fare_per_trip > 0) {
    const tapping = way.fare_per_trip * 2 * days
    if (tapping > LINKPASS_MONTHLY && way.cost_per_trip < way.fare_per_trip) return { dollars: LINKPASS_MONTHLY, how: 'for a monthly LinkPass' }
    return { dollars: tapping, how: `tapping ${fmtMoney(way.fare_per_trip)} a ride` }
  }
  if (key === 'transit' || key === 'bus') return { dollars: way.cost_per_day * days, how: 'in T fares' }
  return { dollars: way.cost_per_day * days, how: key === 'walk' ? 'on foot' : key === 'bike' || key === 'ebike' ? 'in bike upkeep' : 'in fares and upkeep' }
}

const DEFAULT_GOALS: Motivation[] = ['money', 'time', 'health']

/** The January card's heading and tiles for the plan on screen; null when there is nothing to show. */
export function januaryTiles(ctx: PlanContext, goals: Motivation[]): { heading: string; tiles: JanuaryTile[] } | null {
  const { plan, daysPerWeek, noCar } = ctx
  const key = januaryPick(ctx)
  if (!key) return null
  const way = plan.modes[key]
  const days = januaryTripDays(daysPerWeek)
  const drive = noCar ? null : plan.modes.drive ?? null
  const weekdays = daysPerWeek === 5

  const tiles: JanuaryTile[] = []
  for (const goal of goals.length > 0 ? goals : DEFAULT_GOALS) {
    if (goal === 'money') {
      const parking = plan.costs.parking_per_day ?? 0
      const month = januaryCost(way, key, days)
      month.dollars = Math.round(month.dollars)
      // Whole dollars on each side, so the two figures shown subtract to the saving shown.
      const driveMonth = drive ? Math.round(drive.cost_per_day * days) : null
      const saved = driveMonth != null ? driveMonth - month.dollars : 0
      const parkAsk = parking > 0 ? '' : ' Paying to park? Tap Change something to add it.'
      const over = weekdays ? `Over ${days} weekdays` : `Over ${days} days of trips`
      const driveWhat = parking > 0 ? `gas, car wear and ${fmtMoney(parking)} a day parking` : 'gas and car wear'
      if (driveMonth != null && saved >= 5) {
        tiles.push({ goal, big: `${fmtMoney(saved)} saved`, line: `${over}: ${fmtMoney(month.dollars)} ${month.how}, against ${fmtMoney(driveMonth)} driving (${driveWhat}).${parkAsk}` })
      } else if (driveMonth != null && month.dollars > 0) {
        // Driving only looks cheaper because parking isn't in it yet.
        tiles.push({ goal, big: `${fmtMoney(month.dollars)} for January`, line: `${month.how[0].toUpperCase()}${month.how.slice(1)}. Driving costs ${fmtMoney(driveMonth)} in ${driveWhat}.${parkAsk}` })
      } else if (month.dollars > 0) {
        tiles.push({ goal, big: `${fmtMoney(month.dollars)} for January`, line: `${over}, ${month.how}.` })
      } else {
        tiles.push({ goal, big: '$0 for January', line: `${weekdays ? `${days} weekdays` : `${days} days of trips`} with no fare to pay.` })
      }
    } else if (goal === 'time' && way.minutes != null) {
      if (!drive || drive.minutes == null) {
        tiles.push({ goal, big: `${way.minutes} minutes each way`, line: 'Door to door, at the time you arrive by.' })
        continue
      }
      // Rush hour is the reader's question: the drive's heavy-traffic end when the engine has one.
      const driveAtWorst = drive.minutes_max ?? drive.minutes
      const faster = driveAtWorst - way.minutes
      const slower = way.minutes - drive.minutes
      if (faster >= 3) {
        const hours = Math.round((faster * 2 * days) / 60)
        tiles.push({ goal, big: `${faster} minutes faster each way`, line: hours >= 1 ? `Than driving in traffic: ${hours} hours back over January.` : 'Than driving in traffic.' })
      } else if (slower >= 3) {
        const traffic = drive.minutes_max != null && drive.minutes_max > drive.minutes ? ` In traffic, driving takes up to ${drive.minutes_max}.` : ''
        tiles.push({ goal, big: `${slower} minutes longer each way`, line: `Than driving on a clear morning.${traffic}` })
      } else {
        tiles.push({ goal, big: 'About the same time as driving', line: `${way.minutes} minutes door to door.` })
      }
    } else if (goal === 'health') {
      const perTrip = activeMinutesPerTrip(plan, key, ctx.bikeRideMinutes)
      if (!perTrip) continue
      const weekly = perTrip * 2 * Math.min(7, Math.max(1, daysPerWeek))
      const onFoot = key === 'walk' || key === 'transit' || key === 'bus' || key === 'bike_ride'
      const how = onFoot ? 'on foot' : 'on a bike'
      const where = key === 'transit' || key === 'bus' ? 'Walking to and from the stops: ' : ''
      tiles.push({
        goal,
        big: `${weekly} minutes a week ${how}`,
        line: weekly > WEEKLY_ACTIVE_GOAL
          ? `${where}${where ? 'more' : 'More'} than the ${WEEKLY_ACTIVE_GOAL} minutes a week health guidelines suggest.`
          : `${where}${weekly} of the ${WEEKLY_ACTIVE_GOAL} minutes a week health guidelines suggest.`,
        meter: Math.min(1, weekly / WEEKLY_ACTIVE_GOAL),
      })
    }
  }
  if (tiles.length === 0) return null
  return { heading: `Your January ${modePhrase(key, plan.transit_legs, way.combo)}`, tiles }
}

export default function JanuaryNumbers({ ctx, goals }: { ctx: PlanContext; goals: Motivation[] }) {
  const out = januaryTiles(ctx, goals)
  return out ? <JanuaryCard id="january-numbers" heading={out.heading} tiles={out.tiles} /> : null
}

/** The same numbers on the printed sheet: dark ink on white, so any printer shows them. */
export function JanuaryPrint({ ctx, goals }: { ctx: PlanContext; goals: Motivation[] }) {
  const out = januaryTiles(ctx, goals)
  if (!out) return null
  return (
    <section className="plan-section mb-3 rounded-[14px] border border-[rgba(25,26,46,0.12)] bg-white px-5 py-3.5">
      <h2 className="font-headline text-[18px] font-extrabold leading-tight text-[#191A2E]">{out.heading}</h2>
      <dl className={`mt-2 grid gap-4 ${['', '', 'grid-cols-2', 'grid-cols-3'][Math.min(3, out.tiles.length)]}`}>
        {out.tiles.map((tile) => (
          <div key={tile.goal}>
            <dt className="text-[16px] font-extrabold leading-tight text-[#1B4332]">{tile.big}</dt>
            <dd className="mt-1 text-[12.5px] leading-snug text-[#2B2D42]">{tile.line.replace(' Paying to park? Tap Change something to add it.', '')}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

export interface JanuaryTile { goal: Motivation; big: string; line: string; meter?: number }

/** The deep-green "Your January" card: the page's own numbers, and the sample on the first screen. */
export function JanuaryCard({ id, heading, tiles, oneColumn = false, className = '' }: { id: string; heading: string; tiles: JanuaryTile[]; /** Stack the tiles (a narrow column). */ oneColumn?: boolean; className?: string }) {
  return (
    <section aria-labelledby={id} className={`mb-6 rounded-[14px] bg-[#1B4332] px-5 py-5 text-white sm:px-7 sm:py-6 ${className}`}>
      <h2 id={id} className="font-headline text-[1.5rem] font-extrabold leading-tight sm:text-[1.875rem]">
        {heading}
      </h2>
      <dl className={`mt-4 grid gap-x-8 gap-y-5 ${oneColumn ? '' : `${tiles.length > 1 ? 'sm:grid-cols-2' : ''} ${tiles.length > 2 ? 'lg:grid-cols-3' : ''}`}`}>
        {tiles.map((tile) => (
          <div key={tile.goal} className="border-t border-white/20 pt-3">
            <dt className="font-headline text-[1.75rem] font-extrabold leading-[1.05] text-white sm:text-[2rem]">{tile.big}</dt>
            <dd className="mt-2 text-[15px] leading-snug text-white/85">
              {tile.meter != null && (
                <span className="mb-2 block h-2.5 w-full overflow-hidden rounded-full bg-white/15" aria-hidden>
                  <span className="block h-full rounded-full bg-[#52B788]" style={{ width: `${Math.round(tile.meter * 100)}%` }} />
                </span>
              )}
              {tile.line}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
