import type { Metadata } from 'next'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import { CONTAINER, GSI_FONT } from '@/app/move-in/sign'
import { SITE_URL } from '@/lib/seo'
import { PAIRS, type Pair } from '@/lib/getting-around/places'
import { planPair, type PlannedTrip } from '@/lib/server/getting-around'
import { H2, TripMap } from './TripSection'
import { placeName } from './copy'

/*
 * gogreenstreets.org/getting-around: every town-to-town page, grouped by the
 * town you start in. Each card is that pair's busiest trip: its bike route
 * drawn and the minutes by T and by bike. The pages hold the rest.
 */

const TITLE = 'Town to town by bike, T or on foot around Boston: times and fares'
const DESCRIPTION = 'Routes, times and fares by bike, the T and on foot between the towns around Boston where people live and work.'

export const revalidate = 86400

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/getting-around' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}/getting-around`, siteName: 'Green Streets Initiative', type: 'website' },
}

function slugOf(town: string): string {
  return `from-${town.toLowerCase().replace(/\s+/g, '-')}`
}

function Card({ pair, trip }: { pair: Pair; trip: PlannedTrip | null }) {
  const facts = [
    trip?.transit ? `T ${trip.transit.minutes} min` : null,
    trip?.bike ? `Bike ${trip.bike.minutes} min` : null,
  ].filter(Boolean)
  return (
    <li>
      <a href={`/getting-around/${pair.slug}`} className="group flex h-full items-center gap-4 overflow-hidden rounded-[16px] bg-white p-3 hover:ring-2 hover:ring-forest">
        <span className="block aspect-[4/3] w-[120px] shrink-0 overflow-hidden rounded-[10px] border border-navy/10 sm:w-[140px]">
          {trip?.bike && trip.bike.pieces.length > 0 && <TripMap trip={trip} width={280} height={210} />}
        </span>
        <span className="flex min-w-0 flex-col justify-center py-1">
          <span className="block [font-family:var(--font-overpass),Trebuchet_MS,sans-serif] text-[1.25rem] font-extrabold leading-tight text-navy group-hover:text-forest group-hover:underline">
            {pair.to}
          </span>
          {trip && (
            <span className="mt-1 block text-[0.9375rem] leading-snug text-[#4A4D68]">
              {placeName(trip.from.name)} to {trip.to.name}
            </span>
          )}
          {facts.length > 0 && (
            <span className="mt-1 flex flex-wrap gap-x-3 text-[1rem] font-bold text-navy">
              {facts.map((f) => <span key={f} className="whitespace-nowrap">{f}</span>)}
            </span>
          )}
        </span>
      </a>
    </li>
  )
}

export default async function GettingAroundIndex() {
  const plans = await Promise.all(PAIRS.map((p) => planPair(p).then((t) => t[0] ?? null, () => null)))
  const byPair = new Map(PAIRS.map((p, i) => [p.slug, plans[i]]))
  // Towns in the order their busiest pair comes (busiest first).
  const towns = [...new Set(PAIRS.map((p) => p.from))]

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: TITLE,
    url: `${SITE_URL}/getting-around`,
    description: DESCRIPTION,
    hasPart: PAIRS.map((p) => ({ '@type': 'WebPage', name: `${p.from} to ${p.to}`, url: `${SITE_URL}/getting-around/${p.slug}` })),
  }
  return (
    <div className="street min-h-screen bg-cream text-navy" style={{ fontFamily: GSI_FONT }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Nav variant="light" street />
      <section className="bg-cream pt-[60px]">
        <div className={`${CONTAINER} pt-5 md:pt-10`}>
          <h1 className="max-w-[18ch] text-balance [font-family:var(--font-overpass),Trebuchet_MS,sans-serif] text-[clamp(2.125rem,4.6vw,3.5rem)] font-extrabold leading-[1.04] tracking-[-0.01em] text-navy">
            Getting from town to town around Boston
          </h1>
          <p className="mt-4 max-w-[52ch] text-pretty text-[1.0625rem] leading-[1.5] text-navy md:text-[1.25rem]">{DESCRIPTION}</p>

          <nav aria-label="Where you start" className="mt-5">
            <p className="text-[1rem] font-bold text-navy">Where do you start?</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {towns.map((town) => (
                <li key={town}>
                  <a href={`#${slugOf(town)}`} className="inline-flex min-h-[44px] items-center rounded-full border-2 border-navy/20 bg-white px-4 text-[0.9375rem] font-bold text-navy hover:border-forest">
                    {town}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>
      <main className={`${CONTAINER} mt-10 grid gap-10 pb-12 lg:mt-14 lg:pb-16`}>
        {towns.map((town) => (
          <section key={town} id={slugOf(town)} aria-labelledby={`${slugOf(town)}-title`} className="scroll-mt-[80px]">
            <h2 id={`${slugOf(town)}-title`} className={H2}>From {town}</h2>
            <ul className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {PAIRS.filter((p) => p.from === town).map((p) => (
                <Card key={p.slug} pair={p} trip={byPair.get(p.slug) ?? null} />
              ))}
            </ul>
          </section>
        ))}
        <p className="max-w-[68ch] text-[1rem] leading-[1.6] text-[#4A4D68]">
          Going somewhere else? <a href="/trip" className="font-bold text-navy underline underline-offset-2 hover:text-forest">Plan any trip from your address</a>. Maps © OpenStreetMap contributors.
        </p>
      </main>
      <Footer variant="light" />
    </div>
  )
}
