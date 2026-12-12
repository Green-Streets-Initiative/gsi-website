// The data portal's exports (Shift 01980), shaped as rows WalkMassachusetts
// can paste into its audit database (audits.walkmass.org, 13 fields read
// 2026-12-12: city_town, city, neighborhood, year, summary,
// short_term_recommendations, long_term_recommendations,
// streets_intersections, themes, view, facilitator_author,
// organizer_lead_organization, slug).
//
// Short term = repairs a town fixes from a work order (with their 311
// status). Long term = design asks: the stop questions most walkers answered
// "No" to that aren't repairs. Never walker names, notes or photos.

import posthog from 'posthog-js'
import { STOP_QUESTIONS } from '@/components/walk-audit/stopModel'
import { repairLabel } from '@/components/walk-audit/RepairsCard'

export interface PortalStop {
  name: string | null
  lat: number
  lng: number
  answers: Record<string, { yes: number; no: number }>
}

export interface PortalSpot {
  lat: number
  lng: number
  valence: 'good' | 'problem'
  category: string | null
  severity: number | null
  repair: string | null
  photo_url: string | null
  seen_at: string
}

export interface PortalRepair {
  source: 'stop' | 'spot'
  kind: string
  detail: string | null
  place: string | null
  lat: number
  lng: number
  nos: number
  answered: number
  town: string | null
  status: string | null
  external_url: string | null
}

export interface PortalWalk {
  id: string
  title: string
  city: string | null
  area_label: string | null
  org_name: string | null
  facilitator: string | null
  walked_on: string
  route: { lat: number; lng: number }[] | null
  walkers: number
  stops: PortalStop[]
  spots: PortalSpot[]
  repairs: PortalRepair[]
  fix_first: Record<string, number>
}

/** Questions a town fixes from a work order (Shift 01979); the rest are design asks. */
const REPAIR_QUESTIONS = new Set([
  'sidewalk_condition', 'sidewalk_smooth', 'sidewalk_ramps', 'street_crosswalks', 'signal_working', 'signal_time',
])

const THEMES: [string, RegExp][] = [
  ['Accessibility', /^(sidewalk_(ramps|tactile|width|smooth|condition|clear|continuous)|signal_(audible|button|countdown))$/],
  ['Speed', /^spot_speed$/],
  ['Traffic Calming, Safety', /^(spot_obey|street_controls|street_sightlines|street_signage|signal_exclusive)$/],
  ['Comfort & Safety', /^(spot_safe|spot_comfortable|street_lit|sidewalk_buffer|spot_linger)$/],
  ['Connectivity', /^(spot_direct|sidewalk_continuous|street_crosswalk_where)$/],
  ['Transit', /^spot_transit$/],
  ['Climate - Shade/ Tree', /^(spot_shade|spot_green)$/],
]

const SITE = 'https://www.gogreenstreets.org'

function short(key: string): string {
  return STOP_QUESTIONS.find((q) => q.key === key)?.short ?? key
}

