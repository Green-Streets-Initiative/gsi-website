/**
 * Development only: `?filing_test` shows the sheets as a visitor sees them
 * once the town is on, in a town that is still off, so a reviewer can send
 * a dry run (Shift 01988). The choices that file are the town's real ones
 * (/api/dev/file-kinds), so the sheet never promises a send that won't
 * happen (gate 2026-12-13, review 4). `?filing_test=pending` also shows the
 * "sending" screen a slow filing gets (Shift 01990).
 */
export function filingTest(): false | 'on' | 'pending' {
  if (process.env.NODE_ENV === 'production' || typeof window === 'undefined') return false
  const v = new URLSearchParams(window.location.search).get('filing_test')
  return v === null ? false : v === 'pending' ? 'pending' : 'on'
}

/** The town's filing choices ("lane_blocked:bins"), read on this dev server. */
export async function devFileKinds(town: string): Promise<string[]> {
  if (!filingTest()) return []
  try {
    const res = await fetch(`/api/dev/file-kinds?town=${encodeURIComponent(town)}`)
    const data = (await res.json().catch(() => null)) as { kinds?: unknown } | null
    return Array.isArray(data?.kinds) ? data.kinds.filter((k): k is string => typeof k === 'string') : []
  } catch {
    return []
  }
}
