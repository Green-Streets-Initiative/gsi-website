import type { Metadata } from 'next'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import HtmlLang from '@/components/HtmlLang'
import { translator } from '@/lib/site-i18n'
import { siteLocale } from '@/lib/site-locale'
import { prizeStrings } from '@/lib/site-strings/challenge-prize'
import PrizePick from './PrizePick'

/**
 * A Commercial Break winner chooses their gift card (Shift 01952). The email
 * links here with the prize and a key after "#", read in the browser only, so
 * it never reaches a server log. Choosing takes a tap on this page, so a mail
 * scanner that opens the link can't choose for anyone.
 */
export const dynamic = 'force-dynamic'

type Search = Promise<{ lang?: string | string[] }>

export async function generateMetadata({ searchParams }: { searchParams: Search }): Promise<Metadata> {
  const locale = await siteLocale((await searchParams).lang)
  return { title: translator(prizeStrings, locale)('meta'), robots: { index: false, follow: false } }
}

export default async function Page({ searchParams }: { searchParams: Search }) {
  const locale = await siteLocale((await searchParams).lang)
  return (
    <div className="street">
      <HtmlLang locale={locale} />
      <Nav variant="light" street locale={locale} />
      <main className="min-h-[70vh] bg-cream">
        <PrizePick locale={locale} />
      </main>
      <Footer variant="light" locale={locale} />
    </div>
  )
}
