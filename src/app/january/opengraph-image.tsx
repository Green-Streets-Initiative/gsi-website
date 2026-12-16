/**
 * Share card for /january: the page's question over the Davis Square photo,
 * and the first screen's sample January (Davis Square to Kendall/MIT by
 * bike; see SAMPLE in JanuaryPage.tsx). Next.js emits og:image and
 * twitter:image from this file, so page.tsx sets no openGraph.images.
 */
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import { loadGoogleFont } from '@/lib/og-fonts'

export const runtime = 'nodejs'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const alt = "What's your resolution for January? Davis Square to Kendall/MIT by bike: 21 minutes faster each way than driving in traffic"

const DEEP = '#1B4332'
const NAVY = '#191A2E'
const PALE = '#F4F8EE'

const ROWS = [
  { big: '21 minutes faster', line: 'each way than driving in traffic' },
  { big: '230 minutes a week', line: 'on a bike' },
  { big: '$24 saved', line: 'over 21 weekdays' },
]

export default async function OGImage() {
  const [photo, regular, extra] = await Promise.all([
    readFile(join(process.cwd(), 'public/images/january/davis-square-january.jpg')),
    loadGoogleFont('Overpass', 400),
    loadGoogleFont('Overpass', 800),
  ])
  const src = `data:image/jpeg;base64,${photo.toString('base64')}`

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', backgroundColor: PALE, fontFamily: 'Overpass' }}>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: 620, padding: '60px 56px 52px 64px' }}>
          <span style={{ color: NAVY, fontSize: 72, fontWeight: 800, lineHeight: 1.0, letterSpacing: -1 }}>
            What&apos;s your resolution for January?
          </span>
          <span style={{ color: '#4A4D68', fontSize: 28, lineHeight: 1.35 }}>
            Pick a goal, add your trip, see your month by T, bike or on foot.
          </span>
          <span style={{ display: 'flex', fontSize: 28, fontWeight: 800 }}>
            <span style={{ color: '#2D6A4F' }}>Green Streets</span>
            <span style={{ color: NAVY, marginLeft: 10, fontWeight: 400 }}>Initiative</span>
          </span>
        </div>
        <div style={{ display: 'flex', position: 'relative', width: 580, height: '100%' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt="" width={580} height={630} style={{ width: 580, height: 630, objectFit: 'cover' }} />
          <div
            style={{
              position: 'absolute', left: 36, right: 36, bottom: 36, display: 'flex', flexDirection: 'column',
              backgroundColor: DEEP, borderRadius: 18, padding: '26px 30px 22px',
            }}
          >
            <span style={{ color: 'white', fontSize: 30, fontWeight: 800 }}>A January on a bike</span>
            {ROWS.map((r) => (
              <div key={r.big} style={{ display: 'flex', flexDirection: 'column', marginTop: 14, paddingTop: 12, borderTop: '1px solid rgba(255,255,255,0.22)' }}>
                <span style={{ color: 'white', fontSize: 34, fontWeight: 800, lineHeight: 1.05 }}>{r.big}</span>
                <span style={{ color: 'rgba(255,255,255,0.85)', fontSize: 22, marginTop: 4 }}>{r.line}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: 'Overpass', data: regular, weight: 400, style: 'normal' },
        { name: 'Overpass', data: extra, weight: 800, style: 'normal' },
      ],
    },
  )
}
