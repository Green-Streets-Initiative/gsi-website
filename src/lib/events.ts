// Community Events — shared types, constants, and utilities

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface CommunityEvent {
  id: string
  /** Readable URL key, e.g. "a-simple-machine-bike-convoy-2026-10-11" (Shift 01037). */
  slug: string | null
  title: string
  body: string | null
  status: string
  event_date: string        // YYYY-MM-DD
  /** Last day of a multi-day event, inclusive (Shift 01557). Null means one day: event_date. */
  event_end_date: string | null
  event_time: string | null // HH:MM:SS
  event_end_time: string | null
  location_name: string
  location_address: string | null
  location_lat: number | null
  location_lng: number | null
  event_type: string
  organizer_name: string | null
    organizer_url: string | null
  /** Co-hosts and sponsors credited beyond organizer_name (00849). */
  sponsors: string[] | null
  event_url: string | null
  registration_url: string | null
  /** The organizer's published route links (Shift 01394). Loaded on the event page only. */
  route_links?: import('@/lib/route-links').EventRouteLink[]
  /** "Free. Register once per year." Loaded on the event page, for the calendar entry. */
  registration_notes?: string | null
  image_url: string | null
  /** Extra flyer pages or an event map, shown after image_url in order (Shift 01250). Loaded on the event page only. */
  extra_image_urls?: string[]
  /** How far away the listing reaches, in miles. 100+ with no address is a statewide day (Walk/Ride Day). Loaded on the event page only. */
  target_radius_miles?: number | null
  source_id: string | null
  tags: string[]
  /** Language codes it is led in (Shift 01697; src/lib/languages.ts). Empty or missing = not said (English). */
  languages?: string[]
  featured: boolean
  /** Set when this event came from a ride planned in the Shift app (00817). */
  ride_series_id: string | null
  /** That ride's page code (/rides/<code>), for an active group ride; set by the list loaders. */
  ride_code?: string | null
  /** A feeder ride's destination: the same-date event it goes to (Shift 01460). */
  feeds_content_id?: string | null
  /** Free text as listed: "21 miles", "20-25 miles", "90 minutes". */
  distance_text: string | null
  /** Organizer's stated pace band (kids | relaxed | moderate | brisk | fast); null on scraped listings. */
  pace: string | null
  /** True when the organizer promises nobody gets dropped; set on Shift-planned rides or by hand. */
  no_drop: boolean | null
  /** Organizer changed the plan (Shift 01013). Cancelled/postponed rows are archived but keep their page;
   *  a Shift ride's cancelled date stays listed with 'cancelled' and shows as Cancelled. */
  schedule_status?: 'cancelled' | 'postponed' | 'moved' | null
  schedule_note?: string | null
  previous_event_date?: string | null
  previous_event_time?: string | null
  /** Nearest T station and bus stop to the start (Shift 01819), filled by /api/cron/event-transit. */
  nearest_transit?: import('@/lib/event-transit').NearestTransit | null
  /** The host's logo (event_organizers.logo_url), for the card's square when there's no flyer. */
  organizer_logo?: string | null
}

export interface EventOrganizer {
  id: string
  name: string
  url: string | null
}

/**
 * The event to point a visitor at when the one they landed on is over.
 * `series` is a future event with the same title — the ride that repeats.
 * `organizer` is the next thing from the same host, for one-offs.
 * Resolved server-side in `events-next.ts`; the type lives here so client
 * components can hold it without importing a server-only module.
 */
export type NextUpKind = 'series' | 'organizer'

export interface NextUp {
  kind: NextUpKind
  id: string
  slug: string | null
  title: string
  event_date: string
  event_time: string | null
  location_name: string | null
}

// ---------------------------------------------------------------------------
// Event type metadata
// ---------------------------------------------------------------------------

export interface TypeMeta {
  label: string
  icon: string      // Lucide icon name
  color: string     // hex color, tuned for the navy surface
  ink: string       // 6-digit hex that reads on white and cream (see lib/events-tone.ts)
}

