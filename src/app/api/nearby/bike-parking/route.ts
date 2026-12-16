import { NextRequest, NextResponse } from 'next/server'
import { fetchOverpassJson } from '@/lib/server/overpass'

/**
 * Bike racks near a point, from OpenStreetMap. The commute advisor, event
 * maps and event signs read this instead of calling Overpass from the
 * browser. A failure answers an empty list (never an error) and is cached
 * only briefly, so a busy mirror costs one missing rack layer, not a red
 * line in the visitor's console.
 */

export const maxDuration = 20

type Element = { lat: number; lon: number; tags?: Record<string, string> }

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const lat = parseFloat(searchParams.get('lat') || '')
  const lng = parseFloat(searchParams.get('lng') || '')
  const r = Math.min(2000, Math.max(50, parseInt(searchParams.get('r') || '1000', 10) || 1000))
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < 40 || lat > 44 || lng < -75 || lng > -69) {
    return NextResponse.json({ error: 'valid lat and lng required' }, { status: 400 })
  }
  const query = `[out:json][timeout:10];node["amenity"="bicycle_parking"](around:${r},${lat},${lng});out body;`
  const data = await fetchOverpassJson<{ elements?: Element[] }>(query)
  const spots = (data?.elements ?? []).map((el) => ({
    lat: el.lat,
    lng: el.lon,
    type: el.tags?.bicycle_parking ?? 'rack',
    capacity: el.tags?.capacity ? parseInt(el.tags.capacity, 10) : null,
  }))
  return NextResponse.json(
    { spots, ok: data !== null },
    { headers: { 'Cache-Control': data ? 'public, s-maxage=86400, stale-while-revalidate=604800' : 'public, s-maxage=60' } },
  )
}
