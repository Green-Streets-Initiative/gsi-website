// Draws the Commercial Break share cards (square 1080², story 1080×1920) and the
// link preview (1200×630) in one language, from one HTML template, as PNGs.
// Usage (from the repo root): node scripts/commercial-break-cards/render.mjs scripts/commercial-break-cards/es.json /tmp/cards-es
// Then save each PNG as JPEG (quality ~84) in public/challenges/commercial-break/kit/<locale>/ (English: kit/ itself).
// The words in <locale>.json are the card lines of the share kit's alt text (src/lib/site-strings/share-kit*.ts):
// change both together, through the copy skills and a reader test.
// photos/ holds each judge's photo, cut from the first cards (credits are in JUDGES below).
import { chromium } from 'playwright-core'
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'

const S = JSON.parse(readFileSync(process.argv[2], 'utf8'))
const OUT = process.argv[3]
const HERE = new URL('.', import.meta.url).pathname
const PUB = new URL('../../public', import.meta.url).pathname
const URL_SHOWN = 'gogreenstreets.org/challenges/commercial-break'

const JUDGES = [
  { key: 'walkmass', name: 'Emma Itri', org: 'WalkMass', credit: 'Photo: Madeline Berry / Unsplash' },
  { key: 'smc', name: 'Pablo Torroella', org: 'Somerville Media Center', credit: 'Photo: 4300streetcar / Wikimedia Commons, CC BY 4.0' },
  { key: 'transitmatters', name: 'Chris Friend', org: 'TransitMatters', credit: 'Photo: 4300streetcar / Wikimedia Commons, CC BY 4.0' },
  // Back Bay, Orange Line: commons.wikimedia.org/wiki/File:MBTA_Orange_Line_train_at_Back_Bay_February_2025.jpg
  { key: 'adclub', name: 'Courtney Doyle', org: 'The Ad Club', credit: 'Photo: 4300streetcar / Wikimedia Commons, CC BY 4.0' },
]
const HERO = `file://${PUB}/challenges/commercial-break/hero-medford-tufts.jpg`
const HERO_CREDIT = 'Photos: Hutima and Santeri Viinamäki / Wikimedia Commons, CC BY-SA 4.0'

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')

const css = `
@font-face { font-family: Overpass; font-weight: 600 800; src: url(file://${PUB}/fonts/web/overpass-600-800-latin.woff2) format('woff2'); }
@font-face { font-family: Overpass; font-weight: 600 800; src: url(file://${PUB}/fonts/web/overpass-600-800-latin-ext.woff2) format('woff2'); unicode-range: U+0100-024F, U+1E00-1EFF; }
@font-face { font-family: Treb; font-weight: 400; src: url(file://${PUB}/fonts/trebuchet-regular.ttf); }
@font-face { font-family: Treb; font-weight: 700; src: url(file://${PUB}/fonts/trebuchet-bold.ttf); }
* { margin: 0; box-sizing: border-box; }
body { background: #F5F8EF; color: #191A2E; font-family: Treb, 'PingFang SC', sans-serif; -webkit-font-smoothing: antialiased; }
.card { position: relative; overflow: hidden; background: #F5F8EF; }
.photo { position: absolute; left: 0; top: 0; width: 100%; object-fit: cover; }
.box { position: absolute; background: #2E6E50; color: #fff; border-radius: 24px; box-shadow: 0 14px 30px rgba(25,26,46,.18); }
.head { font-family: Overpass, 'PingFang SC', sans-serif; font-weight: 800; letter-spacing: -0.01em; line-height: 1.05; text-wrap: balance; white-space: pre-line; }
html[lang=zh-Hans] .head { word-break: keep-all; }
.who { display: flex; align-items: flex-end; justify-content: space-between; gap: 24px; }
.name { font-family: Overpass, 'PingFang SC', sans-serif; font-weight: 700; }
.org { font-weight: 700; opacity: .9; }
.chip { background: #fff; border-radius: 16px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.chip img { display: block; max-width: 100%; max-height: 100%; }
.sub { position: absolute; font-size: 38px; line-height: 1.3; text-wrap: pretty; }
.foot { position: absolute; border-top: 3px solid #191A2E; display: flex; flex-wrap: wrap; column-gap: 24px; row-gap: 6px; justify-content: space-between; align-items: baseline; }
.mark { font-family: Treb; color: #191A2E; white-space: nowrap; }
.mark b { color: #2E6E50; }
.url { color: #4A4B63; white-space: nowrap; }
.credit { position: absolute; color: #4A4B63; }
`

