import type { Metadata } from 'next'
import JanuaryPage from './JanuaryPage'

const TITLE = 'Your January resolution: what the T, a bike or walking would mean for your trip'
const DESCRIPTION = 'Pick a goal (save money, save time, be more active), add the trip you make most, and see the dollars, minutes and exercise for January. Free, from Green Streets Initiative, a Massachusetts nonprofit.'
const URL = 'https://www.gogreenstreets.org/january'

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: URL,
    siteName: 'Green Streets Initiative',
    type: 'website',
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
}

export default function Page() {
  return <JanuaryPage />
}
