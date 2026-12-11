/*
 * Words for paying lesson instructors (Shift 01940), shared by the lesson
 * page, the instructor's teaching page and Green Streets' payment page. The
 * emails say the same things from Shift's lesson-pay-email.ts.
 */

export type Pay = {
  hourly: number | null
  flat: number | null
  method: 'paypal' | 'check' | null
  to: string | null
  name: string | null
  w9: boolean
  payday: string
  /** What a no-show pays (one hour); null when they aren't offered "didn't show". */
  no_show?: number | null
}

/** $82.50 */
export const money = (n: number) =>
  `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

/** $55, $52.50: whole dollars without cents. */
export const dollars = (n: number) => (Number.isInteger(n) ? `$${n}` : money(n))

/** $55 an hour, $52.50 an hour */
export const rate = (n: number) => `${dollars(n)} an hour`

/** 90 -> "1½ hours", 60 -> "1 hour", 45 -> "45 minutes", 100 -> "1 hour 40 minutes". */
export function lengthLabel(minutes: number | null | undefined): string {
  if (!minutes) return ''
  if (minutes < 60) return `${minutes} minutes`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (m === 0) return `${h} hour${h === 1 ? '' : 's'}`
  if (m === 30) return `${h}½ hours`
  return `${h} hour${h === 1 ? '' : 's'} ${m} minutes`
}

/** What a lesson pays: hourly times its length, else the flat rate. */
export function amountFor(pay: Pick<Pay, 'hourly' | 'flat'>, minutes: number | null): number | null {
  if (pay.hourly !== null) return minutes ? Math.round(pay.hourly * minutes * 100 / 60) / 100 : null
  return pay.flat
}

function utcNoon(day: string): Date {
  const [y, m, d] = day.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d, 12))
}

/** "Sat, Nov 22" */
export const shortDay = (day: string) =>
  utcNoon(day).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' })

/** "Monday, Dec 7" */
export const longDay = (day: string) =>
  utcNoon(day).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', timeZone: 'UTC' })

/** "Dec 7" */
export const monthDay = (day: string) =>
  utcNoon(day).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })

/** The Eastern date of a timestamp, as YYYY-MM-DD. */
export const etDay = (ts: string) => new Date(ts).toLocaleDateString('en-CA', { timeZone: 'America/New_York' })

/** "PayPal to evan@example.com" / "Check, mailed to 12 Elm St, Somerville" */
export function payBy(method: string, to: string): string {
  return method === 'paypal' ? `PayPal to ${to}` : `Check, mailed to ${to.replace(/\s*\n\s*/g, ', ')}`
}

export const W9_URL = 'https://www.irs.gov/pub/irs-pdf/fw9.pdf'
export const PAYER = 'keith@gogreenstreets.org'
export const MAIL_TO = 'Green Streets Initiative, 519 Somerville Ave, Ste 2, Box 103, Somerville, MA 02143'
