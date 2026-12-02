import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import HtmlLang from '@/components/HtmlLang'
import { CONTAINER, GSI_FONT, SignHero } from '@/app/move-in/sign'
import { PHOTOS } from '@/components/together/photos'
import { SITE_URL } from '@/lib/seo'
import { changeAt, dollars, startsAtEveryTerminal, type LoganRoute } from '@/lib/logan-campus'
import { lastTripsFor, loganSchool, loganSchools, planFromLogan } from '@/lib/server/logan-campus'
import { campusPhoto } from '@/lib/logan-campus-photos'
import Image from 'next/image'
import PhotoCredit from '@/components/PhotoCredit'
import { siteLocale } from '@/lib/site-locale'
import { translator, withLang, type T } from '@/lib/site-i18n'
import { loganCampusStrings, type LoganCampusKey } from '@/lib/site-strings/logan-campus'
import CampusRoute from './CampusRoute'

/*
 * gogreenstreets.org/logan/<school>: the T from Logan Airport to a campus
 * (Keith 2026-12-02, after the college-office notes stalled: "sketch the
 * free-route page first"). The way most students get back from a flight
 * comes first: the free first ride from the airport, the line to change to,
 * minutes and fare, a map, and a re-plan for their landing time. Sharing a
 * taxi with a student from the same school (/logan) is the extra, and leads
 * only when the T has stopped for the night.
 *
 * Route and minutes: the site's trip planner (lib/server/trip.ts), from the
 * terminals to the matcher's campus point (campaign_schools.logan_dropoff).
 * Fares: lib/logan-campus.ts (free rides from the airport, then one MBTA fare).
 * Listed for search; the sign-in page /logan stays unlisted.
 */

/** When the fare facts were read: mbta.com/destinations/logan-airport and the
 *  prices.json MBTA fares. The venue-parking-prices routine re-reads Massport. */
const FARES_CHECKED = '2026-12-02'

type Props = { params: Promise<{ school: string }>; searchParams: Promise<{ lang?: string | string[] }> }

// Reads ?lang=, like /trip and the parking pages; the plan itself is cached a day.
export const dynamic = 'force-dynamic'

function lede(r: LoganRoute, t: T<LoganCampusKey>): string {
  const place = r.school.dropoff
  if (r.minutes == null) return t('lc.lede_none', { place })
  const min = r.minutes
  const fare = dollars(r.fare.amount)
  const change = changeAt(r.steps)
  const freeFirst = startsAtEveryTerminal(r.steps) && change
  if (r.fare.amount === 0 && !r.fare.rail) return t('lc.lede_free', { place, min })
  if (!freeFirst) return t('lc.lede_paid_plain', { place, min, fare })
  return r.fare.rail ? t('lc.lede_rail', { place, min, fare, change }) : t('lc.lede_paid', { place, min, fare, change })
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const school = await loganSchool((await params).school)
  if (!school) return {}
  const t = translator(loganCampusStrings, await siteLocale((await searchParams).lang))
  const r = await planFromLogan(school).catch(() => null)
  const place = school.dropoff
  return {
    title: t('lc.meta_title', { school: school.shortName }),
    description: r?.minutes != null
      ? t('lc.meta_desc', { place, min: r.minutes, fare: dollars(r.fare.amount) })
      : t('lc.meta_desc_none', { place }),
    alternates: { canonical: `/logan/${school.slug}` },
    // The /logan layout keeps the sign-in page unlisted; these pages are for search.
    robots: { index: true, follow: true },
  }
}

export default async function LoganCampusPage({ params, searchParams }: Props) {
  const school = await loganSchool((await params).school)
  if (!school) notFound()
  const locale = await siteLocale((await searchParams).lang)
  const t = translator(loganCampusStrings, locale)
  const [route, schools, last] = await Promise.all([
    planFromLogan(school),
    loganSchools(),
    lastTripsFor(school).catch(() => null),
  ])
  const photo = campusPhoto(school.slug)
  const others = schools.filter((s) => s.slug !== school.slug)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: t('lc.meta_title', { school: school.shortName }),
    url: `${SITE_URL}/logan/${school.slug}`,
    lastReviewed: FARES_CHECKED,
    isPartOf: { '@type': 'WebSite', name: 'Green Streets Initiative', url: SITE_URL },
    about: [
      { '@type': 'Airport', name: 'Logan International Airport', iataCode: 'BOS' },
      { '@type': 'CollegeOrUniversity', name: school.name },
    ],
  }

  return (
    <div className="street min-h-screen bg-cream text-navy" style={{ fontFamily: GSI_FONT }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <HtmlLang locale={locale} />
      <Nav variant="light" street locale={locale} />
      <SignHero
        title={<span className="block text-balance">{t('lc.title', { school: school.shortName })}</span>}
        lede={<p>{lede(route, t)}</p>}
        aside={photo && (
          // Wide screens only: on a phone the landing-time box stays on the first screen, and the photo sits at the last step.
          <figure className="m-0 hidden lg:block">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[16px]">
              <Image src={photo.src} alt={t('lc.campus_alt', { school: school.shortName })} fill priority sizes="400px" className="object-cover" />
            </div>
            <figcaption className="mt-2 text-[13px] leading-snug text-white/85">
              <PhotoCredit text={t('lc.photo_by', { who: photo.credit })} url={photo.url} />
            </figcaption>
          </figure>
        )}
      />

      <div className={`${CONTAINER} pb-12 lg:pb-16`}>
        <CampusRoute initial={route} locale={locale} checked={FARES_CHECKED} sharePhoto={PHOTOS.loganCurb} campusPhoto={photo} lastTrips={last} />

        <section aria-labelledby="others-title" className="mt-12">
          <h2 id="others-title" className="[font-family:var(--font-overpass),Trebuchet_MS,sans-serif] text-[1.375rem] font-extrabold leading-[1.15] text-navy">
            {t('lc.others')}
          </h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {others.map((s) => (
              <li key={s.slug}>
                <a
                  href={withLang(`/logan/${s.slug}`, locale)}
                  className="inline-flex min-h-[44px] items-center rounded-full border-2 border-navy/20 bg-white px-4 text-[0.9375rem] font-bold text-navy hover:border-forest"
                >
                  {s.shortName}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <Footer variant="light" locale={locale} />
    </div>
  )
}
