import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { loadGoogleFont } from '@/lib/og-fonts'
import { translator, type SiteLocale } from '@/lib/site-i18n'
import { homeLineStrings } from '@/lib/site-strings/home-line'

/**
 * The home page's share card, in the visitor's language: the page's headline
 * on our deep green, four stops of the line in page order, and a credited
 * path photo. Used by /opengraph-image (English) and /api/og/home?lang=.
 */
export const SHARE_SIZE = { width: 1200, height: 630 }

const DEEP = '#1B4332'
const LIME = '#BAF14D'

/** A Google font cut to just the characters used, for Chinese (the full face is megabytes). */
async function subsetFont(family: string, weight: number, text: string): Promise<ArrayBuffer> {
  const css = await fetch(`https://fonts.googleapis.com/css?family=${family.replace(/ /g, '+')}:${weight}&text=${encodeURIComponent(text)}`).then((r) => r.text())
  const m = css.match(/src:\s*url\((https:\/\/[^)]+)\)/)
  if (!m) throw new Error(`no ${family} url`)
  return fetch(m[1]).then((r) => r.arrayBuffer())
}

export async function homeShareCard(locale: SiteLocale) {
  const t = translator(homeLineStrings, locale)
  const head = t('hl.h1')
  const stops = [t('hl.stop_week'), t('hl.stop_lessons'), t('hl.stop_plan'), t('hl.stop_trails')]
  const credit = `${t('hl.photo', { who: '4300streetcar, CC BY 4.0' })}`
  const zh = locale === 'zh-Hans'
  const all = ['Green Streets Initiative', head, ...stops, credit].join('')
  const [photo, heavy, body, cjk] = await Promise.all([
    readFile(path.join(process.cwd(), 'public/home/community-path.jpg')),
    loadGoogleFont('Overpass', 800).catch(() => null),
    readFile(path.join(process.cwd(), 'public/fonts/trebuchet-regular.ttf')).catch(() => null),
    zh ? subsetFont('Noto Sans SC', 700, all).catch(() => null) : Promise.resolve(null),
  ])
  const src = `data:image/jpeg;base64,${photo.toString('base64')}`
  const fonts = [
    ...(heavy ? [{ name: 'Overpass', data: heavy, weight: 800 as const, style: 'normal' as const }] : []),
    ...(body ? [{ name: 'Trebuchet', data: body, weight: 400 as const, style: 'normal' as const }] : []),
    ...(cjk ? [{ name: 'NotoSC', data: cjk, weight: 700 as const, style: 'normal' as const }] : []),
  ]
  const headFont = zh ? 'NotoSC' : 'Overpass'
  const bodyFont = zh ? 'NotoSC' : 'Trebuchet'
  const size = head.length > 60 ? 52 : 62

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', backgroundColor: DEEP, fontFamily: bodyFont }}>
        <div style={{ display: 'flex', flexDirection: 'column', width: 700, padding: '60px 56px 46px 64px' }}>
          <span style={{ color: LIME, fontSize: 28, fontFamily: 'Trebuchet' }}>Green Streets Initiative</span>
          <span style={{ color: '#FFFFFF', fontFamily: headFont, fontWeight: zh ? 700 : 800, fontSize: size, lineHeight: 1.06, letterSpacing: zh ? 0 : -1.5, marginTop: 18 }}>
            {head}
          </span>
          <div style={{ display: 'flex', position: 'relative', marginTop: 'auto', height: 84 }}>
            <div style={{ position: 'absolute', left: 14, right: 14, top: 12, height: 8, backgroundColor: LIME, borderRadius: 4 }} />
            {stops.map((s, i) => (
              <div key={s} style={{ display: 'flex', flexDirection: 'column', alignItems: i === 0 ? 'flex-start' : i === stops.length - 1 ? 'flex-end' : 'center', flex: 1 }}>
                <div style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: i === 0 ? LIME : DEEP, border: `6px solid ${LIME}` }} />
                <span style={{ color: '#FFFFFF', fontSize: 21, marginTop: 10 }}>{s}</span>
              </div>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', position: 'relative', width: 500, height: '100%' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} width={500} height={630} style={{ objectFit: 'cover' }} alt="" />
          <span style={{ position: 'absolute', left: 16, bottom: 16, color: '#FFFFFF', fontSize: 16, backgroundColor: 'rgba(25,26,46,0.7)', padding: '3px 10px', borderRadius: 6 }}>
            {credit}
          </span>
        </div>
      </div>
    ),
    { ...SHARE_SIZE, fonts },
  )
}