function card({ w, h, photo, photoH, photoPos = 'center', boxTop, head, headSize, who, sub, credit, subSize = 38, footY, urlSize = 22, markSize = 34, pad = 104 }) {
  return `<div class="card" style="width:${w}px;height:${h}px">
  <img class="photo" src="${photo}" style="height:${photoH}px;object-position:${photoPos}">
  <div class="box" style="left:${pad}px;right:${pad}px;top:${boxTop}px;padding:40px 44px 42px">
    <div class="head" style="font-size:${headSize}px">${esc(head)}</div>
    ${who ? `<div class="who" style="margin-top:22px"><div><div class="name" style="font-size:40px">${esc(who.name)}</div><div class="org" style="font-size:28px;margin-top:6px">${esc(who.org)}</div></div><div class="chip" style="width:250px;height:100px;padding:14px 18px"><img src="file://${PUB}/challenges/commercial-break/logo-${who.key}.png"></div></div>` : ''}
  </div>
  <div class="sub" data-sub style="left:${pad}px;right:${pad}px;font-size:${subSize}px">${esc(sub)}</div>
  <div class="credit" data-credit style="left:${pad}px;right:${pad}px;font-size:19px">${esc(credit)}</div>
  <div class="foot" style="left:${pad}px;right:${pad}px;top:${footY}px;padding-top:26px">
    <span class="mark" style="font-size:${markSize}px"><b>Green Streets</b> Initiative</span><span class="url" style="font-size:${urlSize}px">${URL_SHOWN}</span>
  </div>
</div>`
}

// Places the line under the box, then the credit, after the box has its real height.
const settle = () => {
  const box = document.querySelector('.box'), head = document.querySelector('.head'), sub = document.querySelector('[data-sub]'), cr = document.querySelector('[data-credit]')
  const foot = document.querySelector('.foot')
  const place = () => {
    const top = box.offsetTop + box.offsetHeight + 34
    sub.style.top = top + 'px'
    cr.style.top = top + sub.offsetHeight + 22 + 'px'
    return cr.offsetTop + cr.offsetHeight
  }
  // Longer languages: shrink the headline and the line under it a step at a time until they clear the footer.
  let bottom = place(), steps = 0
  while (bottom > foot.offsetTop - 16 && steps < 20) {
    head.style.fontSize = parseFloat(getComputedStyle(head).fontSize) * 0.96 + 'px'
    sub.style.fontSize = parseFloat(getComputedStyle(sub).fontSize) * 0.97 + 'px'
    bottom = place(); steps++
  }
  return { bottom, foot: foot.offsetTop, steps }
}

const b = await chromium.launch({ channel: 'chrome', headless: true })
const p = await b.newPage({ deviceScaleFactor: 1 })
mkdirSync(OUT, { recursive: true })

async function shoot(name, w, h, html) {
  await p.setViewportSize({ width: w, height: h })
  const page = `${OUT}/.card.html`
  writeFileSync(page, `<!doctype html><html lang="${S.lang}"><head><meta charset="utf-8"><style>${css}</style></head><body>${html}</body></html>`)
  await p.goto(`file://${page}`, { waitUntil: 'load' })
  await p.evaluate(() => document.fonts.ready)
  const m = await p.evaluate(settle)
  if (m.bottom > m.foot - 12) console.warn(`${name}: text runs into the footer (${m.bottom} > ${m.foot})`)
  await p.screenshot({ path: `${OUT}/${name}.png` })
}

const SQ = { w: 1080, h: 1080, photoH: 560, boxTop: 452, footY: 964 }
const ST = { w: 1080, h: 1920, photoH: 1180, boxTop: 1010, footY: 1790 }

await shoot('contest-square', 1080, 1080, card({ ...SQ, photo: HERO, photoPos: '50% 64%', head: S.contest_head, headSize: S.contest_head_sq ?? 58, sub: S.contest_sub, subSize: 33, credit: HERO_CREDIT }))
await shoot('contest-story', 1080, 1920, card({ ...ST, photoH: 1040, boxTop: 860, photo: HERO, photoPos: '50% 62%', head: S.contest_head, headSize: S.contest_head_st ?? 84, sub: S.contest_sub, subSize: 46, credit: HERO_CREDIT }))
for (const j of JUDGES.filter((x) => !process.env.ONLY || x.key === process.env.ONLY)) {
  const who = { key: j.key, name: j.name, org: j.org }
  await shoot(`judge-${j.key}-square`, 1080, 1080, card({ ...SQ, photo: `file://${HERE}photos/${j.key}-square.jpg`, head: S.judge_head, headSize: S.judge_head_sq ?? 60, who, sub: S.judge_sub, subSize: 35, credit: j.credit }))
  await shoot(`judge-${j.key}-story`, 1080, 1920, card({ ...ST, photo: `file://${HERE}photos/${j.key}-story.jpg`, head: S.judge_head, headSize: S.judge_head_st ?? 84, who, sub: S.judge_sub, subSize: 46, credit: j.credit }))
}
await shoot('link-preview', 1200, 630, `<div class="card" style="width:1200px;height:630px">
  <img class="photo" src="${HERO}" style="width:470px;height:630px;object-position:50% 70%">
  <div class="box" style="left:420px;right:56px;top:56px;padding:34px 38px 36px"><div class="head" style="font-size:${S.contest_head_og ?? 48}px">${esc(S.contest_head)}</div></div>
  <div class="sub" data-sub style="left:476px;right:56px;font-size:26px">${esc(S.contest_sub)}</div>
  <div class="credit" data-credit style="left:476px;right:56px;font-size:15px"></div>
  <div class="foot" style="left:476px;right:56px;top:560px;padding-top:16px"><span class="mark" style="font-size:28px"><b>Green Streets</b> Initiative</span></div>
</div>`)
await b.close()
