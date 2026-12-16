import 'server-only'
import { unstable_cache } from 'next/cache'
import { loadKindEvents } from '@/app/events/_lib/load'
import { fetchLiveCreativeChallenge } from '@/components/challenges/CreativeChallengeRow'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { todayEt } from '@/lib/events-next'
import { eventHref } from '@/lib/events-url'
import { eventRideStyle, formatDistanceText, isDeadline, isNoDrop, rideLengthLabel, type CommunityEvent } from '@/lib/events'

/**
 * Everything the home page shows that changes: this week's events, the next
 * Walk/Ride Day, how many trails there are, and whether Commercial Break is
 * taking entries. Each read fails soft, so a slow table never blanks the page.
 */

export type WeekKind = 'ride' | 'walk' | 'transit' | 'class' | 'other'

/** One event as the home page's cards need it, small enough to hand to the browser. */
export interface WeekEvent {
  id: string
  href: string
  title: string
  /** The day it shows under: its own date, or today for a multi-day event already running. */
  date: string
  time: string | null
  host: string | null
  place: string
  lat: number | null
  lng: number | null
  image: string | null
  /** True when `image` is the host's logo rather than a photo or flyer. */
  logo: boolean
  kind: WeekKind
  level: 'easy' | 'moderate' | 'rec' | null
  waits: boolean
  length: string | null
  /** Higher shows first when nothing is filtered. */
  score: number
  /** The listing itself, for the Events Calendar's own card. */
  ev: CommunityEvent
}

export interface HomeData {
  today: string
  week: WeekEvent[]
  trails: number
  wrd: { date: string; href: string } | null
  contest: { href: string; closes: string } | null
}

const RIDE_TYPES = new Set(['group_ride', 'guided_ride', 'bike_bus'])
const WALK_TYPES = new Set(['walking_tour'])
const CLASS_TYPES = new Set(['class', 'bike_repair', 'bike_rodeo', 'ebike_demo', 'cargo_bike_demo'])

function kindOf(type: string): WeekKind {
  if (RIDE_TYPES.has(type)) return 'ride'
  if (WALK_TYPES.has(type)) return 'walk'
  if (type === 'transit_buddy') return 'transit'
  if (CLASS_TYPES.has(type)) return 'class'
  return 'other'
}

export function addDays(ymd: string, n: number): string {
  const d = new Date(`${ymd}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

function weekday(ymd: string): number {
  return new Date(`${ymd}T12:00:00Z`).getUTCDay()
}

function toWeekEvent(e: CommunityEvent, today: string): WeekEvent {
  const kind = kindOf(e.event_type)
  const date = e.event_date < today ? today : e.event_date
  const level = kind === 'ride' ? eventRideStyle(e) : null
  const waits = kind === 'ride' && isNoDrop(e)
  const image = e.image_url || e.organizer_logo || null
  const day = weekday(date)
  const score =
    (e.image_url ? 4 : e.organizer_logo ? 1 : 0) +
    (day === 0 || day === 6 ? 2 : 0) +
    (kind === 'ride' || kind === 'walk' ? 2 : kind === 'transit' || kind === 'class' ? 1 : 0) +
    (level === 'easy' || waits ? 1 : 0) +
    (level === 'rec' ? -1 : 0)
  return {
    id: e.id,
    href: eventHref(e),
    title: e.title,
    date,
    time: e.event_date < today ? null : e.event_time,
    host: e.organizer_name,
    place: e.location_name,
    lat: e.location_lat,
    lng: e.location_lng,
    image,
    logo: !e.image_url && !!e.organizer_logo,
    kind,
    level,
    waits,
    length: kind === 'ride' ? rideLengthLabel(e.distance_text) : formatDistanceText(e.distance_text),
    score,
    ev: e,
  }
}

async function mostlyWhite(url: string): Promise<boolean> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(4000) })
    if (!res.ok) return false
    const buf = Buffer.from(await res.arrayBuffer())
    // sharp comes with Next (it sizes images); if it's missing the check just passes.
    const sharp = (await import('sharp')).default
    const { data } = await sharp(buf).resize(48, 48, { fit: 'fill' }).greyscale().raw().toBuffer({ resolveWithObject: true })
    let white = 0
    for (const v of data) if (v > 232) white++
    return white / data.length > 0.6
  } catch {
    return false
  }
}

async function loadWeek(today: string): Promise<WeekEvent[]> {
  try {
    const rows = await loadKindEvents({ from: today, to: addDays(today, 6), limit: 300 })
    const kept = rows.filter((e) => !isDeadline(e.event_type) && e.event_type !== 'challenge' && !e.schedule_status)
    const week = kept.map((e) => toWeekEvent(e, today))
    // A host picture that is mostly white is a screenshot of a form or a
    // page of text (it "looks broken" on a card): use the host's logo, or
    // the kind's icon, instead. Checked for the pictures likely to show.
    const logos = new Map(kept.map((e) => [e.id, e.organizer_logo]))
    const likely = week.filter((e) => e.image && !e.logo).sort((a, b) => b.score - a.score).slice(0, 24)
    await Promise.all(
      likely.map(async (e) => {
        if (!(await mostlyWhite(e.image!))) return
        const logo = logos.get(e.id) || null
        e.image = logo
        e.logo = !!logo
        // The faded flyer on the home tile skips it too.
        e.ev = { ...e.ev, image_url: null }
        e.score -= 3
      }),
    )
    return week
  } catch {
    return []
  }
}

async function loadNextWalkRideDay(today: string): Promise<HomeData['wrd']> {
  try {
    const rows = await loadKindEvents({ types: ['challenge'], from: today, to: addDays(today, 62), limit: 40 })
    const next = rows.find((e) => /^walk\/ride day/i.test(e.title) && /green streets/i.test(e.organizer_name ?? ''))
    return next ? { date: next.event_date, href: eventHref(next) } : null
  } catch {
    return null
  }
}

async function countTrails(): Promise<number> {
  try {
    const { count } = await createServerSupabaseClient()
      .from('trails')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'approved')
      .eq('active', true)
    return count ?? 0
  } catch {
    return 0
  }
}

async function loadContest(): Promise<HomeData['contest']> {
  const c = await fetchLiveCreativeChallenge()
  if (!c || c.phase !== 'open' || c.slug !== 'commercial-break') return null
  if (!c.entries_close_at || Date.parse(c.entries_close_at) < Date.now()) return null
  return { href: `/challenges/${c.slug}`, closes: c.entries_close_at }
}

async function readHome(): Promise<HomeData> {
  const today = todayEt()
  const [week, trails, wrd, contest] = await Promise.all([
    loadWeek(today),
    countTrails(),
    loadNextWalkRideDay(today),
    loadContest(),
  ])
  return { today, week, trails, wrd, contest }
}

/** The page renders per request (it reads the language); the data refreshes every ten minutes. */
export const loadHome = unstable_cache(readHome, ['home-line-v3'], { revalidate: 600 })
