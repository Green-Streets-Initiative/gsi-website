/**
 * The getting-around kit (PLG L-31, Keith 2026-11-30: "Go on PLG L-31"). A
 * town page offers a free kit for your home: the Nearby sheet for that
 * address (/nearby/print: nearest T stops with how often they run, Bluebikes
 * docks, bike routes), a card with the free bike lesson offer, and a QR code
 * to Shift. GSI prints and mails each one by hand for the 6-week test.
 *
 * One town for the test: Boston, the town page with the most visitors
 * Nov 2-29 (45 people, 30 of them from Google; Newton 36, Somerville 33).
 * Read Jan 11, 2027. Win: 40+ orders and 1 in 5 orderers signs up.
 * Kill: under 10 orders.
 */

export const KIT_TOWNS: Record<string, { short: string }> = {
  'boston-ma': { short: 'BOS' },
}

/** The order map shows once this many homes have ordered (no small counts on public pages). */
export const KIT_MAP_FROM = 25

export function kitTown(slug: string): { short: string } | null {
  return KIT_TOWNS[slug] ?? null
}

/** Where the card's Shift QR code goes: the Shift app page, whose first
 *  action is the app store (the card says "Scan to get the app"), counted by
 *  ?kit=. Until 2026-11-30 it went to the town page, which wasn't what the
 *  card promised. */
export function kitLink(townSlug: string, code: string): string {
  return `https://www.gogreenstreets.org/shift?kit=${encodeURIComponent(code)}&utm_source=town_kit&utm_medium=mail&utm_campaign=${townSlug}`
}

/** The lesson QR: the lessons form, with the home's ZIP filled in so it
 *  shows at once who teaches there (FreeLessonForm reads ?zip=). */
export function lessonLink(zip: string | null): string {
  const z = zip ? `&zip=${zip}` : ''
  return `https://www.gogreenstreets.org/bike-lessons?utm_source=town_kit&utm_medium=mail${z}#street-lesson`
}

/** "30 South St, Jamaica Plain, MA 02130, USA" → "02130". */
export function zipOf(address: string): string | null {
  const m = address.match(/\b(\d{5})(?:-\d{4})?\b(?!.*\b\d{5}\b)/)
  return m ? m[1] : null
}

export type KitMap = { homes: number; streets: { lat: number; lng: number; homes: number }[] }
