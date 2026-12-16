import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import ShiftWordmark from '@/components/brand/ShiftWordmark'
import { CONTAINER, GSI_FONT } from '@/app/move-in/sign'
import { SITE_URL } from '@/lib/seo'
import { PAIRS, pairBySlug, tripAnchor, type Pair } from '@/lib/getting-around/places'
import { placePhoto } from '@/lib/getting-around/photos'
import { planPair } from '@/lib/server/getting-around'
import TripSection, { H2, MapKey, TripMap, bikeLine, dollars, tName } from '../TripSection'
import { CHEAPER_WAY, lede, pairTitle, plannerHref, shiftTitle } from '../copy'
import CtaLink from '../CtaLink'

/*
 * gogreenstreets.org/getting-around/<from>-to-<to>: one page per pair of
 * towns (Keith 2026-12-14, the Zapier model: "Connect Gmail to Slack" is one
 * page per pair of apps). Someone who types "somerville to cambridge" gets
 * the answer for the busiest trip in the header (the bike route drawn, the
 * T and bike minutes, a button that plans it), then the trips people make
 * most between the two, each with the T, the bike ride and the walk side by
 * side. Routes, minutes and fares come from the site's trip planner
 * (lib/server/getting-around.ts). Which pairs and trips: lib/getting-around/places.ts.
 */

type Props = { params: Promise<{ pair: string }> }

// Planned once a day; the first visit after that plans again.
export const revalidate = 86400

export function generateStaticParams() {
  // Built on first visit, not at deploy: 40-odd planner calls in a build is a
  // slow build, and the cache keeps each page a day either way.
  return []
}

const CHIP = 'inline-flex min-h-[44px] items-center rounded-full border-2 border-navy/20 bg-white px-4 text-[0.9375rem] font-bold text-navy hover:border-forest'

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const pair = pairBySlug((await params).pair)
  if (!pair) return {}
  const trips = await planPair(pair)
  if (!trips.length) return {}
  const name = `${pairTitle(pair, trips)}: times and fares`
  const description = `${lede(trips[0])} Routes, times and fares for the trips people make most between ${pair.from} and ${pair.to}.`
  return {
    title: name,
    description,
    alternates: { canonical: `/getting-around/${pair.slug}` },
    openGraph: {
      title: name,
      description,
      url: `${SITE_URL}/getting-around/${pair.slug}`,
      siteName: 'Green Streets Initiative',
      type: 'article',
    },
    twitter: { card: 'summary_large_image', title: name, description },
  }
}

/** Pairs that share a town with this one, the way back first. */
function nearby(pair: Pair): Pair[] {
  const back = PAIRS.filter((p) => p.from === pair.to && p.to === pair.from)
  const rest = PAIRS.filter((p) => p !== pair && !back.includes(p) && (p.from === pair.from || p.to === pair.to || p.from === pair.to || p.to === pair.from))
  return [...back, ...rest].slice(0, 6)
}

