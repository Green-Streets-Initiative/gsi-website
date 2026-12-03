import sharp from 'sharp'
import { parseTileCoords } from '@/lib/map/tile-coords'
import { drawTileSvg } from '@/lib/maps/drawn/draw-tile'

/**
 * Map tiles in the Green Streets look, drawn here from OpenStreetMap vector
 * data (src/lib/maps/drawn): pale ground, green parks, blue water, quiet
 * white streets. Every map picture on the site lays these in a grid (the
 * printed Nearby sheet, campus snapshots, trip plans, pin maps), and the
 * Shift app's monthly share picture draws its own grid from them.
 *
 *   /api/map-tiles/{z}/{x}/{y}.svg   for pages: crisp at any size and in
 *                                    print, with place and street names
 *   /api/map-tiles/{z}/{x}/{y}[.png] a 512px PNG (2x) without names, for the
 *                                    app and for images made on the server
 *   ?dark=1   the night version (Nearby's dark tone)
 *   ?labels=0 no names (an SVG under a busy overlay)
 *
 * Vercel's edge serves repeats for a month. Credit:
 * GET /api/map-tiles/attribution ("Map © OpenStreetMap contributors").
 */

const CACHE_OK = 'public, max-age=86400, s-maxage=2592000, stale-while-revalidate=86400'

export async function GET(
  req: Request,
  { params }: { params: Promise<{ z: string; x: string; y: string }> },
) {
  const { z: zRaw, x: xRaw, y: yRaw } = await params
  const coords = parseTileCoords(zRaw, xRaw, yRaw)
  if (!coords) {
    return new Response('Bad tile coordinates', { status: 400, headers: { 'Cache-Control': 'no-store' } })
  }
  const q = new URL(req.url).searchParams
  const dark = q.get('dark') === '1'
  const svgOut = coords.format === 'svg'
  const labels = svgOut && q.get('labels') !== '0'

  try {
    const svg = await drawTileSvg(coords.z, coords.x, coords.y, { dark, labels })
    if (svgOut) {
      return new Response(svg, {
        status: 200,
        headers: { 'Content-Type': 'image/svg+xml; charset=utf-8', 'Cache-Control': CACHE_OK },
      })
    }
    const png = await sharp(Buffer.from(svg), { density: 144 }).png({ compressionLevel: 9, palette: true, quality: 90 }).toBuffer()
    return new Response(new Uint8Array(png), {
      status: 200,
      headers: { 'Content-Type': 'image/png', 'Cache-Control': CACHE_OK },
    })
  } catch (err) {
    console.error('[map-tiles]', coords, err instanceof Error ? err.message : err)
    return new Response('Tile unavailable', { status: 502, headers: { 'Cache-Control': 'no-store' } })
  }
}
