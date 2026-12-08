import type { Metadata } from 'next'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import { siteLocale } from '@/lib/site-locale'
import ReleaseAgree from './ReleaseAgree'

/*
 * The release for a free street lesson, to read (Shift 01954). Learners agree
 * to it on the lesson form; this page is where they, and instructors, can read
 * it again.
 */
export const metadata: Metadata = {
  title: 'Release for a free bike lesson | Green Streets Initiative',
  robots: { index: false, follow: true },
}

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams
  const locale = await siteLocale(typeof sp.lang === 'string' ? sp.lang : undefined)
  return (
    <>
      <Nav variant="light" />
      <main className="bg-cream pb-16" style={{ paddingTop: '68px' }}>
        <div className="mx-auto max-w-[680px] px-5 pt-8">
          <ReleaseAgree locale={locale} />
        </div>
      </main>
      <Footer variant="light" />
    </>
  )
}
