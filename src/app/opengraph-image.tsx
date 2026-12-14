import { homeShareCard, SHARE_SIZE } from '@/lib/home/share-card'

/** The home page's share card in English; other languages use /api/og/home?lang=. */
export const runtime = 'nodejs'
export const size = SHARE_SIZE
export const contentType = 'image/png'
export const alt = 'Find a group ride, walk or trail to try this week. Green Streets Initiative, Somerville.'

export default function OGImage() {
  return homeShareCard('en')
}
