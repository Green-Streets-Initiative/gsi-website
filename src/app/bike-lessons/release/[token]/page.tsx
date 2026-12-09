import type { Metadata } from 'next'
import { siteLocale } from '@/lib/site-locale'
import ReleaseAgree from '../ReleaseAgree'
import ReleaseShell from '../ReleaseShell'

/*
 * A learner agrees to the release for their free street lesson (Shift 01954),
 * from the email that says who will teach them. Their key is the after_token.
 * Persona: first-timer. Reached only from that email; never indexed.
 */
export const metadata: Metadata = {
  title: 'Agree to the release for your lesson | Green Streets Initiative',
  robots: { index: false, follow: false },
}

type Props = {
  params: Promise<{ token: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function Page({ params, searchParams }: Props) {
  const [{ token }, sp] = await Promise.all([params, searchParams])
  const locale = await siteLocale(typeof sp.lang === 'string' ? sp.lang : undefined)
  return (
    <ReleaseShell locale={locale}>
      <ReleaseAgree token={token} locale={locale} />
    </ReleaseShell>
  )
}
