import type { ReactNode } from 'react'
import Link from 'next/link'
import { Check, X } from '@phosphor-icons/react'
import { FormatIcon } from './FormatIcon'
import PhotoCredit, { TAPPABLE_CREDIT_LINK } from '@/components/PhotoCredit'
import type { SiteLocale, T } from '@/lib/site-i18n'
import type { BreakKey } from '@/lib/site-strings/commercial-break'
import { CONTAINER, H3, StreetSection } from './street'
import { fullDay, longDay, type ChallengeResponse, type ChallengeView } from '../_lib/api'
import type { BreakShop } from '../_lib/break-shops'
import {
  CATEGORY_PHOTOS, FEED_PHOTO, HERO_PHOTO, JUDGE_META, dayRange, lastMinute, runEnd, type Photo,
} from '../_lib/break'

/*
 * The Commercial Break page's own sections (redesign 2026-12-08): a photo
 * first screen, a photo card per category, a prize board, a drawing of a
 * winning ad in a feed, the dates as a line of stops, the judges beside their
 * scorecard, and the rules as a checklist. Each section is laid out
 * differently on purpose (design system: no more than two sections in a row
 * with the same layout).
 */

type Tb = T<BreakKey>

/** Lands a section under the site header and this page's own row of links. */
const ANCHOR = 'scroll-mt-[112px]'
const H2 = 'text-balance font-headline text-[clamp(2rem,4.4vw,3.25rem)] font-extrabold leading-[1.02] tracking-[-0.02em] text-navy'
const BODY = 'text-pretty text-[1.0625rem] leading-[1.6] text-navy'
// One line height for the whole block, tall enough for the 26px tap-size links, so lines stay evenly spaced.
const CREDIT = 'text-pretty text-[0.8125rem] leading-[1.625rem] text-ink-soft'

function Credit({ photo, t }: { photo: Pick<Photo, 'credit' | 'creditUrl' | 'credit2' | 'creditUrl2'> & { place?: BreakKey }; t: Tb }) {
  return (
    <p className={CREDIT}>
      {photo.place && <>{t(photo.place)}. </>}
      <PhotoCredit text={photo.credit} url={photo.creditUrl} linkClassName={TAPPABLE_CREDIT_LINK} />
      {photo.credit2 && <>, <PhotoCredit text={photo.credit2} url={photo.creditUrl2 ?? null} linkClassName={TAPPABLE_CREDIT_LINK} /></>}
    </p>
  )
}

// ---------------------------------------------------------------------------
// First screen
// ---------------------------------------------------------------------------

/** The contest's own button: square, white on the studio dark, with the camera's red recording light (Keith 2026-12-09, "its own look"). */
export const BREAK_BTN = 'cb-btn inline-flex min-h-[56px] items-center justify-center gap-3 bg-white px-7 text-[1.125rem] leading-tight text-navy transition-colors hover:bg-[#E8E6DF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white'
export function RecDot() {
  return <span aria-hidden className="cb-round size-[11px] shrink-0 rounded-full bg-[#E0332B] shadow-[0_0_0_4px_rgba(224,51,43,0.18)]" />
}

/** The seven bars of a broadcast test card, then its castellation row. */
/** Outside sites open in a new tab; our own pages don't. */
const ext = (url: string) => (url.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})

const BAR_COLORS = ['#BFBFBF', '#C4C400', '#00C0C0', '#00BF00', '#BF00BF', '#C00000', '#0000C0']
const CAST_COLORS = ['#0000C0', '#131313', '#BF00BF', '#131313', '#00C0C0', '#131313', '#BFBFBF']

/*
 * Commercial Break's first screen in its own look (Keith 2026-12-09): the studio dark, the name set huge in
 * Archivo with BREAK cut out of a white block, the photo bleeding off the right edge, a square white button,
 * and a test card below carrying the prize money. Text sits on solid colour, never on the photo.
 */
