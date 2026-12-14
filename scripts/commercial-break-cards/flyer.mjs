// A one-page printable flyer for Commercial Break (US Letter), for community bulletin boards (Keith 2026-12-11).
// Every line is the contest page's own reader-tested wording (src/lib/site-strings/commercial-break*.ts), so the
// flyer and the page always say the same thing; change the words there, through the copy skills, never here.
// The QR code opens the contest page tagged ?from=flyer so the visits it brings can be counted.
// Usage (from the repo root): node scripts/commercial-break-cards/flyer.mjs <outdir>
// Writes commercial-break-flyer-<locale>.pdf and .png for en, es, pt-BR and zh-Hans. The PDFs are served from
// public/challenges/commercial-break/kit/ (copy them there after a change).
import { chromium } from 'playwright-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { createJiti } from 'jiti'
import QRCode from 'qrcode'

const OUT = process.argv[2]
if (!OUT) { console.error('Usage: node scripts/commercial-break-cards/flyer.mjs <outdir>'); process.exit(2) }
mkdirSync(OUT, { recursive: true })
const ROOT = new URL('../../', import.meta.url).pathname
const PUB = `${ROOT}public`
const jiti = createJiti(import.meta.url, { alias: { '@': `${ROOT}src` } })
const { breakStrings } = await jiti.import(`${ROOT}src/lib/site-strings/commercial-break.ts`)
const { translator, siteDate } = await jiti.import(`${ROOT}src/lib/site-i18n.ts`)

const PAGE = 'https://www.gogreenstreets.org/challenges/commercial-break'
const SHOWN = 'gogreenstreets.org/challenges/commercial-break'
const CLOSE = new Date(new Date('2027-01-18T04:59:00Z').getTime() - 60_000) // entries_close_at, the last minute
const HERO_CREDIT = 'Combined from photos by Hutima and Santeri Viinamäki / Wikimedia Commons, CC BY-SA 4.0'
const BARS = ['#BFBFBF', '#C4C400', '#00C0C0', '#00BF00', '#BF00BF', '#C00000', '#0000C0']
const CAST = ['#0000C0', '#131313', '#BF00BF', '#131313', '#00C0C0', '#131313', '#BFBFBF']
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')


// The QR code opens the page in the flyer's language.
const qrFor = (locale) => QRCode.toString(`${PAGE}?from=flyer${locale === 'en' ? '' : `&lang=${locale}`}`, { type: 'svg', errorCorrectionLevel: 'M', margin: 0, color: { dark: '#191A2E', light: '#FFFFFF' } })

