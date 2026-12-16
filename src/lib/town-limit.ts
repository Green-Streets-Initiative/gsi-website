import { filingTest } from '@/lib/dev/filing-test'

/** This person has used up the town's daily sends: the town and its cap. */
export type TownLimit = { town: string; cap: number }

export function readLimit(v: unknown): TownLimit | null {
  const l = v as { town?: unknown; cap?: unknown } | null | undefined
  return l && typeof l.town === 'string' && typeof l.cap === 'number' ? { town: l.town, cap: l.cap } : null
}

/**
 * Before Send: has this person reached what Green Streets sends to the town
 * for one person in a day? Then the sheet offers the town's page instead of
 * promising "Send to <town>" (gate 6, 2026-12-13). Nothing is saved.
 */
export async function fetchTownLimit(p: { lat: number; lng: number }, town: string): Promise<TownLimit | null> {
  try {
    const ft = filingTest()
    const res = await fetch('/api/spot/report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ road: { lat: Number(p.lat.toFixed(6)), lng: Number(p.lng.toFixed(6)), town }, ...(ft ? { filing_test: ft } : {}) }),
    })
    if (!res.ok) return null
    return readLimit(((await res.json()) as { limit?: unknown }).limit)
  } catch {
    return null
  }
}