export function BreakHero({ c, t, locale, cta, when, rulesHref }: { c: ChallengeView; t: Tb; locale: SiteLocale; cta: ReactNode; when: string | null; rulesHref: string }) {
  const early = c.phase === 'soon' || c.phase === 'open'
  // While entries are open the date is spelled out (Keith 2026-12-09: "Enter by Sunday, January 17").
  const line = c.phase === 'open' ? t('hero.enter_by', { date: longDay(lastMinute(c.entries_close_at).toISOString(), locale) }) : when
  const [first, ...rest] = c.title.split(' ')
  const grand = c.prizes.find((p) => p.key === 'grand')
  return (
    <section className="cb bg-navy pt-[60px] text-white">
      <div className="grid md:h-[calc(100svh-168px)] md:min-h-[600px] md:grid-cols-[1fr_44%]">
        <div className="relative z-[2] flex min-w-0 flex-col justify-between px-4 pb-7 pt-5 md:pb-9 md:pl-8 md:pr-0 md:pt-8 lg:pl-10">
          {/* Display type keeps its size when a phone is set to large text; the body still scales. */}
          <h1 lang="en" className="cb-d text-[17.4vw] leading-[0.8] [-webkit-text-size-adjust:none] [text-size-adjust:none] md:mr-[-34%] md:text-[clamp(5.25rem,15.2vw,15.625rem)]">
            <span className="inline-block bg-navy pr-[0.1em] pt-[0.04em]">{first}</span>{' '}<br aria-hidden />
            <span className="-ml-[0.04em] inline-block bg-white px-[0.08em] pt-[0.04em] text-navy">{rest.join(' ')}</span>
          </h1>
          <div className="mt-6 md:mt-10">
            {/* Once entries close, the first paragraph says where the contest is: judging, the vote, the winners (gate review 16). */}
            <p className="max-w-[540px] text-pretty text-[1.125rem] leading-[1.5] text-white/80 md:text-[1.25rem]">{t(early ? 'hero.lede_short' : c.phase === 'voting' ? 'hero.lede_vote' : c.phase === 'results' ? 'hero.lede_results' : 'hero.lede_judging')}</p>
            {/* BreakClient watches this row: the Enter button follows the reader once it has scrolled away. */}
            <div id="hero-cta" className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4 max-md:[&>a]:w-full">
              {cta}
              {(line || early) && (
                <div className="text-[1rem] leading-[1.4]">
                  {line && <p className="font-semibold text-white">{line}</p>}
                  {early && <p className="text-white/80">{t('hero.open_to')} <Link href={rulesHref} className="text-white underline decoration-white/50 underline-offset-[3px] hover:decoration-white">{t('hero.rules_link')}</Link></p>}
                </div>
              )}
            </div>
            <p className="mt-6 max-w-[540px] text-pretty text-[0.9375rem] leading-[1.5] text-white/75">{t('hero.runby')}</p>
          </div>
        </div>
        <figure className="flex flex-col bg-navy">
          {/* A phone held up on the Medford/Tufts platform, showing colour bars: the ad you make, where people will see it. */}
          <div className="relative h-[280px] overflow-hidden bg-[#222] md:h-auto md:flex-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={HERO_PHOTO.src} width={HERO_PHOTO.width} height={HERO_PHOTO.height} alt={t(HERO_PHOTO.alt)}
              fetchPriority="high" className="absolute inset-0 h-full w-full object-cover object-[50%_58%]" />
          </div>
          {/* Its credit right under it (house rule: credit every photo next to it; Keith 2026-12-10). */}
          <figcaption className="px-4 py-2 md:px-5">
            <HeroCredit t={t} className="text-pretty text-[0.8125rem] leading-[1.625rem] text-white/80" />
          </figcaption>
        </figure>
      </div>
      {/* The test card, with the prize money in its black box. */}
      <div className="relative h-[128px] md:h-[108px]">
        <div aria-hidden className="grid h-[76%] grid-cols-7">{BAR_COLORS.map((b) => <span key={b} style={{ background: b }} />)}</div>
        <div aria-hidden className="grid h-[24%] grid-cols-7">{CAST_COLORS.map((b, i) => <span key={i} style={{ background: b }} />)}</div>
        <p className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 whitespace-nowrap bg-navy px-5 py-2.5 text-center md:flex-row md:gap-5 md:px-7 md:py-3 md:text-left">
          <span className="cb-d text-[2.75rem] leading-[0.9] md:text-[3.25rem]">{c.total_prizes}</span>
          <span className="text-[0.9375rem] leading-[1.3] text-white/80 md:text-[1rem]"><b className="font-semibold text-white">{t('card.total')}</b><br />{grand && t('card.top', { amount: grand.amount })}</span>
        </p>
      </div>
    </section>
  )
}

