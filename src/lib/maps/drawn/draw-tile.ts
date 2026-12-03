import { decodeMvt, type MvtFeature, type MvtLayer } from './mvt'
import { DARK, LIGHT, OPENFREEMAP_TILEJSON, type MapPalette } from './palette'

/**
 * One 256px map tile drawn in the Green Streets look, as SVG, from an
 * OpenFreeMap vector tile (OpenStreetMap data in the OpenMapTiles schema).
 * It replaces the CARTO and OpenStreetMap raster tiles under every map
 * picture the site builds: /api/map-tiles serves it (SVG for pages, PNG for
 * the app and server-made images), and the page-side map components lay
 * those tiles in a grid exactly as they laid the raster ones.
 *
 * Data comes from OpenFreeMap's CDN, a few hundred kilobytes per tile, so a
 * page never waits on the public Overpass API. Tiles are cached three ways:
 * here in memory, in Next's fetch cache, and at Vercel's edge (the route's
 * Cache-Control).
 *
 * Drawing follows the Shift repo's scripts/social/draw-map.mjs: pale ground,
 * soft green parks, woods a shade deeper, soft blue water, white streets with
 * a faint casing, main roads cream, rail in a quiet gray, a few haloed names.
 */

export const TILE_PX = 256
const MAX_DATA_ZOOM = 14
const UA = 'GreenStreetsInitiative-Website/1.0 (+https://www.gogreenstreets.org)'
const LAYERS = new Set(['water', 'waterway', 'landcover', 'landuse', 'park', 'transportation', 'building', 'place', 'water_name', 'transportation_name'])

let tileUrlTemplate: { url: string; at: number } | null = null

async function tileTemplate(): Promise<string> {
  if (tileUrlTemplate && Date.now() - tileUrlTemplate.at < 6 * 3600_000) return tileUrlTemplate.url
  const res = await fetch(OPENFREEMAP_TILEJSON, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(8000), next: { revalidate: 86400 } } as RequestInit)
  if (!res.ok) throw new Error(`tilejson ${res.status}`)
  const tj = (await res.json()) as { tiles?: string[] }
  const url = tj.tiles?.[0]
  if (!url) throw new Error('tilejson without tiles')
  tileUrlTemplate = { url, at: Date.now() }
  return url
}

type Decoded = Record<string, MvtLayer>
const memo = new Map<string, Promise<Decoded>>()

/** One decoded vector tile, z <= 14, shared by every drawn tile under it. */
export function vectorTile(z: number, x: number, y: number): Promise<Decoded> {
  const k = `${z}/${x}/${y}`
  const hit = memo.get(k)
  if (hit) {
    memo.delete(k)
    memo.set(k, hit)
    return hit
  }
  const p = (async () => {
    const url = (await tileTemplate()).replace('{z}', String(z)).replace('{x}', String(x)).replace('{y}', String(y))
    let last: unknown
    for (const wait of [0, 400, 1500]) {
      if (wait) await new Promise((r) => setTimeout(r, wait))
      try {
        const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(10000), next: { revalidate: 2592000 } } as RequestInit)
        if (res.status === 404 || res.status === 204) return {}
        if (!res.ok) throw new Error(`tile ${res.status}`)
        return decodeMvt(new Uint8Array(await res.arrayBuffer()), LAYERS)
      } catch (e) {
        last = e
      }
    }
    throw last
  })()
  memo.set(k, p)
  p.catch(() => memo.delete(k))
  while (memo.size > 96) memo.delete(memo.keys().next().value as string)
  return p
}

export interface DrawTileOptions {
  dark?: boolean
  /** Place, water and street names. Off for tiles under a navy overlay or a
   *  small thumbnail, and for PNGs (no fonts on the server). */
  labels?: boolean
}

const f1 = (n: number) => (Math.round(n * 10) / 10).toString()

interface Ctx {
  s: number
  ox: number
  oy: number
  pad: number
}

function toPx(ctx: Ctx, pts: [number, number][]): [number, number][] {
  const out: [number, number][] = []
  for (const [u, v] of pts) {
    const p: [number, number] = [u * ctx.s - ctx.ox, v * ctx.s - ctx.oy]
    const q = out[out.length - 1]
    if (!q || Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) > 0.35) out.push(p)
  }
  const lastIn = pts[pts.length - 1]
  const last: [number, number] = [lastIn[0] * ctx.s - ctx.ox, lastIn[1] * ctx.s - ctx.oy]
  const q = out[out.length - 1]
  if (out.length < 2 || q[0] !== last[0] || q[1] !== last[1]) out.push(last)
  return out
}

