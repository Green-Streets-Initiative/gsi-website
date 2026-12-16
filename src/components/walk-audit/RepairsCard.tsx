'use client'

// Repairs a walk found, and sending them to the town (Shift 01979).
// The list comes from walk_audit_repairs: stops where walkers said "No" to a
// question a town fixes from a work order, and problem spots a walker marked
// as a repair. Where the town has switched filing on, the organizer sends
// them all in one tap; Shift files each in the town's 311 (SeeClickFix) and
// this card shows what the town did. Walker names never go to the town.

import { useMemo, useState } from 'react'
import { ArrowSquareOut, CheckCircle, Footprints, Lightbulb, PaperPlaneTilt, Path, Snowflake, TrafficSignal, Wheelchair, Wrench } from '@phosphor-icons/react'
import posthog from 'posthog-js'
import PhotoLightbox from './PhotoLightbox'

export interface RepairItem {
  item: string
  source: 'stop' | 'spot'
  kind: string
  detail: string | null
  place: string | null
  lat: number
  lng: number
  nos: number
  answered: number
  /** The stop questions this repair comes from. */
  questions?: string[]
  photo_url: string | null
  town: string | null
  town_on: boolean
  status: null | 'sent' | 'combined' | 'held' | 'failed' | 'fixed' | 'closed'
  external_url: string | null
  city_note: string | null
}

export interface RepairsData {
  audit_id: string
  confirmed_at: string | null
  items: RepairItem[]
  /** Items the organizer unticked when confirming (Shift 01982): never sent. */
  skipped?: string[]
  /** A test walk (Shift 01988): filed as a dry run, never sent to the town. */
  dry_run?: boolean
}

const LABELS: Record<string, string> = {
  sidewalk_broken: 'Broken sidewalk',
  sidewalk_blocked: 'Blocked sidewalk',
  curb_ramp: 'Curb ramp problem',
  'curb_ramp:missing': 'Missing curb ramp',
  'curb_ramp:broken': 'Broken curb ramp',
  crosswalk_faded: 'Faded crosswalk',
  walk_signal: 'Walk signal broken',
  'walk_signal:too_short': 'Walk signal too short',
  dark_at_night: 'Streetlight out',
  snow_ice: 'Snow or ice',
}

function KindIcon({ kind }: { kind: string }) {
  const p = { size: 24 }
  if (kind === 'curb_ramp') return <Wheelchair {...p} />
  if (kind === 'walk_signal') return <TrafficSignal {...p} />
  if (kind === 'dark_at_night') return <Lightbulb {...p} />
  if (kind === 'snow_ice') return <Snowflake {...p} />
  if (kind === 'crosswalk_faded') return <Path {...p} />
  if (kind.startsWith('sidewalk')) return <Footprints {...p} />
  return <Wrench {...p} />
}

function meters(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const k = 111_320
  const dx = (a.lng - b.lng) * k * Math.cos((a.lat * Math.PI) / 180)
  const dy = (a.lat - b.lat) * k
  return Math.hypot(dx, dy)
}

interface Row {
  main: RepairItem
  /** Spots a walker marked for the same repair near this stop: sent with it, as one report. */
  extra: RepairItem[]
  place: string | null
  photo: string | null
}

/** "About 30 feet": US readers read feet and miles, never metres (gate review 16 Next 4). */
function distance(m: number): string {
  const ft = m * 3.28084
  if (ft < 1000) return `${Math.max(10, Math.round(ft / 10) * 10)} feet`
  return `${(m / 1609.34).toFixed(1)} miles`
}

/** One row per repair: a spot of the same kind within 40 m of a stop joins that
 *  stop's row, and spots of the same kind within 40 m of each other share one row. */
