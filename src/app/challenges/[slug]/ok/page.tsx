import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import HtmlLang from '@/components/HtmlLang'
import { SITE_LOCALE_TAG, translator } from '@/lib/site-i18n'
import { siteLocale } from '@/lib/site-locale'
import { callStrings } from '@/lib/site-strings/creative-calls'
import { anyTeenOpen } from '../_lib/api'
import ParentOk from './ParentOk'
import { isBreak } from '../_lib/break'

/**
 * A parent's or guardian's OK for a teen's photo, meme or artwork (the teen
 * track, from Mar 1, 2027). The parent's email links here with the entry and
 * a key after "#", read in the browser only, so it never reaches a server
 * log. Saying OK takes a tap on this page, so a mail scanner that opens the
 * link can't say OK for anyone.
 */
export const dynamic = 'force-dynamic'

type Search = Promise<{ lang?: string | string[] }>

export async function generateMetadata({ searchParams }: { searchParams: Search }): Promise<Metadata> {
  const locale = await siteLocale((await searchParams).lang)
  return { title: translator(callStrings, locale)('ok.meta'), robots: { index: false, follow: false } }
}

export default async function Page({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Search }) {
  if (!anyTeenOpen()) notFound()
  const { slug } = await params
  const locale = await siteLocale((await searchParams).lang)
  return (
    <div className="street" lang={SITE_LOCALE_TAG[locale]}>
      <HtmlLang locale={locale} />
      <Nav variant={isBreak(slug) ? 'dark' : 'light'} street locale={locale} />
      <main className={`min-h-[70vh] bg-cream${isBreak(slug) ? ' cb-page' : ''}`}>
        <ParentOk locale={locale} />
      </main>
      <Footer variant="light" locale={locale} />
    </div>
  )
}
