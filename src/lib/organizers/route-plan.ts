/**
 * Turning the planner's answer (plan-ride-route: one set of options per leg
 * between stops) into the one route a ride stores. Mirrors the app's
 * plan-route "Use this route" step and lib/comfort.ts / lib/elevation.ts in
 * the Shift repo, so a route drawn on the web scores and reads the same.
 */
import type { PlannedLegOption, PlannedRoute } from './api'
import type { ComfortSegment, LatLng, RouteDraft, RouteElevation } from './types'
import { comfortableShare, protectedPct } from '@/components/commute/calm-route'

export const COMFORT_ORDER = ['protected', 'bike_lane', 'quiet_street', 'shared_road'] as const
export const COMFORT_LABELS: Record<string, string> = {
  protected: 'Protected bike lane',
  bike_lane: 'Painted bike lane',
  quiet_street: 'Quiet street',
  shared_road: 'Shared road',
}

export function comfortBreakdown(segments: ComfortSegment[] | null | undefined): { rating: string; pct: number; miles: number }[] {
  if (!segments?.length) return []
  const miles: Record<string, number> = {}
  for (const s of segments) {
    const d = Number(s.distance_mi) || 0
    if (d > 0) miles[s.rating] = (miles[s.rating] ?? 0) + d
  }
  const total = Object.values(miles).reduce((a, b) => a + b, 0)
  if (total <= 0) return []
  const ordered = [
    ...COMFORT_ORDER.filter((r) => miles[r] > 0),
    ...Object.keys(miles).filter((r) => !(COMFORT_ORDER as readonly string[]).includes(r)),
  ]
  const exact = ordered.map((r) => (miles[r] / total) * 100)
  const pcts = exact.map((v) => Math.floor(v))
  let left = 100 - pcts.reduce((a, b) => a + b, 0)
  const byRem = exact.map((v, i) => ({ i, rem: v - Math.floor(v) })).sort((a, b) => b.rem - a.rem)
  for (let k = 0; left > 0 && k < byRem.length; k++, left--) pcts[byRem[k].i] += 1
  // Comfort order, never size order, as the app (lib/comfort.ts): comparing
  // routes needs Protected in the same place every time (parity gap-organizer-route-copy).
  return ordered.map((r, i) => ({ rating: r, pct: pcts[i], miles: Math.round(miles[r] * 10) / 10 }))
}

/**
 * A route's one-word comfort, by the app's rule (Shift plan-route.tsx, from
 * lib/comfort.ts comfortBreakdown, which keeps COMFORT_ORDER and never sorts
 * by size): the most comfortable tier present, when it covers 80% or more,
 * else "mixed". A route drawn on the web and in the app saves the same word.
 */
export function comfortRatingOf(segments: ComfortSegment[] | null | undefined): string | null {
  const buckets = comfortBreakdown(segments)
  if (!buckets.length) return null
  const first = buckets[0]
  return first.pct >= 80 ? first.rating : 'mixed'
}

function combineElevation(legs: (RouteElevation | null | undefined)[], legMiles: number[]): RouteElevation | null {
  if (!legs.some(Boolean)) return null
  let ascent = 0, descent = 0, maxGrade = 0
  let steepest: RouteElevation['steepest'] = null
  const profile: [number, number][] = []
  let offset = 0
  legs.forEach((leg, i) => {
    if (leg) {
      ascent += leg.ascent_ft
      descent += leg.descent_ft
      if (leg.max_grade_pct > maxGrade) {
        maxGrade = leg.max_grade_pct
        steepest = leg.steepest ? { ...leg.steepest, mi: Math.round((leg.steepest.mi + offset) * 100) / 100 } : null
      }
      for (const [mi, ft] of leg.profile) profile.push([Math.round((mi + offset) * 100) / 100, ft])
    }
    offset += legMiles[i] ?? 0
  })
  return { ascent_ft: ascent, descent_ft: descent, max_grade_pct: maxGrade, steepest, profile }
}

