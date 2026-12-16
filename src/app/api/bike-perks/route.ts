import { NextRequest, NextResponse } from 'next/server'
import { bikePerkPool } from '@/lib/server/bike-perks'
import { perksAlong, perksNear, type PerkStop } from '@/lib/bike-perks'
import { createServerSupabaseClient } from '@/lib/supabase-server'

/**
 * Bicycle Benefits members for the Shift app (src/lib/bike-perks.ts says what
 * "near" means):
 *  GET  ?near=lat,lng&r=meters  → members around a place (Around You's map)
 *       &kind=bike_shop          → only that kind, each with its town (the
 *                                  app's "why the car?" card: "… at 351
 *                                  Broadway in Cambridge")
 *  POST { line: [[lat,lng]…], start: [lat,lng] } → members by a ride's
 *       meeting spot or along its route (the app's ride page)
 * Public data from the program's own published list; nothing personal in or out.
 */

// A shop doesn't move: its town is looked up once per server instance.
const townCache = new Map<string, Promise<string | null>>()
/** Town lines are stored as MassGIS writes them ("BOSTON"). */
const townLabel = (s: string) => (s === s.toUpperCase() ? s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()) : s)

function townOf(lat: number, lng: number): Promise<string | null> {
  const key = `${lat.toFixed(5)},${lng.toFixed(5)}`
  let hit = townCache.get(key)
  if (!hit) {
    hit = (async () => {
      try {
        const db = createServerSupabaseClient()
        const { data: id, error } = await db.rpc('town_boundary_at', { p_lat: lat, p_lng: lng })
        if (error || !id) return null
        const { data: row } = await db.from('town_boundaries').select('name').eq('id', id as string).maybeSingle()
        return row?.name ? townLabel(row.name as string) : null
      } catch {
        return null
      }
    })()
    hit.then((t) => { if (t === null) townCache.delete(key) })
    townCache.set(key, hit)
  }
  return hit
}

const withTowns = (perks: PerkStop[]) =>
  Promise.all(perks.map(async (p) => ({ ...p, town: await townOf(p.lat, p.lng) })))

const inArea = (lat: number, lng: number) => Number.isFinite(lat) && Number.isFinite(lng) && lat >= 40 && lat <= 44 && lng >= -75 && lng <= -69

export async function GET(req: NextRequest) {
  const [lat, lng] = (req.nextUrl.searchParams.get('near') ?? '').split(',').map(parseFloat)
  if (!inArea(lat, lng)) return NextResponse.json({ error: 'near=lat,lng required' }, { status: 400 })
  const r = Math.min(Math.max(parseFloat(req.nextUrl.searchParams.get('r') ?? '') || 3000, 100), 8000)
  const kind = req.nextUrl.searchParams.get('kind')
  const pool = await bikePerkPool()
  const near = perksNear(kind ? pool.filter((p) => p.kind === kind) : pool, { lat, lng }, r, 10)
  const perks = kind ? await withTowns(near) : near
  return NextResponse.json({ perks }, { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' } })
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null) as { line?: unknown; start?: unknown } | null
  const pt = (v: unknown) => Array.isArray(v) && v.length === 2 && inArea(Number(v[0]), Number(v[1])) ? { lat: Number(v[0]), lng: Number(v[1]) } : null
  const line = Array.isArray(body?.line) ? body.line.slice(0, 3000).map(pt).filter((p): p is { lat: number; lng: number } => !!p) : []
  const start = pt(body?.start)
  if (!start && line.length < 2) return NextResponse.json({ error: 'line or start required' }, { status: 400 })
  const perks = perksAlong(await bikePerkPool(), line, start)
  return NextResponse.json({ perks }, { headers: { 'Cache-Control': 'private, no-store' } })
}
