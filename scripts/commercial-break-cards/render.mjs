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
  { key: 'walkmass', name: 'Emma Itri', org: 'WalkMass', credit: 'Photo by Madeline Berry on Unsplash' },
  { key: 'smc', name: 'Pablo Torroella', org: 'Somerville Media Center', credit: 'Photo: 4300streetcar / Wikimedia Commons, CC BY 4.0' },
  { key: 'transitmatters', name: 'Chris Friend', org: 'TransitMatters', credit: 'Photo: 4300streetcar / Wikimedia Commons, CC BY 4.0' },
  // Back Bay, Orange Line: commons.wikimedia.org/wiki/File:MBTA_Orange_Line_train_at_Back_Bay_February_2025.jpg
  { key: 'adclub', name: 'Courtney Doyle', org: 'The Ad Club', credit: 'Photo: 4300streetcar / Wikimedia Commons, CC BY 4.0' },
  // Green Streets' own judges (Keith 2026-12-09): Norwottuck Rail Trail bridge, commons.wikimedia.org/wiki/File:Norwottuck_Rail_Trail_Bridge,_Northampton_MA.jpg
  { key: 'janie', name: 'Janie Katz-Christy', org: 'Green Streets Initiative', logo: 'gsi', credit: 'Photo: John Phelan / Wikimedia Commons, CC BY 3.0' },
  // Salem, unsplash.com/photos/people-walking-in-front-of-a-red-brick-building-FZn37u-nnsI
  { key: 'sophie', name: 'Sophie Schmitt', org: 'Green Streets Initiative', logo: 'gsi', credit: 'Photo by Chloë Forbes-Kindlen on Unsplash' },
  // Midnight Marathon bike ride, Hopkinton, commons.wikimedia.org/wiki/File:Bicyclists_at_Boston_Marathon_start_line_for_%22Midnight_Marathon%22_bike_ride_2025_1.jpg
  { key: 'bcu', name: 'Tiffany Cogell', org: 'Boston Cyclists Union', credit: 'Photo: 4300streetcar / Wikimedia Commons, CC BY 4.0' },
]
const HERO = `file://${PUB}/challenges/commercial-break/hero-medford-tufts.jpg`
// Unsplash credits read "Photo by <name> on Unsplash" (Unsplash's guideline). The hero is two CC BY-SA 4.0 photos
// combined, so its credit says so wherever the picture goes, the link preview included (gate 2026-12-10-photo-credits).
const HERO_CREDIT = 'Combined from photos by Hutima and Santeri Viinamäki / Wikimedia Commons, CC BY-SA 4.0'

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')

