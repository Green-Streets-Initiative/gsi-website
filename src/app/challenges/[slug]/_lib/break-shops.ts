import 'server-only'
import { createServerSupabaseClient } from '@/lib/supabase-server'

/*
 * A few of the local shops a Commercial Break winner can pick for their gift
 * card, shown as cards under the prize list (Keith 2026-12-10). Chosen to
 * spread across the state, and read live from the same catalog the prize pick
 * page uses (`catalog_merchants_at`, parity: rewards catalog): a shop shows only
 * while it can be picked at every prize value, $125 and $500 alike, so a card
 * never promises a shop the winner can't have.
 */

export type ShopKind = 'bike' | 'bakery' | 'cafe' | 'restaurant' | 'books'

export interface BreakShop {
  slug: string
  name: string
  kind: ShopKind
  town: string
  logoUrl: string | null
  websiteUrl: string | null
}

/** One shop near Boston and the rest from Lowell to Falmouth, Fitchburg to Springfield (reader test 2026-12-10: the first eight felt "like a Boston thing"), in the order shown, each with the kind of shop it is (reader test 2026-12-10: "Toscanini's? The Student Prince? No idea what these are"). */
const PICKS: [slug: string, kind: ShopKind][] = [
  ['bike-boom', 'bike'],
  ['lus-cafe-bakery', 'bakery'],
  ['cobblestones-lowell', 'restaurant'],
  ['rise-and-grind-fitchburg', 'cafe'],
  ['woodstar-cafe', 'cafe'],
  ['student-prince', 'restaurant'],
  ['the-cove-fall-river', 'restaurant'],
  ['eight-cousins-books', 'books'],
]

type Row = {
  merchant_id: string
  slug: string
  name: string
  logo_url: string | null
  website_url: string | null
  locations: { city?: string | null }[] | null
}

export async function loadBreakShops(prizeCents: number[]): Promise<BreakShop[]> {
  const values = [...new Set(prizeCents.filter((v) => v > 0))]
  if (values.length === 0) return []
  try {
    const supabase = createServerSupabaseClient()
    const results = await Promise.all(values.map((v) => supabase.rpc('catalog_merchants_at', { p_value: v })))
    if (results.some((r) => r.error || !r.data)) return []
    const sets = results.map((r) => new Map((r.data as Row[]).map((m) => [m.slug, m])))
    return PICKS.flatMap(([slug, kind]) => {
      const m = sets[0].get(slug)
      if (!m || !sets.every((s) => s.has(slug))) return []
      const town = m.locations?.find((l) => l.city)?.city
      if (!town) return []
      return [{ slug, name: m.name, kind, town, logoUrl: m.logo_url, websiteUrl: m.website_url }]
    })
  } catch {
    return []
  }
}
