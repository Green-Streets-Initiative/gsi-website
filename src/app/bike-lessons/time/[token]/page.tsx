import type { Metadata } from 'next'
import ReleaseShell from '../../release/ReleaseShell'
import LessonTimePage from './LessonTimePage'

/*
 * The learner's lesson page (Shift 01969): pick one of the instructor's
 * suggested times, pick other days, or wait until spring. Their key is the
 * after_token, from the emails about their lesson. Persona: first-timer.
 * Reached only from those emails; never indexed.
 */
export const metadata: Metadata = {
  title: 'Your bike lesson | Green Streets Initiative',
  robots: { index: false, follow: false },
}

type Props = {
  params: Promise<{ token: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function Page({ params, searchParams }: Props) {
  const [{ token }, sp] = await Promise.all([params, searchParams])
  const one = (k: string) => (typeof sp[k] === 'string' ? (sp[k] as string) : null)
  return (
    <ReleaseShell locale="en">
      <LessonTimePage token={token} at={one('at')} move={one('move') === '1'} wait={one('wait') === '1'} />
    </ReleaseShell>
  )
}