export default async function PairPage({ params }: Props) {
  const pair = pairBySlug((await params).pair)
  if (!pair) notFound()
  const trips = await planPair(pair)
  if (!trips.length) notFound()

  const first = trips[0]
  const firstHasMap = !!first.bike && first.bike.pieces.length > 0
  const shiftHref = `/shift?utm_source=gogreenstreets&utm_medium=getting-around&utm_campaign=${pair.slug}`
  const related = nearby(pair)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: pairTitle(pair, trips),
    url: `${SITE_URL}/getting-around/${pair.slug}`,
    description: lede(first),
    isPartOf: { '@type': 'WebSite', name: 'Green Streets Initiative', url: SITE_URL },
    about: [
      { '@type': 'City', name: `${pair.from}, Massachusetts` },
      { '@type': 'City', name: `${pair.to}, Massachusetts` },
    ],
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: trips.map((t, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: `${t.from.name} to ${t.to.name}`,
        url: `${SITE_URL}/getting-around/${pair.slug}#${tripAnchor(t.from.id, t.to.id)}`,
        description: [
          t.transit ? `T: ${t.transit.minutes} minutes${t.transit.fare != null ? `, ${dollars(t.transit.fare)}` : ''}` : null,
          t.bike ? `Bike: ${t.bike.minutes} minutes, ${bikeLine(t.bike)}` : null,
          t.walk ? `Walk: ${t.walk.minutes} minutes` : null,
        ].filter(Boolean).join('. '),
      })),
    },
  }

  return (
    <div className="street min-h-screen bg-cream text-navy" style={{ fontFamily: GSI_FONT }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Nav variant="light" street />
      {/*
        The top of the page is the route itself (Keith 2026-12-15, after the
        gate's reader called the boxed green header "a Tailwind starter"). On a
        phone: the headline, the answer and the button, then the busiest trip's
        bike route across the whole width. On a wide screen the words sit on
        the left and the map runs to the right edge of the window.
      */}
      <section className="bg-cream pt-[60px] lg:grid lg:min-h-[540px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="mx-auto w-full max-w-[1120px] px-6 pt-5 md:pt-10 lg:mx-0 lg:max-w-none lg:self-center lg:py-12 lg:pl-[max(2rem,calc((100vw-1120px)/2+2rem))] lg:pr-12">
          <h1 className="text-balance [font-family:var(--font-overpass),Trebuchet_MS,sans-serif] text-[clamp(2.125rem,4.2vw,3.25rem)] font-extrabold leading-[1.04] tracking-[-0.01em] text-navy">
            {pairTitle(pair, trips)}
          </h1>
          <p className="mt-4 max-w-[40ch] text-pretty text-[1.0625rem] leading-[1.5] text-navy md:text-[1.25rem]">{lede(first)}</p>
          <CtaLink
            href={plannerHref(first)}
            cta="plan"
            trip={tripAnchor(first.from.id, first.to.id)}
            className="mt-4 inline-flex min-h-[48px] items-center justify-center rounded-full bg-navy px-7 text-[16px] font-bold text-white transition-opacity hover:opacity-90"
          >
            Plan it from your address
          </CtaLink>
        </div>
        {firstHasMap && (
          <figure className="m-0 mt-6 lg:mt-0 lg:flex lg:flex-col">
            <div className="aspect-[3/2] w-full overflow-hidden border-y-2 border-navy/10 bg-white lg:aspect-auto lg:min-h-[460px] lg:flex-1 lg:border-y-0 lg:border-l-2">
              {/* Drawn at each shape it's shown in, so no end of the route is cut off. */}
              <TripMap trip={first} width={600} height={400} className="h-full w-full lg:hidden" />
              <TripMap trip={first} width={720} height={540} className="hidden h-full w-full lg:block" />
            </div>
            <figcaption className="px-6 lg:px-4 lg:pb-2">
              <MapKey />
              <p className="mt-1 text-[13px] text-[#5B6075]">The bike route from {first.from.short} to {first.to.short}. Map © OpenStreetMap contributors</p>
            </figcaption>
          </figure>
        )}
      </section>

      <main className={`${CONTAINER} mt-10 grid grid-cols-[minmax(0,1fr)] gap-10 pb-12 lg:mt-14 lg:pb-16`}>
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-10">
          {trips.length > 1 && (
            <nav aria-labelledby="trips-title">
              <h2 id="trips-title" className="text-[1.0625rem] font-bold text-navy">The trips on this page</h2>
              <ul className="mt-3 grid gap-3 sm:grid-cols-3">
                {trips.map((t) => {
                  const id = tripAnchor(t.from.id, t.to.id)
                  const facts = [t.transit ? `${tName(t.transit.steps)} ${t.transit.minutes} min` : null, t.bike ? `Bike ${t.bike.minutes} min` : null].filter(Boolean)
                  return (
                    <li key={id}>
                      <a href={`#${id}`} className="group flex h-full items-center gap-3 rounded-[10px] bg-white p-2 pr-3 hover:ring-2 hover:ring-forest">
                        <span className="block aspect-[4/3] w-[88px] shrink-0 overflow-hidden rounded-[6px] border border-navy/10">
                          {t.bike && t.bike.pieces.length > 0 && <TripMap trip={t} width={176} height={132} />}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[1rem] font-bold leading-snug text-navy group-hover:underline">{t.from.short} to {t.to.short}</span>
                          <span className="mt-0.5 block text-[0.9375rem] leading-snug text-[#4A4D68]">{facts.join(' · ')}</span>
                        </span>
                      </a>
                    </li>
                  )
                })}
              </ul>
            </nav>
          )}
          {trips.map((t, i) => {
            const id = tripAnchor(t.from.id, t.to.id)
            // The busiest trip's map is in the header, so its section shows
            // the place it ends at instead.
            const picture = i === 0 && firstHasMap && placePhoto(t.to.id) ? 'photo' : 'map'
            return <TripSection key={id} trip={t} plannerHref={plannerHref(t)} picture={picture} note={CHEAPER_WAY[id]} primary={i === 0} />
          })}
        </div>

        <section aria-labelledby="shift-title" className="rounded-[20px] bg-navy px-5 py-7 text-white sm:px-8 md:grid md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-8">
          <div>
            <ShiftWordmark tone="white" height={28} />
            <h2 id="shift-title" className="mt-4 [font-family:var(--font-overpass),Trebuchet_MS,sans-serif] text-[clamp(1.5rem,3vw,2rem)] font-extrabold leading-[1.1] text-white">
              {shiftTitle(first)}
            </h2>
            <p className="mt-3 max-w-[620px] text-[1.0625rem] leading-[1.55] text-white/85">
              Before you head out, Shift shows how long your trip takes right then by bike, T and on foot, from wherever you are, with the next train and the nearest Bluebikes dock.
            </p>
            <p className="mt-3 max-w-[620px] text-[1rem] leading-[1.55] text-white/75">
              Shift is free, from Green Streets Initiative, a Somerville nonprofit that helps people walk, bike and ride transit.
            </p>
          </div>
          <CtaLink href={shiftHref} cta="shift" className="mt-5 inline-flex min-h-[48px] items-center justify-center rounded-full bg-white px-7 text-[16px] font-bold text-navy transition-opacity hover:opacity-90 md:mt-0">
            Get Shift free
          </CtaLink>
        </section>

        <section aria-labelledby="others-title">
          <h2 id="others-title" className={H2}>More trips between towns</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {related.map((p) => (
              <li key={p.slug}>
                <a href={`/getting-around/${p.slug}`} className={CHIP}>{p.from} to {p.to}</a>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[1.0625rem]">
            <a href="/getting-around" className="font-bold text-navy underline underline-offset-2 hover:text-forest">All town-to-town trips</a>
          </p>
        </section>

        <p className="max-w-[68ch] text-pretty text-[1rem] leading-[1.6] text-[#4A4D68]">
          Times are for a weekday trip leaving at 8:30 AM, from the middle of one square to the middle of the other, with the walks to and from the T included. Bike times are for a steady ride. Fares are the MBTA&apos;s
          (<a href="https://www.mbta.com/fares" className="underline underline-offset-2">mbta.com/fares</a>): tap the same phone, bank card or CharlieCard (the T&apos;s own card) on each bus and subway ride, and you pay once for the trip.
        </p>
      </main>
      <Footer variant="light" />
    </div>
  )
}
