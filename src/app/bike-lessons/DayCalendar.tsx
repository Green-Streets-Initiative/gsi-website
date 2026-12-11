'use client'

import type { ReactNode } from 'react'

/*
 * Days to tap, a week to a row, Monday first (Shift 01969): on the free
 * lesson form ("Which days could you do?") and on the learner's lesson page.
 * Same columns as the week grid above it on the form. Days outside `from` to
 * `to` are blank; days in it that can't be picked are gray.
 *
 * Each column is one whole tap target (gate 2026-12-11 #8: 34px tiles were
 * easy to mis-tap). There is no label column; the grid takes the card's side
 * padding on a phone, so a target is 44px wide from a 375px screen up. The
 * columns have a floor in rem, so at large text the grid scrolls sideways
 * rather than squeezing the numbers into each other (gate 2026-12-11 #6).
 */

/** The scroller around a seven-column grid: on a phone it reaches into the card's padding. */
export const SEVEN_SCROLL = '-mx-3 overflow-x-auto pb-1 sm:mx-0'
/** Seven columns, no column gap (each button's own side padding draws the gap), 4px between rows. */
export const SEVEN_GRID = 'grid w-full min-w-[17.5rem] grid-cols-[repeat(7,minmax(2.5rem,1fr))] gap-y-1'
/** A button filling its column; the tile it draws sits inside, 2px in from each side. */
export const SEVEN_TAP = 'group flex h-11 min-w-0 px-[2px] outline-none'
/** The tile inside a SEVEN_TAP button; its focus ring stays inside the column, so the scroller doesn't clip it. */
export const SEVEN_TILE =
  'flex h-full w-full items-center justify-center rounded-lg border-2 transition-colors group-focus-visible:ring-2 group-focus-visible:ring-navy'

const plusDays = (day: string, n: number) => {
  const d = new Date(`${day}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

/** Every day from the Monday on or before `from` to the Sunday on or after `to`, a week to a row. */
export function weeksBetween(from: string, to: string): string[][] {
  const back = (new Date(`${from}T12:00:00Z`).getUTCDay() + 6) % 7
  const weeks: string[][] = []
  for (let d = plusDays(from, -back); d <= to; ) {
    const week: string[] = []
    for (let i = 0; i < 7; i++, d = plusDays(d, 1)) week.push(d)
    weeks.push(week)
  }
  return weeks
}

export default function DayCalendar({
  from,
  to,
  open,
  picked,
  onToggle,
  dayLetters,
  month,
  label,
}: {
  from: string
  to: string
  /** Whether a day in the window can be picked. */
  open: (day: string) => boolean
  picked: Set<string>
  onToggle: (day: string) => void
  /** Monday to Sunday, one letter or short name each. */
  dayLetters: string[]
  /** "December" for a day: a heading over the first week and over the week a new month starts ("December – January" when it starts mid-week). */
  month: (day: string) => string
  /** "Saturday, December 13" for a day, for screen readers. */
  label: (day: string) => string
}) {
  const weeks = weeksBetween(from, to)
  return (
    <div className={SEVEN_SCROLL}>
      <div className={SEVEN_GRID} role="group">
        {weeks.map((week, wi) => {
          // A month heading over the first week, and over the week that holds a later month's 1st. It names
          // the month of the row's first shown day, and both months when the row runs into the next one
          // ("December – January" over Dec 28 to Jan 3; gate review 2, Next 5).
          const shown = week.find((d) => d >= from && d <= to) ?? week[0]
          const first = week.find((d) => d.endsWith('-01') && d > shown && d <= to)
          const heading = first ? `${month(shown)} – ${month(first)}` : wi === 0 || shown.endsWith('-01') ? month(shown) : ''
          const cells: ReactNode[] = week.map((day) => {
            const inWindow = day >= from && day <= to
            const can = inWindow && open(day)
            const on = can && picked.has(day)
            return (
              <button
                key={day}
                type="button"
                onClick={() => onToggle(day)}
                disabled={!can}
                aria-pressed={can ? on : undefined}
                aria-label={label(day)}
                aria-hidden={inWindow ? undefined : true}
                tabIndex={inWindow ? undefined : -1}
                className={`${SEVEN_TAP} ${can ? '' : 'cursor-default'}`}
              >
                <span
                  className={`${SEVEN_TILE} text-[1rem] font-bold tabular-nums ${
                    on
                      ? 'border-forest bg-forest text-white'
                      : can
                        ? 'border-forest/40 bg-white text-navy group-hover:border-forest'
                        : inWindow
                          ? 'border-transparent bg-navy/[0.06] text-navy/50'
                          : 'border-transparent text-transparent'
                  }`}
                >
                  {inWindow ? Number(day.slice(8)) : ''}
                </span>
              </button>
            )
          })
          return (
            <div key={week[0]} className="contents">
              {heading && (
                <span className={`col-span-7 px-[2px] text-[0.9375rem] font-bold text-navy ${wi > 0 ? 'mt-2' : ''}`}>{heading}</span>
              )}
              {wi === 0 &&
                dayLetters.map((d, i) => (
                  <span key={i} className="text-center text-[0.9375rem] font-semibold text-navy/80" aria-hidden="true">
                    {d}
                  </span>
                ))}
              {cells}
            </div>
          )
        })}
      </div>
    </div>
  )
}
