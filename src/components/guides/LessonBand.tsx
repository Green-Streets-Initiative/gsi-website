import Link from 'next/link'
import PhotoCredit from '@/components/PhotoCredit'
import { BUTTON } from '@/app/move-in/sign'
import { translator, withLang, type SiteLocale } from '@/lib/site-i18n'
import { guidesIndexStrings } from '@/lib/site-strings/guides-index'
import { bikeLessonsStrings } from '@/lib/site-strings/bike-lessons'

/**
 * The free 1:1 street lesson, first thing in the guides library (Keith
 * 2026-12-01: /bike-lessons had no way in from the site's menus). People who
 * open Guides are often the ones nervous about riding (`first-timer`,
 * `new-mover`, `fed-up-commuter` in personas.md). Same street photo as the
 * lessons page, so the two read as one offer.
 */
const PHOTO = {
  // Washington Street at the Paramount, Downtown Crossing (Unsplash License, unsplash.com/photos/JwAeeifBANs).
  src: '/bike-lessons/washington-st-boston.jpg',
  width: 1400,
  height: 934,
  credit: 'Aaron Doucett / Unsplash',
  url: 'https://unsplash.com/@adoucett',
  position: '55% 35%',
}

export default function LessonBand({ locale }: { locale: SiteLocale }) {
  const t = translator(guidesIndexStrings, locale)
  const tl = translator(bikeLessonsStrings, locale)
  const chips = [t('guidesidx.lesson_free'), t('guidesidx.lesson_one'), tl('lessons.fact_where')]
  return (
    <section aria-labelledby="guides-lesson" className="grid overflow-hidden rounded-[16px] border border-navy/10 bg-white md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <figure className="relative h-[170px] bg-navy/10 md:h-auto md:min-h-[260px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={PHOTO.src}
          alt={tl('lessons.photo_alt')}
          width={PHOTO.width}
          height={PHOTO.height}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: PHOTO.position }}
        />
        <figcaption className="absolute bottom-2 right-2 whitespace-nowrap rounded-md bg-[rgba(25,26,46,.6)] px-2 py-0.5 text-[0.75rem] leading-snug text-white">
          <PhotoCredit text={PHOTO.credit} url={PHOTO.url} linkClassName="underline-offset-2 hover:underline" />
        </figcaption>
      </figure>
      <div className="p-6 sm:p-8">
        <h2 id="guides-lesson" className="font-serif text-[clamp(1.5rem,3vw,1.875rem)] leading-[1.12] text-navy">
          {t('guidesidx.lesson_title')}
        </h2>
        <p className="mt-3 max-w-[520px] text-pretty text-[1.0625rem] leading-[1.55] text-navy">{t('guidesidx.lesson_body')}</p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {chips.map((c) => (
            <li key={c} className="rounded-full bg-forest/10 px-3 py-1 text-[0.875rem] font-semibold text-forest">
              {c}
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link href={withLang('/bike-lessons?utm_source=guides_index#street-lesson', locale)} className={BUTTON}>
            {tl('lessons.form_title')}
          </Link>
          <Link
            href={withLang('/bike-lessons?utm_source=guides_index#classes', locale)}
            className="text-[1rem] font-semibold text-forest underline underline-offset-4 hover:opacity-80"
          >
            {tl('lessons.other_learn')} {tl('lessons.other_learn_link')}
          </Link>
        </div>
      </div>
    </section>
  )
}
