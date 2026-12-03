import type { ComfortPiece } from '@/components/commute/calm-route'
import { streetKey, streetName } from '@/components/organizers/RouteReview'

/**
 * A ride's turn-by-turn list, from what the route already knows: its line and
 * the street each stretch is on (the planner's comfort pieces). A new street
 * is a turn; which way comes from how the line bends where the streets meet.
 * The organizer's stops fall in at their mile. Works for planned, imported
 * (Ride with GPS, GPX) and dragged routes alike, since all of them are scored
 * the same way. (Zachary Yaro 2026-12-02: keep the stops "on the generated cue
 * sheet and map like RWGPS does".)
 */

type LL = { lat: number; lng: number }

export type TurnDir = 'left' | 'right' | 'slight_left' | 'slight_right' | 'sharp_left' | 'sharp_right' | 'straight'

export type Cue =
  | { kind: 'start'; mi: 0 }
  | { kind: 'turn'; mi: number; dir: TurnDir; street: string; path: boolean }
  | { kind: 'stop'; mi: number; n: number; label: string | null }
  | { kind: 'end'; mi: number; loop: boolean }

import type { RouteStop } from './route-stops'
export type { RouteStop } from './route-stops'

const K = Math.PI / 180
function metres(a: LL, b: LL): number {
  const x = (b.lng - a.lng) * K * Math.cos(((a.lat + b.lat) / 2) * K)
  return Math.hypot(x, (b.lat - a.lat) * K) * 6371000
}
function bearing(a: LL, b: LL): number {
  const dLng = (b.lng - a.lng) * K
  const y = Math.sin(dLng) * Math.cos(b.lat * K)
  const x = Math.cos(a.lat * K) * Math.sin(b.lat * K) - Math.sin(a.lat * K) * Math.cos(b.lat * K) * Math.cos(dLng)
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360
}

/** The point about `m` metres back (dir -1) or ahead (dir 1) of index i along the line. */
function along(line: LL[], i: number, dir: 1 | -1, m = 30): LL {
  let left = m
  let j = i
  while (j + dir >= 0 && j + dir < line.length) {
    const d = metres(line[j], line[j + dir])
    if (d >= left) {
      const f = left / d
      return { lat: line[j].lat + (line[j + dir].lat - line[j].lat) * f, lng: line[j].lng + (line[j + dir].lng - line[j].lng) * f }
    }
    left -= d
    j += dir
  }
  return line[j]
}

/** Left or right, and how sharp, from the change in heading (degrees, -180..180). */
export function turnOf(delta: number): TurnDir {
  const a = Math.abs(delta)
  if (a < 25) return 'straight'
  const side = delta < 0 ? 'left' : 'right'
  if (a < 60) return side === 'left' ? 'slight_left' : 'slight_right'
  if (a < 135) return side
  return side === 'left' ? 'sharp_left' : 'sharp_right'
}

/** Unnamed stretches the planner calls "Path" or "Side streets". */
const isPathLike = (label: string) => /^(path|paths|trail|side streets?|unnamed)/i.test(label.trim())

/** Names that are one way to go even when they differ ("SW Corridor Park", "Southwest Corridor", and its bike path's own name, "Pierre Lallement Bike Path"). */
const sameWay = (a: string, b: string) => {
  const k = (x: string) => streetKey(x).replace(/\bsw\b/g, 'southwest').replace(/\bpierre lallement\b/g, 'southwest corridor').replace(/\b(park|path|trail|greenway|sidepath|bike|landing)\b/g, '').replace(/\s+/g, ' ').trim()
  return k(a) === k(b)
}

/**
 * The cues in riding order. `pieces` are the route's comfort pieces
 * (comfortPieces), `stops` the organizer's stops after the start.
 *
 * Corners come from the line's own shape (the heading turns 40° or more within
 * about 25 m either side), and each is named by the street just past it: a
 * piece's name doesn't change exactly at the corner. A new street with no
 * corner ("Continue onto…") is listed only when it runs a tenth of a mile or more.
 */