export const EVENT_TYPES: Record<string, TypeMeta> = {
  guided_ride:    { label: 'Guided Ride',    icon: 'Bike',        color: '#BAF14D', ink: '#2D6A4F' },
  group_ride:     { label: 'Group Ride',     icon: 'Bike',        color: '#BAF14D', ink: '#2D6A4F' },
  class:          { label: 'Class',          icon: 'GraduationCap', color: '#BAF14D', ink: '#2D6A4F' },
  ebike_demo:     { label: 'E-Bike Demo',    icon: 'Zap',         color: '#9BE06B', ink: '#367326' },
  cargo_bike_demo:{ label: 'Cargo Bike Demo',icon: 'Package',     color: '#4A82F0', ink: '#2456C4' },
  bike_repair:    { label: 'Bike Repair',    icon: 'Wrench',      color: '#9BE06B', ink: '#367326' },
  bike_rodeo:     { label: 'Bike Rodeo',     icon: 'Flag',        color: '#BAF14D', ink: '#2D6A4F' },
  bike_bus:       { label: 'Bike Bus',       icon: 'Users',       color: '#BAF14D', ink: '#2D6A4F' },
  walking_tour:   { label: 'Walking Tour',   icon: 'Footprints',  color: '#5BD6C0', ink: '#0B6B75' },
  transit_buddy:  { label: 'Transit Buddy',  icon: 'Bus',         color: '#4A82F0', ink: '#2456C4' },
  civic_action:   { label: 'Civic Action',   icon: 'Megaphone',   color: '#F5C04A', ink: '#8A5A00' },
  talk:           { label: 'Talk / Panel',   icon: 'Mic',         color: '#E879F9', ink: '#9D2BB0' },
  festival:       { label: 'Festival',       icon: 'PartyPopper', color: '#FF8A65', ink: '#B7410E' },
  open_streets:   { label: 'Open Streets',   icon: 'MapPin',      color: '#FF8A65', ink: '#B7410E' },
  contest:        { label: 'Contest',        icon: 'Trophy',      color: '#A78BFA', ink: '#5B3FC4' },
  challenge:      { label: 'Community Challenge', icon: 'Trophy', color: '#FF8C35', ink: '#9A4B00' },
  other:          { label: 'Other',          icon: 'Calendar',    color: 'rgba(255,255,255,0.6)', ink: '#4A4D68' },
}

// Deadline-style types: `event_date` is an entry deadline, not a start time.
export function isDeadline(eventType: string): boolean {
  return eventType === 'contest'
}

export function getTypeMeta(eventType: string): TypeMeta {
  return EVENT_TYPES[eventType] ?? EVENT_TYPES.other
}

/** A run, jog or race: "Danehy Park parkrun: free 5K walk, jog or run". */
const RUN_WORDS = /\b(parkrun|5k|10k|run|runs|running|jog|jogging|race|fun run)\b/i

/**
 * Whether a card or page names the event's type. Parkrun listings are stored
 * as walking tours (Shift 01900, 01901), and "Walking Tour" on a 5K walk, jog
 * or run misleads: there is no run type, so a walk type on an event that says
 * it's a run shows no type at all. Same rule as the Shift app's
 * showsEventType (constants/event-types.ts, gate 2026-12-15).
 */
export function showsEventType(type: string | null | undefined, title: string | null | undefined): boolean {
  if (type !== 'walking_tour' && type !== 'group_walk') return true
  return !RUN_WORDS.test(title ?? '')
}

/** Our own listings (Walk/Ride Day): the host name the events carry. */
const OUR_HOST = /^green streets( initiative)?$/i

/**
 * An event title as cards and pages show it. Our own titles lose their long
 * dash ("Walk/Ride Day — December 2026" reads "Walk/Ride Day: December 2026");
 * another host's title is theirs and stays as written. Same rule as the Shift
 * app's displayTitle (lib/event-card.ts, gate 2026-12-15).
 */
export function displayTitle(title: string, organizer?: string | null): string {
  if (!OUR_HOST.test(organizer?.trim() ?? '')) return title
  return title.replace(/\s+[—–]\s+/g, ': ')
}