/** The row of links that stays under the site header. */
export function PageNav({ t, cta }: { t: Tb; cta?: ReactNode }) {
  const links: [string, BreakKey][] = [
    ['#prizes', 'nav.prizes'], ['#for', 'nav.for'], ['#dates', 'nav.dates'], ['#judges', 'nav.judges'], ['#allowed', 'nav.allowed'], ['#faq', 'nav.faq'],
  ]
  return (
    <nav aria-label={t('nav.aria')} className="cb sticky top-[60px] z-40 border-b border-white/[0.14] bg-navy">
      <div className={`${CONTAINER} flex items-center gap-4`}>
        {/* On a phone the row runs off the right edge; the fade there says it slides. */}
        <ul className="-mx-3 flex min-w-0 flex-1 gap-1 overflow-x-auto whitespace-nowrap py-1 [scrollbar-width:none] max-md:pr-10 max-md:[mask-image:linear-gradient(to_right,#000_calc(100%-48px),transparent)] [&::-webkit-scrollbar]:hidden">
          {links.map(([href, key]) => (
            <li key={href}>
              <a href={href} className="inline-flex min-h-[44px] items-center px-3 text-[0.9375rem] font-semibold text-white/85 hover:bg-white/[0.08] hover:text-white">{t(key)}</a>
            </li>
          ))}
        </ul>
        {/* Wide screens: the Enter button rides in this row once the first screen's own has scrolled away (phones get the bar at the foot). */}
        {cta && <div className="hidden shrink-0 md:block">{cta}</div>}
      </div>
    </nav>
  )
}

// ---------------------------------------------------------------------------
// What your ad is for
// ---------------------------------------------------------------------------

/** The still-ad prize, where the contest takes still ads (Keith 2026-12-08). */
const stillPrizeOf = (c: ChallengeView) => (c.takes_stills ? c.prizes.find((p) => p.category === 'still') : undefined)

export function ForSection({ c, t }: { c: ChallengeView; t: Tb }) {
  const stillPrize = stillPrizeOf(c)
  return (
    <StreetSection id="for" tone="white" roomy className={ANCHOR}>
      <div className="grid gap-x-12 gap-y-5 lg:grid-cols-[5fr_7fr]">
        <h2 className={H2}>{t('for.title')}</h2>
        <div className={`space-y-4 ${BODY}`}>
          <p>{t('for.p1')}</p>
          {stillPrize && <p>{t('for.still', { still: stillPrize.amount })}</p>}
          <p>{t('for.p2')}{stillPrize && <> {t('for.credit_still')}</>}</p>
        </div>
      </div>
      <ul className="mt-10 grid gap-x-6 gap-y-8 md:grid-cols-3">
        {c.categories.map((k) => {
          const photo = CATEGORY_PHOTOS[k.key]
          if (!photo) return null
          return (
            <li key={k.key}>
              <figure>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo.src} width={photo.width} height={photo.height} alt={t(photo.alt)} loading="lazy"
                  className={`aspect-[3/2] w-full rounded-[20px] object-cover md:aspect-square ${photo.crop ?? ''}`} />
                <figcaption className="mt-4">
                  <h3 className={H3}>{t(photo.name)}</h3>
                  <div className="mt-1"><Credit photo={photo} t={t} /></div>
                </figcaption>
              </figure>
            </li>
          )
        })}
      </ul>
    </StreetSection>
  )
}

// ---------------------------------------------------------------------------
// Prizes
// ---------------------------------------------------------------------------

/** A prize's name in the page's language; one the page doesn't know keeps the name on the challenge row. */
const PRIZE_NAMES: Record<string, BreakKey> = {
  grand: 'prize.grand', walking: 'prize.walking', biking: 'prize.biking', transit: 'prize.transit', peoples_choice: 'prize.peoples_choice', still: 'prize.still',
}
const prizeName = (t: Tb, p: { key: string; label: string }) => (PRIZE_NAMES[p.key] ? t(PRIZE_NAMES[p.key]) : p.label)

/** TV colour bars, the picture on the top prize's row: the ad that doesn't exist yet. */
function Bars() {
  return (
    <span aria-hidden className="block h-full w-full bg-[linear-gradient(90deg,#c0c0c0_0_14.3%,#c0c000_0_28.6%,#00c0c0_0_42.9%,#00c000_0_57.1%,#c000c0_0_71.4%,#c00000_0_85.7%,#0000c0_0)]" />
  )
}

