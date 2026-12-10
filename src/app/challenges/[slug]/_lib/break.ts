import { siteDate, type SiteLocale, type T } from '@/lib/site-i18n'
import type { BreakKey } from '@/lib/site-strings/commercial-break'

/**
 * What only the Commercial Break page has: its photos (each with where it
 * came from), the judges' titles and logos, and the dates as the page says
 * them. The challenge's own numbers (prizes, dates, limits) still come from
 * the database row.
 */

export const isBreak = (slug: string) => slug.endsWith('commercial-break')

const IMG = '/challenges/commercial-break'

export interface Photo {
  src: string
  width: number
  height: number
  alt: BreakKey
  place: BreakKey
  /** The credit as it reads, and the page it links to. */
  credit: string
  creditUrl: string
  /** A second source, when the picture combines two photos. */
  credit2?: string
  creditUrl2?: string
  /** Where the square crop sits on the photo (a Tailwind object-position class). */
  crop?: string
}

/*
 * Sources (checked 2026-12-08):
 * hero   Two photos combined (Keith 2026-12-08: colour bars on a phone held up in a real Massachusetts place):
 *        the platform, Hutima, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Medford_Tufts_MBTA_Station_Platform,_December_2022.jpg
 *        (Medford/Tufts Green Line station on its opening day); the hand and phone, Santeri Viinamäki, CC BY-SA 4.0,
 *        https://commons.wikimedia.org/wiki/File:Hand_holding_smartphone_with_blank_white_screen.jpg.
 *        Share-alike: the combined picture is CC BY-SA 4.0 too, and the caption says so.
 *        The share cards in public/challenges/commercial-break/kit keep their approved Washington Street photo.
 * walk   Chloë Forbes-Kindlen (@chloeforbesk), Unsplash License. https://unsplash.com/photos/people-walking-in-front-of-a-red-brick-building-FZn37u-nnsI
 *        The building is signed TOWN HALL: Old Town Hall on Derby Square, Salem.
 * bike   John Phelan, CC BY 3.0. https://commons.wikimedia.org/wiki/File:Norwottuck_Rail_Trail_Bridge,_Northampton_MA.jpg
 * bus    4300streetcar, CC BY 4.0. https://commons.wikimedia.org/wiki/File:PVTA_route_G1_bus_on_Main_Street_in_Springfield,_MA_October_2026_2.jpg
 * feed   4300streetcar, CC BY 4.0. https://commons.wikimedia.org/wiki/File:MBTA_HSP46_at_Worcester_Union_Station.jpg
 *        (an MBTA commuter rail train at Worcester Union Station, so the page shows a train as well as buses)
 */
export const HERO_PHOTO: Photo = {
  src: `${IMG}/hero-medford-tufts.jpg`, width: 1080, height: 1350,
  alt: 'hero.photo_alt', place: 'hero.photo_place',
  credit: 'Photos: Hutima',
  creditUrl: 'https://commons.wikimedia.org/wiki/File:Medford_Tufts_MBTA_Station_Platform,_December_2022.jpg',
  // CC BY-SA asks us to say the photos were changed; "edited" says it in one word (review 7: the credit ran long).
  credit2: 'Santeri Viinamäki / Wikimedia Commons, CC BY-SA 4.0, edited',
  creditUrl2: 'https://commons.wikimedia.org/wiki/File:Hand_holding_smartphone_with_blank_white_screen.jpg',
}

/** The picture shown when the page link is pasted in a post. Its words are in the page's language: English at the top of kit/, the others in kit/<locale>/. */
export const linkPreview = (locale: string) => ({ src: `${IMG}/kit/${locale === 'en' ? '' : locale + '/'}link-preview.jpg`, width: 1200, height: 630 })

export const CATEGORY_PHOTOS: Record<string, Photo & { name: BreakKey }> = {
  walking: {
    src: `${IMG}/walk-salem.jpg`, width: 960, height: 640,
    name: 'card.walking', alt: 'card.walking_alt', place: 'card.walking_place',
    // Unsplash's credit: the name links to the photographer's profile, "Unsplash" to unsplash.com (PhotoCredit adds both).
    credit: 'Photo by Chloë Forbes-Kindlen on Unsplash', creditUrl: 'https://unsplash.com/@chloeforbesk',
  },
  biking: {
    src: `${IMG}/bike-norwottuck.jpg`, width: 960, height: 640,
    name: 'card.biking', alt: 'card.biking_alt', place: 'card.biking_place',
    credit: 'Photo: John Phelan / Wikimedia Commons, CC BY 3.0 (cropped)',
    creditUrl: 'https://commons.wikimedia.org/wiki/File:Norwottuck_Rail_Trail_Bridge,_Northampton_MA.jpg',
  },
  transit: {
    src: `${IMG}/bus-pvta-springfield.jpg`, width: 960, height: 640,
    name: 'card.transit', alt: 'card.transit_alt', place: 'card.transit_place', crop: 'md:object-[72%_50%]',
    credit: 'Photo: 4300streetcar / Wikimedia Commons, CC BY 4.0 (cropped)',
    creditUrl: 'https://commons.wikimedia.org/wiki/File:PVTA_route_G1_bus_on_Main_Street_in_Springfield,_MA_October_2026_2.jpg',
  },
}