// ---------------------------------------------------------------------------
// Ride level (easy / moderate / rec), shared with the Shift app
// ---------------------------------------------------------------------------

export {
  type RideStyle, rideStyle, isRideEvent, parseMiles,
  RIDE_STYLE_ORDER, RIDE_STYLE_LABEL, RIDE_STYLE_FILTER_LABEL, RIDE_STYLE_BLURB, RIDE_STYLE_COLOR, RIDE_STYLE_INK,
  STYLE_FILTER_PREFIX, styleFilterValue, parseStyleFilter,
} from './ride-style'
import { rideStyle as classifyRide, isRideEvent as isRideEventT, type RideStyle as RideStyleT } from './ride-style'

/**
 * "No-drop" is the promise a new rider actually wants: the group waits, or a
 * sweep rides at the back. We show it only where we know it: the organizer
 * set it (no_drop, on rides planned in Shift or recorded by hand), or the
 * listing itself says so in as many words. Never inferred from a level.
 */
const NO_DROP_WORDS = /\bno[- ]?drop\b/i

export function isNoDrop(ev: Pick<CommunityEvent, 'title' | 'body' | 'no_drop' | 'event_type'>): boolean {
  if (ev.no_drop === true) return true
  if (!isRideEventT(ev.event_type)) return false
  return NO_DROP_WORDS.test(`${ev.title ?? ''} ${ev.body ?? ''}`)
}

/**
 * The ride's own distance, spelled out ("20 miles", "30 and 40 miles") so it
 * never reads like the distance-from-you ("7.9 mi") that shares a card line.
 */
/** Every image an event has, flyer front first, then extra pages or a map. */
export function eventImages(ev: Pick<CommunityEvent, 'image_url' | 'extra_image_urls'>): string[] {
  const out: string[] = []
  if (ev.image_url) out.push(ev.image_url)
  for (const url of ev.extra_image_urls ?? []) {
    if (url && !out.includes(url)) out.push(url)
  }
  return out
}

export function formatDistanceText(text: string | null | undefined): string | null {
  if (!text) return null
  return text.replace(/\s*-\s*/g, '–')
}

/**
 * A ride's stated length, worded so it never reads like the distance from
 * you beside it (Keith 2026-11-03): "24 mi ride", "8 to 16 mi ride",
 * "2 hr ride", "20 mi round trip". The card says "2.3 mi away" for the other.
 */
export function rideLengthLabel(text: string | null | undefined): string | null {
  const t = formatDistanceText(text)?.trim()
  if (!t) return null
  const short = t.replace(/\bmiles?\b/gi, 'mi').replace(/\bminutes?\b/gi, 'min').replace(/\bhours?\b/gi, 'hr')
  return /round trip|loop|ride/i.test(short) ? short : `${short} ride`
}

/**
 * The organizer's stated pace band, with the speeds the ride planner attaches
 * to it (00873). Only for a band someone set; an inferred level has no mph.
 */
export const PACE_BAND_LABEL: Record<string, string> = {
  kids: "Kids' pace · 5–8 mph",
  relaxed: 'Relaxed pace · 8–12 mph',
  moderate: 'Moderate pace · 12–15 mph',
  brisk: 'Brisk pace · 15–18 mph',
  fast: 'Fast pace · 18+ mph',
}

/** The level for one listing, or null when the listing doesn't support a call. */
export function eventRideStyle(ev: Pick<CommunityEvent, 'title' | 'body' | 'distance_text' | 'tags' | 'pace' | 'event_type'>): RideStyleT | null {
  return classifyRide({
    title: ev.title,
    description: ev.body,
    distanceText: ev.distance_text,
    tags: ev.tags,
    pace: ev.pace,
    eventType: ev.event_type,
  })
}

// Filter-list order (for sidebar / pills)
export const TYPE_FILTER_ORDER = [
  'guided_ride', 'group_ride', 'class', 'ebike_demo', 'cargo_bike_demo',
  'bike_repair', 'bike_rodeo', 'bike_bus',
  'walking_tour', 'transit_buddy', 'civic_action', 'talk',
  'festival', 'open_streets', 'contest', 'challenge', 'other',
] as const

