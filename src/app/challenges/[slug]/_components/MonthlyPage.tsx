'use client'

import Link from 'next/link'
import { Check } from '@phosphor-icons/react'
import { useCallback, useEffect, useState } from 'react'
import { SignHero, StreetHeading, StreetSection, StepSign, H3 } from './street'
import { PRIMARY } from './EmailGate'
import ShareButton from './ShareButton'
import Faq from './Faq'
import {
  byKind, callKind, fetchChallenge, longDay, monthLabel, readPerson, withPreview, writePerson,
  type CallKind, type ChallengeResponse, type ChallengeView, type EntryView, type Person,
} from '../_lib/api'
import { callCategory } from '../enter/ImageEnterFlow'
import { translator, withLang, type SiteLocale } from '@/lib/site-i18n'
import { callStrings } from '@/lib/site-strings/creative-calls'

/**
 * Photo, Art and Meme of the Month (Shift 01909): open all year, one staff
 * pick a month for a $50 gift card, every entry shared under CC BY-NC 4.0
 * (free to use with credit, not to make money: Keith 2026-11-30).
 * The page leads with the pictures: the latest pick (or an example of the
 * kind of picture we mean), this month's prompt, then what to send, with a
 * real example photo for each shot on the list.
 */

/** Real photos of the shots we mean, each credited at the foot of the page. */
const EXAMPLES: Record<string, { src: string; w: number; h: number; alt: string; credit: string; url: string }> = {
  trail: {
    // Our "Charles River paths" trail page has no photo yet (checked 2026-11-30).
    src: '/images/together/charles-river-path.jpg', w: 1920, h: 1280,
    alt: 'People biking and walking the Charles River path near the John Weeks Bridge',
    credit: 'Charles River path: 4300streetcar / Wikimedia Commons, CC BY 4.0',
    url: 'https://commons.wikimedia.org/wiki/File:Charles_River_Bike_Path_near_John_Weeks_Bridge_2.jpg',
  },
  how_to: {
    src: '/images/together/concord-bikes-on-the-train.jpg', w: 1400, h: 933,
    alt: 'People with bikes stepping onto an MBTA commuter rail train in Concord',
    credit: 'Concord: 4300streetcar / Wikimedia Commons, CC BY 4.0',
    url: 'https://commons.wikimedia.org/wiki/File:Bicyclists_boarding_MBTA_train_in_Concord.jpg',
  },
  event: {
    src: '/images/together/boston-common-walk.jpg', w: 1920, h: 1275,
    alt: 'A crowd of people walking together across Boston Common in the fall',
    credit: 'Boston Common: Sarah Nichols / Wikimedia Commons, CC BY-SA 2.0',
    url: 'https://commons.wikimedia.org/wiki/File:Walking_Through_the_Boston_Common_(10648507956).jpg',
  },
  street: {
    src: '/images/whats-new/cambridge-protected-lane.jpg', w: 1200, h: 720,
    alt: 'A woman with flowers in her bike basket rides a parking-protected bike lane in Cambridge',
    credit: 'Cambridge: Adam Coppola / Wikimedia Commons, CC0',
    url: 'https://commons.wikimedia.org/wiki/File:Older_woman_with_flowers_protected_bike_lane_boston.jpg',
  },
  roam: {
    // On the route of our Minuteman Bikeway Roam (Alewife to Lexington, through Arlington).
    src: '/images/whats-new/minuteman-bikeway.jpg', w: 1000, h: 667,
    alt: 'A rider on the Minuteman Bikeway in Arlington, on the route of our Minuteman Bikeway Roam',
    credit: 'Minuteman Bikeway: Daderot / Wikimedia Commons, public domain',
    url: 'https://commons.wikimedia.org/wiki/File:Minuteman_Bikeway_-_Arlington,_MA_-_01.jpg',
  },
}