// Commercial Break's own look (Keith 2026-12-09): the studio dark, Archivo from extra-condensed black for the
// contest's name to normal width for reading, the broadcast test card's colours, square corners. Text sits on
// solid colour, never on the photo.
const BARS = ['#BFBFBF', '#C4C400', '#00C0C0', '#00BF00', '#BF00BF', '#C00000', '#0000C0']
const CAST = ['#0000C0', '#131313', '#BF00BF', '#131313', '#00C0C0', '#131313', '#BFBFBF']
const css = `
@font-face { font-family: Archivo; font-weight: 400 900; font-stretch: 62% 125%; src: url(file://${PUB}/fonts/web/archivo-62-125-latin.woff2) format('woff2'); }
@font-face { font-family: Archivo; font-weight: 400 900; font-stretch: 62% 125%; src: url(file://${PUB}/fonts/web/archivo-62-125-latin-ext.woff2) format('woff2'); unicode-range: U+0100-024F, U+1E00-1EFF; }
* { margin: 0; box-sizing: border-box; }
body { background: #191A2E; color: #fff; font-family: Archivo, 'PingFang SC', sans-serif; font-stretch: 100%; -webkit-font-smoothing: antialiased; }
.card { position: relative; overflow: hidden; background: #191A2E; display: flex; }
.shot { position: relative; overflow: hidden; flex-shrink: 0; background: #222; }
.shot img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.credit { position: absolute; left: 0; bottom: 0; background: #191A2E; color: rgba(255,255,255,.8); }
.bars { display: grid; grid-template-columns: repeat(7, 1fr); flex-shrink: 0; }
.bars span { display: block; }
.panel { flex: 1; display: flex; flex-direction: column; min-height: 0; min-width: 0; overflow: hidden; }
.title { display: inline-block; align-self: flex-start; font-weight: 900; font-stretch: 62%; text-transform: uppercase; letter-spacing: -0.01em; line-height: .8; white-space: nowrap; }
.title span { display: inline-block; padding: .05em .1em 0 0; }
.title .cut { background: #fff; color: #191A2E; padding: .05em .08em 0; }
.head { font-weight: 800; font-stretch: 75%; line-height: 1.02; text-wrap: balance; }
html[lang=zh-Hans] .head { word-break: keep-all; font-stretch: 100%; }
.sub { color: rgba(255,255,255,.82); line-height: 1.32; text-wrap: pretty; margin-bottom: 20px; }
.who { display: flex; align-items: center; justify-content: space-between; gap: 24px; }
.name { font-weight: 800; font-stretch: 87%; }
.org { color: rgba(255,255,255,.82); }
.chip { background: #fff; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.chip img { display: block; max-width: 100%; max-height: 100%; }
.foot { margin-top: auto; border-top: 2px solid rgba(255,255,255,.3); display: flex; flex-wrap: wrap; column-gap: 24px; row-gap: 6px; justify-content: space-between; align-items: baseline; }
.mark { color: #fff; white-space: nowrap; font-weight: 700; }
.mark b { color: #7FD1A4; font-weight: 700; }
.url { color: rgba(255,255,255,.75); white-space: nowrap; }
`

const bars = (h) => `<div class="bars" style="height:${h}px">${BARS.map((c) => `<span style="background:${c}"></span>`).join('')}</div>
<div class="bars" style="height:${Math.round(h / 3)}px">${CAST.map((c) => `<span style="background:${c}"></span>`).join('')}</div>`
const title = `<div class="title" data-title><span>Commercial</span><br><span class="cut">Break</span></div>`

// Square and story: the photo, the test card, then the panel with the contest's name, the line, the maker or judge, the words.
function card({ w, h, photo, photoH, photoPos = 'center', head, headSize, who, sub, credit, subSize = 38, pad = 72, barH = 30, urlSize = 22, markSize = 30 }) {
  return `<div class="card" style="width:${w}px;height:${h}px;flex-direction:column">
  <div class="shot" style="height:${photoH}px"><img src="${photo}" style="object-position:${photoPos}"><div class="credit" style="font-size:18px;padding:8px 14px">${esc(credit)}</div></div>
  ${bars(barH)}
  <div class="panel" data-panel style="padding:${Math.round(pad * 0.75)}px ${pad}px ${Math.round(pad * 0.6)}px">
    ${title}
    <div class="head" data-head style="font-size:${headSize}px;margin-top:${Math.round(pad * 0.45)}px">${esc(head)}</div>
    ${who ? `<div class="who" style="margin-top:${Math.round(pad * 0.35)}px"><div><div class="name" style="font-size:${Math.round(headSize * 0.62)}px">${esc(who.name)}</div><div class="org" style="font-size:${Math.round(headSize * 0.42)}px;margin-top:4px">${esc(who.org)}</div></div><div class="chip" style="width:240px;height:96px;padding:14px 18px"><img src="file://${PUB}/challenges/commercial-break/logo-${who.logo ?? who.key}.png"></div></div>` : ''}
    <div class="sub" data-sub style="font-size:${subSize}px;margin-top:${Math.round(pad * 0.3)}px">${esc(sub)}</div>
    <div class="foot" style="margin-top:auto;padding-top:${Math.round(pad * 0.3)}px"><span class="mark" style="font-size:${markSize}px"><b>Green Streets</b> Initiative</span><span class="url" style="font-size:${urlSize}px">${URL_SHOWN}</span></div>
  </div>
</div>`
}

