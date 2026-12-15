import { homeShareCard, SHARE_SIZE } from '@/lib/home/share-card'

/** The home page's share card in English; other languages use /api/og/home?lang=. */
export const runtime = 'nodejs'
export const size = SHARE_SIZE
export const contentType = 'image/png'
export const alt = 'Try a new way to get around this week: a group ride, a walk or a free bike lesson. Green Streets Initiative.'

export default function OGImage() {
  return homeShareCard('en')
}