/** Memes we made from credited photos, to show the format before entries arrive. */
const MEME_EXAMPLES = [
  {
    src: '/challenges/memes/tap-to-pay.jpg', w: 1000, h: 666,
    alt: 'An example meme: the Park Street fare gates, captioned "Me, who used to dig for my CharlieCard. Tapping my phone at the gate."',
    credit: 'Park Street fare gates: 4300streetcar / Wikimedia Commons, CC BY 4.0, captions added',
    url: 'https://commons.wikimedia.org/wiki/File:MBTA_fare_gates_at_Park_Street_southern_entrance_August_2024.jpg',
  },
  {
    src: '/challenges/memes/room-for-your-bike.jpg', w: 1000, h: 666,
    alt: 'An example meme: people boarding the commuter rail with bikes, captioned "When the train has room for your bike. And your groceries."',
    credit: 'Concord: 4300streetcar / Wikimedia Commons, CC BY 4.0, captions added',
    url: 'https://commons.wikimedia.org/wiki/File:Bicyclists_boarding_MBTA_train_in_Concord.jpg',
  },
  {
    src: '/challenges/memes/nature-documentary.jpg', w: 1000, h: 667,
    alt: 'An example meme: a rider on a leafy bike path, captioned "Nobody: Me on the Minuteman at 7am, feeling like a nature documentary."',
    credit: 'Minuteman Bikeway: Daderot / Wikimedia Commons, public domain, captions added',
    url: 'https://commons.wikimedia.org/wiki/File:Minuteman_Bikeway_-_Arlington,_MA_-_01.jpg',
  },
  {
    src: '/challenges/memes/should-we-uber.jpg', w: 1000, h: 664,
    alt: 'An example meme: a crowd walking across Boston Common, captioned "The group chat: should we Uber? The group, already halfway there on foot."',
    credit: 'Boston Common: Sarah Nichols / Wikimedia Commons, CC BY-SA 2.0, captions added',
    url: 'https://commons.wikimedia.org/wiki/File:Walking_Through_the_Boston_Common_(10648507956).jpg',
  },
]

/**
 * Real art of the kind we mean, all public domain on Wikimedia Commons: Boston
 * painters of the 1880s and 90s, and the kids' tile mural at Davis station.
 */
const ART_EXAMPLES = [
  {
    src: '/challenges/art/boston-common-twilight.jpg', w: 1200, h: 832,
    alt: 'Boston Common at Twilight, an oil painting by Childe Hassam: people walking along the Common on a winter evening, with streetcars on Tremont Street',
    label: 'Oil paint: Boston Common at Twilight, Childe Hassam, 1885–86',
    credit: 'Boston Common at Twilight: Childe Hassam / Museum of Fine Arts, Boston, via Wikimedia Commons, public domain',
    url: 'https://commons.wikimedia.org/wiki/File:Childe_Hassam,_%27Boston_Common_at_Twilight%27,_1885%E2%80%9386.jpg',
  },
  {
    src: '/challenges/art/rainy-day-boston.jpg', w: 1000, h: 816,
    alt: 'A pen drawing by Childe Hassam of people with umbrellas walking a wet Boston street',
    label: 'Pen and ink: Rainy Day, Boston, Childe Hassam, 1886',
    credit: 'Rainy Day, Boston: Childe Hassam / National Gallery of Art, via Wikimedia Commons, public domain',
    url: 'https://commons.wikimedia.org/wiki/File:Childe_Hassam,_Rainy_Day,_Boston,_1886,_NGA_180939.jpg',
  },
  {
    src: '/challenges/art/huntington-streetcar.jpg', w: 957, h: 1200,
    alt: 'A watercolor sketch by Maurice Prendergast of a woman in a pink dress and red hat at the Huntington Avenue streetcar',
    label: 'Watercolor: The Huntington Avenue Streetcar, Maurice Prendergast, 1890s',
    credit: 'The Huntington Avenue Streetcar: Maurice Prendergast / The Met, via Wikimedia Commons, public domain',
    url: 'https://commons.wikimedia.org/wiki/File:Large_Boston_Public_Garden_Sketchbook-_The_Huntington_Avenue_Streetcar_MET_DT737.jpg',
  },
  {
    src: '/challenges/art/davis-tile-mural.jpg', w: 1000, h: 750,
    alt: 'Kids’ drawings fired into tiles, set into the brick wall of Davis station in Somerville',
    label: 'Tiles: kids’ drawings on the wall of Davis station, Somerville',
    credit: 'Davis station tile mural: Wikimedia Commons, public domain',
    url: 'https://commons.wikimedia.org/wiki/File:Children%27s_Tile_Mural_at_Davis_station,_October_2006.jpg',
  },
]

