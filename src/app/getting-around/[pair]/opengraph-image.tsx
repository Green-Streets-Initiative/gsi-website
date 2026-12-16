import { trailCard, OG_SIZE } from '@/lib/trails/ogCard'
import { pairBySlug } from '@/lib/getting-around/places'
import { planPair } from '@/lib/server/getting-around'
import { lineName } from '../TripSection'

/** Share card for /getting-around/<pair>: the busiest trip's bike route
 *  drawn, the pair as the title, and the T and bike minutes as chips. */
export const runtime = 'nodejs'
export const size = OG_SIZE
export const contentType = 'image/png'
export const revalidate = 86400
export const alt = 'The bike route between two towns, with the minutes by T and by bike'

export default async function OGImage({ params }: { params: Promise<{ pair: string }> }) {
  const pair = pairBySlug((await params).pair)
  const trips = pair ? await planPair(pair).catch(() => []) : []
  const t = trips[0]
  const chips: string[] = []
  if (t?.transit) {
    const s = t.transit.steps.length === 1 ? lineName(t.transit.steps[0]).replace(/^the /, '') : 'T'
    chips.push(`${s} ${t.transit.minutes} min`)
  }
  if (t?.bike) chips.push(`Bike ${t.bike.minutes} min`)
  return trailCard({
    kicker: t ? `${t.from.short} to ${t.to.short}` : 'Getting around',
    title: pair ? `${pair.from} to ${pair.to}` : 'Town to town',
    chips,
    lines: (t?.bike?.pieces ?? []).map((p) => p.coords),
  })
}
