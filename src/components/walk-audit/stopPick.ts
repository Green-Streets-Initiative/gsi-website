// Which questions a stop asks (Keith 2026-12-12, after the Impeccable
// critique: 29 questions at every stop was 87 taps over a walk, outdoors).
// Each stop shows 6 to 8 questions that fit that corner; the rest stay one
// tap away under "More about this spot". An organizer can set the list on
// the stop (stops[].questions); otherwise we pick from the stop's name and
// note. Keys not in STOP_QUESTIONS yet (the WalkMass additions) are
// skipped until they are. Every key is one of STOP_QUESTIONS, so results and the city file
// read the same as before.

import { STOP_QUESTIONS, type AuditStop } from '@/components/walk-audit/stopModel'

const KNOWN = new Set(STOP_QUESTIONS.map((q) => q.key))

/** Asked at every stop: the things a city fixes most often. */
const CORE = ['sidewalk_clear', 'sidewalk_ramps', 'street_crosswalks', 'spot_safe']

const RULES: { match: RegExp; keys: string[] }[] = [
  { match: /signal|light|walk sign|cross|intersection/i, keys: ['signal_time', 'signal_countdown', 'signal_wait', 'street_sightlines', 'signal_working', 'spot_obey'] },
  // "T" only as a capital word (the T, a T stop), so "can't" never matches.
  { match: /\bbus\b|bus stop|\bT stop|transit|station|shelter/i, keys: ['spot_transit', 'spot_seating', 'sidewalk_width'] },
  { match: /\bT\b/, keys: ['spot_transit', 'spot_seating', 'sidewalk_width'] },
  { match: /bike|cycl/i, keys: ['bike_lane', 'bike_comfort', 'bike_parking'] },
  { match: /school|kid|child|playground|park/i, keys: ['spot_speed', 'street_signage', 'sidewalk_width'] },
  { match: /shop|store|square|plaza|business|cafe|market/i, keys: ['spot_seating', 'spot_green', 'spot_linger'] },
  { match: /speed|fast|traffic|cars?\b|truck/i, keys: ['spot_speed', 'spot_obey', 'sidewalk_buffer'] },
  { match: /dark|night|light(ing)?\b/i, keys: ['street_lit'] },
]

/** Used to reach six when the name and note say little. */
const FILL = ['sidewalk_smooth', 'spot_speed', 'sidewalk_width', 'spot_green']

export const PICK_MIN = 6
export const PICK_MAX = 8

export function pickStopQuestions(stop: AuditStop): string[] {
  const own = (stop as AuditStop & { questions?: unknown }).questions
  if (Array.isArray(own)) {
    const list = own.filter((k): k is string => typeof k === 'string' && KNOWN.has(k))
    if (list.length >= 3) return [...new Set(list)]
  }
  const text = `${stop.name ?? ''} ${stop.note ?? ''}`
  const out: string[] = []
  const add = (k: string) => {
    if (KNOWN.has(k) && !out.includes(k) && out.length < PICK_MAX) out.push(k)
  }
  CORE.forEach(add)
  for (const r of RULES) if (r.match.test(text)) r.keys.forEach(add)
  for (const k of FILL) if (out.length < PICK_MIN) add(k)
  // Keep the checklist's own order so related questions sit together.
  const order = STOP_QUESTIONS.map((q) => q.key)
  return out.sort((a, b) => order.indexOf(a) - order.indexOf(b))
}

/** About 15 seconds a question, rounded up to whole minutes. */
export function pickMinutes(count: number): number {
  return Math.max(1, Math.ceil((count * 15) / 60))
}
