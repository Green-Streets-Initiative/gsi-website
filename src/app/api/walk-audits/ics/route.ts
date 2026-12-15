import { createServerSupabaseClient } from '@/lib/supabase-server'
import { auditMinutes, cleanStops } from '@/components/walk-audit/stopModel'
import { haversineMeters } from '@/components/walk-audit/blocks'

/*
 * "Add to calendar" on the walk's "You're in" screen (gate review 2, Next 2).
 * A real calendar file from our own address: an iPhone opens it straight into
 * Calendar ("Add"), Android and desktops open it in their calendar app. The
 * walker's link token picks the walk; nothing about the walker is in it.
 */

interface Audit {
  title: string
  city: string | null
  meet_place: string | null
  scheduled_for: string | null
  starts_at: string | null
  area_type: string | null
  area: unknown
  stops: unknown
}

const pad = (n: number) => String(n).padStart(2, '0')
const esc = (v: string) => v.replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n')
// Calendar files keep lines to 75 bytes; longer ones continue on a line that
// starts with a space (RFC 5545 3.1). iPhone Calendar is strictest about this.
const fold = (line: string) => {
  const out: string[] = []
  let rest = line
  while (new TextEncoder().encode(rest).length > 75) {
    let cut = Math.min(rest.length, out.length ? 74 : 75)
    while (new TextEncoder().encode(rest.slice(0, cut)).length > (out.length ? 74 : 75)) cut--
    out.push(rest.slice(0, cut))
    rest = rest.slice(cut)
  }
  out.push(rest)
  return out.join('\r\n ')
}

export async function GET(req: Request) {
  const token = new URL(req.url).searchParams.get('t') ?? ''
  if (!/^[a-f0-9]{16,64}$/.test(token)) return new Response('Not found', { status: 404 })

  const db = createServerSupabaseClient()
  const { data } = await db.rpc('get_walk_audit', { p_token: token })
  const audit = data as Audit | null
  const t = audit?.starts_at?.match(/^(\d{1,2}):(\d{2})/)
  if (!audit || !audit.scheduled_for || !t) return new Response('Not found', { status: 404 })

  const points = audit.area_type === 'route' && Array.isArray(audit.area)
    ? (audit.area as { lat: number; lng: number }[]).filter((p) => typeof p?.lat === 'number' && typeof p?.lng === 'number')
    : []
  let meters = 0
  for (let i = 0; i < points.length - 1; i++) meters += haversineMeters(points[i], points[i + 1])
  const minutes = Math.max(30, Math.round(auditMinutes(meters / 1609.34, cleanStops(audit.stops).length) / 5) * 5)

  const [y, mo, d] = audit.scheduled_for.split('-').map(Number)
  const start = new Date(Date.UTC(y, mo - 1, d, Number(t[1]), Number(t[2])))
  const end = new Date(start.getTime() + minutes * 60000)
  // Wall-clock times in Boston's zone; the UTC date object only does the arithmetic.
  const stamp = (x: Date) =>
    `${x.getUTCFullYear()}${pad(x.getUTCMonth() + 1)}${pad(x.getUTCDate())}T${pad(x.getUTCHours())}${pad(x.getUTCMinutes())}00`
  const now = new Date()

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Green Streets Initiative//Walk audit//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VTIMEZONE',
    'TZID:America/New_York',
    'BEGIN:STANDARD',
    'DTSTART:19701101T020000',
    'RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU',
    'TZOFFSETFROM:-0400',
    'TZOFFSETTO:-0500',
    'TZNAME:EST',
    'END:STANDARD',
    'BEGIN:DAYLIGHT',
    'DTSTART:19700308T020000',
    'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU',
    'TZOFFSETFROM:-0500',
    'TZOFFSETTO:-0400',
    'TZNAME:EDT',
    'END:DAYLIGHT',
    'END:VTIMEZONE',
    'BEGIN:VEVENT',
    `UID:walk-audit-${token}@gogreenstreets.org`,
    `DTSTAMP:${now.toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
    `DTSTART;TZID=America/New_York:${stamp(start)}`,
    `DTEND;TZID=America/New_York:${stamp(end)}`,
    `SUMMARY:${esc(/walk audit/i.test(audit.title) ? audit.title : `${audit.title} walk audit`)}`,
    `LOCATION:${esc([audit.meet_place, audit.city].filter(Boolean).join(', '))}`,
    `DESCRIPTION:${esc(`On the day, open this link on your phone: https://www.gogreenstreets.org/walk-audit/${token}`)}`,
    `URL:https://www.gogreenstreets.org/walk-audit/${token}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].map(fold).join('\r\n')

  return new Response(ics, {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': 'inline; filename="walk-audit.ics"',
      'Cache-Control': 'private, max-age=300',
    },
  })
}
