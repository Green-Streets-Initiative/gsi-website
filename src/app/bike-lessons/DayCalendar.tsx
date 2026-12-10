'use client'

import type { ReactNode } from 'react'

/*
 * Days to tap, a week to a row, Monday first (Shift 01969): on the free
 * lesson form ("Which days could you do?") and on the learner's lesson page.
 * Same columns as the week grid above it on the form. Days outside `from` to
 * `to` are blank; days in it that can't be picked are gray.
 */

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
  /** "Dec" for a day. */
  month: (day: string) => string
  /** "Saturday, December 13" for a day, for screen readers. */
  label: (day: string) => string
}) {
  const weeks = weeksBetween(from, to)
  return (
    <div className="grid grid-cols-[34px_repeat(7,minmax(0,1fr))] gap-[4px]" role="group">
      <span />
      {dayLetters.map((d, i) => (
        <span key={i} className="text-center text-[0.9375rem] font-semibold text-navy/80" aria-hidden="true">
          {d}
        </span>
      ))}
      {weeks.map((week, wi) => {
        const first = week.find((d) => d.endsWith('-01'))
        const shown = wi === 0 || !!first
        const monthDay = first ?? week.find((d) => d >= from) ?? week[0]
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
              className={`flex h-11 items-center justify-center rounded-lg border-2 text-[1rem] font-bold tabular-nums transition-colors ${
                on
                  ? 'border-forest bg-forest text-white'
                  : can
                    ? 'border-forest/40 bg-white text-navy hover:border-forest'
                    : inWindow
                      ? 'cursor-default border-transparent bg-navy/[0.06] text-navy/50'
                      : 'cursor-default border-transparent text-transparent'
              }`}
            >
              {inWindow ? Number(day.slice(8)) : ''}
            </button>
          )
        })
        return (
          <div key={week[0]} className="contents">
            <span className="flex items-center text-[0.9375rem] font-semibold text-navy/80">{shown ? month(monthDay) : ''}</span>
            {cells}
          </div>
        )
      })}
    </div>
  )
}
