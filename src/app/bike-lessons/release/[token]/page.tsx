import type { Metadata } from 'next'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import { siteLocale } from '@/lib/site-locale'
import { translator } from '@/lib/site-i18n'
import { bikeLessonsStrings } from '@/lib/site-strings/bike-lessons'
import ReleaseAgree from '../ReleaseAgree'

/*
 * A learner agrees to the release for their free street lesson (Shift 01954),
 * from the email that says who will teach them. Their key is the after_token.
 * Persona: first-timer. Reached only from that email; never indexed.
 */
export const metadata: Metadata = {
  title: 'Agree to the release for your lesson',
  robots: { index: false, follow: false },
}

type Props = {
  params: Promise<{ token: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function Page({ params, searchParams }: Props) {
  const [{ token }, sp] = await Promise.all([params, searchParams])
  const locale = await siteLocale(typeof sp.lang === 'string' ? sp.lang : undefined)
  const t = translator(bikeLessonsStrings, locale)
  return (
    <>
      <Nav variant="light" />
      <main className="bg-cream pb-16" style={{ paddingTop: '68px' }}>
        <div className="mx-auto max-w-[680px] px-5 pt-8">
          <ReleaseAgree token={token} locale={locale} title={t('lessons.release_page_title')} />
        </div>
      </main>
      <Footer variant="light" />
    </>
  )
}