/** The route from each leg's chosen option, as the ride stores it. */
export function routeFromPlan(plan: PlannedRoute, chosen: number[], pins: (LatLng & { label?: string; placeId?: string; via?: boolean })[]): RouteDraft {
  const opts: (PlannedLegOption | null)[] = plan.legs.map((leg, i) => leg.options[chosen[i] ?? 0] ?? null)
  const waypoints: LatLng[] = []
  const segments: ComfortSegment[] = []
  const flags: unknown[] = []
  for (const o of opts) {
    if (!o) continue
    if (o.flags?.length) flags.push(...o.flags)
    // Each leg's stretches index into that leg's own line; joined legs share
    // an end point, so later legs shift by what came before, less one.
    const offset = waypoints.length > 0 ? waypoints.length - 1 : 0
    if (waypoints.length > 0 && o.waypoints.length > 0) waypoints.push(...o.waypoints.slice(1))
    else waypoints.push(...o.waypoints)
    for (const seg of o.comfort_segments ?? []) {
      segments.push(seg.startIdx != null && seg.endIdx != null
        ? { ...seg, startIdx: seg.startIdx + offset, endIdx: seg.endIdx + offset }
        : seg)
    }
  }
  const comfortRating = comfortRatingOf(segments)
  const comfortSummary = segments.length
    ? segments.filter((s) => s.distance_mi > 0).map((s) => `${s.label} (${s.distance_mi} mi)`).join(', ')
    : null
  return {
    waypoints,
    // The place id stays with a named stop, so a re-plan routes to its door again.
    // A point the route was dragged through keeps its mark; the database keeps it out of the riders' stops (01927).
    pins: pins.map((p) => ({ lat: p.lat, lng: p.lng, ...(p.label ? { label: p.label } : {}), ...(p.placeId ? { placeId: p.placeId } : {}), ...(p.via ? { via: true } : {}) })),
    flags,
    comfortSegments: segments.length ? segments : null,
    comfortRating,
    comfortSummary,
    elevation: combineElevation(opts.map((o) => o?.elevation ?? null), opts.map((o) => o?.distanceMiles ?? 0)),
    source: 'drawn',
  }
}

export function concernCount(flags: unknown[] | null | undefined): number {
  return (flags ?? []).filter((f) => (f as { type?: string })?.type === 'concern').length
}

/* ── Which way is calmest (RouteChoices, the assistant's re-plan) ── */

const segs = (o: PlannedLegOption) => o.comfort_segments ?? []

/** Same order as the app's calmerThan: more on calm streets, then more protected, then shorter. */
export function calmer(a: PlannedLegOption, b: PlannedLegOption): boolean {
  const sa = comfortableShare(segs(a))
  const sb = comfortableShare(segs(b))
  if (sa !== sb) return sa > sb
  const pa = protectedPct(segs(a))
  const pb = protectedPct(segs(b))
  if (pa !== pb) return pa > pb
  return a.distanceMiles < b.distanceMiles
}

/**
 * How much longer a way may take than the quickest and still start a fresh
 * plan for being calmer: the limit Around You puts on its comfort pick
 * (src/lib/server/reach.ts COMFORT_EXTRA_MIN / COMFORT_EXTRA_RATIO). Without
 * it a loop that touched more bike lane won over the direct street (Zachary
 * Yaro, 2026-12-02).
 */
export const CALM_EXTRA_MIN = 5
export const CALM_EXTRA_RATIO = 1.25

/** Ways within the time limit of the quickest one, as indices. */
export function waysWithinTime(options: PlannedLegOption[]): number[] {
  if (options.length === 0) return []
  const fastest = Math.min(...options.map((o) => o.durationMinutes))
  const limit = Math.max(fastest + CALM_EXTRA_MIN, fastest * CALM_EXTRA_RATIO)
  return options.map((_, i) => i).filter((i) => options[i].durationMinutes <= limit)
}

/** The calmest way between two stops that isn't much slower than the quickest: what a fresh plan starts on. */
export function calmestWay(options: PlannedLegOption[]): number {
  const pool = waysWithinTime(options)
  if (pool.length === 0) return 0
  let best = pool[0]
  for (const i of pool) if (calmer(options[i], options[best])) best = i
  return best
}
