'use client'

import { useState } from 'react'
import { ChatsCircle, DownloadSimple, ThumbsUp } from '@phosphor-icons/react'
import {
  MERGED_QUESTIONS, STOP_QUESTIONS, stopQuestionSentence, type AuditStop,
} from '@/components/walk-audit/stopModel'

/** Folds a merged question's answers into the one it became; a "no" on either wins. */
function mergeKeys<T>(rec: Record<string, T>, pick: (a: T, b: T) => T): Record<string, T> {
  const out: Record<string, T> = {}
  for (const [k, v] of Object.entries(rec)) {
    const key = MERGED_QUESTIONS[k] ?? k
    out[key] = key in out ? pick(out[key], v) : v
  }
  return out
}
const mergeList = (keys: string[]) => [...new Set(keys.map((k) => MERGED_QUESTIONS[k] ?? k))]

interface SubmissionLike {
  id: string
  module: string
  observer_name: string | null
  answers: Record<string, unknown>
  submitted_at: string
}

export interface StopTally {
  key: string
  yes: number
  no: number
  /** Yes plus no; "Not sure" is counted apart and never in the ratio. */
  total: number
  unsure: number
  /** "The rest look fine": a quick yes, not looked at one by one. Never in the ratio. */
  glance: number
  /** What walkers added to a "no": a note, a photo, or both. Photos first. */
  notes: { text: string; who: string | null; photoUrl: string | null }[]
}

export interface StopSummary {
  stop: AuditStop
  index: number
  /** How many people sent in answers at this stop. */
  people: number
  /** Every question someone answered, most "no" first. */
  tallies: StopTally[]
  discussions: { who: string | null; notes: string }[]
}

/**
 * Rolls every walker's stop answers up by stop. A walker who saves twice at
 * one stop counts once, with their latest answers (matched by the id kept on
 * their phone, or by name for answers saved before that id existed).
 */
export function summarizeStops(stops: AuditStop[], submissions: SubmissionLike[]): StopSummary[] {
  const byId = new Map<string, StopSummary>()
  stops.forEach((stop, index) => byId.set(stop.id, { stop, index, people: 0, tallies: [], discussions: [] }))

  function summaryFor(s: SubmissionLike): StopSummary | null {
    const id = s.answers?.stop_id
    if (typeof id !== 'string') return null
    let summary = byId.get(id)
    if (!summary) {
      // The organizer removed this stop after people answered: keep the answers.
      const name = typeof s.answers?.stop_name === 'string' ? s.answers.stop_name : 'A removed stop'
      summary = { stop: { id, name, lat: 0, lng: 0 }, index: byId.size, people: 0, tallies: [], discussions: [] }
      byId.set(id, summary)
    }
    return summary
  }

  const latestCheck = new Map<string, SubmissionLike>()
  for (const s of submissions) {
    if (s.module === 'stop_discussion') {
      const summary = summaryFor(s)
      const notes = s.answers?.notes
      if (summary && typeof notes === 'string' && notes.trim()) {
        summary.discussions.push({ who: s.observer_name, notes: notes.trim() })
      }
    } else if (s.module === 'stop_check') {
      const id = s.answers?.stop_id
      if (typeof id !== 'string') continue
      const key = s.answers?.walker_key
      const who = typeof key === 'string' && key
        ? `key:${key}`
        : s.observer_name ? `name:${s.observer_name}` : `anon:${s.id}`
      latestCheck.set(`${id}|${who}`, s)
    }
  }

  const counts = new Map<string, Map<string, StopTally>>()
  for (const s of latestCheck.values()) {
    const summary = summaryFor(s)
    if (!summary) continue
    summary.people++
    const checks = mergeKeys((s.answers?.checks ?? {}) as Record<string, string>, (a, b) => (a === 'no' || b === 'no' ? 'no' : a === 'yes' || b === 'yes' ? 'yes' : a))
    const notes = mergeKeys((s.answers?.notes ?? {}) as Record<string, string>, (a, b) => [a, b].filter(Boolean).join('; '))
    const photos = mergeKeys((s.answers?.photos ?? {}) as Record<string, { url?: string }>, (a, b) => (a?.url ? a : b))
    const unsure = mergeList(Array.isArray(s.answers?.unsure) ? (s.answers.unsure as unknown[]).filter((k): k is string => typeof k === 'string') : [])
      .filter((k) => !(k in checks))
    const perStop = counts.get(summary.stop.id) ?? new Map<string, StopTally>()
    counts.set(summary.stop.id, perStop)
    for (const key of unsure) {
      const tally = perStop.get(key) ?? { key, yes: 0, no: 0, total: 0, unsure: 0, glance: 0, notes: [] }
      tally.unsure++
      perStop.set(key, tally)
    }
    const fine = mergeList(Array.isArray(s.answers?.fine) ? (s.answers.fine as unknown[]).filter((k): k is string => typeof k === 'string') : [])
      .filter((k) => !(k in checks))
    for (const key of fine) {
      const tally = perStop.get(key) ?? { key, yes: 0, no: 0, total: 0, unsure: 0, glance: 0, notes: [] }
      tally.glance++
      perStop.set(key, tally)
    }
    for (const [key, value] of Object.entries(checks)) {
      if (value !== 'yes' && value !== 'no') continue
      const tally = perStop.get(key) ?? { key, yes: 0, no: 0, total: 0, unsure: 0, glance: 0, notes: [] }
      tally[value]++
      tally.total++
      const text = notes[key]?.trim() ?? ''
      const photoUrl = photos[key]?.url ?? null
      if (value === 'no' && (text || photoUrl)) tally.notes.push({ text, who: s.observer_name, photoUrl })
      perStop.set(key, tally)
    }
  }

  const order = new Map(STOP_QUESTIONS.map((q, i) => [q.key, i]))
  for (const summary of byId.values()) {
    for (const tally of counts.get(summary.stop.id)?.values() ?? []) {
      tally.notes.sort((a, b) => Number(!!b.photoUrl) - Number(!!a.photoUrl))
    }
    summary.tallies = [...(counts.get(summary.stop.id)?.values() ?? [])].sort(
      (a, b) =>
        b.no / Math.max(1, b.total) - a.no / Math.max(1, a.total) ||
        b.no - a.no ||
        (order.get(a.key) ?? 0) - (order.get(b.key) ?? 0),
    )
  }
  return [...byId.values()].sort((a, b) => a.index - b.index)
}

