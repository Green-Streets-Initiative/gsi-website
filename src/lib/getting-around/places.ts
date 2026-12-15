/**
 * gogreenstreets.org/getting-around/<from>-to-<to>: one page per pair of
 * towns, each showing the real bike, T and walking routes for the trips
 * people make most between them (Keith 2026-12-14, after the PLG report's
 * town-to-town idea on the Zapier model: one page per pair).
 *
 * Which pairs and which trips (2026-12-14): Shift members' saved Home and
 * Work/School places, matched to towns (`town_boundary_at`) and to the
 * nearest square below. A pair is here when 3 or more members live in the
 * first town and work or study in the second; its trips are the square-to-
 * square pairs most of them make. The counts stay out of the pages (they are
 * small). The weekly SEO routine tracks these as an experiment
 * (seo/experiments.md); add a pair when Search Console or members show it.
 *
 * Browser-safe: names, points and slugs only. Planning is
 * lib/server/getting-around.ts.
 */

export type Place = {
  id: string
  /** As a local says it: "Davis Square", "the Seaport". */
  name: string
  /** Short form for the trip chips: "Davis Sq". */
  short: string
  town: string
  lat: number
  lng: number
}

/** The square, station or center each trip starts or ends at: the T station
 *  or the middle of the square, from MBTA stop locations and the map. */
export const PLACES: Record<string, Place> = {
  davis: { id: 'davis', name: 'Davis Square', short: 'Davis Sq', town: 'Somerville', lat: 42.3967, lng: -71.1222 },
  union: { id: 'union', name: 'Union Square', short: 'Union Sq', town: 'Somerville', lat: 42.3790, lng: -71.0940 },
  ball: { id: 'ball', name: 'Ball Square', short: 'Ball Sq', town: 'Somerville', lat: 42.3999, lng: -71.1110 },
  assembly: { id: 'assembly', name: 'Assembly Square', short: 'Assembly Sq', town: 'Somerville', lat: 42.3928, lng: -71.0773 },
  kendall: { id: 'kendall', name: 'Kendall Square', short: 'Kendall Sq', town: 'Cambridge', lat: 42.3625, lng: -71.0862 },
  harvard: { id: 'harvard', name: 'Harvard Square', short: 'Harvard Sq', town: 'Cambridge', lat: 42.3734, lng: -71.1190 },
  central: { id: 'central', name: 'Central Square', short: 'Central Sq', town: 'Cambridge', lat: 42.3655, lng: -71.1038 },
  porter: { id: 'porter', name: 'Porter Square', short: 'Porter Sq', town: 'Cambridge', lat: 42.3884, lng: -71.1191 },
  alewife: { id: 'alewife', name: 'Alewife', short: 'Alewife', town: 'Cambridge', lat: 42.3954, lng: -71.1425 },
  copley: { id: 'copley', name: 'Copley Square', short: 'Copley Sq', town: 'Boston', lat: 42.3499, lng: -71.0767 },
  kenmore: { id: 'kenmore', name: 'Kenmore Square', short: 'Kenmore Sq', town: 'Boston', lat: 42.3489, lng: -71.0952 },
  longwood: { id: 'longwood', name: 'the Longwood Medical Area', short: 'Longwood', town: 'Boston', lat: 42.3378, lng: -71.1060 },
  govctr: { id: 'govctr', name: 'Government Center', short: 'Government Ctr', town: 'Boston', lat: 42.3597, lng: -71.0592 },
  dtx: { id: 'dtx', name: 'Downtown Crossing', short: 'Downtown Crossing', town: 'Boston', lat: 42.3555, lng: -71.0602 },
  southstation: { id: 'southstation', name: 'South Station', short: 'South Station', town: 'Boston', lat: 42.3523, lng: -71.0552 },
  seaport: { id: 'seaport', name: 'the Seaport', short: 'Seaport', town: 'Boston', lat: 42.3486, lng: -71.0425 },
  allston: { id: 'allston', name: 'Allston (Harvard Avenue)', short: 'Allston', town: 'Boston', lat: 42.3528, lng: -71.1317 },
  brighton: { id: 'brighton', name: 'Brighton Center', short: 'Brighton Ctr', town: 'Boston', lat: 42.3486, lng: -71.1563 },
  jp: { id: 'jp', name: 'Jamaica Plain (Centre Street)', short: 'Jamaica Plain', town: 'Boston', lat: 42.3105, lng: -71.1146 },
  arlington: { id: 'arlington', name: 'Arlington Center', short: 'Arlington Ctr', town: 'Arlington', lat: 42.4154, lng: -71.1565 },
  quincy: { id: 'quincy', name: 'Quincy Center', short: 'Quincy Ctr', town: 'Quincy', lat: 42.2518, lng: -71.0054 },
  coolidge: { id: 'coolidge', name: 'Coolidge Corner', short: 'Coolidge Corner', town: 'Brookline', lat: 42.3420, lng: -71.1213 },
  malden: { id: 'malden', name: 'Malden Center', short: 'Malden Ctr', town: 'Malden', lat: 42.4266, lng: -71.0741 },
  tufts: { id: 'tufts', name: 'Medford/Tufts', short: 'Medford/Tufts', town: 'Medford', lat: 42.4080, lng: -71.1170 },
  melrose: { id: 'melrose', name: 'Downtown Melrose', short: 'Melrose', town: 'Melrose', lat: 42.4580, lng: -71.0662 },
  revere: { id: 'revere', name: 'Revere Beach', short: 'Revere Beach', town: 'Revere', lat: 42.4078, lng: -70.9925 },
  bc: { id: 'bc', name: 'Boston College', short: 'Boston College', town: 'Newton', lat: 42.3355, lng: -71.1685 },
  newtoncentre: { id: 'newtoncentre', name: 'Newton Centre', short: 'Newton Centre', town: 'Newton', lat: 42.3294, lng: -71.1925 },
}

