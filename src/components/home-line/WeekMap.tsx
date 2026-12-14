import type { WeekEvent } from '@/lib/home/load'
import outline from '@/lib/home/ma-outline.json'

/**
 * This week's rides and walks drawn on Massachusetts: one dot per start.
 * Made from the same events as the cards, so it changes every day.
 */
const K = Math.cos((42.2 * Math.PI) / 180)
const MINX = -73.508 * K
const S = 600 / ((-69.928 + 73.508) * K)
const proj = (lat: number, lng: number): [number, number] => [(lng * K - MINX) * S, (42.887 - lat) * S]

/** Towns that stay readable on a phone have no flag; the rest hide there. */
const TOWNS: Array<[string, number, number, 'start' | 'middle' | 'end', boolean?]> = [
  ['Pittsfield', 42.45, -73.25, 'start', true],
  ['Springfield', 42.1, -72.59, 'middle'],
  ['Worcester', 42.26, -71.8, 'middle'],
  ['Lowell', 42.64, -71.32, 'middle', true],
  ['Boston', 42.36, -71.06, 'start'],
  ['Hyannis', 41.65, -70.28, 'middle', true],
]

export default function WeekMap({ events, label, caption }: { events: WeekEvent[]; label: string; caption: string }) {
  const dots = new Map<string, { x: number; y: number; n: number }>()
  for (const e of events) {
    if (e.lat == null || e.lng == null) continue
    const [x, y] = proj(e.lat, e.lng)
    if (x < -10 || x > 610 || y < -10 || y > outline.H + 10) continue
    const key = `${Math.round(x / 4)}:${Math.round(y / 4)}`
    const d = dots.get(key)
    if (d) d.n += 1
    else dots.set(key, { x, y, n: 1 })
  }
  return (
    <figure className="hl-map">
      <svg viewBox={`-12 -12 ${outline.W + 24} ${outline.H + 24}`} role="img" aria-label={label}>
        <g className="land">{outline.paths.map((d, i) => <path key={i} d={d} />)}</g>
        <g className="dots">
          {[...dots.values()].map((d, i) => (
            <circle key={i} cx={d.x.toFixed(1)} cy={d.y.toFixed(1)} r={Math.min(6.5 + (d.n - 1) * 1.6, 13)} />
          ))}
        </g>
        <g className="lab">
          {TOWNS.map(([name, lat, lng, a, minor]) => {
            const [x, y] = proj(lat, lng)
            return <text key={name} className={minor ? 'hl-minor' : undefined} x={a === 'start' ? x + 10 : x} y={y + (a === 'start' ? 5 : 20)} textAnchor={a}>{name}</text>
          })}
        </g>
      </svg>
      <figcaption>{caption}</figcaption>
    </figure>
  )
}