function n(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? '' : 's'}`
}

/** Questions most walkers answered "No" to, at each stop, worst first. */
export function weakSpots(w: PortalWalk): { key: string; stop: string | null; no: number; total: number }[] {
  const out: { key: string; stop: string | null; no: number; total: number }[] = []
  for (const s of w.stops) {
    for (const [key, a] of Object.entries(s.answers)) {
      const total = a.yes + a.no
      if (total >= 2 && a.no * 2 > total) out.push({ key, stop: s.name, no: a.no, total })
    }
  }
  return out.sort((a, b) => b.no / b.total - a.no / a.total || b.no - a.no)
}

function statusWords(r: PortalRepair): string {
  const town = r.town ?? 'the city'
  if (r.status === 'fixed') return `fixed by ${town}`
  if (r.status === 'closed') return `closed by ${town}`
  if (r.status === 'sent' || r.status === 'combined') return `sent to ${town} 311`
  if (r.status === 'held') return 'state road'
  return 'not sent yet'
}

export function walkmassRow(w: PortalWalk) {
  const year = w.walked_on.slice(0, 4)
  const weak = weakSpots(w)
  const problems = w.spots.filter((s) => s.valence === 'problem').length
  const day = new Date(`${w.walked_on}T12:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
  const summaryParts = [
    `${n(w.walkers, 'walker')} walked ${w.area_label ?? w.city ?? 'the route'} on ${day}`,
    w.stops.length ? `answered yes-or-no questions at ${n(w.stops.length, 'stop')}` : null,
    problems ? `marked ${n(problems, 'problem spot')}` : null,
  ].filter(Boolean)
  const top = weak[0]
  const summary = `${summaryParts.join(', ')}.${top ? ` Clearest finding: ${short(top.key)} at ${top.stop ?? 'a stop'} (${top.no} of ${top.total} said no).` : ''}`
  const shortTerm = w.repairs.map((r) => `${repairLabel(r.kind, r.detail)}${r.place ? ` at ${r.place}` : ''} (${statusWords(r)})`)
  const longTerm = weak
    .filter((x) => !REPAIR_QUESTIONS.has(x.key))
    .slice(0, 8)
    .map((x) => `${short(x.key)}${x.stop ? ` at ${x.stop}` : ''} (${x.no} of ${x.total} said no)`)
  const fixFirst = Object.entries(w.fix_first).sort((a, b) => b[1] - a[1])[0]
  if (fixFirst) longTerm.unshift(`Fix first, by the group's vote: ${fixFirst[0]}`)
  const themes = THEMES.filter(([, re]) => weak.some((x) => re.test(x.key))).map(([t]) => t)
  const streets = [w.area_label, ...w.stops.map((s) => s.name)].filter(Boolean) as string[]
  return {
    city_town: w.city ?? '',
    city: w.city ?? '',
    neighborhood: '',
    year,
    summary,
    short_term_recommendations: shortTerm.join('; '),
    long_term_recommendations: longTerm.join('; '),
    streets_intersections: [...new Set(streets)].join('; '),
    themes: themes.join(', '),
    view: `${SITE}/data?walk=${w.id}`,
    facilitator_author: w.facilitator ?? '',
    organizer_lead_organization: w.org_name ?? 'Green Streets Initiative',
    slug: `${(w.city ?? 'walk').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${year}-${w.id.slice(0, 8)}`,
  }
}

export const WALKMASS_FIELDS = [
  'city_town', 'city', 'neighborhood', 'year', 'summary', 'short_term_recommendations',
  'long_term_recommendations', 'streets_intersections', 'themes', 'view', 'facilitator_author',
  'organizer_lead_organization', 'slug',
] as const

/** GeoJSON of a set of walks: stops (with yes/no counts), spots and repairs. No photos, names or notes. */
export function walksGeoJson(walks: PortalWalk[]) {
  const features: unknown[] = []
  for (const w of walks) {
    const base = { walk_id: w.id, walk: w.title, city: w.city, walked_on: w.walked_on }
    for (const s of w.stops) {
      features.push({
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [s.lng, s.lat] },
        properties: { ...base, type: 'stop', name: s.name, answers: s.answers },
      })
    }
    for (const s of w.spots) {
      features.push({
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [s.lng, s.lat] },
        properties: { ...base, type: s.valence === 'problem' ? 'problem_spot' : 'works_well_spot', category: s.category, severity: s.severity, repair: s.repair },
      })
    }
    for (const r of w.repairs) {
      features.push({
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [r.lng, r.lat] },
        properties: { ...base, type: 'repair', repair: repairLabel(r.kind, r.detail), place: r.place, status: r.status ?? 'not_sent', report: r.external_url },
      })
    }
  }
  return { type: 'FeatureCollection', features }
}

export function downloadText(filename: string, text: string, type: string) {
  const blob = new Blob([text], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  try { posthog.capture('data_portal_download', { file: filename.replace(/-\d{4}-\d{2}-\d{2}/, '') }) } catch { /* analytics never blocks */ }
}
