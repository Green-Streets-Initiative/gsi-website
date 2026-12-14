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
    images: [{ url: '/images/january/davis-square-january.jpg', width: 1000, height: 750, alt: 'Davis Square in Somerville on a sunny January day' }],
  },
}

export default function Page() {
  return <JanuaryPage />
}