// The contest's name fills the panel's width; then the line and the words shrink a step at a time until the panel holds them.
const settle = () => {
  const panel = document.querySelector('[data-panel]'), t = document.querySelector('[data-title]')
  const head = document.querySelector('[data-head]'), sub = document.querySelector('[data-sub]')
  const cs = getComputedStyle(panel)
  const width = panel.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
  t.style.fontSize = '100px'
  t.style.fontSize = 100 * width / t.offsetWidth + 'px'
  let steps = 0
  const over = () => panel.scrollHeight > panel.clientHeight + 1
  while (over() && steps < 30) {
    head.style.fontSize = parseFloat(getComputedStyle(head).fontSize) * 0.96 + 'px'
    sub.style.fontSize = parseFloat(getComputedStyle(sub).fontSize) * 0.97 + 'px'
    if (steps > 4) t.style.fontSize = parseFloat(getComputedStyle(t).fontSize) * 0.96 + 'px'
    steps++
  }
  return { bottom: over() ? 1 : 0, foot: 0, steps }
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
  if (m.bottom) console.warn(`${name}: the words still don't fit (${m.steps} steps)`)
  await p.screenshot({ path: `${OUT}/${name}.png` })
}

const SQ = { w: 1080, h: 1080, photoH: 340, barH: 24, pad: 64 }
const ST = { w: 1080, h: 1920, photoH: 920, barH: 40, pad: 84 }

await shoot('contest-square', 1080, 1080, card({ ...SQ, photo: HERO, photoPos: '50% 64%', head: S.contest_head, headSize: S.contest_head_sq ?? 54, sub: S.contest_sub, subSize: 30, credit: HERO_CREDIT }))
await shoot('contest-story', 1080, 1920, card({ ...ST, photo: HERO, photoPos: '50% 62%', head: S.contest_head, headSize: S.contest_head_st ?? 76, sub: S.contest_sub, subSize: 42, credit: HERO_CREDIT, markSize: 36, urlSize: 26 }))
for (const j of JUDGES.filter((x) => !process.env.ONLY || x.key === process.env.ONLY)) {
  const who = { key: j.key, name: j.name, org: j.org, logo: j.logo }
  await shoot(`judge-${j.key}-square`, 1080, 1080, card({ ...SQ, photoH: 300, photo: `file://${HERE}photos/${j.key}-square.jpg`, head: S.judge_head, headSize: S.judge_head_sq ?? 58, who, sub: S.judge_sub, subSize: 30, credit: j.credit }))
  await shoot(`judge-${j.key}-story`, 1080, 1920, card({ ...ST, photoH: 860, photo: `file://${HERE}photos/${j.key}-story.jpg`, head: S.judge_head, headSize: S.judge_head_st ?? 80, who, sub: S.judge_sub, subSize: 42, credit: j.credit, markSize: 36, urlSize: 26 }))
}
await shoot('link-preview', 1200, 630, `<div class="card" style="width:1200px;height:630px;flex-direction:row">
  <div class="shot" style="width:430px;height:630px"><img src="${HERO}" style="object-position:50% 70%"><div class="credit" style="font-size:13px;line-height:1.3;padding:6px 10px;right:0">${esc(HERO_CREDIT)}</div></div>
  <div style="display:flex;flex-direction:column;width:22px"><div style="flex:1;display:grid;grid-template-rows:repeat(7,1fr)">${BARS.map((c) => `<span style="background:${c}"></span>`).join('')}</div></div>
  <div class="panel" data-panel style="padding:44px 52px 34px">
    ${title}
    <div class="head" data-head style="font-size:${S.contest_head_og ?? 40}px;margin-top:24px">${esc(S.contest_head)}</div>
    <div class="sub" data-sub style="font-size:22px;margin-top:14px">${esc(S.contest_sub)}</div>
    <div class="foot" style="padding-top:14px"><span class="mark" style="font-size:24px"><b>Green Streets</b> Initiative</span></div>
  </div>
</div>`)
await b.close()
