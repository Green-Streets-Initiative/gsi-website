import Link from 'next/link'
import { Camera } from 'lucide-react'
import { translator, withLang, type SiteLocale } from '@/lib/site-i18n'
import { photoAskHref, photoAskStrings } from '@/lib/site-strings/photo-asks'

/**
 * "No photo of the {name} yet": stands where a trail's or Roam's photo would
 * be, on pages that don't have a real one (Shift 02014, Keith 2026-12-19).
 * It opens the Photo of the Month form with the place filled in, so the best
 * photo can go on this page. It goes away once the page has a photo.
 */
export default function PhotoAskCard({ kind, id, name, locale, className = '' }: {
  kind: 'trail' | 'roam'
  id: string
  name: string
  locale: SiteLocale
  className?: string
}) {
  const t = translator(photoAskStrings, locale)
  return (
    <aside
      aria-labelledby={`photo-ask-${id}`}
      className={`flex flex-col justify-center rounded-[18px] border-2 border-dashed border-navy/[0.2] bg-white px-6 py-7 lg:min-h-[275px] lg:px-8 ${className}`}
    >
      <Camera size={28} className="text-forest" aria-hidden />
      <h2 id={`photo-ask-${id}`} className="mt-3 font-serif text-[1.625rem] font-normal leading-[1.15] text-navy">
        {t(kind === 'trail' ? 'trail.title' : 'roam.title', { name })}
      </h2>
      <p className="mt-2 text-[1rem] leading-[1.5] text-ink-soft">{t(kind === 'trail' ? 'trail.body' : 'roam.body')}</p>
      <Link
        href={withLang(photoAskHref(`${kind}:${id}`), locale)}
        className="mt-5 inline-flex min-h-[48px] w-fit items-center justify-center rounded-full bg-navy px-7 text-[16px] font-bold text-white transition-opacity hover:opacity-90"
      >
        {t('button')}
      </Link>
    </aside>
  )
}