/** A row's picture: the category's own photo, the feed still for image ads, colour bars for the top prize, a dark tile for the vote. */
function LogPic({ p, t }: { p: { key: string; category: string | null }; t: Tb }) {
  const photo = p.category === 'still' ? FEED_PHOTO : p.category ? CATEGORY_PHOTOS[p.category] : undefined
  return (
    <span className="block h-[84px] w-[84px] shrink-0 overflow-hidden md:h-[88px] md:w-[132px]">
      {p.key === 'grand' ? <Bars /> : p.key === 'peoples_choice' ? (
        <span className="cb-d flex h-full w-full items-center justify-center bg-navy px-1 text-center text-[20px] leading-[0.9] text-white [-webkit-text-size-adjust:none] [text-size-adjust:none] md:text-[22px]">{t('log.vote_tile')}</span>
      ) : photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo.src} width={photo.width} height={photo.height} alt="" loading="lazy" className={`h-full w-full object-cover ${'crop' in photo ? photo.crop ?? '' : ''}`} />
      ) : null}
    </span>
  )
}

/*
 * The prizes as a TV rundown for Super Bowl week, in the contest's own look (Keith 2026-12-09): one row per
 * winning ad, marked with a colour from the test card, with its picture, who picks it, its length and its
 * gift card; the top prize's amount in the recording-light red.
 */
export function PrizesSection({ c, t, locale, shops = [] }: { c: ChallengeView; t: Tb; locale: SiteLocale; shops?: BreakShop[] }) {
  // The top prize first, the image ad last, as the rundown lists them.
  const rank = (k: string) => (k === 'grand' ? 0 : k === 'peoples_choice' ? 4 : k === 'still' ? 5 : 1)
  const rows = [...c.prizes].sort((a, b) => rank(a.key) - rank(b.key))
  const vote = dayRange(t, c.judging_close_at, lastMinute(c.voting_close_at), locale)
  const len = t('log.len_video', { min: c.min_seconds ?? 30, max: c.max_seconds ?? 60 })
  // People's Choice takes videos and image ads alike (Keith 2026-12-09), so it says both.
  const format = (p: { key: string; category?: string | null }) =>
    p.category === 'still' ? t('log.len_still') : p.key === 'peoples_choice' && c.takes_stills ? t('log.len_any') : len
  const who = (k: string) => (k === 'grand' ? t('log.who_grand') : k === 'peoples_choice' ? t('log.who_vote', { range: vote }) : t('log.who_judges'))
  return (
    <>
    <section id="prizes" className={`cb bg-[#F3F1EA] text-navy ${ANCHOR}`}>
      <div className={`${CONTAINER} pb-4 pt-14 md:pb-6 md:pt-24`}>
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4 border-b-[3px] border-navy pb-5">
          <h2 className="cb-d max-w-[20ch] text-balance text-[clamp(2.75rem,5.4vw,5rem)] leading-[0.86]">{t('log.title')}</h2>
          <p className="max-w-[360px] text-pretty text-[1.0625rem] leading-[1.45]">{t('log.where', { range: dayRange(t, c.results_at, runEnd(c.results_at), locale) })}</p>
        </div>
        <ol>
          {rows.map((p, i) => {
            const top = p.key === 'grand'
            return (
              // Phone: the amount sits under the name, so the row holds at double-size text (gate review 12).
              <li key={p.key} className="flex flex-wrap items-center gap-x-3.5 gap-y-3 border-b border-navy/[0.18] py-4 md:grid md:grid-cols-[10px_132px_minmax(0,1fr)_auto] md:gap-x-6">
                <span aria-hidden className="h-[84px] w-2 shrink-0 md:h-auto md:w-auto md:self-stretch" style={{ background: BAR_COLORS[i % BAR_COLORS.length] }} />
                <LogPic p={p} t={t} />
                {/* With large text the name drops under the picture instead of squeezing beside it. */}
                <div className="min-w-[9rem] flex-1 md:min-w-0">
                  <h3 className={`cb-c hyphens-auto leading-[1.02] [overflow-wrap:anywhere] ${top ? 'text-[1.5rem] md:text-[2.375rem]' : 'text-[1.375rem] md:text-[1.75rem]'}`}>{prizeName(t, p)}</h3>
                  <p className="mt-1.5 text-[0.9375rem] leading-[1.35] text-[#3C3D4A] md:text-[1rem]">{who(p.key)}<br />{format(p)}</p>
                  <p className={`cb-d mt-2 leading-[0.85] md:hidden ${top ? 'text-[2.75rem] text-[#C8281F]' : 'text-[2.125rem]'}`}>{p.amount}</p>
                </div>
                <span className={`cb-d whitespace-nowrap text-right max-md:hidden leading-[0.85] [-webkit-text-size-adjust:none] [text-size-adjust:none] ${top ? 'text-[3.25rem] text-[#C8281F] md:text-[6rem]' : 'text-[2.375rem] md:text-[3.5rem]'}`}>{p.amount}</span>
              </li>
            )
          })}
        </ol>
        <div className="mt-5 flex flex-wrap items-baseline justify-between gap-x-10 gap-y-3">
          <p className="max-w-[640px] text-pretty text-[1rem] leading-[1.5] text-[#3C3D4A]">{t('log.foot', { date: longDay(c.results_at, locale) })}</p>
          {/* The total set big inside its own sentence, whichever side of it the language puts the amount. */}
          <p className="text-[1rem] text-[#3C3D4A]">{t('log.total', { total: '\u0000' }).split('\u0000').map((part, i) => (
            <span key={i}>{i > 0 && <span className="cb-d text-[2.75rem] leading-none text-navy">{c.total_prizes}</span>}{part}</span>
          ))}</p>
        </div>
      </div>
    </section>
    <StreetSection>
      <p className={`max-w-[640px] ${BODY}`}>{t('prizes.note')}</p>
      {shops.length > 0 && <ShopCards shops={shops} t={t} />}
      {/* Where the six run, with a drawing of one in a phone's feed (was its own section before the log). */}
      <div id="run" className={`mt-14 grid items-center gap-10 lg:mt-20 lg:grid-cols-[6fr_5fr] lg:gap-16 ${ANCHOR}`}>
        <div>
          <h2 className={H2}>{t('run.title')}</h2>
          <p className="mt-5 max-w-[560px] text-pretty text-[1.0625rem] leading-[1.6] text-navy md:text-[1.25rem] md:leading-[1.5]">{t('run.p', { range: dayRange(t, c.results_at, runEnd(c.results_at), locale) })}</p>
        </div>
        <figure>
          <FeedAd t={t} />
          <figcaption className="mx-auto mt-4 max-w-[290px] text-center">
            <p className="text-[0.9375rem] font-bold text-navy">{t('run.caption')}</p>
            <div className="mt-1"><Credit photo={FEED_PHOTO} t={t} /></div>
          </figcaption>
        </figure>
      </div>
    </StreetSection>
    </>
  )
}