function visible(ctx: Ctx, pts: [number, number][]): boolean {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
  for (const [x, y] of pts) {
    if (x < x0) x0 = x
    if (x > x1) x1 = x
    if (y < y0) y0 = y
    if (y > y1) y1 = y
  }
  return x1 >= -ctx.pad && y1 >= -ctx.pad && x0 <= TILE_PX + ctx.pad && y0 <= TILE_PX + ctx.pad
}

function pathD(ctx: Ctx, f: MvtFeature, closed: boolean): string {
  let d = ''
  for (const part of f.geom) {
    if (part.length < 2) continue
    const pts = toPx(ctx, part)
    if (!visible(ctx, pts)) continue
    d += 'M' + pts.map((p) => f1(p[0]) + ' ' + f1(p[1])).join('L') + (closed ? 'Z' : '')
  }
  return d
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const FONT = "Trebuchet MS, 'Segoe UI', Helvetica, Arial, sans-serif"
const nameOf = (t: MvtFeature['tags']) => String(t['name:en'] || t.name || '')

/** Line widths in px at zoom 15; scaled by 1.5 per zoom step. */
const ROAD_W: Record<string, number> = { motorway: 6.5, trunk: 6, primary: 5.4, secondary: 4.6, tertiary: 3.8, minor: 2.6, service: 1.5, path: 1 }
const ROAD_MINZ: Record<string, number> = { motorway: 0, trunk: 0, primary: 8, secondary: 10, tertiary: 12, minor: 14, service: 15, path: 15 }

/** Draw tile z/x/y. Throws when the data can't be had; callers fall back. */
export async function drawTileSvg(z: number, x: number, y: number, opts: DrawTileOptions = {}): Promise<string> {
  const C: MapPalette = opts.dark ? DARK : LIGHT
  const vz = Math.min(z, MAX_DATA_ZOOM)
  const d = z - vz
  const vx = x >> d
  const vy = y >> d
  const data = await vectorTile(vz, vx, vy)
  const extent = data.transportation?.extent ?? data.water?.extent ?? 4096
  const ctx: Ctx = { s: (TILE_PX * 2 ** d) / extent, ox: (x - (vx << d)) * TILE_PX, oy: (y - (vy << d)) * TILE_PX, pad: 24 }
  const k = 1.5 ** (z - 15)
  const g: string[] = []
  const cap = 'fill="none" stroke-linecap="round" stroke-linejoin="round"'
  const fill = (dd: string, color: string) => { if (dd) g.push(`<path d="${dd}" fill="${color}"/>`) }
  const stroke = (dd: string, color: string, w: number, extra = '') => { if (dd) g.push(`<path d="${dd}" ${cap} stroke="${color}" stroke-width="${f1(Math.max(w, 0.5))}"${extra}/>`) }

  g.push(`<rect width="${TILE_PX}" height="${TILE_PX}" fill="${C.ground}"/>`)

  // Green: soft (cemeteries, golf, fields), parks, then woods.
  let soft = '', park = '', wood = ''
  for (const f of data.landcover?.features ?? []) {
    if (f.type !== 3) continue
    const cls = f.tags.class, sub = String(f.tags.subclass ?? '')
    if (cls === 'wood') wood += pathD(ctx, f, true)
    else if (cls === 'grass' && /^(park|garden|village_green)$/.test(sub)) park += pathD(ctx, f, true)
    else if (cls === 'grass' || cls === 'wetland' || cls === 'farmland') soft += pathD(ctx, f, true)
  }
  for (const f of data.landuse?.features ?? []) {
    if (f.type === 3 && /^(cemetery|pitch|stadium|track)$/.test(String(f.tags.class))) soft += pathD(ctx, f, true)
  }
  for (const f of data.park?.features ?? []) if (f.type === 3) park += pathD(ctx, f, true)
  fill(soft, C.parkSoft)
  fill(park, C.park)
  fill(wood, C.wood)

  // Water: lakes, rivers and the sea come as polygons; streams as lines.
  let water = ''
  for (const f of data.water?.features ?? []) if (f.type === 3 && f.tags.brunnel !== 'tunnel') water += pathD(ctx, f, true)
  fill(water, C.water)
  if (z >= 12) {
    let streams = '', rivers = ''
    for (const f of data.waterway?.features ?? []) {
      if (f.type !== 2 || f.tags.brunnel === 'tunnel') continue
      if (f.tags.class === 'river') rivers += pathD(ctx, f, false)
      else if (z >= 14) streams += pathD(ctx, f, false)
    }
    stroke(rivers, C.water, 3 * k)
    stroke(streams, C.water, 1.6 * k)
  }

  if (z >= 15) {
    let b = ''
    for (const f of data.building?.features ?? []) if (f.type === 3) b += pathD(ctx, f, true)
    fill(b, C.building)
  }

  // Streets, rail and paths.
  const roads: Record<string, string> = {}
  let rail = '', transit = '', tunnels = ''
  for (const f of data.transportation?.features ?? []) {
    if (f.type !== 2) continue
    const t = f.tags
    let cls = String(t.class)
    if (cls === 'rail' || cls === 'transit') {
      if (t.brunnel === 'tunnel' || t.service) continue
      if (cls === 'rail') rail += pathD(ctx, f, false)
      else if (z >= 12) transit += pathD(ctx, f, false)
      continue
    }
    if (cls === 'busway' || cls === 'raceway') cls = 'service'
    if (cls === 'track') cls = 'path'
    if (!(cls in ROAD_W) || z < ROAD_MINZ[cls]) continue
    if (t.ramp === 1 && cls === 'motorway') cls = 'secondary'
    if (t.brunnel === 'tunnel') {
      if (ROAD_W[cls] >= ROAD_W.tertiary) tunnels += pathD(ctx, f, false)
      continue
    }
    roads[cls] = (roads[cls] ?? '') + pathD(ctx, f, false)
  }
  stroke(rail, C.rail, Math.max(1.2, 2 * k))
  stroke(transit, C.rail, Math.max(1.2, 2.4 * k))
  stroke(tunnels, C.casing, 3 * k, ' stroke-dasharray="4 3" opacity="0.8"')
  stroke(roads.path ?? '', C.path, Math.max(0.8, ROAD_W.path * k), ' stroke-dasharray="2 2"')
  // Casings first, then fills, small to large, so bigger roads sit on top.
  const minorSet = ['service', 'minor']
  const streetSet = ['tertiary', 'secondary', 'primary']
  const majorSet = ['trunk', 'motorway']
  const casingW = Math.max(1, 1.8 * k)
  for (const c of minorSet) if (z >= 15) stroke(roads[c] ?? '', C.casing, ROAD_W[c] * k + casingW)
  for (const c of minorSet) stroke(roads[c] ?? '', C.minor, ROAD_W[c] * k)
  for (const c of streetSet) stroke(roads[c] ?? '', C.casing, ROAD_W[c] * k + casingW)
  for (const c of streetSet) stroke(roads[c] ?? '', C.road, ROAD_W[c] * k)
  for (const c of majorSet) stroke(roads[c] ?? '', C.majorCasing, ROAD_W[c] * k + casingW)
  for (const c of majorSet) stroke(roads[c] ?? '', C.major, ROAD_W[c] * k)

  const defs: string[] = []
  if (opts.labels) labels(ctx, data, z, C, `t${z}_${x}_${y}_`, g, defs)

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${TILE_PX} ${TILE_PX}" width="${TILE_PX}" height="${TILE_PX}">` +
    (defs.length ? `<defs>${defs.join('')}</defs>` : '') +
    g.join('') +
    '</svg>'
  )
}

