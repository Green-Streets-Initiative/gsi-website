import type { Metadata } from 'next'
import CommuteAdPage from './CommuteAdPage'
import { townOf, townFrom } from './towns'

const TITLE = 'Your bus or train and your drive, side by side'
const DESCRIPTION = 'Your door-to-door time and cost by bus or train next to your drive, from your street. Free, from Green Streets Initiative, a Massachusetts nonprofit.'
const URL = 'https://www.gogreenstreets.org/shift/commute'

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

/** Each town's link shares its own station photo and line (gate 12-15). */
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const town = townFrom((await searchParams).town)
  const t = townOf(town)
  const image = { url: `https://www.gogreenstreets.org/images/shift-commute/share-${town === 'any' ? 'any' : town}.jpg`, width: 1200, height: 630, alt: t.alt }
  return {
    title: t.generic ? TITLE : t.headline,
    description: DESCRIPTION,
    alternates: { canonical: URL },
    openGraph: { title: t.headline, description: DESCRIPTION, url: town === 'any' ? URL : `${URL}?town=${town}`, siteName: 'Green Streets Initiative', type: 'website', images: [image] },
    twitter: { card: 'summary_large_image', title: t.headline, description: DESCRIPTION, images: [image.url] },
  }
}

export default async function Page({ searchParams }: Props) {
  const sp = await searchParams
  return <CommuteAdPage town={townFrom(sp.town)} />
}
