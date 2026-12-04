import { TILE, fitViewport, toPixel } from '@/lib/geo/web-mercator'
import { rasterTileUrl } from '@/lib/nearby/static-map'

/**
 * New this season, drawn where it is (Keith 2026-12-04: "How can we show where
 * these new stretches are?"): our drawn map tiles with each new stretch on
 * top, all inside one <svg viewBox> so it scales with its box, no map library.
 * The row thumbnail draws one stretch close up; the town page draws every
 * stretch in town, each named, and the one a reader points at stands out.
 * Same tiles and look as every other map picture (src/lib/nearby/static-map).
 */

export interface InfraMapLine {
  /** The stretch's lines, [[lng, lat], ...] each (Shift 01933 'line'). */
  line: [number, number][][]
  /** Written beside it on a map of several ("Elm St"). */
  label?: string
}

/** The new lane's color: the site's deep green, on a white casing. */
const NEW = '#1B4332'

export function hasLine(l: { line?: unknown } | null | undefined): l is { line: [number, number][][] } {
  return Array.isArray(l?.line) && l.line.some((x) => Array.isArray(x) && x.length >= 2)
}

export default function InfraMap({
  lines, selected = null, width, height, minZoom = 11, maxZoom = 16, title, className,
}: {
  lines: InfraMapLine[]
  /** The stretch to stand out (the others fade); null shows all alike. */
  selected?: number | null
  /** Layout pixels of the viewBox; the element fills its box. */
  width: number
  height: number
  minZoom?: number
  maxZoom?: number
  title: string
  className?: string
}) {
  const pts = lines.flatMap((l) => l.line.flat())
  if (pts.length < 2) return null
  const bounds = {
    minLat: Math.min(...pts.map((p) => p[1])), maxLat: Math.max(...pts.map((p) => p[1])),
    minLng: Math.min(...pts.map((p) => p[0])), maxLng: Math.max(...pts.map((p) => p[0])),
  }
  const vp = fitViewport(bounds, width, height, { padFactor: lines.length > 1 ? 0.8 : 0.7, minZoom, maxZoom })

  const tiles: { key: string; url: string; x: number; y: number }[] = []
  const maxTile = 2 ** vp.zoom - 1
  for (let tx = Math.floor(vp.originX / TILE); tx <= Math.floor((vp.originX + width) / TILE); tx++) {
    for (let ty = Math.floor(vp.originY / TILE); ty <= Math.floor((vp.originY + height) / TILE); ty++) {
      if (tx < 0 || ty < 0 || tx > maxTile || ty > maxTile) continue
      tiles.push({ key: `${tx}-${ty}`, url: rasterTileUrl('light', vp.zoom, tx, ty), x: tx * TILE - vp.originX, y: ty * TILE - vp.originY })
    }
  }

  // Rounded to a tenth: server and browser trig differ in the last digits (hydration).
  const toPoints = (coords: [number, number][]) =>
    coords.map(([lng, lat]) => { const p = toPixel(vp, lat, lng); return `${p.x.toFixed(1)},${p.y.toFixed(1)}` }).join(' ')

  // Each label sits beside the middle of its stretch's longest line, on
  // whichever side (right, left, below, above) keeps its words clearest of
  // every line, including its own, so two stretches that meet don't write over
  // each other. Placed as a share of the frame so the words stay 13px at any
  // size (frame and viewBox share one aspect ratio). Label sizes are guessed
  // in viewBox units for a phone-width map, where room is tightest.
  const px = lines.map((l) => l.line.flat().map(([lng, lat]) => toPixel(vp, lat, lng)))
  const unit = width / 340
  const placed: { cx: number; cy: number; w: number; h: number }[] = []
  const labelAt = (i: number) => {
    const l = lines[i]
    const longest = l.line.reduce((a, b) => (b.length > a.length ? b : a))
    const [lng, lat] = longest[Math.floor(longest.length / 2)]
    const m = toPixel(vp, lat, lng)
    // A long name will wrap to two lines (below), so judge it at half the width.
    const full = (l.label?.length ?? 0) * 7.6 * unit
    const wraps = full > width * 0.45
    const w = wraps ? full / 2 + 8 * unit : full
    const h = (wraps ? 32 : 16) * unit
    const gap = 10 * unit
    const sides = [
      { cx: m.x + gap + w / 2, cy: m.y, x: m.x + gap, shift: '0%' },
      { cx: m.x - gap - w / 2, cy: m.y, x: m.x - gap, shift: '-100%' },
      { cx: m.x, cy: m.y + gap + h / 2, x: m.x, shift: '-50%', dy: gap + h / 2 },
      { cx: m.x, cy: m.y - gap - h / 2, x: m.x, shift: '-50%', dy: -gap - h / 2 },
    ]
    const clearance = (c: { cx: number; cy: number }) => {
      // Distance from the label's box to the nearest drawn point; off-frame boxes lose.
      if (c.cx - w / 2 < 0 || c.cx + w / 2 > width || c.cy - h / 2 < 0 || c.cy + h / 2 > height) return -1
      let best = Infinity
      for (const pts of px) for (const p of pts) {
        const dx = Math.max(Math.abs(p.x - c.cx) - w / 2, 0)
        const dy = Math.max(Math.abs(p.y - c.cy) - h / 2, 0)
        best = Math.min(best, Math.hypot(dx, dy))
      }
      // A label already placed counts as taken ground too.
      for (const b of placed) {
        const dx = Math.max(Math.abs(b.cx - c.cx) - (b.w + w) / 2, 0)
        const dy = Math.max(Math.abs(b.cy - c.cy) - (b.h + h) / 2, 0)
        best = Math.min(best, Math.hypot(dx, dy))
      }
      return best
    }
    const side = sides.reduce((a, b) => (clearance(b) > clearance(a) ? b : a))
    placed.push({ cx: side.cx, cy: side.cy, w, h })
    // A name too long for its side wraps onto a second line instead of running off the frame.
    const left = (side.x / width) * 100
    const room = side.shift === '0%' ? 98 - left : side.shift === '-100%' ? left - 2 : 2 * Math.min(left, 100 - left) - 4
    return { left, top: ((m.y + (side.dy ?? 0)) / height) * 100, shift: side.shift, room: Math.max(room, 20) }
  }

  // Longest stretch first, and each name once: two pieces of one trail share a label.
  const size = (i: number) => lines[i].line.reduce((n, seg) => n + seg.length, 0)
  const named = new Set<string>()
  const labels = new Map<number, ReturnType<typeof labelAt>>()
  if (lines.length > 1) {
    for (const i of lines.map((_, k) => k).sort((a, b) => size(b) - size(a))) {
      const name = lines[i].label
      if (!name || named.has(name)) continue
      named.add(name)
      labels.set(i, labelAt(i))
    }
  }

  const order = lines.map((_, i) => i).sort((a, b) => (a === selected ? 1 : 0) - (b === selected ? 1 : 0))
  const faded = (i: number) => selected !== null && i !== selected
  const thick = width < 300 ? 3.5 : 4.5

  return (
    <div className={`relative ${className ?? ''}`}>
    <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid slice" className="block h-full w-full" role="img" aria-label={title} style={{ background: '#EEF2E7' }}>
      <title>{title}</title>
      {tiles.map((t) => (
        <image key={t.key} href={t.url} x={t.x.toFixed(1)} y={t.y.toFixed(1)} width={TILE} height={TILE} />
      ))}
      {order.map((i) => (
        <g key={i} opacity={faded(i) ? 0.35 : 1}>
          {lines[i].line.map((seg, j) => (
            <polyline key={`c${j}`} points={toPoints(seg)} fill="none" stroke="#ffffff" strokeWidth={thick + 4} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          ))}
          {lines[i].line.map((seg, j) => (
            <polyline key={`l${j}`} points={toPoints(seg)} fill="none" stroke={NEW} strokeWidth={i === selected ? thick + 1.5 : thick} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          ))}
        </g>
      ))}
    </svg>
    {order.map((i) => {
      const l = lines[i]
      const p = labels.get(i)
      if (!p) return null
      return (
        <span key={`t${i}`} aria-hidden
          className={`pointer-events-none absolute w-max text-[13px] font-bold leading-tight text-navy transition-opacity [text-shadow:0_0_3px_#fff,0_0_3px_#fff,0_0_3px_#fff] ${selected !== null && lines[selected]?.label !== l.label ? 'opacity-40' : ''}`}
          style={{ left: `${p.left.toFixed(2)}%`, top: `${p.top.toFixed(2)}%`, maxWidth: `${p.room.toFixed(1)}%`, transform: `translate(${p.shift}, -50%)`, textAlign: p.shift === '-100%' ? 'right' : p.shift === '-50%' ? 'center' : 'left' }}>
          {l.label}
        </span>
      )
    })}
    </div>
  )
}