export function cueSheet(pieces: ComfortPiece[], stops: RouteStop[], loop: boolean): Cue[] {
  if (pieces.length === 0) return []
  // The whole line, the miles at each point and the street each point is on.
  const line: LL[] = []
  const at: number[] = []
  const name: string[] = []
  let mi = 0
  for (const p of pieces) {
    for (const [lng, lat] of p.coords) {
      const pt = { lat, lng }
      const prev = line[line.length - 1]
      if (prev && prev.lat === lat && prev.lng === lng) continue
      if (prev) mi += metres(prev, pt) / 1609.344
      line.push(pt)
      at.push(mi)
      name.push(p.label)
    }
  }
  const total = mi
  const n = line.length
  // The street about `m` metres on from point i (or back, dir -1).
  const nameAt = (i: number, dir: 1 | -1, m = 40) => {
    let j = i
    while (j + dir >= 0 && j + dir < n && Math.abs(at[j + dir] - at[i]) * 1609.344 <= m) j += dir
    return name[j]
  }
  const cues: Cue[] = [{ kind: 'start', mi: 0 }]
  // Corners: runs of points where the heading changes sharply; the sharpest point of each run.
  let best = -1
  let bestD = 0
  const flush = () => {
    if (best < 0) return
    // The street left behind is read further back: a stored name often switches a few dozen metres before the corner.
    const before = nameAt(best, -1, 90)
    const after = nameAt(best, 1, 50)
    // A bend in one street (a path's curve, a jog) isn't a turn to call out.
    if (!sameWay(before, after)) {
      cues.push({ kind: 'turn', mi: at[best], dir: turnOf(bestD), street: streetName(after), path: isPathLike(after) })
    }
    best = -1
    bestD = 0
  }
  for (let i = 1; i < n - 1; i++) {
    if (at[i] * 1609.344 < 20 || (total - at[i]) * 1609.344 < 20) continue
    let d = bearing(line[i], along(line, i, 1, 25)) - bearing(along(line, i, -1, 25), line[i])
    if (d > 180) d -= 360
    if (d < -180) d += 360
    if (Math.abs(d) >= 40) {
      if (Math.abs(d) > Math.abs(bestD)) { best = i; bestD = d }
    } else flush()
  }
  flush()
  // New streets with no corner: "Continue onto …" when the new one runs 0.1 mi or more.
  const turnsAt = cues.filter((c) => c.kind === 'turn').map((c) => c.mi)
  let runStart = 0
  for (let i = 1; i <= n; i++) {
    if (i < n && sameWay(name[i], name[runStart])) continue
    // A run of one street from runStart to i-1.
    if (runStart > 0 && at[i - 1] - at[runStart] >= 0.1 && !sameWay(name[runStart], nameAt(runStart, -1, 60))
      && !turnsAt.some((m) => Math.abs(m - at[runStart]) < 0.06)) {
      cues.push({ kind: 'turn', mi: at[runStart], dir: 'straight', street: streetName(name[runStart]), path: isPathLike(name[runStart]) })
    }
    if (i < n && at[Math.min(n - 1, i)] - at[runStart] >= 0.02) runStart = i
    else if (i < n) runStart = i
  }
  // Each stop at the point of the line nearest it, searching onward from the last stop so an out-and-back finds the right pass.
  let from = 0
  stops.forEach((s, k) => {
    let bi = from
    let bm = Infinity
    for (let i = from; i < n; i++) {
      const m = metres(line[i], s)
      if (m < bm) { bm = m; bi = i }
    }
    // A stop far off the line (an old route) isn't placed at a mile it isn't at.
    if (bm > 400) return
    from = bi
    cues.push({ kind: 'stop', mi: at[bi], n: k + 1, label: s.label })
  })
  cues.sort((a, b) => a.mi - b.mi || (a.kind === 'stop' ? 1 : 0) - (b.kind === 'stop' ? 1 : 0))
  // "Continue onto" the street the last cue already put the rider on says nothing.
  let on = ''
  const out = cues.filter((c) => {
    if (c.kind !== 'turn') return true
    const repeat = c.dir === 'straight' && on !== '' && sameWay(on, c.street)
    on = c.street
    return !repeat
  })
  out.push({ kind: 'end', mi: total, loop })
  return out
}

/** How far along the line each stop is, in miles (null when it's far off the line), searching onward so a loop places each pass in order. */
export function placeStops(line: LL[], stops: RouteStop[]): (number | null)[] {
  const at: number[] = []
  let mi = 0
  line.forEach((p, i) => { if (i) mi += metres(line[i - 1], p) / 1609.344; at.push(mi) })
  let from = 0
  return stops.map((s) => {
    let best = from
    let bestM = Infinity
    for (let i = from; i < line.length; i++) {
      const m = metres(line[i], s)
      if (m < bestM) { bestM = m; best = i }
    }
    if (bestM > 400 || !line.length) return null
    from = best
    return Math.round(at[best] * 10) / 10
  })
}
