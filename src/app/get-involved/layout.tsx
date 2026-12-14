import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo'

// The page itself is a client component and can't export metadata, so the
// canonical/OG/Twitter tags live here (the same pattern as commute-advisor).
export const metadata: Metadata = pageMetadata({
  title: 'Volunteer with Green Streets Initiative',
  description:
    'Help more people in your town walk, bike and ride transit. Answer five quick questions and see the ways to help that fit you.',
  path: '/get-involved',
  ogImage: '/images/together/together-share.jpg',
})

export default function GetInvolvedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
