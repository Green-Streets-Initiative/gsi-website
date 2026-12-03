'use client'

import { useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUp, CornerUpLeft, CornerUpRight, Flag, MapPin, Printer } from 'lucide-react'
import type { Cue, RouteStop, TurnDir } from '@/lib/rides/cue-sheet'
import type { BikePerk } from '@/lib/bike-perks'
import { cx } from '@/components/organizers/ui'
import { siteTime, translator, type SiteLocale } from '@/lib/site-i18n'
import { ridesStrings, type RideKey } from '@/lib/site-strings/rides'

/**
 * The organizer's stops and the turns, under "Along the route" (Zachary Yaro
 * 2026-12-02: points of interest "don't show on the page attendees see"; keep
 * them "on the generated cue sheet and map like RWGPS does"; list event stops
 * before nearby Bicycle Benefits places). Each stop shows a street photo
 * facing it (the site's photo proxy), how far in it is and about when the
 * group gets there; a stop that is a Bicycle Benefits member shows its perk.
 */

const photoUrl = (s: RouteStop) => `/api/nearby/corridor-photo?${new URLSearchParams({ lat: s.lat.toFixed(5), lng: s.lng.toFixed(5) })}`

function StopPhoto({ stop }: { stop: RouteStop }) {
  const [failed, setFailed] = useState(false)
  if (failed) return null
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={photoUrl(stop)} alt="" loading="lazy" onError={() => setFailed(true)}
      className="h-16 w-24 shrink-0 rounded-lg bg-(--ev-panel) object-cover" />
  )
}

/** A Bicycle Benefits member at the stop itself (within about half a block). */
export function perkAt(stop: RouteStop, perks: BikePerk[]): BikePerk | null {
  const k = Math.PI / 180
  let best: BikePerk | null = null
  let bestM = 60
  for (const p of perks) {
    const m = Math.hypot((p.lng - stop.lng) * k * Math.cos(stop.lat * k), (p.lat - stop.lat) * k) * 6371000
    if (m < bestM) { bestM = m; best = p }
  }
  return best
}

export function RideStops({ stops, miles, startTime, mph, perks, locale }: {
  stops: RouteStop[]
  /** Miles in for each stop (placeStops), null when unknown. */
  miles: (number | null)[]
  /** The chosen date's start, "HH:MM[:SS]", for about when the group gets there. */
  startTime: string | null
  mph: number | null
  perks: BikePerk[]
  locale: SiteLocale
}) {
  const t = translator(ridesStrings, locale)
  const when = (mi: number | null) => {
    if (mi == null || !startTime || !mph) return null
    const [h, m] = startTime.split(':').map(Number)
    if (!Number.isFinite(h) || !Number.isFinite(m)) return null
    // Rounded to five minutes: the group's time is a guess, not a timetable.
    const mins = Math.round((h * 60 + m + (mi / mph) * 60) / 5) * 5
    const d = new Date(2026, 0, 1, Math.floor(mins / 60) % 24, mins % 60)
    return siteTime(locale, d, { hour: 'numeric', minute: '2-digit' })
  }
  return (
    <div className="rounded-2xl border border-(--ev-line) bg-(--ev-card) p-4">
      <h2 className="text-[16px] font-bold text-(--ev-ink)">{t('route_stops.title')}</h2>
      <ol className="mt-3 space-y-3">
        {stops.map((s, i) => {
          const mi = miles[i] ?? null
          const at = when(mi)
          const perk = perkAt(s, perks)
          return (
            <li key={`${s.lat},${s.lng},${i}`} className="flex items-start gap-3">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#2966E5] text-[13px] font-bold text-white">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-semibold text-(--ev-ink)">{s.label ?? t('route_stops.n', { n: i + 1 })}</p>
                {(mi != null || at) && (
                  <p className="mt-0.5 text-[14px] text-(--ev-ink-75)">
                    {[mi != null ? t('route_stops.mile', { mi: mi.toFixed(1) }) : null, at ? t('route_stops.about', { time: at }) : null].filter(Boolean).join(' · ')}
                  </p>
                )}
                {perk && (
                  <p className="mt-1.5 inline-block rounded-lg bg-(--ev-accent-tint-14) px-2.5 py-0.5 text-[14px] font-semibold text-(--ev-ink)">
                    {t('route_stops.perk', { perk: perk.perk })}
                  </p>
                )}
              </div>
              <StopPhoto stop={s} />
            </li>
          )
        })}
      </ol>
    </div>
  )
}