function html(locale, qr) {
  const t = translator(breakStrings, locale)
  const date = siteDate(locale, CLOSE, { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'America/New_York' })
  const bars = (h) => `<div class="bars" style="height:${h}"><div>${BARS.map((c) => `<span style="background:${c}"></span>`).join('')}</div><div>${CAST.map((c) => `<span style="background:${c}"></span>`).join('')}</div></div>`
  return `<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><style>
@font-face { font-family: Archivo; font-weight: 400 900; font-stretch: 62% 125%; src: url(file://${PUB}/fonts/web/archivo-62-125-latin.woff2) format('woff2'); }
@font-face { font-family: Archivo; font-weight: 400 900; font-stretch: 62% 125%; src: url(file://${PUB}/fonts/web/archivo-62-125-latin-ext.woff2) format('woff2'); unicode-range: U+0100-024F, U+1E00-1EFF; }
@page { size: 8.5in 11in; margin: 0; }
* { margin: 0; box-sizing: border-box; }
html, body { width: 8.5in; height: 11in; }
body { font-family: Archivo, 'PingFang SC', sans-serif; font-stretch: 100%; color: #191A2E; background: #fff; display: flex; flex-direction: column; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.bars { display: grid; grid-template-rows: 76% 24%; flex-shrink: 0; }
.bars > div { display: grid; grid-template-columns: repeat(7, 1fr); }
.top { position: relative; background: #191A2E; color: #fff; padding: 0.3in 0.55in 0.28in; }
.title { font-weight: 900; font-stretch: 62%; text-transform: uppercase; line-height: .8; font-size: 1.28in; letter-spacing: -0.01em; }
.title .cut { display: inline-block; background: #fff; color: #191A2E; padding: .05em .08em 0; margin-top: .06em; }
.money { margin-top: 0.2in; display: flex; align-items: baseline; gap: 0.22in; }
.money b { font-weight: 900; font-stretch: 62%; font-size: 0.7in; line-height: .9; }
.money span { font-size: 18pt; line-height: 1.2; color: rgba(255,255,255,.88); }
.money span strong { color: #fff; }
/* The Green Streets Initiative wordmark as the site header sets it on white, signing off under the deadline (Keith 2026-12-11:
   our name at a size people see, picked option D of five placements; a little smaller than the first try). */
.mark { margin-top: 0.16in; padding-top: 0.12in; border-top: 2px solid rgba(25,26,46,.12); white-space: nowrap; font-family: 'Trebuchet MS', 'Lucida Grande', Verdana, sans-serif; font-size: 18pt; letter-spacing: 0.01em; color: #191A2E; }
.mark strong { color: #2D6A4F; font-weight: 700; }
.photo { flex: 1; min-height: 1.25in; position: relative; overflow: hidden; background: #222; }
.photo img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 40%; }
.credit { font-size: 7.5pt; line-height: 1.35; color: #4a4b5c; padding: 0.06in 0.55in 0; }
.body { flex-shrink: 0; padding: 0.22in 0.55in 0.2in; display: flex; flex-direction: column; }
.lede { font-size: 15pt; line-height: 1.3; font-weight: 600; text-wrap: pretty; }
.brief { margin-top: 0.14in; list-style: none; padding: 0; font-size: 13pt; line-height: 1.35; }
.brief li { display: flex; gap: 0.12in; align-items: baseline; margin-top: 0.05in; }
.brief li i { width: 0.13in; height: 0.13in; flex-shrink: 0; transform: translateY(0.01in); }
.keep { margin-top: 0.12in; font-size: 10pt; line-height: 1.4; color: #2b2c40; text-wrap: pretty; }
.enter { margin-top: 0.24in; display: flex; align-items: flex-end; justify-content: space-between; gap: 0.3in; }
.enter h2 { font-weight: 900; font-stretch: 75%; font-size: 27pt; line-height: 1; text-wrap: balance; }
.enter .url { margin-top: 0.08in; font-size: 13pt; font-weight: 700; }
.enter .runby { margin-top: 0.04in; font-size: 8.5pt; line-height: 1.35; color: #4a4b5c; max-width: 4.6in; text-wrap: balance; }
.qr { width: 1.4in; flex-shrink: 0; text-align: center; }
.qr svg { width: 1.4in; height: 1.4in; display: block; }
.qr p { margin-top: 0.06in; font-size: 11pt; font-weight: 800; }
html[lang=zh-Hans] .lede, html[lang=zh-Hans] .enter h2 { word-break: keep-all; }
</style></head><body>
${bars('0.32in')}
<div class="top">
  <div class="title">Commercial<br><span class="cut">Break</span></div>
  <div class="money"><b>$1,125</b><span><strong>${esc(t('card.total'))}</strong><br>${esc(t('card.top', { amount: '$500' }))}</span></div>
</div>
<div class="photo"><img src="file://${PUB}/challenges/commercial-break/hero-medford-tufts.jpg"></div>
<p class="credit">${esc(t('hero.photo_place'))}. ${HERO_CREDIT}</p>
<div class="body">
  <p class="lede">${esc(t('hero.lede_short'))}</p>
  <ul class="brief">
    <li><i style="background:#00BF00"></i>${esc(t('hero.brief_1'))}</li>
    <li><i style="background:#BF00BF"></i>${esc(t('hero.brief_2'))}</li>
  </ul>
  <p class="keep">${esc(t('hero.keep'))}</p>
  <div class="enter">
    <div>
      <h2>${esc(t('hero.enter_by', { date }))}</h2>
      <p class="url">${SHOWN}</p>
      <p class="mark"><strong>Green Streets</strong> Initiative</p>
      <p class="runby">${esc(t('flyer.who'))}</p>
    </div>
    <div class="qr">${qr}<p>${esc(t('dates.enter'))}</p></div>
  </div>
</div>
${bars('0.2in')}
</body></html>`
}

const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 816, height: 1056 }, deviceScaleFactor: 2 })
for (const locale of ['en', 'es', 'pt-BR', 'zh-Hans']) {
  const file = `${OUT}/flyer-${locale}.html`
  writeFileSync(file, html(locale, await qrFor(locale)))
  await page.goto(`file://${file}`)
  await page.evaluate(() => document.fonts.ready)
  // Nothing may spill past the page: the flyer must stay one sheet.
  const over = await page.evaluate(() => document.body.scrollHeight > window.innerHeight + 1)
  if (over) console.error(`${locale}: content runs past one page`)
  await page.pdf({ path: `${OUT}/commercial-break-flyer-${locale}.pdf`, width: '8.5in', height: '11in', printBackground: true, pageRanges: '1' })
  await page.screenshot({ path: `${OUT}/commercial-break-flyer-${locale}.png` })
  console.log(locale, over ? 'OVERFLOW' : 'ok')
}
await browser.close()