function rowsOf(items: RepairItem[]): Row[] {
  const stops = items.filter((i) => i.source === 'stop')
  const absorbed = new Set<string>()
  const rows: Row[] = stops.map((st) => {
    const extra = items.filter(
      (sp) => sp.source === 'spot' && !absorbed.has(sp.item) && sp.kind === st.kind
        && !sp.status === !st.status && meters(sp, st) <= 40,
    )
    extra.forEach((e) => absorbed.add(e.item))
    return { main: st, extra, place: st.place, photo: st.photo_url ?? extra.find((e) => e.photo_url)?.photo_url ?? null }
  })
  for (const sp of items.filter((i) => i.source === 'spot' && !absorbed.has(i.item))) {
    if (absorbed.has(sp.item)) continue
    absorbed.add(sp.item)
    const extra = items.filter(
      (o) => o.source === 'spot' && !absorbed.has(o.item) && o.kind === sp.kind
        && !o.status === !sp.status && meters(o, sp) <= 40,
    )
    extra.forEach((e) => absorbed.add(e.item))
    const near = stops.filter((st) => st.place).sort((a, b) => meters(a, sp) - meters(b, sp))[0]
    rows.push({
      main: sp,
      extra,
      place: sp.place ?? (near ? `About ${distance(meters(near, sp))} from ${near.place}` : null),
      photo: sp.photo_url ?? extra.find((e) => e.photo_url)?.photo_url ?? null,
    })
  }
  return rows
}

export function repairLabel(kind: string, detail: string | null): string {
  return (detail && LABELS[`${kind}:${detail}`]) || LABELS[kind] || 'Repair'
}