// ---------------------------------------------------------------------------
// Distance (haversine)
// ---------------------------------------------------------------------------

export function haversine(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 3958.8 // earth radius in miles
  const toRad = Math.PI / 180
  const dLat = (lat2 - lat1) * toRad
  const dLng = (lng2 - lng1) * toRad
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * toRad) * Math.cos(lat2 * toRad) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(a))
}

// ---------------------------------------------------------------------------
// Tag metadata — display labels and pill colors
// ---------------------------------------------------------------------------

export const TAG_META: Record<string, { label: string; color: string; bg: string; ink: string; inkBg: string }> = {
  free:                  { label: 'Free',                 color: '#4ADE80', bg: '#4ADE8020', ink: '#2D6A4F', inkBg: '#2D6A4F1F' },
  paid:                  { label: 'Paid',                 color: '#FBBF24', bg: '#FBBF2420', ink: '#8A5A00', inkBg: '#8A5A001F' },
  beginner_friendly:     { label: 'Beginner-friendly',    color: '#60A5FA', bg: '#60A5FA20', ink: '#2456C4', inkBg: '#2456C41F' },
  registration_required: { label: 'Registration req’d', color: '#F97316', bg: '#F9731620', ink: '#9A4B00', inkBg: '#9A4B001F' },
  family_friendly:       { label: 'Family-friendly',      color: '#F472B6', bg: '#F472B620', ink: '#B0246E', inkBg: '#B0246E1F' },
  seniors:               { label: 'Older adults',              color: '#A78BFA', bg: '#A78BFA20', ink: '#5B3FC4', inkBg: '#5B3FC41F' },
  lgbtq:                 { label: 'LGBTQ+',               color: '#E879F9', bg: '#E879F920', ink: '#9D2BB0', inkBg: '#9D2BB01F' },
  women:                 { label: 'Women and nonbinary',              color: '#FB7185', bg: '#FB718520', ink: '#B3263F', inkBg: '#B3263F1F' },
  spanish:               { label: 'En español',           color: '#FCD34D', bg: '#FCD34D20', ink: '#7A5200', inkBg: '#7A52001F' },
  bilingual:             { label: 'Bilingual',            color: '#FCD34D', bg: '#FCD34D20', ink: '#7A5200', inkBg: '#7A52001F' },
  students:              { label: 'Students',             color: '#2DD4BF', bg: '#2DD4BF20', ink: '#0B6B75', inkBg: '#0B6B751F' },
  advocacy:              { label: 'Advocacy',             color: '#FB923C', bg: '#FB923C20', ink: '#B7410E', inkBg: '#B7410E1F' },
  // Free helmets, lights, locks or a free tune-up handed out at the event.
  free_gear:             { label: 'Free gear',            color: '#4ADE80', bg: '#4ADE8020', ink: '#2D6A4F', inkBg: '#2D6A4F1F' },
  // Listing status, set by the importer from the organizer's wording and
  // kept current by the schedule check (Shift, 2026-10-20).
  members_only:          { label: 'Members only',         color: '#CBD5E1', bg: '#CBD5E120', ink: '#475569', inkBg: '#4755691F' },
  sold_out:              { label: 'Sold out',             color: '#FCA5A5', bg: '#FCA5A520', ink: '#B91C1C', inkBg: '#B91C1C1F' },
}

export function getTagMeta(tag: string) {
  return TAG_META[tag] ?? { label: tag, color: '#94A3B8', bg: '#94A3B820', ink: '#4A4D68', inkBg: '#4A4D681F' }
}

export function formatDistance(miles: number): string {
  if (miles < 10) return `${Math.round(miles * 10) / 10} mi`
  return `${Math.round(miles)} mi`
}

// ---------------------------------------------------------------------------
// Date / time formatting
// ---------------------------------------------------------------------------

export function formatTime(time: string): string {
  const [hStr, mStr] = time.split(':')
  let h = parseInt(hStr, 10)
  const m = mStr ?? '00'
  const ap = h >= 12 ? 'PM' : 'AM'
  h = h % 12
  if (h === 0) h = 12
  return m === '00' ? `${h} ${ap}` : `${h}:${m} ${ap}`
}

const WEEKDAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function parseEventDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function dateKey(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function dateLong(d: Date): string {
  return `${WEEKDAYS_LONG[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`
}

export function dateShort(d: Date): string {
  return `${MONTHS_SHORT[d.getMonth()]} ${d.getDate()}`
}

// Multi-day events (Shift 01557) live in event-days.ts; re-exported here so
// every events reader imports from one place.
import { eventDayKeys } from './event-days'
export { eventLastDay, isMultiDay, eventDayKeys, dateRangeShort, dateRangeLong } from './event-days'

export function groupLabel(d: Date): string {
  return `${WEEKDAYS_LONG[d.getDay()]} · ${MONTHS[d.getMonth()]} ${d.getDate()}`
}

export function todayKey(): string {
  return dateKey(new Date())
}

// ---------------------------------------------------------------------------
// .ics / Google Calendar builders
// ---------------------------------------------------------------------------

// Built in event-calendar.ts, which the Node test runner can load on its own.
export { buildIcs, gcalUrl } from './event-calendar'

/** The way people most likely get to this event, for the Directions link.
 *  Without a travel mode Google opens driving directions; the app asks walk,
 *  bike or transit (Shift lib/event-directions.ts, parity map: maps-handoff).
 *  Rides and bike repair open biking, walks open walking, the rest transit;
 *  Google lets people switch from there. */
export function directionsMode(ev: Pick<CommunityEvent, 'event_type' | 'ride_series_id'>): 'bicycling' | 'walking' | 'transit' {
  const t = ev.event_type
  if (t === 'walking_tour' || t === 'group_walk') return 'walking'
  if (t === 'group_ride' || t === 'guided_ride' || t === 'bike_repair' || ev.ride_series_id) return 'bicycling'
  return 'transit'
}

/** Directions in the way the event most likely suits, or in the mode asked
 *  for (the map card's Walk, Bike and Transit, as in the app). */
export function directionsUrl(ev: CommunityEvent, travelmode: 'bicycling' | 'walking' | 'transit' = directionsMode(ev)): string {
  const mode = `&travelmode=${travelmode}`
  if (ev.location_lat && ev.location_lng) {
    return `https://www.google.com/maps/dir/?api=1&destination=${ev.location_lat},${ev.location_lng}${mode}`
  }
  const q = [ev.location_name, ev.location_address].filter(Boolean).join(', ') + ', MA'
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q)}${mode}`
}

// Default reference location
export const DEFAULT_LOCATION = { lat: 42.3736, lng: -71.1097, label: 'Cambridge, MA' }

// ---------------------------------------------------------------------------
// Calendar helpers shared by the phone week strip and the desktop mini month
// ---------------------------------------------------------------------------

const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

/** "Tue, Sep 8" */
export function dateMedium(d: Date): string {
  return `${WEEKDAYS_SHORT[d.getDay()]}, ${MONTHS_SHORT[d.getMonth()]} ${d.getDate()}`
}

/** Up to `max` distinct type colors per day, in listing order; `light` picks the inks that read on cream. */
export function eventDotsByDay(events: CommunityEvent[], max = 3, tone: 'dark' | 'light' = 'dark'): Map<string, string[]> {
  const map = new Map<string, string[]>()
  for (const ev of events) {
    const meta = getTypeMeta(ev.event_type)
    const c = tone === 'light' ? meta.ink : meta.color
    // A multi-day event marks every day it runs (Shift 01557).
    for (const day of eventDayKeys(ev)) {
      const colors = map.get(day) ?? []
      if (!colors.includes(c) && colors.length < max) colors.push(c)
      map.set(day, colors)
    }
  }
  return map
}

export function eventCountByDay(events: CommunityEvent[]): Map<string, number> {
  const map = new Map<string, number>()
  for (const ev of events) {
    for (const day of eventDayKeys(ev)) map.set(day, (map.get(day) ?? 0) + 1)
  }
  return map
}
