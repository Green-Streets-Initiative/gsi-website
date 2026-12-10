import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import ShareKit from './ShareKit'
import { KIT_SLUG, judgeFor } from './kit'
import { siteLocale } from '@/lib/site-locale'
import { translator } from '@/lib/site-i18n'
import { breakStrings } from '@/lib/site-strings/commercial-break'
import { linkPreview } from '../_lib/break'

// Shared, the kit's link shows the contest's own preview picture and words (gate 2026-12-10-photo-credits-2).
const bt = translator(breakStrings, 'en')
const card = linkPreview('en')

/**
 * The share kit for Commercial Break: words to copy, cards to save and a
 * tagged link, for the judges and the groups that agreed to pass the contest
 * on (Keith 2026-12-07). Unlisted and kept out of search, like the organizer
 * kit. A judge's personal link (?j=walkmass) adds their own "I'm judging"
 * card, greets them by name and tags their link (?from=<org>). A group's
 * link (?from=massbike) tags theirs with no judge card.
 */
export const metadata: Metadata = {
  title: 'Share Commercial Break | Green Streets Initiative',
  description: bt('meta.description'),
  robots: { index: false, follow: false },
  openGraph: {
    title: 'Share Commercial Break', description: bt('meta.description'), siteName: 'Green Streets Initiative', type: 'website',
    images: [{ url: card.src, width: card.width, height: card.height, alt: bt('og.alt') }],
  },
  twitter: { card: 'summary_large_image', title: 'Share Commercial Break', description: bt('meta.description'), images: [card.src] },
}

type Params = Promise<{ slug: string }>
type Search = Promise<{ j?: string | string[]; from?: string | string[]; lang?: string | string[] }>

export default async function Page({ params, searchParams }: { params: Params; searchParams: Search }) {
  const { slug } = await params
  if (slug !== KIT_SLUG) notFound()
  const sp = await searchParams
  const key = typeof sp.j === 'string' ? sp.j.slice(0, 40).toLowerCase() : ''
  const from = typeof sp.from === 'string' ? sp.from.slice(0, 40).toLowerCase().replace(/[^a-z0-9-]/g, '') : ''
  const judge = judgeFor(key)
  const locale = await siteLocale(sp.lang)
  return (
    <div className="street">
      <Nav variant="light" street />
      <main className="bg-cream">
        <ShareKit judge={judge} content={judge?.key ?? from} locale={locale} />
      </main>
      <Footer variant="light" />
    </div>
  )
}