const inside = (x: number, y: number, m: number) => x >= m && y >= m && x <= TILE_PX - m && y <= TILE_PX - m

function labels(ctx: Ctx, data: Decoded, z: number, C: MapPalette, idp: string, g: string[], defs: string[]) {
  const boxes: { x0: number; y0: number; x1: number; y1: number }[] = []
  const free = (b: { x0: number; y0: number; x1: number; y1: number }) => !boxes.some((q) => b.x0 < q.x1 && b.x1 > q.x0 && b.y0 < q.y1 && b.y1 > q.y0)
  const halo = (c: string, w: number) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" paint-order="stroke"`

  // Town and neighborhood names (points), set the way printed maps set
  // them: small capitals, spaced out, a soft gray, so they read as the
  // ground the map's own pins and station names stand on rather than
  // competing with them. Drawn only when the whole name fits inside this
  // tile, so no name is cut at a tile edge.
  const PLACE: Record<string, { size: number; minz: number; rank: number }> = {
    city: { size: 14, minz: 8, rank: 0 }, town: { size: 12.5, minz: 10, rank: 1 }, village: { size: 11.5, minz: 11, rank: 2 },
    suburb: { size: 11, minz: 12, rank: 3 }, quarter: { size: 10, minz: 14, rank: 4 }, neighbourhood: { size: 10, minz: 14, rank: 5 },
  }
  const places = (data.place?.features ?? [])
    .filter((f) => f.type === 1 && PLACE[String(f.tags.class)] && z >= PLACE[String(f.tags.class)].minz && nameOf(f.tags))
    .sort((a, b) => PLACE[String(a.tags.class)].rank - PLACE[String(b.tags.class)].rank)
  for (const f of places) {
    const p = PLACE[String(f.tags.class)]
    const name = nameOf(f.tags).toUpperCase()
    const [[u, v]] = f.geom[0]
    const x = u * ctx.s - ctx.ox, y = v * ctx.s - ctx.oy
    const w = name.length * p.size * 0.78 + 6
    const b = { x0: x - w / 2, y0: y - p.size, x1: x + w / 2, y1: y + 4 }
    if (!inside(b.x0, b.y0, 2) || !inside(b.x1, b.y1, 2) || !free(b)) continue
    boxes.push(b)
    g.push(`<text x="${f1(x)}" y="${f1(y)}" text-anchor="middle" font-family="${FONT}" font-size="${p.size}" letter-spacing="${f1(p.size * 0.12)}" fill="${C.placeLabel}" ${halo(C.halo, 3)}>${esc(name)}</text>`)
  }

  // Ponds, lakes, bays.
  for (const f of data.water_name?.features ?? []) {
    if (f.type !== 1 || z < 13) continue
    const name = nameOf(f.tags)
    if (!name) continue
    const [[u, v]] = f.geom[0]
    const x = u * ctx.s - ctx.ox, y = v * ctx.s - ctx.oy
    const w = name.length * 12 * 0.52 + 6
    const b = { x0: x - w / 2, y0: y - 12, x1: x + w / 2, y1: y + 4 }
    if (!inside(b.x0, b.y0, 2) || !inside(b.x1, b.y1, 2) || !free(b)) continue
    boxes.push(b)
    g.push(`<text x="${f1(x)}" y="${f1(y)}" text-anchor="middle" font-family="${FONT}" font-size="12" font-style="italic" fill="${C.waterLabel}" ${halo(C.water, 3)}>${esc(name)}</text>`)
  }

  // Street names along the street, on its straightest run inside the tile.
  // Main streets from zoom 14 (the print sheet's mile-wide map), every
  // named street from 15.
  if (z < 14) return
  const SIZE: Record<string, number> = z < 15
    ? { trunk: 10, primary: 10, secondary: 10 }
    : { motorway: 10.5, trunk: 10.5, primary: 10.5, secondary: 10.5, tertiary: 10, minor: 9.5 }
  const best = new Map<string, { pts: [number, number][]; size: number; len: number }>()
  for (const f of data.transportation_name?.features ?? []) {
    if (f.type !== 2) continue
    const size = SIZE[String(f.tags.class)]
    const name = nameOf(f.tags)
    if (!size || !name || f.tags.brunnel === 'tunnel') continue
    const need = name.length * size * 0.54 + 12
    for (const part of f.geom) {
      const pts = toPx(ctx, part)
      // Walk the line, keeping runs that stay inside the tile and bend
      // gently; keep the longest run per street name.
      let run: [number, number][] = []
      let len = 0
      const flush = () => {
        if (run.length > 1 && len >= need && len > (best.get(name)?.len ?? 0)) best.set(name, { pts: run, size, len })
      }
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i]
        if (!inside(p[0], p[1], 7)) { flush(); run = []; len = 0; continue }
        if (run.length >= 2) {
          const a = run[run.length - 2], b = run[run.length - 1]
          const t1 = Math.atan2(b[1] - a[1], b[0] - a[0]), t2 = Math.atan2(p[1] - b[1], p[0] - b[0])
          let turn = Math.abs(t2 - t1)
          if (turn > Math.PI) turn = 2 * Math.PI - turn
          if (turn > 0.5) { flush(); run = [b]; len = 0 }
        }
        if (run.length) len += Math.hypot(p[0] - run[run.length - 1][0], p[1] - run[run.length - 1][1])
        run.push(p)
      }
      flush()
    }
  }
  let n = 0
  for (const [name, r] of best) {
    let pts = r.pts
    if (pts[pts.length - 1][0] < pts[0][0]) pts = pts.slice().reverse()
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1])
    const b = { x0: Math.min(...xs) - 4, y0: Math.min(...ys) - 6, x1: Math.max(...xs) + 4, y1: Math.max(...ys) + 6 }
    if (!free(b)) continue
    boxes.push(b)
    const id = `${idp}${n++}`
    defs.push(`<path id="${id}" d="M${pts.map((p) => f1(p[0]) + ' ' + f1(p[1])).join('L')}"/>`)
    g.push(`<text font-family="${FONT}" font-size="${r.size}" fill="${C.streetLabel}" dy="${f1(r.size * 0.35)}" ${halo(C.road === '#FFFFFF' ? '#FFFFFF' : C.halo, 3)}><textPath href="#${id}" xlink:href="#${id}" startOffset="50%" text-anchor="middle">${esc(name)}</textPath></text>`)
  }
}
