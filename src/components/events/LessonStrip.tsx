import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import PhotoCredit from '@/components/PhotoCredit'
import { withLang } from '@/lib/site-i18n'
import { useEventsI18n } from './EventsTone'

/**
 * The free 1:1 street lesson, above the list when someone picks "Easy rides"
 * (Keith 2026-12-01, option B of docs/mockups-2026-12-lessons): people who
 * look for beginner rides are the ones a lesson helps most. Same street photo
 * as /bike-lessons and the /guides card, so the three read as one offer.
 */
export default function LessonStrip({ className = '' }: { className?: string }) {
  const { locale, t } = useEventsI18n()
  return (
    <div className={`relative grid grid-cols-[96px_minmax(0,1fr)] overflow-hidden rounded-2xl bg-(--ev-panel) sm:grid-cols-[140px_minmax(0,1fr)_auto] ${className}`}>
      <figure className="relative min-h-[132px] sm:min-h-[112px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/bike-lessons/washington-st-boston.jpg"
          alt=""
          width={1400}
          height={934}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: '55% 35%' }}
        />
      </figure>
      <div className="px-4 py-3.5 sm:py-4">
        <h2 className="font-(family-name:--font-headline) text-[18px] font-extrabold leading-snug text-(--ev-ink)">
          {/* The whole strip is one link (stretched); the credit sits above it. */}
          <Link
            href={withLang('/bike-lessons?utm_source=events_easy#street-lesson', locale)}
            className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:rounded-2xl focus-visible:after:outline-2 focus-visible:after:outline-(--ev-accent)"
          >
            {t('lesson.title')}
          </Link>
        </h2>
        <p className="mt-1 text-pretty text-[15px] leading-snug text-(--ev-ink-85)">{t('lesson.body')}</p>
        <span className="mt-2 inline-flex items-center gap-1 text-[15px] font-semibold text-(--ev-accent) sm:hidden">
          {t('lesson.cta')} <ArrowRight size={16} aria-hidden="true" />
        </span>
        <PhotoCredit
          text="Aaron Doucett / Unsplash"
          url="https://unsplash.com/@adoucett"
          className="relative z-10 mt-1.5 block text-[12px] text-(--ev-ink-75)"
          linkClassName="underline underline-offset-2"
        />
      </div>
      <span className="hidden items-center gap-1.5 pr-5 text-[15px] font-semibold whitespace-nowrap text-(--ev-accent) sm:inline-flex">
        {t('lesson.cta')} <ArrowRight size={16} aria-hidden="true" />
      </span>
    </div>
  )
}