function StatusChip({ it, kept, queued }: { it: RepairItem; kept: boolean; queued: boolean }) {
  const town = it.town ?? 'The city'
  if (!it.status && kept) {
    return <span className="inline-flex rounded-full bg-gray-100 px-2.5 py-1 text-[14px] font-semibold text-[#374151]">Not sending</span>
  }
  if (!it.status && queued) {
    return <span className="inline-flex rounded-full bg-[#FFF4E0] px-2.5 py-1 text-[14px] font-semibold text-[#8A4B08]">Saved</span>
  }
  if (it.status === 'fixed') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F4EA] px-2.5 py-1 text-[14px] font-bold text-[#1E6B34]">
        <CheckCircle size={15} weight="fill" /> Fixed
      </span>
    )
  }
  const chip = (text: string, cls: string) => (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-[14px] font-semibold ${cls}`}>{text}</span>
  )
  if (it.status === 'closed') return chip(it.city_note ? `${town} replied` : `Closed by ${town}`, 'bg-gray-100 text-[#374151]')
  if (it.status === 'sent' || it.status === 'combined') return chip(`Sent to ${town}`, 'bg-[#EBF0FD] text-[#1D4FBF]')
  if (it.status === 'held') return chip('State road', 'bg-gray-100 text-[#374151]')
  if (it.status === 'failed') return chip('Not sent', 'bg-red-50 text-red-700')
  return null
}

/** fine: per stop row, walkers who said the stop looked fine at a glance, so the
 *  count matches the stop cards ("4 of 11", not "4 of 4"; gate review 17). */
export default function RepairsCard({ token, initial, fine = {} }: { token: string; initial: RepairsData; fine?: Record<string, number> }) {
  const [data, setData] = useState(initial)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [unticked, setUnticked] = useState<Set<string>>(new Set())
  const [lightbox, setLightbox] = useState<string | null>(null)

  const items = data.items
  // Before the organizer confirms, every unsent repair can be picked; a town
  // that isn't taking reports yet gets them from the daily sweep (Shift 01982).
  const ready = useMemo(() => items.filter((i) => !i.status && (i.town_on || !data.confirmed_at)), [items, data.confirmed_at])
  const skipped = new Set(data.skipped ?? [])
  const waiting = items.filter((i) => !i.status && !i.town_on && !!data.confirmed_at && !skipped.has(i.item))
  const towns = useMemo(() => [...new Set(ready.map((i) => i.town).filter(Boolean))] as string[], [ready])
  const rows = useMemo(() => rowsOf(items), [items])
  const readyRows = rows.filter((r) => ready.includes(r.main))
  const pickedRows = readyRows.filter((r) => !unticked.has(r.main.item))
  const picked = pickedRows.flatMap((r) => [r.main, ...r.extra])
  const fixed = rows.filter((r) => r.main.status === 'fixed').length
  const sent = rows.filter((r) => r.main.status && r.main.status !== 'held' && r.main.status !== 'failed').length
  const waitingRows = rows.filter((r) => waiting.includes(r.main)).length

  if (items.length === 0) return null

  const townName = towns.length === 1 ? towns[0] : 'the city'
  const allTowns = [...new Set(items.map((i) => i.town).filter(Boolean))] as string[]
  const offTown = allTowns.length === 1 ? allTowns[0] : 'the city'
  const offMode = ready.length > 0 && ready.every((i) => !i.town_on)
  const sendTown = towns.length === 1 ? townName : offTown
  const heading = (() => {
    const all = [...new Set(items.map((i) => i.town).filter(Boolean))] as string[]
    const town = all.length === 1 ? all[0] : 'the city'
    if (ready.length === 0 && sent === 0) return `Repairs for ${town}`
    if (ready.length === 0 && waiting.length === 0) return `Repairs sent to ${town}`
    if (ready.length === 0) return `Repairs for ${town}`
    return `Repairs to send to ${town}`
  })()

  async function send() {
    setSending(true)
    setError(null)
    try {
      const res = await fetch('/api/walk-audits/repairs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, items: picked.map((i) => i.item) }),
      })
      const out = await res.json().catch(() => ({}))
      if (!res.ok || !out?.repairs) throw new Error()
      setData(out.repairs as RepairsData)
      setUnticked(new Set())
      try { posthog.capture('walk_audit_repairs_sent', { picked: pickedRows.length, town_on: picked.some((i) => i.town_on) }) } catch { /* analytics never blocks */ }
    } catch {
      setError("Those didn't go through. Try again in a minute.")
    } finally {
      setSending(false)
    }
  }

  return (
    <section id="repairs" className="rounded-xl bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2 className="flex items-center gap-2 text-[17px] font-bold text-[#191A2E]">
          <Wrench size={20} weight="bold" className="text-[#B45309]" /> {heading}
        </h2>
        {sent > 0 && (
          <div className="shrink-0 text-right" role="img" aria-label={`${fixed} of ${sent} fixed`}>
            <p className="text-[15px] font-bold text-[#191A2E]">{fixed} of {sent} fixed</p>
            <div className="mt-1 h-2 w-28 overflow-hidden rounded-full bg-gray-100">
              <div className="h-full rounded-full bg-[#2F9E55]" style={{ width: `${sent ? (fixed / sent) * 100 : 0}%` }} />
            </div>
          </div>
        )}
      </div>
      <p className="mt-1 text-[15px] text-[#4B5563]">
        Only problems a city crew repairs, like a cracked sidewalk or a faded crosswalk. Everything else stays in your report.
      </p>
      {data.dry_run && (
        <p className="mt-2 rounded-lg bg-[#FEF3C7] px-3 py-2 text-[14px] text-[#78350F]">
          Test walk: repairs are checked and saved here, never sent to the town.
        </p>
      )}

      <ul className="mt-3 divide-y divide-gray-100">
        {rows.map(({ main: it, extra, place, photo }) => {
          const canPick = !it.status && (it.town_on || !data.confirmed_at)
          const on = canPick && !unticked.has(it.item)
          const label = repairLabel(it.kind, it.detail)
          const Row = canPick ? 'label' : 'div'
          return (
            <li key={it.item}>
              <Row className={`flex min-h-[44px] items-center gap-3 py-3 ${canPick ? 'cursor-pointer' : ''}`}>
              {canPick && (
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() =>
                    setUnticked((prev) => {
                      const next = new Set(prev)
                      if (next.has(it.item)) next.delete(it.item)
                      else next.add(it.item)
                      return next
                    })
                  }
                  aria-label={`Send ${label}`}
                  className="h-6 w-6 shrink-0 accent-[#2966E5]"
                />
              )}
              {photo ? (
                <button
                  type="button"
                  onClick={(e) => { e.preventDefault(); setLightbox(photo) }}
                  className="shrink-0"
                  aria-label={`See the photo of the ${label.toLowerCase()}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photo} alt="" className="h-14 w-14 rounded-lg object-cover" />
                </button>
              ) : (
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-[#FFF4E0] text-[#B45309]" aria-hidden>
                  <KindIcon kind={it.kind} />
                </div>
              )}
              <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-bold text-[#191A2E]">{label}</p>
                <p className="text-[14px] text-[#4B5563]">{place || 'Marked on the walk audit'}</p>
                {it.source === 'stop' && it.answered > 1 && (
                  <div className="mt-1 flex items-center gap-2">
                    <div className="h-1.5 w-20 shrink-0 overflow-hidden rounded-full bg-gray-200" aria-hidden>
                      <div className="h-full rounded-full bg-[#B45309]" style={{ width: `${(it.nos / (it.answered + (fine[it.item] ?? 0))) * 100}%` }} />
                    </div>
                    <span className="text-[14px] text-[#4B5563]">
                      {it.nos} of {it.answered + (fine[it.item] ?? 0)} walkers{extra.length > 0 ? ', and marked on the walk audit' : ''}
                    </span>
                  </div>
                )}
                {it.source === 'spot' && (
                  <p className="mt-1 text-[14px] text-[#4B5563]">
                    {extra.length > 0 ? `${extra.length + 1} walkers marked it here` : 'A walker marked it here'}
                  </p>
                )}
                {it.city_note && (it.status === 'fixed' || it.status === 'closed' || it.status === 'sent' || it.status === 'combined') && (
                  <p className="mt-1 text-[14px] italic text-[#374151]">&ldquo;{it.city_note}&rdquo;</p>
                )}
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 sm:flex-col sm:items-end">
                <StatusChip it={it} kept={!!data.confirmed_at && skipped.has(it.item)} queued={waiting.includes(it)} />
                {it.external_url && (
                  <a
                    href={it.external_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[14px] font-semibold text-[#2966E5] hover:underline"
                  >
                    311 report <ArrowSquareOut size={13} />
                  </a>
                )}
              </div>
              </div>
              </Row>
            </li>
          )
        })}
      </ul>

      {waiting.length > 0 && (
        <p className="mt-2 flex items-start gap-2 border-t border-gray-100 pt-3 text-[15px] text-[#374151]">
          <CheckCircle size={20} weight="fill" className="mt-0.5 shrink-0 text-[#2F9E55]" />
          {`Saved. The day ${offTown} signs on to take reports from Green Streets, ${waitingRows === 1 ? 'this goes' : `these ${waitingRows} go`} to its 311, and we email you when it answers. Nothing else for you to do.`}
        </p>
      )}

      {ready.length > 0 && (
        <div className="mt-3 border-t border-gray-100 pt-4">
          <p className="mb-1 max-w-[60ch] text-[15px] text-[#374151]">
            {offMode
              ? `${sendTown} hasn't signed on with Green Streets yet. Save these and they go to its 311 the day it does.`
              : `Green Streets files them in ${sendTown}'s 311 for you.`}
          </p>
          <details className="mb-3 max-w-[60ch] text-[15px] text-[#4B5563]">
            <summary className="cursor-pointer py-2 font-semibold text-[#2966E5]">How it works</summary>
            <p>
              {`They go under Green Streets' name, with no walker names${picked.some((i) => i.photo_url) ? ', just the photos' : ''}. Untick any you'd rather not send. We email you when ${sendTown} answers.`}
            </p>
          </details>
          <button
            onClick={send}
            disabled={sending || picked.length === 0}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2966E5] px-4 py-3.5 text-[16px] font-bold text-white hover:bg-[#2966E5]/90 disabled:opacity-60 sm:w-auto"
          >
            <PaperPlaneTilt size={18} weight="bold" />
            {sending ? 'Sending…' : pickedRows.length === 0 ? 'Tick one to send'
              : offMode ? `Save ${pickedRows.length} for ${sendTown}'s 311` : `Send ${pickedRows.length} to ${sendTown}`}
          </button>

          {error && <p role="alert" className="mt-2 text-[15px] font-semibold text-red-700">{error}</p>}
        </div>
      )}

      {lightbox && <PhotoLightbox src={lightbox} onClose={() => setLightbox(null)} />}
    </section>
  )
}