// Words through the copy step (build plan, Tue Dec 15).
// Walkers who said "looked fine at a glance" count in the meter, so "4 of 4"
// never reads as unanimous when 7 more said fine (gate review 16 Next 2).
const COPY_METER_LINE = (people: number, walked: number | undefined, t: { no: number; yes: number; glance: number; unsure: number }) => {
  const fine = t.yes + t.glance
  const skipped = Math.max(0, people - t.no - fine - t.unsure)
  const parts = [
    `${t.no} said no`,
    fine > 0 ? `${fine} said yes${t.glance > 0 ? ' or it looked fine' : ''}` : null,
    t.unsure > 0 ? `${t.unsure} ${t.unsure === 1 ? 'wasn’t' : 'weren’t'} sure` : null,
    skipped > 0 ? `${skipped} skipped it` : null,
  ].filter(Boolean)
  const who = walked && walked > people
    ? `${people} of the ${walked} walkers stopped here`
    : `${people} ${people === 1 ? 'walker' : 'walkers'} stopped here`
  return `${who}: ${parts.join(', ')}.`
}

const SHOWN_AT_FIRST = 5
const YES_SHOWN_AT_FIRST = 5

function StopCard({ summary, walked, onPhoto }: { summary: StopSummary; walked?: number; onPhoto: (url: string) => void }) {
  const [showAll, setShowAll] = useState(false)
  const [showAllYes, setShowAllYes] = useState(false)
  const problems = summary.tallies.filter((t) => t.no > 0)
  const working = summary.tallies.filter((t) => t.no === 0 && t.yes > 0)
  const shown = showAll ? problems : problems.slice(0, SHOWN_AT_FIRST)

  return (
    <div className="border-t border-gray-100 pt-5 first:border-0 first:pt-0">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy text-base font-extrabold text-white">
          {summary.index + 1}
        </span>
        <div className="min-w-0">
          <h3 className="text-[17px] font-bold leading-tight text-navy">{summary.stop.name}</h3>
        </div>
      </div>

      {shown.length > 0 && (
        <ul className="mt-4 space-y-3.5">
          {shown.map((t) => {
            const counted = t.total + t.glance
            const noPct = Math.round((t.no / counted) * 100)
            return (
              <li key={t.key}>
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-[15px] text-navy text-pretty">{stopQuestionSentence(t.key)}</p>
                  <p className="shrink-0 text-right text-[15px] font-bold text-wa-problem">
                    {t.no} of {counted} {counted === 1 ? 'walker' : 'walkers'} said no
                  </p>
                </div>
                <div
                  className="mt-1.5 flex h-2.5 w-full overflow-hidden rounded-full bg-wa-good"
                  role="img"
                  aria-label={`${t.no} no, ${t.yes + t.glance} yes or fine`}
                >
                  <div className="h-full bg-wa-problem" style={{ width: `${noPct}%` }} />
                </div>
                {/* Who the meter counts, so "4 of 4" never reads as the whole group (review 13 Next 4). */}
                <p className="mt-1 text-[14px] text-wa-body">{COPY_METER_LINE(summary.people, walked, t)}</p>
                {t.notes.slice(0, 4).map((note, i) => (
                  <div key={i} className="mt-2 flex items-start gap-2.5 border-l-2 border-wa-problem/50 pl-2.5">
                    {note.photoUrl && (
                      <button onClick={() => onPhoto(note.photoUrl!)} className="shrink-0" aria-label="Open the photo">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={note.photoUrl} alt="" loading="lazy" decoding="async" className="h-20 w-24 cursor-pointer rounded-lg object-cover" />
                      </button>
                    )}
                    <p className="min-w-0 max-w-[60ch] text-[15px] text-wa-body text-pretty">
                      {note.text}
                      {note.who && <span className="text-wa-muted">{note.text ? ` (${note.who})` : `Photo by ${note.who}`}</span>}
                    </p>
                  </div>
                ))}
              </li>
            )
          })}
        </ul>
      )}
      {problems.length > SHOWN_AT_FIRST && (
        <button
          onClick={() => setShowAll(!showAll)}
          className="mt-2 min-h-[44px] text-[15px] font-semibold text-blue"
        >
          {showAll ? 'Show fewer' : `Show all ${problems.length}`}
        </button>
      )}

      {working.length > 0 && (
        <div className="mt-4">
          <p className="flex items-center gap-2 text-[15px] font-semibold text-[#2C6E49]">
            <ThumbsUp size={16} weight="fill" className="text-wa-good" /> Everyone who answered said yes
          </p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {(showAllYes ? working : working.slice(0, YES_SHOWN_AT_FIRST)).map((t) => (
              <li key={t.key} className="rounded-full bg-[#E7F5EC] px-3 py-1 text-[14px] text-[#1F3B2C]">
                {STOP_QUESTIONS.find((q) => q.key === t.key)?.short ?? t.key} <span className="font-semibold">({t.yes} of {t.yes})</span>
              </li>
            ))}
          </ul>
          {working.length > YES_SHOWN_AT_FIRST && (
            <button
              onClick={() => setShowAllYes(!showAllYes)}
              className="mt-1 inline-flex min-h-[44px] items-center text-[15px] font-semibold text-blue"
            >
              {showAllYes ? 'Show fewer' : `Show ${working.length - YES_SHOWN_AT_FIRST} more`}
            </button>
          )}
        </div>
      )}

      {summary.discussions.map((d, i) => (
        <div key={i} className="mt-4 rounded-xl bg-cream p-4">
          <p className="flex items-center gap-2 text-[15px] font-semibold text-wa-olive">
            <ChatsCircle size={16} weight="fill" /> What the group said{d.who ? `, noted by ${d.who}` : ''}
          </p>
          <p className="mt-1.5 max-w-[60ch] whitespace-pre-wrap text-[15px] leading-relaxed text-navy text-pretty">{d.notes}</p>
        </div>
      ))}
    </div>
  )
}

export default function StopResults({ summaries, walked, onDownload, onPhoto }: {
  summaries: StopSummary[]
  /** Everyone who walked, so a stop's line reads "19 of the 37 walkers stopped here". */
  walked?: number
  onDownload: () => void
  onPhoto: (url: string) => void
}) {
  const withAnswers = summaries.filter((s) => s.people > 0 || s.discussions.length > 0)
  if (withAnswers.length === 0) return null
  return (
    <div id="stops" className="scroll-mt-4 rounded-xl bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-[18px] font-bold text-navy">Stop by stop</h2>
        <div className="flex items-center gap-3 text-[14px] text-wa-muted">
          <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-wa-problem"></span> no</span>
          <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-wa-good"></span> yes</span>
        </div>
      </div>
      <div className="space-y-5">
        {withAnswers.map((s) => <StopCard key={s.stop.id} summary={s} walked={walked} onPhoto={onPhoto} />)}
      </div>
      <button
        onClick={onDownload}
        className="mt-5 inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-gray-400 px-3 py-2 text-[15px] font-semibold text-navy hover:border-blue"
      >
        <DownloadSimple size={16} weight="bold" /> Stop answers with names (CSV)
      </button>
    </div>
  )
}
