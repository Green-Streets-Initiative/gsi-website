import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import ShareKit from './ShareKit'
import { KIT_SLUG, judgeFor } from './kit'
import { siteLocale } from '@/lib/site-locale'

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
  robots: { index: false, follow: false },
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
