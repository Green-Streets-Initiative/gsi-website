import type { Metadata } from 'next'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import HtmlLang from '@/components/HtmlLang'
import HomeLine from '@/components/home-line/HomeLine'
import { loadHome } from '@/lib/home/load'
import { SITE_URL } from '@/lib/seo'
import { siteLocale } from '@/lib/site-locale'
import { translator, SITE_LOCALE_TAG } from '@/lib/site-i18n'
import { homeStrings } from '@/lib/site-strings/home'
import { homeLineStrings } from '@/lib/site-strings/home-line'

/**
 * The home page, "the line" (Keith picked it 2026-12-10): who we are and
 * what's on this week first, then a stop for each thing people come to us
 * for (bike lessons, trails, route planning, organizations, who we are).
 * This week's events, the trail count, the next Walk/Ride Day and whether
 * Commercial Break is open all load live (src/lib/home/load.ts).
 *
 * In the visitor's language (?lang=, then the browser's language), with the
 * footer's language links (Keith 2026-11-08).
 */
type SearchParams = Promise<Record<string, string | string[] | undefined>>

// The canonical stays the plain URL so the homepage never gets folded into another URL.
export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const locale = await siteLocale((await searchParams).lang)
  const alternates = { canonical: SITE_URL }
  // Search and link previews say what the top of the page says.
  const tl = translator(homeLineStrings, locale)
  const description = `${tl('hl.h1')} ${tl('hl.lede')}`
  if (locale === 'en') {
    const title = 'Green Streets Initiative: walking, biking and transit in Massachusetts'
    return { title, description, alternates, openGraph: { title, description }, twitter: { card: 'summary_large_image', title, description } }
  }
  const t = translator(homeStrings, locale)
  // The shared strings use a long dash; the page title takes a colon.
  const title = t('home.meta_title').replace(' — ', ': ')
  // Shared links get the card and words in the page's own language.
  const images = [{ url: `/api/og/home?lang=${encodeURIComponent(locale)}`, width: 1200, height: 630, alt: title }]
  return {
    title, description, alternates,
    openGraph: { title, description, images, locale: SITE_LOCALE_TAG[locale].replace('-', '_') },
    twitter: { card: 'summary_large_image', title, description, images },
  }
}

const IOS_URL = process.env.NEXT_PUBLIC_IOS_URL || 'https://apps.apple.com/us/app/shift-by-gsi/id6761119037'
const ANDROID_URL = process.env.NEXT_PUBLIC_ANDROID_URL || 'https://play.google.com/store/apps/details?id=org.greenstreets.shift'

export default async function Home({ searchParams }: { searchParams: SearchParams }) {
  const [locale, data] = await Promise.all([searchParams.then((p) => siteLocale(p.lang)), loadHome()])
  return (
    <>
      <HtmlLang locale={locale} />
      <Nav variant="light" locale={locale} />
      <HomeLine data={data} locale={locale} iosUrl={IOS_URL} androidUrl={ANDROID_URL} />
      <Footer variant="light" locale={locale} />
    </>
  )
}
