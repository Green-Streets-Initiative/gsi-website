import { getTrails } from '@/lib/trails/queries'
import { getNetworkLines } from '@/lib/trails/geometry'
import { trailCard, OG_SIZE } from '@/lib/trails/ogCard'
import { clipLines, GREATER_BOSTON } from '@/lib/trails/shape'

/** Share card for /nearby: what's near you, over Greater Boston's bike paths. */
export const runtime = 'nodejs'
export const size = OG_SIZE
export const contentType = 'image/png'
export const revalidate = 86400
export const alt = 'Your neighborhood snapshot: T stops, buses, Bluebikes and bike paths near you, over a map of Greater Boston'

export default async function OGImage() {
  let lines: [number, number][][] = []
  try {
    const [trails, network] = await Promise.all([getTrails(), getNetworkLines()])
    const shown = new Set(trails.map((t) => t.id))
    lines = network
      .filter((n) => shown.has(n.id))
      .flatMap((n) => clipLines(n.lines, GREATER_BOSTON))
  } catch {
    lines = []
  }
  return trailCard({
    kicker: 'Near you',
    title: 'T stops, buses, Bluebikes and bike paths around your block',
    chips: ['T', 'Bus', 'Bluebikes', 'Bike paths'],
    lines,
    network: true,
  })
}
