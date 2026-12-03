'use client'

import type { BikeComfort, BikeComfortSegment } from '@/lib/types/commute'
import { COMFORT_COLORS, COMFORT_COLORS_LIGHT } from '@/lib/comfort-colors'

const SEGMENT_LABELS: Record<string, string> = {
  protected: 'Protected',
  bike_lane: 'Painted bike lane',
  shared_road: 'Shared road',
}

// Roll up a flat segment list into per-rating mileage totals, shown as each
// tier's share ("85% protected · 15% bike lane") instead of every segment.
function rollup(segments: BikeComfortSegment[]) {
  const totals: Record<string, number> = {}
  const flexTotals: Record<string, number> = {}
  for (const s of segments) {
    totals[s.rating] = (totals[s.rating] ?? 0) + (s.distance_mi || 0)
    flexTotals[s.rating] = (flexTotals[s.rating] ?? 0) + (s.distance_mi || 1)
  }
  const totalKnown = Object.values(totals).reduce((a, b) => a + b, 0)
  const totalFlex = Object.values(flexTotals).reduce((a, b) => a + b, 0)
  // 'path' belongs here: shared-use-path segments DRAW in the bar but were
  // missing from the numbers under it, so the "N mi total" header stopped
  // adding up on any route with a path in it (the Charles River corridor,
  // the Somerville Community Path). Affects the Commute Advisor too, not
  // just /nearby.
  return ['path', 'protected', 'bike_lane', 'shared_road']
    .map((r) => {
      const raw = totals[r] ?? 0
      const flex = flexTotals[r] ?? 0
      if (raw > 0) return { rating: r, miles: raw }
      if (flex > 0 && totalKnown > 0) return { rating: r, miles: +(totalKnown * flex / totalFlex).toFixed(1) }
      return { rating: r, miles: 0 }
    })
    .filter((x) => x.miles > 0)
}

export default function ComfortBar({ rating, segments, theme = 'dark', colors, labels }: Pick<BikeComfort, 'rating' | 'segments'> & {
  theme?: 'dark' | 'light'
  /** Per-rating overrides so host pages can match their own map legend */
  colors?: Record<string, string>
  labels?: Record<string, string>
}) {
  // The shared comfort colours (src/lib/comfort-colors.ts), darker on a light page.
  const C: Record<string, string> = { ...(theme === 'light' ? COMFORT_COLORS_LIGHT : COMFORT_COLORS), ...colors }
  const L = { ...SEGMENT_LABELS, ...labels }
  const hasSegments = !!segments && segments.length > 0
  const totalDistance = hasSegments
    ? segments!.reduce((sum, s) => sum + (s.distance_mi || 0), 0)
    : 0
  const breakdown = hasSegments ? rollup(segments!) : []
  // Shares, not miles (Keith 2026-10-27, like Google Maps): "74% shared use
  // path" reads at a glance; the header keeps the total distance.
  const breakdownMiles = breakdown.reduce((a, b) => a + b.miles, 0)
  const pct = (miles: number) => (breakdownMiles > 0 ? Math.round((miles / breakdownMiles) * 100) : 0)

  const a11yLabel = hasSegments
    ? `Route comfort: ${breakdown.map((b) => `${pct(b.miles)}% ${L[b.rating] ?? b.rating}`).join(', ')}`
    : rating
      ? `Route comfort: ${L[rating] ?? rating}`
      : 'Route comfort'

  return (
    <div
      aria-label={a11yLabel}
      className={`rounded-lg p-3.5 ${theme === 'light' ? 'border border-[rgba(25,26,46,0.09)] bg-[#FAFBF8]' : 'border border-white/[0.06] bg-white/[0.02]'}`}
    >
      <div className={`mb-1.5 flex items-center justify-between text-[0.9375rem] ${theme === 'light' ? 'text-[#5A5C6E]' : 'text-white/75'}`}>
        <span>Route comfort</span>
        {totalDistance > 0 && <span>{totalDistance.toFixed(1)} mi total</span>}
      </div>

      <div className="flex h-1.5 gap-[2px] overflow-hidden rounded-[3px]">
        {hasSegments ? (
          segments!.map((seg, i) => (
            <div
              key={i}
              style={{
                flex: seg.distance_mi || 1,
                backgroundColor: C[seg.rating] ?? '#6B6E85',
              }}
              className="rounded-[3px]"
            />
          ))
        ) : (
          <div
            style={{
              flex: 1,
              backgroundColor: rating ? (C[rating] ?? '#6B6E85') : '#6B6E85',
            }}
            className="rounded-[3px]"
          />
        )}
      </div>

      {breakdown.length > 0 ? (
        <div className={`mt-2.5 flex flex-wrap gap-x-3 gap-y-1.5 text-[0.9375rem] ${theme === 'light' ? 'text-[#5A5C6E]' : 'text-white/75'}`}>
          {breakdown.map((b) => (
            <div key={b.rating} className="flex items-center gap-1.5">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: C[b.rating] }}
              />
              {pct(b.miles)}% {L[b.rating]?.toLowerCase()}
            </div>
          ))}
        </div>
      ) : (
        <div className={`mt-2.5 flex flex-wrap gap-x-3 gap-y-1.5 text-[0.9375rem] ${theme === 'light' ? 'text-[#5A5C6E]' : 'text-white/75'}`}>
          {Object.entries(L).map(([key, label]) => (
            <div key={key} className="flex items-center gap-1.5">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: C[key] }}
              />
              {label}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
