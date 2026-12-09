import type { ReactNode } from 'react'
import Link from 'next/link'
import { Check, X } from '@phosphor-icons/react'
import { FormatIcon, FormatScreen } from './FormatIcon'
import PhotoCredit from '@/components/PhotoCredit'
import type { SiteLocale, T } from '@/lib/site-i18n'
import type { BreakKey } from '@/lib/site-strings/commercial-break'
import { CONTAINER, H3, StreetSection } from './street'
import { fullDay, longDay, type ChallengeResponse, type ChallengeView } from '../_lib/api'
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
const CREDIT = 'text-pretty text-[0.75rem] leading-snug text-ink-soft'

function Credit({ photo, t }: { photo: Pick<Photo, 'credit' | 'creditUrl' | 'credit2' | 'creditUrl2'> & { place?: BreakKey }; t: Tb }) {
  return (
    <p className={CREDIT}>
      {photo.place && <>{t(photo.place)}. </>}
      <PhotoCredit text={photo.credit} url={photo.creditUrl} />
      {photo.credit2 && <>, <PhotoCredit text={photo.credit2} url={photo.creditUrl2 ?? null} /></>}
    </p>
  )
}

// ---------------------------------------------------------------------------
// First screen
// ---------------------------------------------------------------------------

export function BreakHero({ c, t, cta, when }: { c: ChallengeView; t: Tb; locale: SiteLocale; cta: ReactNode; when: string | null }) {
  const early = c.phase === 'soon' || c.phase === 'open'
  return (
    <section className="bg-cream pt-[60px]">
      <div className={`${CONTAINER} pb-8 pt-5 md:pt-10 lg:pb-10`}>
        {/* Phone: the name, the photo, then the offer and the button, so a zoomed-in window still opens on
            the name. Wide: words left, photo right. Photo credits are in the page's small print. */}
        <div className="grid gap-4 md:grid-cols-2 md:gap-x-10 md:gap-y-5 lg:gap-x-12">
            {/* Display type (the title, the prize amounts, the numbers row) keeps its size when a phone is set to large text: at double size one word no longer fits the screen, and it is already several times the body size. Body text still scales. */}
            <h1 lang="en" className="hyphens-auto [-webkit-text-size-adjust:none] [text-size-adjust:none] font-headline text-[clamp(min(3rem,13.5vw),13.5vw,5.25rem)] font-extrabold leading-[0.9] [overflow-wrap:anywhere] tracking-[-0.03em] text-navy md:col-start-1 md:row-start-1 md:self-end md:text-[clamp(3rem,6.5vw,5.375rem)]">
              {/* One word a line; the space keeps it "Commercial Break" to a screen reader and in search results. */}
              {c.title.split(' ').map((w, i) => <span key={i} className="block">{w}{' '}</span>)}
            </h1>
          <div className="order-3 md:order-none md:col-start-1 md:row-start-2 md:self-start">
            {/* Once entries close, the first paragraph says where the contest is: judging, the vote, the winners (gate review 16). */}
            <p className="max-w-[560px] text-[1.0625rem] leading-[1.55] text-navy md:text-[1.25rem] md:leading-[1.5]">{t(early ? 'hero.lede' : c.phase === 'voting' ? 'hero.lede_vote' : c.phase === 'results' ? 'hero.lede_results' : 'hero.lede_judging')}</p>
            {early && c.takes_stills && (
              <ul className="mt-5 flex flex-wrap gap-x-8 gap-y-2.5">
                {(['video', 'still'] as const).map((k) => (
                  <li key={k} className="inline-flex items-center gap-3 text-[1.0625rem] font-bold text-navy">
                    <FormatScreen kind={k} />
                    {k === 'video' ? t('form.kind_video', { min: c.min_seconds ?? 30, max: c.max_seconds ?? 60 }) : t('form.kind_still')}
                  </li>
                ))}
              </ul>
            )}
            {/* BreakClient watches this row: the Enter button follows the reader once it has scrolled away. */}
            <div id="hero-cta" className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
              {cta}
              {when && <p className="text-[1rem] font-bold text-navy">{when}</p>}
            </div>
            {/* What to make, in three short lines, right under the Enter button so the button stays on a phone's first screen (gate review 14). */}
            {/* Only while entries are open: during the vote it would tell makers they can still upload (gate review 15). */}
            {early && <ul className="mt-5 space-y-1.5 text-[1.0625rem] leading-[1.45] text-navy">
              {(['hero.brief_1', 'hero.brief_2', 'hero.brief_3'] as const).map((k, i) => (
                <li key={k} className="flex gap-3"><span aria-hidden className="w-4 shrink-0 font-headline font-extrabold text-forest">{i + 1}</span>{t(k)}</li>
              ))}
            </ul>}
            {early && <p className="mt-4 max-w-[560px] text-[1rem] leading-[1.5] text-ink-soft">{t('hero.keep')}</p>}
          </div>
          <figure className="order-2 md:order-none md:col-start-2 md:row-span-2 md:row-start-1 md:self-center">
            {/* A phone held up on the Medford/Tufts platform, showing colour bars: the ad you make, where people will see it. */}
            <div className="relative overflow-hidden rounded-[20px] md:rounded-[28px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={HERO_PHOTO.src} width={HERO_PHOTO.width} height={HERO_PHOTO.height} alt={t(HERO_PHOTO.alt)}
                fetchPriority="high" className="aspect-[2/1] max-h-[34svh] w-full object-cover object-[50%_60%] md:aspect-[4/5] md:max-h-none md:object-center" />
            </div>
          </figure>
        </div>

        <p className="mt-6 max-w-[760px] text-pretty text-[1.0625rem] leading-[1.55] text-navy lg:mt-8">{t('hero.runby')}</p>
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
    <nav aria-label={t('nav.aria')} className="sticky top-[60px] z-40 border-b-2 border-navy/[0.1] bg-cream">
      <div className={`${CONTAINER} flex items-center gap-4`}>
        {/* On a phone the row runs off the right edge; the fade there says it slides. */}
        <ul className="-mx-3 flex min-w-0 flex-1 gap-1 overflow-x-auto whitespace-nowrap py-1 [scrollbar-width:none] max-md:pr-10 max-md:[mask-image:linear-gradient(to_right,#000_calc(100%-48px),transparent)] [&::-webkit-scrollbar]:hidden">
          {links.map(([href, key]) => (
            <li key={href}>
              <a href={href} className="inline-flex min-h-[44px] items-center rounded-full px-3 text-[0.9375rem] font-bold text-navy hover:bg-navy/[0.06]">{t(key)}</a>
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

/** A row's picture: the category's own photo, the feed still for still ads, colour bars for the top prize, a green tile for the vote. */
function LogPic({ p, t }: { p: { key: string; category: string | null }; t: Tb }) {
  const photo = p.category === 'still' ? FEED_PHOTO : p.category ? CATEGORY_PHOTOS[p.category] : undefined
  return (
    <span className="block h-[52px] w-[72px] shrink-0 overflow-hidden rounded-[6px] md:h-[64px] md:w-[96px]">
      {p.key === 'grand' ? <Bars /> : p.key === 'peoples_choice' ? (
        <span className="flex h-full w-full items-center justify-center bg-forest px-1 text-center font-headline text-[0.875rem] font-extrabold leading-tight text-white">{t('log.vote_tile')}</span>
      ) : photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo.src} width={photo.width} height={photo.height} alt="" loading="lazy" className={`h-full w-full object-cover ${'crop' in photo ? photo.crop ?? '' : ''}`} />
      ) : null}
    </span>
  )
}

/*
 * The prizes as a TV station's commercial log for Super Bowl week (direction A, Keith 2026-12-09): one numbered
 * row per winning ad, with its picture, who picks it, its length and its gift card. Laid out from the trade's own
 * artifact so it doesn't read as a template (blind board 2026-12-09 ranked it above the old prize cards).
 */
export function PrizesSection({ c, t, locale }: { c: ChallengeView; t: Tb; locale: SiteLocale }) {
  // The top prize first, the still ad last, as the log lists them.
  const rank = (k: string) => (k === 'grand' ? 0 : k === 'peoples_choice' ? 4 : k === 'still' ? 5 : 1)
  const rows = [...c.prizes].sort((a, b) => rank(a.key) - rank(b.key))
  const vote = dayRange(t, c.judging_close_at, lastMinute(c.voting_close_at), locale)
  const len = t('log.len_video', { min: c.min_seconds ?? 30, max: c.max_seconds ?? 60 })
  // People's Choice takes videos and image ads alike (Keith 2026-12-09), so it shows both.
  const format = (p: { key: string; category?: string | null }, size: number) =>
    p.category === 'still' ? <><FormatIcon kind="still" size={size} />{t('log.len_still')}</>
    : p.key === 'peoples_choice' && c.takes_stills ? <><FormatIcon kind="video" size={size} /><FormatIcon kind="still" size={size} />{t('log.len_any')}</>
    : <><FormatIcon kind="video" size={size} />{len}</>
  const who = (k: string) => (k === 'grand' ? t('log.who_grand') : k === 'peoples_choice' ? t('log.who_vote', { range: vote }) : t('log.who_judges'))
  return (
    <StreetSection id="prizes" className={ANCHOR}>
      <div className="overflow-hidden rounded-[14px] bg-white shadow-[0_1px_0_rgba(25,26,46,0.08),0_24px_60px_-36px_rgba(25,26,46,0.45)]">
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 bg-navy px-5 py-5 md:px-8 md:py-6">
          <h2 className="min-w-0 hyphens-auto text-balance font-headline text-[clamp(1.625rem,3.2vw,2.375rem)] font-extrabold leading-[1.05] tracking-[-0.01em] text-white [overflow-wrap:anywhere]">{t('log.title')}</h2>
          <p className="text-pretty text-[1rem] leading-snug text-white/85">{t('log.where', { range: dayRange(t, c.results_at, runEnd(c.results_at), locale) })}</p>
        </div>
        <table className="w-full border-collapse text-left">
          <thead className="max-md:sr-only">
            <tr className="border-b-2 border-navy text-[0.875rem] font-bold text-ink-soft">
              <th scope="col" className="w-[64px] py-3 pl-8 pr-2"><span className="sr-only">#</span></th>
              <th scope="col" className="w-[112px] py-3 pr-4"><span className="sr-only">{t('log.col_prize')}</span></th>
              <th scope="col" className="py-3 pr-4">{t('log.col_prize')}</th>
              <th scope="col" className="py-3 pr-4">{t('log.col_who')}</th>
              <th scope="col" className="py-3 pr-4">{t('log.col_length')}</th>
              <th scope="col" className="py-3 pr-8 text-right">{t('log.col_card')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p, i) => {
              const top = p.key === 'grand'
              return (
                <tr key={p.key} className={`border-b border-navy/[0.12] last:border-b-0 ${top ? 'bg-cream' : ''}`}>
                  <td className="py-4 pl-8 pr-2 align-middle font-headline text-[1.75rem] font-extrabold leading-none text-forest max-md:hidden">{i + 1}</td>
                  <td className="py-3 pl-4 pr-3 align-middle md:py-4 md:pl-0 md:pr-4"><LogPic p={p} t={t} /></td>
                  <th scope="row" className="hyphens-auto py-3 pr-3 align-middle text-[1rem] font-bold leading-snug text-navy [overflow-wrap:anywhere] md:py-4 md:pr-4 md:text-[1.0625rem]">
                    {prizeName(t, p)}
                    {/* Phone: who picks it and the length sit under the name, since their columns are hidden. */}
                    <span className="mt-0.5 block text-[0.875rem] font-normal text-ink-soft md:hidden">{who(p.key)}<span className="mt-0.5 flex flex-wrap items-center gap-1">{format(p, 14)}</span></span>
                    {/* Phone: the amount goes under the name so the row fits from 360 px and at 200% text (gate review 14). */}
                    <span className={`mt-1.5 block whitespace-nowrap font-headline font-extrabold leading-none tracking-[-0.02em] md:hidden ${top ? 'text-[1.75rem] text-forest' : 'text-[1.375rem] text-navy'}`}>{p.amount}</span>
                  </th>
                  <td className="py-4 pr-4 align-middle text-[1rem] leading-snug text-navy max-md:hidden">{who(p.key)}</td>
                  <td className="py-4 pr-4 align-middle text-[0.9375rem] text-ink-soft max-md:hidden"><span className="inline-flex items-center gap-1.5 whitespace-nowrap">{format(p, 18)}</span></td>
                  <td className={`whitespace-nowrap py-3 pr-4 text-right max-md:hidden align-middle font-headline font-extrabold leading-none tracking-[-0.02em] md:py-4 md:pr-8 ${top ? 'text-[2rem] text-forest md:text-[2.75rem]' : 'text-[1.5rem] text-navy md:text-[2rem]'}`}>{p.amount}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 border-t-2 border-navy bg-cream px-5 py-4 md:px-8">
          <p className="text-pretty text-[0.9375rem] leading-snug text-navy">{t('log.foot', { date: longDay(c.results_at, locale) })}</p>
          <p className="font-headline text-[1.375rem] font-extrabold text-navy">{t('log.total', { total: c.total_prizes })}</p>
        </div>
      </div>
      <p className={`mt-6 max-w-[640px] ${BODY}`}>{t('prizes.note')}</p>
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
          </figcaption>
        </figure>
      </div>
    </StreetSection>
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
            <span aria-hidden className={`absolute -left-[14px] top-0 h-6 w-6 rounded-full border-4 border-navy lg:-top-[14px] lg:left-0 ${i === here ? 'bg-forest' : 'bg-white'}`} />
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
                    <span className="flex h-[76px] w-[124px] shrink-0 items-center justify-center rounded-[14px] border-2 border-navy/[0.1] bg-white p-3 sm:w-[148px]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={meta.logo} width={meta.logoW} height={meta.logoH} alt="" loading="lazy" className="max-h-full w-auto max-w-full object-contain" />
                    </span>
                  )}
                  <div className="min-w-[min(100%,12rem)] flex-1">
                    <h3 className={H3}>{j.name}</h3>
                    <p className="mt-1 text-[1.0625rem] leading-snug text-navy">
                      {meta ? <>{t(meta.title)}{j.affiliation ? `, ${j.affiliation}` : ''}</> : j.affiliation}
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
        <div id="closing-cta" className="flex flex-col gap-6 rounded-[24px] bg-forest p-7 text-white md:flex-row md:items-center md:justify-between lg:p-12">
          <h2 className="text-balance font-headline text-[clamp(2rem,5vw,3.5rem)] font-extrabold leading-[1] tracking-[-0.02em] text-white">{headline}</h2>
          {action && (
            <Link href={action.href} className="inline-flex min-h-[52px] shrink-0 items-center justify-center rounded-full bg-white px-8 text-[1.0625rem] font-bold text-forest transition-opacity hover:opacity-90">
              {action.label}
            </Link>
          )}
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
 * The page's small print, last before the site footer: the photo credits and the league line
 * (review 8: grey credits under each picture made the page look unbranded). Each one still
 * names its place and links its source.
 */
export function BreakSmallPrint({ t, tone }: { t: Tb; tone: 'cream' | 'white' }) {
  return (
    <div className={tone === 'white' ? 'bg-white' : 'bg-cream'}>
      <div className={`${CONTAINER} space-y-1 border-t-2 border-navy/[0.08] pb-10 pt-5`}>
        {[HERO_PHOTO, ...Object.values(CATEGORY_PHOTOS), FEED_PHOTO].map((ph) => <Credit key={ph.src} photo={ph} t={t} />)}
        <p className={CREDIT}>{t('closing.nfl')}</p>
      </div>
    </div>
  )
}