/** A few of the shops a winner can pick, each with its logo, name and town; the card opens the shop's own site. */
function ShopCards({ shops, t }: { shops: BreakShop[]; t: Tb }) {
  return (
    <div className="mt-10">
      <h3 className={H3}>{t('prizes.shops_title')}</h3>
      <ul className="mt-5 grid grid-cols-1 gap-y-3 sm:grid-cols-4 sm:gap-x-4 sm:gap-y-6">
        {shops.map((s) => {
          const inner = (
            <>
              <span className="flex aspect-[4/3] w-[104px] shrink-0 items-center justify-center border-2 border-navy/[0.14] bg-white p-1 transition-colors group-hover:border-navy sm:w-auto sm:p-1.5">
                {s.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={s.logoUrl} alt="" loading="lazy" className="h-full w-full object-contain" />
                ) : (
                  <span aria-hidden className="cb-d text-[2.5rem] leading-none text-navy">{s.name.charAt(0)}</span>
                )}
              </span>
              <span className="min-w-0 sm:mt-2 sm:block">
                <span className="block text-[1rem] font-bold leading-snug text-navy group-hover:underline group-hover:underline-offset-4">{s.name}</span>
                <span className="block text-[0.9375rem] leading-snug text-[#3C3D4A]">{t('prizes.shop_where', { kind: t(`prizes.kind_${s.kind}`), town: s.town })}</span>
              </span>
            </>
          )
          return (
            <li key={s.slug} className="min-w-0">
              {s.websiteUrl ? (
                <a href={s.websiteUrl} {...ext(s.websiteUrl)} className="group flex items-center gap-4 sm:block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy">{inner}</a>
              ) : (
                <div className="flex items-center gap-4 sm:block">{inner}</div>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Where the winning ads run
// ---------------------------------------------------------------------------

/** A drawing of a winning image ad in a phone's feed, laid out the way it will run: the maker's name and our
 *  line in the post text above the picture (gate review 17: no play button that does nothing, no bar under it). */
function FeedAd({ t }: { t: Tb }) {
  return (
    <div className="mx-auto w-full max-w-[290px] rounded-[40px] border-[10px] border-navy bg-white p-3 pt-5">
      <div className="px-1">
        <p className="text-[0.875rem] font-bold leading-tight text-navy">Green Streets Initiative</p>
        <p className="mt-0.5 text-[0.8125rem] leading-tight text-ink-soft">{t('feed.sponsored')}</p>
      </div>
      <div className="mt-3 space-y-1.5 px-1 text-[0.875rem] leading-snug text-navy">
        <p className="flex flex-wrap items-center gap-2 font-bold">
          {t('feed.adby')}
          <span className="rounded-[8px] border-2 border-dashed border-navy/50 px-2 py-0.5">{t('feed.yourname')}</span>
        </p>
        <p>{t('feed.endcard')}</p>
      </div>
      <div className="mt-3 overflow-hidden rounded-[10px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={FEED_PHOTO.src} width={FEED_PHOTO.width} height={FEED_PHOTO.height} alt={t('feed.alt')} loading="lazy"
          className="aspect-square w-full object-cover" />
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Dates: a line of four stops
// ---------------------------------------------------------------------------

export function DatesSection({ c, t, locale }: { c: ChallengeView; t: Tb; locale: SiteLocale }) {
  const run = dayRange(t, c.results_at, runEnd(c.results_at), locale)
  const stops = [
    { name: t('dates.enter'), d: t('dates.enter_d', { date: fullDay(lastMinute(c.entries_close_at).toISOString(), locale) }) },
    { name: t('dates.judges'), d: t('dates.judges_d', { n: c.finalist_count, date: longDay(c.judging_close_at, locale) }) },
    { name: t('dates.vote'), d: t('dates.vote_d', { range: dayRange(t, c.judging_close_at, lastMinute(c.voting_close_at), locale) }) },
    { name: t('dates.winners'), d: t('dates.winners_d', { date: longDay(c.results_at, locale), range: run }) },
  ]
  // The stop the contest is at today is filled in.
  const here = c.phase === 'soon' || c.phase === 'open' ? 0 : c.phase === 'judging' ? 1 : c.phase === 'voting' ? 2 : 3
  return (
    <StreetSection id="dates" roomy className={ANCHOR}>
      <h2 className={H2}>{t('dates.title')}</h2>
      <ol className="ml-3 mt-8 grid lg:ml-0 lg:mt-10 lg:grid-cols-4">
        {stops.map((s, i) => (
          <li key={s.name} className="relative border-l-4 border-navy pb-8 pl-7 last:pb-0 lg:border-l-0 lg:border-t-4 lg:pb-0 lg:pl-0 lg:pr-8 lg:pt-8">
            <span aria-hidden className={`cb-round absolute -left-[14px] top-0 h-6 w-6 rounded-full border-4 border-navy lg:-top-[14px] lg:left-0 ${i === here ? 'bg-forest' : 'bg-white'}`} />
            <h3 className={`${H3} -mt-1 lg:mt-0`}>{s.name}</h3>
            <p className="mt-1.5 text-pretty text-[1.0625rem] leading-[1.55] text-navy">{s.d}</p>
          </li>
        ))}
      </ol>
    </StreetSection>
  )
}

// ---------------------------------------------------------------------------
// The judges, beside the card they score on
// ---------------------------------------------------------------------------

export function JudgesSection({ judges, t }: { judges: ChallengeResponse['judges']; t: Tb }) {
  if (judges.length === 0) return null
  const rows: BreakKey[] = ['score.1', 'score.2', 'score.3', 'score.4']
  return (
    <StreetSection id="judges" tone="white" roomy className={ANCHOR}>
      <div className="grid gap-10 lg:grid-cols-[7fr_5fr] lg:gap-16">
        <div>
          <h2 className={H2}>{t('judges.title')}</h2>
          <ul className="mt-8 space-y-6">
            {judges.map((j) => {
              const meta = JUDGE_META[j.name]
              return (
                <li key={j.name} className="flex flex-wrap items-center gap-5">
                  {meta && (
                    // The logo is a second link to the same site, so it stays out of the tab order and screen readers.
                    <a href={meta.url} {...ext(meta.url)} tabIndex={-1} aria-hidden className="flex h-[76px] w-[124px] shrink-0 items-center justify-center rounded-[14px] border-2 border-navy/[0.1] bg-white p-3 transition-colors hover:border-navy/40 sm:w-[148px]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={meta.logo} width={meta.logoW} height={meta.logoH} alt="" loading="lazy" className="max-h-full w-auto max-w-full object-contain" />
                    </a>
                  )}
                  <div className="min-w-[min(100%,12rem)] flex-1">
                    <h3 className={H3}>{j.name}</h3>
                    <p className="mt-1 text-[1.0625rem] leading-snug text-navy">
                      {meta ? <>{t(meta.title)}{j.affiliation ? <>, <a href={meta.url} {...ext(meta.url)} className="underline decoration-navy/40 underline-offset-[3px] hover:decoration-navy">{j.affiliation}</a></> : ''}</> : j.affiliation}
                    </p>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
        <div>
          <p className={BODY}>{t('judges.score')}</p>
          <ol className="mt-4 divide-y-2 divide-navy/[0.08] rounded-[20px] border-2 border-navy/[0.14] bg-cream px-5 py-2 lg:px-6">
            {rows.map((k) => (
              <li key={k} className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <span className="text-[1rem] font-bold leading-snug text-navy">{t(k)}</span>
                {/* A flat 1-to-5 scale, drawn so it doesn't look like something to click. */}
                <span aria-hidden className="flex w-[136px] shrink-0 justify-between border-b-2 border-navy/20 pb-1 text-[0.875rem] font-bold tabular-nums text-ink-soft">
                  {[1, 2, 3, 4, 5].map((n) => <span key={n}>{n}</span>)}
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-[1.0625rem] leading-[1.55] text-navy">{t('judges.note')}</p>
        </div>
      </div>
    </StreetSection>
  )
}

// ---------------------------------------------------------------------------
// What's allowed, and the AI question
// ---------------------------------------------------------------------------

export function AllowedSection({ c, t }: { c: ChallengeView; t: Tb }) {
  const vars = { min: c.min_seconds ?? 30, max: c.max_seconds ?? 60, n: c.max_entries_per_person }
  // The one line that is only a "can't win" gets a cross.
  const noLines = new Set<BreakKey>(['allowed.7'])
  const all: BreakKey[] = ['allowed.5', 'allowed.6', 'allowed.7', 'allowed.8', 'allowed.9']
  // With still ads, the list says which lines are for videos, which for stills, and which for every ad.
  const groups: { head: BreakKey | null; lines: BreakKey[] }[] = c.takes_stills
    ? [
        { head: 'group.video', lines: ['allowed.1', 'allowed.2', 'allowed.3', 'allowed.4'] },
        { head: 'group.still', lines: ['allowed.still'] },
        { head: 'group.all', lines: all },
      ]
    : [{ head: null, lines: ['allowed.1', 'allowed.2', 'allowed.3', 'allowed.4', ...all] }]
  return (
    <StreetSection id="allowed" roomy className={ANCHOR}>
      <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-12">
        <div>
          <h2 className={H2}>{t('allowed.title')}</h2>
          {groups.map((g, i) => (
            <div key={g.head ?? 'all'}>
              {g.head && (
                <h3 className={`${i ? 'mt-8' : 'mt-6'} ${H3} flex items-center gap-2`}>
                  {g.head !== 'group.all' && <FormatIcon kind={g.head === 'group.still' ? 'still' : 'video'} size={24} />}
                  {t(g.head)}
                </h3>
              )}
              <ul className={`${g.head ? 'mt-3' : 'mt-6'} space-y-3.5`}>
                {g.lines.map((k) => (
                  <li key={k} className="flex gap-3 text-[1.0625rem] leading-[1.55] text-navy">
                    {noLines.has(k)
                      ? <X aria-hidden size={22} weight="bold" className="mt-0.5 shrink-0 text-ep-danger" />
                      : <Check aria-hidden size={22} weight="bold" className="mt-0.5 shrink-0 text-forest" />}
                    <span>{t(k, vars)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div id="ai" className={`rounded-[24px] bg-navy p-6 text-white lg:p-9 ${ANCHOR}`}>
          <h3 className="font-headline text-[1.75rem] font-extrabold leading-tight text-white">{t('ai.title')}</h3>
          <p className="mt-3 text-[1.0625rem] leading-[1.6] text-white">{t('ai.p')}</p>
        </div>
      </div>
    </StreetSection>
  )
}

// ---------------------------------------------------------------------------
// Closing: the deadline on a green sign, with the one button
// ---------------------------------------------------------------------------

export function ClosingSection({ t, headline, action, rulesHref, rulesLabel, tone }: {
  t: Tb
  headline: string | null
  action: { href: string; label: string } | null
  rulesHref: string
  rulesLabel: string
  tone: 'white' | 'cream'
}) {
  return (
    <StreetSection tone={tone} roomy>
      {headline && (
        // The studio dark with the test card's bars along its top, in the contest's own look (Keith 2026-12-09).
        <div id="closing-cta" className="cb overflow-hidden bg-navy text-white">
          <div aria-hidden className="grid h-3 grid-cols-7">{BAR_COLORS.map((c) => <span key={c} style={{ background: c }} />)}</div>
          <div className="flex flex-col gap-6 p-7 md:flex-row md:items-center md:justify-between lg:p-12">
            <h2 className="cb-d text-balance text-[clamp(2.5rem,6vw,4.5rem)] leading-[0.9]">{headline}</h2>
            {action && (
              <Link href={action.href} className={`${BREAK_BTN} shrink-0`}><RecDot />{action.label}</Link>
            )}
          </div>
        </div>
      )}
      <div className="mt-5 flex flex-wrap items-center gap-x-8 gap-y-1 text-[1rem]">
        <Link href={rulesHref} className="inline-flex min-h-[44px] items-center font-bold text-navy underline underline-offset-4">{rulesLabel}</Link>
        <a href="mailto:info@gogreenstreets.org" className="inline-flex min-h-[44px] max-w-full items-center font-bold text-navy underline underline-offset-4 [overflow-wrap:anywhere]">{t('closing.email')}</a>
      </div>
    </StreetSection>
  )
}

/**
 * The top picture is two CC BY-SA 4.0 photos combined, so the credit says who shot which part, what we
 * changed, and that the combined picture is CC BY-SA 4.0 too, with a link to the licence (CC BY-SA 4.0 s3(b)).
 * Wording from copywriting-kit:copy-edit (2026-12-10).
 */
function HeroCredit({ t, className = CREDIT }: { t: Tb; className?: string }) {
  const a = (href: string, text: string, rel = 'noopener noreferrer') => (
    <a href={href} target="_blank" rel={rel} className={TAPPABLE_CREDIT_LINK}>{text}</a>
  )
  return (
    <p className={className}>
      {HERO_PHOTO.place && <>{t(HERO_PHOTO.place)}. </>}
      Two photos combined by Green Streets Initiative: the platform by {a(HERO_PHOTO.creditUrl, 'Hutima')} and the hand and phone
      by {a(HERO_PHOTO.creditUrl2 ?? HERO_PHOTO.creditUrl, 'Santeri Viinamäki')}, both from Wikimedia Commons, with color bars added to the screen.
      The combined picture is {a('https://creativecommons.org/licenses/by-sa/4.0/', 'CC BY-SA 4.0', 'noopener noreferrer license')}.
    </p>
  )
}

/**
 * The page's small print, last before the site footer: the league line. Photo credits moved
 * back under each photo (Keith 2026-12-10, house rule "credit every photo next to it").
 */
export function BreakSmallPrint({ t, tone }: { t: Tb; tone: 'cream' | 'white' }) {
  return (
    <div className={tone === 'white' ? 'bg-white' : 'bg-cream'}>
      {/* The league line. The photo credits sit under their own photos (Keith 2026-12-10). */}
      <div className={`${CONTAINER} border-t-2 border-navy/[0.08] pb-10 pt-5`}>
        <p className={CREDIT}>{t('closing.nfl')}</p>
      </div>
    </div>
  )
}