export const FEED_PHOTO = {
  src: `${IMG}/feed-worcester-train.jpg`, width: 960, height: 720, place: 'feed.photo_place' as BreakKey,
  credit: 'Photo: 4300streetcar / Wikimedia Commons, CC BY 4.0 (cropped)',
  creditUrl: 'https://commons.wikimedia.org/wiki/File:MBTA_HSP46_at_Worcester_Union_Station.jpg',
}

/**
 * A judge's title and their organization's logo, by the name on the challenge
 * row. Titles are from each organization's own staff page (read 2026-12-08):
 * walkmass.org/about/staff, somervillemedia.org/about, transitmatters.org/team;
 * Janie Katz-Christy: Founder Emeritus, GSI (Keith 2026-12-08).
 * Courtney Doyle: theadclub.org/about (read 2026-12-09); logo from that page.
 * A judge who isn't listed here shows with name and organization only.
 */
/** Each judge's organization site: the logo and the organization's name link there (Keith 2026-12-09). */
export const JUDGE_META: Record<string, { title: BreakKey; logo: string; logoW: number; logoH: number; url: string }> = {
  'Emma Itri': { title: 'judge.itri', logo: `${IMG}/logo-walkmass.png`, logoW: 480, logoH: 139, url: 'https://walkmass.org/' },
  'Pablo Torroella': { title: 'judge.torroella', logo: `${IMG}/logo-smc.png`, logoW: 480, logoH: 243, url: 'https://www.somervillemedia.org/' },
  'Chris Friend': { title: 'judge.friend', logo: `${IMG}/logo-transitmatters.png`, logoW: 480, logoH: 138, url: 'https://transitmatters.org/' },
  'Janie Katz-Christy': { title: 'judge.katzchristy', logo: `${IMG}/logo-gsi.png`, logoW: 480, logoH: 68, url: '/about' },
  // GSI board member, added as a judge by Keith 2026-12-09.
  'Sophie Schmitt': { title: 'judge.schmitt', logo: `${IMG}/logo-gsi.png`, logoW: 480, logoH: 68, url: '/about' },
  'Tiffany Cogell': { title: 'judge.cogell', logo: `${IMG}/logo-bcu.svg`, logoW: 480, logoH: 480, url: 'https://bostoncyclistsunion.org/' },
  'Courtney Doyle': { title: 'judge.doyle', logo: `${IMG}/logo-adclub.svg`, logoW: 480, logoH: 480, url: 'https://www.theadclub.org/' },
}

const ET = 'America/New_York'

/** "February 9" */
export function monthDay(iso: string | Date, locale: SiteLocale): string {
  return siteDate(locale, iso, { month: 'long', day: 'numeric', timeZone: ET })
}

/** "Jan 17" */
export function monthDayShort(iso: string | Date, locale: SiteLocale): string {
  return siteDate(locale, iso, { month: 'short', day: 'numeric', timeZone: ET })
}

/** "February 9 to 14", or "January 27 to February 7" across two months. */
export function dayRange(t: T<BreakKey>, start: string | Date, end: string | Date, locale: SiteLocale): string {
  const month = (d: string | Date) => siteDate('en', d, { month: 'numeric', timeZone: ET })
  if (locale === 'en' && month(start) === month(end)) {
    return t('range', { start: monthDay(start, locale), end: siteDate('en', end, { day: 'numeric', timeZone: ET }) })
  }
  return t('range', { start: monthDay(start, locale), end: monthDay(end, locale) })
}

/** The last minute something is open is 11:59 PM; the day people read is that day. */
export const lastMinute = (iso: string) => new Date(new Date(iso).getTime() - 60_000)

/** The paid run of the winning ads: results day and the five days after (launch plan, step 17). */
export const runEnd = (resultsAt: string) => new Date(new Date(resultsAt).getTime() + 5 * 86_400_000)
