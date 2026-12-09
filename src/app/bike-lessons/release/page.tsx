import type { Metadata } from 'next'
import { siteLocale } from '@/lib/site-locale'
import ReleaseAgree from './ReleaseAgree'
import ReleaseShell from './ReleaseShell'

/*
 * The release for a free street lesson, to read (Shift 01954). Learners agree
 * to it on the lesson form; this page is where they, and instructors, can read
 * it again: its title, the day it came into use, the words, and the way to
 * ask for a lesson.
 */
// Its own share preview, so a shared link doesn't show the home page (gate 2026-12-09 #2).
const TITLE = 'Release for a free bike lesson | Green Streets Initiative'
const DESCRIPTION = 'What you agree to before a free bike lesson with Green Streets Initiative.'
const URL = 'https://www.gogreenstreets.org/bike-lessons/release'
// The lesson page's share picture (gate 2026-12-09 #3).
const IMAGE = { url: 'https://www.gogreenstreets.org/bike-lessons/washington-st-boston.jpg', width: 1400, height: 934 }
export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/bike-lessons/release' },
  robots: { index: false, follow: true },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, siteName: 'Green Streets Initiative', type: 'website', images: [IMAGE] },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: [IMAGE.url] },
}

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams
  const locale = await siteLocale(typeof sp.lang === 'string' ? sp.lang : undefined)
  return (
    <ReleaseShell locale={locale}>
      <ReleaseAgree locale={locale} />
    </ReleaseShell>
  )
}