const ICON: Record<TurnDir, typeof ArrowLeft> = {
  left: ArrowLeft, right: ArrowRight, slight_left: CornerUpLeft, slight_right: CornerUpRight,
  sharp_left: CornerUpLeft, sharp_right: CornerUpRight, straight: ArrowUp,
}

/** One cue in words. */
export function cueText(c: Cue, t: (k: RideKey, v?: Record<string, string | number>) => string, start: string, stops: RouteStop[]): string {
  if (c.kind === 'start') return t('turns.start', { place: start })
  if (c.kind === 'end') return t(c.loop ? 'turns.end_loop' : 'turns.end')
  if (c.kind === 'stop') {
    const name = c.label ?? stops[c.n - 1]?.label
    return name ? t('turns.stop', { n: c.n, name }) : t('turns.stop_plain', { n: c.n })
  }
  return t(`turns.${c.dir}` as RideKey, { street: c.path ? t('turns.the_path') : c.street })
}

export function RideTurns({ cues, start, stops, title, locale }: {
  cues: Cue[]
  /** The meeting spot's name, for "Start at …". */
  start: string
  stops: RouteStop[]
  /** The ride's name, at the top of the printed sheet. */
  title: string
  locale: SiteLocale
}) {
  const t = translator(ridesStrings, locale)
  const [open, setOpen] = useState(false)
  const turns = cues.filter((c) => c.kind === 'turn').length
  if (turns === 0) return null
  const rows = cues.map((c) => ({ c, mi: c.mi.toFixed(1), text: cueText(c, t, start, stops) }))

  function print() {
    const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    const w = window.open('', '_blank', 'width=720,height=900')
    if (!w) return
    w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>
      body{font:15px/1.4 system-ui,sans-serif;color:#191A2E;margin:32px}
      h1{font-size:20px;margin:0 0 12px}
      table{border-collapse:collapse;width:100%}
      td{padding:6px 8px;border-bottom:1px solid #ddd;vertical-align:top}
      td.mi{width:64px;font-variant-numeric:tabular-nums;color:#444}
      tr.stop td{font-weight:700}
    </style></head><body><h1>${esc(title)}</h1><table>${rows.map((r) =>
      `<tr class="${r.c.kind === 'stop' ? 'stop' : ''}"><td class="mi">${r.mi} mi</td><td>${esc(r.text)}</td></tr>`).join('')}</table></body></html>`)
    w.document.close()
    w.focus()
    w.print()
  }

  return (
    <div className="rounded-2xl border border-(--ev-line) bg-(--ev-card) p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-[16px] font-bold text-(--ev-ink)">{t('turns.title')}</h2>
        <button type="button" onClick={print}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[10px] border border-(--ev-line-strong) bg-white px-3 text-[14px] font-semibold text-(--ev-ink) hover:bg-(--ev-panel)">
          <Printer size={15} aria-hidden /> {t('turns.print')}
        </button>
      </div>
      <ol className="mt-3">
        {(open ? rows : rows.slice(0, 6)).map(({ c, mi, text }, i) => {
          const Icon = c.kind === 'turn' ? ICON[c.dir] : c.kind === 'end' ? Flag : MapPin
          const stop = c.kind === 'stop'
          return (
            <li key={i} className="flex items-start gap-3 border-b border-(--ev-line) py-2 last:border-b-0">
              <span className="w-14 shrink-0 pt-0.5 text-[14px] tabular-nums text-(--ev-ink-75)">{mi} mi</span>
              {stop
                ? <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#2966E5] text-[12px] font-bold text-white">{c.n}</span>
                : <Icon size={18} className={cx('mt-0.5 shrink-0', c.kind === 'turn' && c.dir.startsWith('sharp') ? 'text-(--ev-ink)' : 'text-(--ev-ink-75)')} aria-hidden />}
              <span className={cx('text-[15px] text-(--ev-ink)', stop && 'font-semibold')}>{text}</span>
            </li>
          )
        })}
      </ol>
      {rows.length > 6 && (
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open}
          className="mt-2 text-[15px] font-semibold text-(--ev-accent) hover:underline">
          {open ? t('turns.hide') : t('turns.show', { n: turns })}
        </button>
      )}
    </div>
  )
}
