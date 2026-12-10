import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import ChallengePage from './_components/ChallengePage'
import MonthlyPage from './_components/MonthlyPage'
import { fetchChallenge, isMonthly } from './_lib/api'
import HtmlLang from '@/components/HtmlLang'
import { SITE_LOCALE_TAG, translator } from '@/lib/site-i18n'
import { siteLocale } from '@/lib/site-locale'
import { creativeStrings } from '@/lib/site-strings/challenges'
import { callStrings } from '@/lib/site-strings/creative-calls'
import { breakStrings } from '@/lib/site-strings/commercial-break'
import { linkPreview, isBreak } from './_lib/break'
import { loadBreakShops } from './_lib/break-shops'

/**
 * A creative challenge (Commercial Break first): the brief, the prizes, the
 * gallery of entries, then the finalists' vote and the winners as the dates
 * pass. Everything comes from the `creative-challenges` function, which
 * answers not-found to anyone without the challenge's preview key while the
 * `creative_challenges` switch is off, so the page is the site's not-found to
 * the public until launch.
 *
 * The page's words follow ?lang= or the browser (English, Spanish,
 * Portuguese, Chinese); the challenge's own title, tagline, brief, prizes and
 * entries are the database's and stay in English.
 */
export const dynamic = 'force-dynamic'

type Params = Promise<{ slug: string }>
type Search = Promise<{ preview?: string | string[]; lang?: string | string[] }>

const previewOf = (raw: string | string[] | undefined) => (typeof raw === 'string' ? raw.slice(0, 64) : '')

export async function generateMetadata({ params, searchParams }: { params: Params; searchParams: Search }): Promise<Metadata> {
  const { slug } = await params
  const sp = await searchParams
  const preview = previewOf(sp.preview)
  const t = translator(creativeStrings, await siteLocale(sp.lang))
  const data = await fetchChallenge(slug, preview).catch(() => null)
  if (!data) return { title: t('meta.not_found'), robots: { index: false } }
  const c = data.challenge
  const title = isMonthly(c)
    ? translator(callStrings, await siteLocale(sp.lang))('meta.title', { title: c.title })
    : t('meta.title', { title: c.title, prizes: c.total_prizes })
  // Commercial Break's own page words are translated; any other challenge uses its database tagline.
  const description = isBreak(c.slug) ? translator(breakStrings, await siteLocale(sp.lang))('meta.description') : c.tagline
  // A shared link to Commercial Break shows its link-preview card, in the page's language.
  const locale = await siteLocale(sp.lang)
  const card = linkPreview(locale)
  const images = isBreak(c.slug)
    ? [{ url: card.src, width: card.width, height: card.height, alt: translator(breakStrings, locale)('og.alt') }]
    : undefined
  // In a chat or a feed, "Commercial Break" alone says nothing: the shared link carries the page's full title.
  const shareTitle = isBreak(c.slug) ? title.replace(/\s*\|\s*Green Streets Initiative$/, '') : c.title
  return {
    title,
    description,
    robots: preview ? { index: false, follow: false } : undefined,
    alternates: { canonical: `/challenges/${c.slug}` },
    openGraph: { title: shareTitle, description, siteName: 'Green Streets Initiative', type: 'website', url: c.share_url, images },
    twitter: { card: 'summary_large_image', title: shareTitle, description, images: images?.map((i) => i.url) },
  }
}

export default async function Page({ params, searchParams }: { params: Params; searchParams: Search }) {
  const { slug } = await params
  const sp = await searchParams
  const preview = previewOf(sp.preview)
  const locale = await siteLocale(sp.lang)
  const data = await fetchChallenge(slug, preview).catch(() => null)
  if (!data) notFound()
  // Commercial Break shows a few of the shops winners can pick, live from the catalog.
  const shops = isBreak(data.challenge.slug) ? await loadBreakShops(data.challenge.prizes.map((p) => p.amount_cents)) : []
  return (
    <div className="street" lang={SITE_LOCALE_TAG[locale]}>
      <HtmlLang locale={locale} />
      {/* Commercial Break opens on its own studio dark, so the site bar is dark there (Keith 2026-12-09). */}
      <Nav variant={isBreak(data.challenge.slug) ? 'dark' : 'light'} street locale={locale} />
      <main className={`bg-cream${isBreak(slug) ? ' cb-page' : ''}`}>
        {isMonthly(data.challenge)
          ? <MonthlyPage initial={data} preview={preview} locale={locale} />
          : <ChallengePage initial={data} preview={preview} locale={locale} shops={shops} />}
      </main>
      <Footer variant="light" locale={locale} />
    </div>
  )
}
