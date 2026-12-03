import { TILE, fitViewport, toPixel, type LatLngBounds } from '@/lib/geo/web-mercator'
import { rasterTileUrl } from '@/lib/nearby/static-map'
import type { KitMap } from '@/lib/towns/kit'

/**
 * The streets where neighbors ordered a getting-around kit (PLG L-31): one dot
 * per street at its average position, sized by homes. Server-rendered tiles
 * plus an SVG overlay, the /nearby/print recipe. The town page shows it only
 * from KIT_MAP_FROM homes.
 */
export default function KitOrderMap({ map, width = 560, height = 300 }: { map: KitMap; width?: number; height?: number }) {
  if (map.streets.length === 0) return null
  let b: LatLngBounds = { minLat: 90, maxLat: -90, minLng: 180, maxLng: -180 }
  for (const s of map.streets) {
    b = { minLat: Math.min(b.minLat, s.lat), maxLat: Math.max(b.maxLat, s.lat), minLng: Math.min(b.minLng, s.lng), maxLng: Math.max(b.maxLng, s.lng) }
  }
  const vp = fitViewport(b, width, height, { padFactor: 0.8, minZoom: 11, maxZoom: 15 })
  const tiles: { key: string; url: string; left: number; top: number }[] = []
  const maxTile = Math.pow(2, vp.zoom) - 1
  for (let tx = Math.floor(vp.originX / TILE); tx <= Math.floor((vp.originX + width) / TILE); tx++) {
    for (let ty = Math.floor(vp.originY / TILE); ty <= Math.floor((vp.originY + height) / TILE); ty++) {
      if (tx < 0 || ty < 0 || tx > maxTile || ty > maxTile) continue
      tiles.push({ key: `${tx}-${ty}`, url: rasterTileUrl('light', vp.zoom, tx, ty), left: tx * TILE - vp.originX, top: ty * TILE - vp.originY })
    }
  }
  return (
    <div className="relative w-full overflow-hidden rounded-[16px] border border-navy/10" style={{ aspectRatio: `${width} / ${height}`, background: '#EEF2E7' }}>
      <div className="absolute left-0 top-0 origin-top-left" style={{ width, height }}>
        {tiles.map((t) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={t.key} src={t.url} alt="" width={TILE} height={TILE} style={{ position: 'absolute', left: t.left, top: t.top }} />
        ))}
        <svg width={width} height={height} className="absolute left-0 top-0" aria-hidden>
          {map.streets.map((s, i) => {
            const p = toPixel(vp, s.lat, s.lng)
            return <circle key={i} cx={p.x} cy={p.y} r={Math.min(4 + s.homes * 1.5, 10)} fill="#2D6A4F" fillOpacity={0.85} stroke="#fff" strokeWidth={1.5} />
          })}
        </svg>
      </div>
    </div>
  )
}
