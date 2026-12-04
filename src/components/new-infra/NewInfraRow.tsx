'use client'

import { useState } from 'react'
import { ArrowRight, ShieldCheck } from 'lucide-react'
import { openedEnds, openedLink, openedMeta, openedPhoto, openedPlace, openedTitle, type OpenedItem } from '@/lib/new-infra'
import InfraMap, { hasLine } from '@/components/new-infra/InfraMap'
import type { SiteLocale } from '@/lib/site-i18n'

/**
 * One opened stretch, the same on the ride page and the town page: a picture
 * of it (the trail's photo, or Street View taken after it opened, else the
 * stretch drawn on our map), what it is, when it opened and how long, where it
 * runs ("From Davis Square to Somerville Ave"), and where to read more.
 * Street View is only used when Google's picture is newer than the lane, which
 * for a lane opened this season is rare, so most rows show the map.
 * `tone` picks the page's palette: the ride page's event tokens or the town
 * page's cream. `locale` is the page's language; without it the row is English.
 */
export default function NewInfraRow({ o, onRoute, showTown, tone, locale = 'en' }: {
  o: OpenedItem
  onRoute: boolean
  showTown: boolean
  tone: 'ride' | 'town'
  locale?: SiteLocale
}) {
  const photo = openedPhoto(o)
  const [failed, setFailed] = useState(false)
  const place = openedPlace(o, showTown, locale)
  const ends = openedEnds(o, locale, true)
  const title = openedTitle(o, locale)
  const link = openedLink(o, locale)
  const c = tone === 'ride'
    ? { title: 'text-(--ev-ink)', meta: 'text-(--ev-ink-75)', link: 'text-(--ev-accent)', icon: 'bg-(--ev-accent-tint-14) text-(--ev-accent)', thumb: 'bg-(--ev-panel)' }
    : { title: 'text-navy', meta: 'text-ink-soft', link: 'text-green-deep', icon: 'bg-green-deep/10 text-green-deep', thumb: 'bg-navy/5' }

  return (
    <div className="flex gap-3">
      {photo && !failed ? (
        <span className={`relative h-[72px] w-[96px] shrink-0 overflow-hidden rounded-lg ${c.thumb}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo.src}
            alt=""
            loading="lazy"
            onError={() => setFailed(true)}
            className="h-full w-full object-cover"
          />
        </span>
      ) : hasLine(o) ? (
        <span className={`relative h-[72px] w-[96px] shrink-0 overflow-hidden rounded-lg ${c.thumb}`}>
          <InfraMap lines={[{ line: o.line }]} width={192} height={144} minZoom={13} maxZoom={17} title={title} className="h-full w-full" />
        </span>
      ) : (
        <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${c.icon}`}>
          <ShieldCheck size={17} aria-hidden />
        </span>
      )}
      <div className="min-w-0">
        <p className={`text-[15px] font-semibold ${c.title}`}>{title}</p>
        {ends && <p className={`mt-0.5 text-[14px] ${c.meta}`}>{ends}</p>}
        <p className={`${ends ? '' : 'mt-0.5 '}text-[14px] ${c.meta}`}>{openedMeta(o, onRoute, locale)}</p>
        {place && <p className={`text-[14px] ${c.meta}`}>{place}</p>}
        {link && (
          <a
            href={link.href}
            {...(link.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            className={`mt-1 inline-flex items-center gap-1 text-[14px] font-semibold ${c.link} underline-offset-4 hover:underline`}
          >
            {link.label}
            <ArrowRight size={14} aria-hidden />
          </a>
        )}
        {photo && !failed && photo.credit && <p className={`mt-1 text-[13px] ${c.meta}`}>{photo.credit}</p>}
      </div>
    </div>
  )
}
