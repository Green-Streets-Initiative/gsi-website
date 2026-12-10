import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { loadGoogleFont } from '@/lib/og-fonts'

/**
 * Share card for the home page: the page's headline, a credited path photo
 * and the green line with four of its stops, in the home page's own look.
 */
export const runtime = 'nodejs'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const alt = 'Find a group ride, walk or trail to try this week. Green Streets Initiative, Somerville.'

const INK = '#191A2E'
const FOREST = '#2D6A4F'
const LIME = '#BAF14D'

export default async function OGImage() {
  const [photo, heavy, body] = await Promise.all([
    readFile(path.join(process.cwd(), 'public/home/community-path.jpg')),
    loadGoogleFont('Overpass', 800).catch(() => null),
    readFile(path.join(process.cwd(), 'public/fonts/trebuchet-regular.ttf')).catch(() => null),
  ])
  const src = `data:image/jpeg;base64,${photo.toString('base64')}`
  const fonts = [
    ...(heavy ? [{ name: 'Overpass', data: heavy, weight: 800 as const, style: 'normal' as const }] : []),
    ...(body ? [{ name: 'Trebuchet', data: body, weight: 400 as const, style: 'normal' as const }] : []),
  ]
  const stops = ['This week', 'Bike lessons', 'Trails', 'Plan a route']

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', backgroundColor: '#FFFFFF', fontFamily: 'Trebuchet' }}>
        <div style={{ display: 'flex', flexDirection: 'column', width: 700, padding: '64px 56px 48px 64px' }}>
          <span style={{ color: FOREST, fontSize: 28, fontFamily: 'Trebuchet' }}>Green Streets Initiative</span>
          <span style={{ color: INK, fontFamily: 'Overpass', fontWeight: 800, fontSize: 66, lineHeight: 1.04, letterSpacing: -1.5, marginTop: 18 }}>
            Find a group ride, walk or trail to try this week
          </span>
          <div style={{ display: 'flex', position: 'relative', marginTop: 'auto', height: 80 }}>
            <div style={{ position: 'absolute', left: 14, right: 14, top: 12, height: 8, backgroundColor: FOREST, borderRadius: 4 }} />
            {stops.map((s, i) => (
              <div key={s} style={{ display: 'flex', flexDirection: 'column', alignItems: i === 0 ? 'flex-start' : i === stops.length - 1 ? 'flex-end' : 'center', flex: 1 }}>
                <div style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: i === 0 ? LIME : '#FFFFFF', border: `6px solid ${i === 0 ? INK : FOREST}` }} />
                <span style={{ color: INK, fontSize: 22, marginTop: 10 }}>{s}</span>
              </div>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', position: 'relative', width: 500, height: '100%' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} width={500} height={630} style={{ objectFit: 'cover' }} alt="" />
          <span style={{ position: 'absolute', left: 16, bottom: 16, color: '#FFFFFF', fontSize: 16, backgroundColor: 'rgba(25,26,46,0.7)', padding: '3px 10px', borderRadius: 6 }}>
            Photo: 4300streetcar, CC BY 4.0
          </span>
        </div>
      </div>
    ),
    { ...size, fonts },
  )
}