export type Pair = {
  slug: string
  from: string
  to: string
  /** Place ids, [from, to], busiest first. */
  trips: [string, string][]
}

/** Busiest first (members who live in `from` and work or study in `to`). */
export const PAIRS: Pair[] = [
  { slug: 'cambridge-to-boston', from: 'Cambridge', to: 'Boston', trips: [['central', 'copley'], ['central', 'kenmore'], ['porter', 'longwood']] },
  { slug: 'somerville-to-cambridge', from: 'Somerville', to: 'Cambridge', trips: [['davis', 'kendall'], ['union', 'harvard'], ['ball', 'harvard']] },
  { slug: 'somerville-to-boston', from: 'Somerville', to: 'Boston', trips: [['davis', 'govctr'], ['union', 'seaport'], ['union', 'kenmore']] },
  { slug: 'boston-to-cambridge', from: 'Boston', to: 'Cambridge', trips: [['allston', 'harvard'], ['govctr', 'kendall'], ['jp', 'harvard']] },
  { slug: 'arlington-to-boston', from: 'Arlington', to: 'Boston', trips: [['arlington', 'seaport'], ['arlington', 'allston'], ['arlington', 'dtx']] },
  { slug: 'quincy-to-boston', from: 'Quincy', to: 'Boston', trips: [['quincy', 'dtx'], ['quincy', 'seaport']] },
  { slug: 'brookline-to-boston', from: 'Brookline', to: 'Boston', trips: [['coolidge', 'kenmore'], ['coolidge', 'copley'], ['coolidge', 'dtx']] },
  { slug: 'cambridge-to-somerville', from: 'Cambridge', to: 'Somerville', trips: [['alewife', 'union'], ['kendall', 'union'], ['harvard', 'assembly']] },
  { slug: 'malden-to-boston', from: 'Malden', to: 'Boston', trips: [['malden', 'southstation'], ['malden', 'copley'], ['malden', 'kenmore']] },
  { slug: 'somerville-to-medford', from: 'Somerville', to: 'Medford', trips: [['ball', 'tufts'], ['union', 'tufts'], ['davis', 'tufts']] },
  { slug: 'boston-to-somerville', from: 'Boston', to: 'Somerville', trips: [['brighton', 'union'], ['longwood', 'union'], ['allston', 'union']] },
  { slug: 'boston-to-newton', from: 'Boston', to: 'Newton', trips: [['brighton', 'bc'], ['jp', 'newtoncentre']] },
  { slug: 'medford-to-boston', from: 'Medford', to: 'Boston', trips: [['tufts', 'southstation'], ['tufts', 'dtx'], ['tufts', 'govctr']] },
  { slug: 'medford-to-cambridge', from: 'Medford', to: 'Cambridge', trips: [['tufts', 'kendall'], ['tufts', 'harvard']] },
  { slug: 'medford-to-somerville', from: 'Medford', to: 'Somerville', trips: [['tufts', 'union'], ['tufts', 'davis']] },
  { slug: 'melrose-to-boston', from: 'Melrose', to: 'Boston', trips: [['melrose', 'copley'], ['melrose', 'southstation']] },
  { slug: 'revere-to-boston', from: 'Revere', to: 'Boston', trips: [['revere', 'govctr'], ['revere', 'dtx']] },
]

export function pairBySlug(slug: string): Pair | null {
  return PAIRS.find((p) => p.slug === slug) ?? null
}

/** "davis-to-kendall": the trip's anchor on its page. */
export function tripAnchor(fromId: string, toId: string): string {
  return `${fromId}-to-${toId}`
}

/** A walk is listed only when it's one a person might choose. */
export const WALK_MAX_MINUTES = 60
