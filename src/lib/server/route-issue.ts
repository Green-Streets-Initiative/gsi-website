import 'server-only'
import type { NextRequest } from 'next/server'

/**
 * One call to Shift's report-route-issue function from this site's server,
 * the way /api/commute/report-route and /api/spot/report make it: the
 * service-role key in x-advisor-key and the visitor's IP in
 * x-advisor-client-ip (the function hashes it before use and rate-limits on
 * it). The key and the IP never reach the browser. Used by /api/notes/add
 * and /api/notes/vote.
 */

export function clientIp(req: NextRequest): string {
  return (req.headers.get('x-real-ip') ?? req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim()
}

export function routeIssueConfigured(): boolean {
  return !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.SUPABASE_SERVICE_ROLE_KEY
}

export async function forwardRouteIssue(
  req: NextRequest,
  body: Record<string, unknown>,
  asUser?: string,
): Promise<{ status: number; data: Record<string, unknown> }> {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!
  const ip = clientIp(req)
  const res = await fetch(`${base}/functions/v1/report-route-issue`, {
    method: 'POST',
    headers: asUser
      ? { 'Content-Type': 'application/json', 'apikey': process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '', 'Authorization': `Bearer ${asUser}` }
      : {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`,
          'x-advisor-key': key,
          ...(ip ? { 'x-advisor-client-ip': ip } : {}),
        },
    body: JSON.stringify(body),
    // The function answers within about 6 s of filing (Shift 01990); room for a cold start.
    signal: AbortSignal.timeout(15000),
  })
  const data = await res.json().catch(() => ({}))
  return { status: res.status, data: data && typeof data === 'object' ? (data as Record<string, unknown>) : {} }
}

/** The function's refusal, passed on: its 400 and 429 as they are, anything else as 502. */
export function routeIssueStatus(status: number): number {
  return status === 429 || status === 400 ? status : 502
}

/** The site's version from here, never the browser's. */
export function siteVersion(): string {
  const sha = process.env.VERCEL_GIT_COMMIT_SHA
  return sha ? `web-${sha.slice(0, 7)}` : 'web'
}

/**
 * Development only (`?filing_test`): a session for the test member
 * keith+demo, who has early access to route notes and whose town filings
 * are dry runs (spot_filing_testers), so a reviewer on localhost can send a
 * bike note end to end without anything reaching a town. Never in production.
 */
export async function devTesterToken(): Promise<string | null> {
  if (process.env.NODE_ENV !== 'development') return null
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!base || !key || !anon) return null
  const link = await fetch(`${base}/auth/v1/admin/generate_link`, {
    method: 'POST',
    headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: 'magiclink', email: 'keith+demo@gogreenstreets.org' }),
  }).then((r) => r.json()).catch(() => null)
  const hash = link?.hashed_token ?? link?.properties?.hashed_token
  if (typeof hash !== 'string') return null
  const v = await fetch(`${base}/auth/v1/verify`, {
    method: 'POST',
    headers: { apikey: anon, 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: 'magiclink', token_hash: hash }),
  }).then((r) => r.json()).catch(() => null)
  return typeof v?.access_token === 'string' ? v.access_token : null
}
