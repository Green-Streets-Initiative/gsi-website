import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import EntryShare from './EntryShare'
import ImageEntry from './ImageEntry'
import OwnEntry from './OwnEntry'
import { fetchEntry, isMonthly } from '../../_lib/api'
import HtmlLang from '@/components/HtmlLang'
import { SITE_LOCALE_TAG, translator } from '@/lib/site-i18n'
import { siteLocale } from '@/lib/site-locale'
import { creativeStrings } from '@/lib/site-strings/challenges'
import { callStrings } from '@/lib/site-strings/creative-calls'
import { isBreak } from '../../_lib/break'

/**
 * One entry's page, the link entrants send around ("vote for my ad"). Its
 * link preview carries the entry's still, which is a frame of a video the
 * entrant already posted publicly and our automatic check passed.
 */
export const dynamic = 'force-dynamic'

type Params = Promise<{ slug: string; id: string }>
type Search = Promise<{ preview?: string | string[]; lang?: string | string[] }>
const previewOf = (raw: string | string[] | undefined) => (typeof raw === 'string' ? raw.slice(0, 64) : '')

export async function generateMetadata({ params, searchParams }: { params: Params; searchParams: Search }): Promise<Metadata> {
  const { id } = await params
  const sp = await searchParams
  const preview = previewOf(sp.preview)
  const locale = await siteLocale(sp.lang)
  const t = translator(creativeStrings, locale)
  const data = await fetchEntry(id, preview).catch(() => null)
  if (!data) return { title: t('meta.not_found'), robots: { index: false } }
  const { challenge: c, entry: e } = data
  if (isMonthly(c)) {
    // A photo or meme: its own image is the link preview, and it may be indexed.
    const tc = translator(callStrings, locale)
    const title = tc('meta.entry', { title: e.title, credit: e.credit_name, call: c.title })
    const description = `${e.says} ${tc('meta.entry_d', { tagline: c.tagline })}`
    const images = e.image_url ? [{ url: e.image_url, alt: e.says }] : undefined
    return {
      title,
      description,
      robots: preview ? { index: false, follow: false } : undefined,
      openGraph: { title, description, siteName: 'Green Streets Initiative', type: 'article', url: e.share_url, images },
      twitter: { card: images ? 'summary_large_image' : 'summary', title, description, images: e.image_url ? [e.image_url] : undefined },
    }
  }
  const title = t('meta.entry_title', { title: e.title, credit: e.credit_name, challenge: c.title })
  const description = c.phase === 'voting' && e.finalist_rank
    ? t('meta.entry_finalist', { challenge: c.title })
    : t('meta.entry_entry', { challenge: c.title, tagline: c.tagline })
  const images = e.thumbnail_url ? [{ url: e.thumbnail_url }] : undefined
  return {
    title,
    description,
    robots: { index: false, follow: true },
    openGraph: { title, description, siteName: 'Green Streets Initiative', type: 'video.other', url: e.share_url, images },
    twitter: { card: images ? 'summary_large_image' : 'summary', title, description, images: e.thumbnail_url ? [e.thumbnail_url] : undefined },
  }
}

export default async function Page({ params, searchParams }: { params: Params; searchParams: Search }) {
  const { slug, id } = await params
  const sp = await searchParams
  const preview = previewOf(sp.preview)
  const locale = await siteLocale(sp.lang)
  const data = await fetchEntry(id, preview).catch(() => null)
  if (data && data.challenge.slug !== slug) notFound()
  if (!data) {
    // Not public (yet): its own entrant may still see it, signed in here.
    return (
      <div className="street" lang={SITE_LOCALE_TAG[locale]}>
        <HtmlLang locale={locale} />
        <Nav variant={isBreak(slug) ? 'dark' : 'light'} street locale={locale} />
        <OwnEntry slug={slug} id={id} preview={preview} locale={locale} />
        <Footer variant="light" locale={locale} />
      </div>
    )
  }
  return (
    <div className="street" lang={SITE_LOCALE_TAG[locale]}>
      <HtmlLang locale={locale} />
      <Nav variant={isBreak(slug) ? 'dark' : 'light'} street locale={locale} />
      <main className={`min-h-[70vh] bg-cream${isBreak(slug) ? ' cb-page' : ''}`}>
        {isMonthly(data.challenge)
          ? <ImageEntry initial={data} preview={preview} locale={locale} />
          : <EntryShare initial={data} preview={preview} locale={locale} />}
      </main>
      <Footer variant="light" locale={locale} />
    </div>
  )
}