export default function MonthlyPage({ initial, preview, locale = 'en' }: { initial: ChallengeResponse; preview: string; locale?: SiteLocale }) {
  const t = translator(callStrings, locale)
  const [data, setData] = useState<ChallengeResponse>(initial)
  const c = data.challenge
  const kind = callKind(c.slug)
  const meme = kind === 'meme'
  const link = (path: string) => withLang(withPreview(path, preview), locale)
  const enterHref = link(`/challenges/${c.slug}/enter`)
  const month = c.round ? monthLabel(c.round, locale) : ''
  const picks = data.picks ?? []
  // The hero shows last month's pick; the picks section lists the earlier ones.
  const lead = picks[0] ?? data.entries[0] ?? null
  const earlier = lead && picks[0]?.id === lead.id ? picks.slice(1) : picks
  // Before it opens there is no gallery yet, so no section and no link to it.
  const showGallery = c.phase !== 'soon' || data.count > 0
  const jumps = [
    { href: '#how', label: t('how.title') },
    { href: '#send', label: t(byKind(kind, { photo: 'jump.what_photo', meme: 'jump.what_meme', art: 'jump.what_art' })) },
    ...(showGallery ? [{ href: '#entries', label: t('jump.entries', { month: month || '' }) }] : []),
    { href: '#faq', label: t('faq.title') },
  ]

  const reload = useCallback(async (p: Person | null) => {
    const fresh = await fetchChallenge(c.slug, preview, p?.token).catch(() => null)
    if (fresh) setData(fresh)
    if (p && fresh && !fresh.me) writePerson(null)
  }, [c.slug, preview])

  useEffect(() => {
    const p = readPerson()
    if (p) reload(p)
  }, [reload])

  // Sections alternate white and cream in the order they render.
  let n = 0
  const tone = (): 'white' | 'cream' => (n++ % 2 === 0 ? 'white' : 'cream')

  const cta = c.phase === 'open'
    ? <Link href={enterHref} className={PRIMARY}>{t(byKind(kind, { photo: 'cta.photo', meme: 'cta.meme', art: 'cta.art' }))}</Link>
    : null

  return (
    <>
      <SignHero
        title={c.title}
        lede={<p>{c.tagline}</p>}
        after={
          <>
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-4">
              {cta}
              <ul className="flex flex-wrap gap-2 text-[15px] font-semibold text-navy">
                {c.phase === 'soon' && <li className="rounded-full bg-white px-3.5 py-1.5">{t('hero.soon', { date: longDay(c.opens_at, locale) })}</li>}
                <li className="rounded-full bg-white px-3.5 py-1.5">{t('chip.prize')}</li>
                <li className="rounded-full bg-white px-3.5 py-1.5">{t('chip.limit', { n: c.max_entries_per_person })}</li>
              </ul>
            </div>
            <nav aria-label={c.title} className="mt-4 flex flex-wrap gap-x-5 text-[15px]">
              {jumps.map((j) => (
                <a key={j.href} href={j.href} className="inline-flex min-h-[44px] items-center font-bold text-forest underline-offset-4 hover:underline">{j.label}</a>
              ))}
            </nav>
          </>
        }
        aside={lead
          ? <LeadImage entry={lead} c={c} href={link(`/challenges/${c.slug}/e/${lead.id}`)} locale={locale} />
          : meme ? <MemeExample label={t('example.meme')} /> : kind === 'art' ? <ArtExample /> : <PhotoExample label={t('example.photo')} />}
      />

      {/* How it works first: a visitor needs to know what this is before what to send (Keith 2026-11-30). */}
      <StreetSection tone={tone()} id="how">
        {/* Who we are and what happens to the work, in the first lines (Keith 2026-11-30). */}
        <StreetHeading title={t('how.title')} lede={t('how.lede')} />
        <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              t: t(byKind(kind, { photo: 'how.take_photo', meme: 'how.make_meme', art: 'how.make_art' })),
              d: t(byKind(kind, { photo: 'how.take_photo_d', meme: 'how.make_meme_d', art: 'how.make_art_d' })),
            },
            { t: t('how.send'), d: t('how.send_d') },
            { t: t('how.pick'), d: t('how.pick_d') },
            { t: t('how.share'), d: t('how.share_d') },
          ].map((s, i) => (
            <li key={s.t} className="flex gap-4">
              <StepSign n={i + 1} />
              <div>
                <p className="font-headline text-[1.125rem] font-extrabold text-navy">{s.t}</p>
                <p className="mt-1 text-[15px] leading-relaxed text-ink-soft">{s.d}</p>
              </div>
            </li>
          ))}
        </ol>
      </StreetSection>

      {data.me && data.me.entries.length > 0 && (
        <StreetSection tone={tone()}>
          <StreetHeading title={t('mine.title')} lede={c.phase === 'open' ? t('mine.lede', { n: c.max_entries_per_person }) : undefined} />
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {data.me.entries.map((e) => (
              <li key={e.id} className="overflow-hidden rounded-[16px] bg-white">
                <Link href={link(`/challenges/${c.slug}/e/${e.id}`)} className="block">
                  {e.image_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={e.image_url} alt={e.says} loading="lazy" className="aspect-square w-full bg-navy/[0.06] object-cover" />
                  )}
                  <div className="p-3">
                    <p className="truncate font-bold text-navy">{e.title}</p>
                    <p className="mt-0.5 text-[14px] text-ink-soft">{e.waiting_parent ? t('mine.waiting') : e.status === 'pending' ? t('mine.pending') : t('mine.in_gallery')}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
          {data.me.can_enter && (
            <Link href={enterHref} className="mt-5 inline-flex min-h-[44px] items-center font-bold text-forest underline-offset-4 hover:underline">
              {t('mine.another')} &rarr;
            </Link>
          )}
        </StreetSection>
      )}

      <StreetSection tone={tone()} id="send">
        {/* This month's request is the heading, written as a full sentence ("This December, show us ..."). */}
        <h2 className="max-w-[900px] font-headline text-[clamp(1.625rem,3.4vw,2.375rem)] font-extrabold leading-[1.15] text-navy">
          {c.prompt ?? t(byKind(kind, { photo: 'ask.default_photo', meme: 'ask.default_meme', art: 'ask.default_art' }))}
        </h2>
        <p className="mt-3 max-w-[680px] text-[1.0625rem] leading-relaxed text-navy">{t(byKind(kind, { photo: 'ask.any_photo', meme: 'ask.any_meme', art: 'ask.any_art' }))}</p>
        {meme && (
          <>
            {/* The first example is the hero's picture until real memes arrive: four examples sit in one row, three in one row. */}
            <ul className={`mt-8 grid grid-cols-2 gap-4 ${lead ? 'lg:grid-cols-4' : 'sm:grid-cols-3'}`}>
              {(lead ? MEME_EXAMPLES : MEME_EXAMPLES.slice(1)).map((m) => (
                <li key={m.src}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={m.src} alt={m.alt} width={m.w} height={m.h} loading="lazy" className="h-auto w-full rounded-[12px]" />
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[15px] text-ink-soft">{t('send.examples')}</p>
          </>
        )}
        {kind === 'art' && (
          <>
            {/* The first example is the hero's picture until real art arrives. */}
            <ul className={`mt-8 grid items-start gap-6 sm:grid-cols-2 ${lead ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
              {(lead ? ART_EXAMPLES : ART_EXAMPLES.slice(1)).map((a) => (
                <li key={a.src}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={a.src} alt={a.alt} width={a.w} height={a.h} loading="lazy" className="aspect-[4/3] w-full rounded-[12px] bg-white object-contain p-2" />
                  <p className="mt-2 text-[15px] leading-snug text-navy">{a.label}</p>
                </li>
              ))}
            </ul>
            <p className="mt-4 max-w-[680px] text-[15px] text-ink-soft">{t('send.examples_art')}</p>
          </>
        )}
        {kind === 'photo' && (c.shot_list?.length ?? 0) > 0 && <ShotList c={c} />}
        {kind === 'photo' && (c.scenarios?.length ?? 0) > 0 && <Scenarios c={c} locale={locale} link={link} />}
        <Before lines={c.brief} title={t('send.before')} />
        {cta && <div className="mt-8">{cta}</div>}
      </StreetSection>

      {showGallery && (
      <StreetSection tone={tone()} id="entries">
        <StreetHeading
          title={t('gallery.title', { month: month || monthLabel(new Date().toISOString().slice(0, 7), locale) })}
          lede={data.count === 0 && c.phase === 'open' ? t(byKind(kind, { photo: 'gallery.first_photo', meme: 'gallery.first_meme', art: 'gallery.first_art' })) : undefined}
          aside={data.count > 0 ? <span className="text-[16px] font-bold text-navy">{t(data.count === 1 ? 'gallery.one' : 'gallery.other', { n: data.count })}</span> : undefined}
        />
        {data.count === 0 && cta}
        {data.count > 0 && (
          <ul className="columns-2 gap-4 sm:columns-3 lg:columns-4">
            {data.entries.map((e) => (
              <li key={e.id} className="mb-4 break-inside-avoid">
                <Link href={link(`/challenges/${c.slug}/e/${e.id}`)} aria-label={t('card.open', { title: e.title })} className="group block">
                  {e.image_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={e.image_url} alt={e.says} loading="lazy" width={e.image_width ?? undefined} height={e.image_height ?? undefined}
                      className="h-auto w-full rounded-[12px] bg-white transition-opacity group-hover:opacity-90" />
                  )}
                  <p className="mt-1.5 text-[15px] font-bold leading-snug text-navy">{e.title}</p>
                  <p className="text-[14px] text-ink-soft">{e.credit_name}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </StreetSection>
      )}

      {earlier.length > 0 && (
        <StreetSection tone={tone()} id="picks">
          <StreetHeading title={t('picks.title')} lede={t('picks.lede')} />
          <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {earlier.map((e) => (
              <ImageCard key={e.id} entry={e} c={c} href={link(`/challenges/${c.slug}/e/${e.id}`)} locale={locale}
                badge={e.round ? t('picked.badge', { month: monthLabel(e.round, locale) }) : undefined} />
            ))}
          </ul>
        </StreetSection>
      )}

      <Faq tone={tone()} title={t('faq.title')} items={[
        { q: t('faq.who_q'), a: t('faq.who_a') },
        { q: t('faq.use_q'), a: t('faq.use_a') },
        { q: t('faq.sell_q'), a: t('faq.sell_a') },
        { q: t('faq.who_can_q'), a: t('faq.who_can_a', { n: c.max_entries_per_person }) },
        { q: t('faq.pick_q'), a: t('faq.pick_a') },
        { q: t('faq.remove_q'), a: t('faq.remove_a') },
        { q: t('faq.ai_q'), a: t('faq.ai_a') },
      ]} />

      <StreetSection closing tone={tone()}>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-[16px]">
          {cta}
          <ShareButton url={c.share_url} title={c.title} locale={locale} />
          <Link href={link('/challenges/library')} className="inline-flex min-h-[44px] items-center font-bold text-navy underline-offset-4 hover:underline">{t('closing.library')}</Link>
          <Link href={link(`/challenges/${c.slug}/rules`)} className="inline-flex min-h-[44px] items-center font-bold text-navy underline-offset-4 hover:underline">{t('closing.rules')}</Link>
          <a href="mailto:info@gogreenstreets.org" className="inline-flex min-h-[44px] items-center font-bold text-navy underline-offset-4 hover:underline">{t('closing.questions')}</a>
        </div>
        {/* How the pick is made is in the FAQ above, so the foot carries only the picture credits. */}
        <p className="mt-6 max-w-[760px] text-[13px] leading-relaxed text-ink-soft">
          {exampleCredits(kind).map((p, i) => (
            <span key={p.src}>{i > 0 && ' · '}<a href={p.url} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">{p.credit}</a></span>
          ))}
        </p>
      </StreetSection>
    </>
  )
}

/** The hero's picture once there is one: the latest pick, else this month's newest. */
function LeadImage({ entry, c, href, locale }: { entry: EntryView; c: ChallengeView; href: string; locale: SiteLocale }) {
  const t = translator(callStrings, locale)
  return (
    <Link href={href} className="group block">
      <div className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={entry.image_url ?? ''} alt={entry.says} width={entry.image_width ?? undefined} height={entry.image_height ?? undefined}
          className={`w-full rounded-[20px] bg-white shadow-[0_8px_24px_rgba(25,26,46,0.12)] ${callKind(c.slug) === 'photo' ? 'aspect-[4/3] object-cover' : 'h-auto'}`} />
      </div>
      {/* Labels sit under the picture: a chip on top would cover a meme's caption. */}
      <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px] text-navy">
        <span><span className="font-bold">{entry.title}</span> · {entry.credit_name} · {callCategory(c, entry.category, locale)}</span>
        {entry.picked && entry.round && (
          <span className="rounded-full bg-gold px-3 py-1 text-[14px] font-bold text-navy">
            {t('picked.badge', { month: monthLabel(entry.round, locale) })}
          </span>
        )}
      </p>
    </Link>
  )
}

/** Before the first entry: one real photo of the kind of shot we mean, marked as an example. */
function PhotoExample({ label }: { label: string }) {
  const p = EXAMPLES.street
  return (
    <figure>
      <div className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={p.src} alt={p.alt} width={p.w} height={p.h} className="h-auto w-full rounded-[20px] object-cover shadow-[0_8px_24px_rgba(25,26,46,0.12)]" />
      </div>
      <figcaption className="mt-3 text-[15px] text-navy">
        <span className="mr-2 rounded-full bg-white px-3 py-1 text-[14px] font-bold text-navy">{label}</span>
        {p.alt}
      </figcaption>
    </figure>
  )
}

/** The pictures credited at the foot of the page, for this kind of call. */
function exampleCredits(kind: CallKind): { src: string; credit: string; url: string }[] {
  return kind === 'meme' ? MEME_EXAMPLES : kind === 'art' ? ART_EXAMPLES : Object.values(EXAMPLES)
}

/** Before the first entry: a real painting of people walking in Boston, with what it is under it. */
function ArtExample() {
  const a = ART_EXAMPLES[0]
  return (
    <figure>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={a.src} alt={a.alt} width={a.w} height={a.h} className="h-auto w-full rounded-[20px] shadow-[0_8px_24px_rgba(25,26,46,0.12)]" />
      <figcaption className="mt-3 text-[15px] text-navy">{a.label}</figcaption>
    </figure>
  )
}

/** Before the first entry: a meme we made from a credited photo, marked as an example. */
function MemeExample({ label }: { label: string }) {
  const m = MEME_EXAMPLES[0]
  return (
    <figure>
      <div className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={m.src} alt={m.alt} width={m.w} height={m.h} className="h-auto w-full rounded-[20px] shadow-[0_8px_24px_rgba(25,26,46,0.12)]" />
      </div>
      <figcaption className="mt-2 text-[15px] font-bold text-navy">{label}</figcaption>
    </figure>
  )
}

/**
 * What to photograph: one card per kind of photo, each with a real example,
 * what to shoot, and what we'll do with it (linking to those pages today).
 * Phones get a compact row per kind so all five fit on a couple of screens.
 */
function ShotList({ c }: { c: ChallengeView }) {
  return (
    <ul className="-mx-6 mt-8 flex snap-x snap-mandatory scroll-px-6 gap-4 overflow-x-auto px-6 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
      {(c.shot_list ?? []).map((s) => {
        const ex = EXAMPLES[s.key]
        return (
          <li key={s.key} className="w-[84%] shrink-0 snap-start rounded-[16px] bg-white pb-5 sm:w-auto">
            {ex && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={ex.src} alt={ex.alt} width={ex.w} height={ex.h} loading="lazy"
                className="aspect-[3/2] w-full rounded-t-[16px] object-cover" />
            )}
            <div className="px-5 pt-4">
              <h3 className="font-headline text-[1.1875rem] font-extrabold leading-snug text-navy">{s.shot}</h3>
              <p className="mt-1.5 text-[15px] leading-relaxed text-navy">{s.tip}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
                {s.where}{' '}
                {s.href && s.link && <Link href={s.href} className="font-bold text-forest underline underline-offset-4">{s.link}</Link>}
              </p>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

/** The how-to moments, grouped, each linked to the guide it would illustrate. */
function Scenarios({ c, locale, link }: { c: ChallengeView; locale: SiteLocale; link: (path: string) => string }) {
  const t = translator(callStrings, locale)
  const groups = c.scenarios ?? []
  const total = groups.reduce((a, g) => a + g.items.length, 0)
  return (
    <details className="group mt-6 rounded-[16px] border-2 border-navy/[0.12] bg-white" id="scenarios">
      <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 px-5 py-3">
        <span className="font-headline text-[1.1875rem] font-extrabold text-navy">{t('scen.title_n', { n: total })}</span>
        <span aria-hidden className="text-[1.5rem] font-bold text-forest transition-transform group-open:rotate-45">+</span>
      </summary>
      <div className="grid gap-8 px-5 pb-6 pt-1 md:grid-cols-2">
        {groups.map((g) => (
          <div key={g.group}>
            <h4 className="text-[1.0625rem] font-bold text-navy">{g.group}</h4>
            <ul className="mt-2 divide-y-2 divide-navy/[0.08] border-y-2 border-navy/[0.12]">
              {g.items.map((it) => (
                <li key={it.scenario} className="py-2.5">
                  <p className="text-[16px] leading-snug text-navy">{it.scenario}</p>
                  {it.guide_slug
                    ? <Link href={link(`/guides/${it.guide_slug}`)} className="mt-0.5 inline-block text-[15px] font-bold text-forest underline-offset-4 hover:underline">{t('scen.guide', { guide: it.guide })}</Link>
                    : <p className="mt-0.5 text-[15px] text-ink-soft">{t('scen.guide', { guide: it.guide })}</p>}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </details>
  )
}

/** What every entry needs, as a short checklist. */
function Before({ lines, title }: { lines: string[]; title: string }) {
  if (!lines?.length) return null
  return (
    <div className="mt-10">
      <h3 className={H3}>{title}</h3>
      <ul className="mt-4 grid max-w-[900px] gap-x-8 gap-y-3 md:grid-cols-2">
        {lines.map((line) => (
          <li key={line} className="flex gap-3 text-[1.0625rem] leading-relaxed text-navy">
            <Check size={22} weight="regular" className="mt-0.5 shrink-0 text-forest" aria-hidden />
            <span>{line}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function ImageCard({ entry, c, href, badge, locale }: { entry: EntryView; c: ChallengeView; href: string; badge?: string; locale: SiteLocale }) {
  return (
    <li>
      <Link href={href} className="group block">
        <div className="relative">
          {entry.image_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={entry.image_url} alt={entry.says} loading="lazy" className="aspect-[4/3] w-full rounded-[14px] bg-white object-cover transition-opacity group-hover:opacity-90" />
          )}
        </div>
        <p className="mt-3 font-headline text-[1.125rem] font-extrabold leading-snug text-navy">{entry.title}</p>
        <p className="text-[15px] text-ink-soft">{entry.credit_name} · {callCategory(c, entry.category, locale)}</p>
        {badge && <p className="mt-2"><span className="rounded-full bg-gold px-3 py-1 text-[14px] font-bold text-navy">{badge}</span></p>}
      </Link>
    </li>
  )
}
