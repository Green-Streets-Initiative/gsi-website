'use client'

import { useState } from 'react'
import NewInfraRow from '@/components/new-infra/NewInfraRow'
import InfraMap, { hasLine } from '@/components/new-infra/InfraMap'
import { openedTitle, type OpenedItem } from '@/lib/new-infra'
import type { SiteLocale } from '@/lib/site-i18n'
import { DRAWN_MAP_ATTRIBUTION } from '@/lib/maps/drawn/palette'

/**
 * The town page's new stretches: one map with every stretch drawn and named,
 * then the list. Pointing at or tapping a row makes its stretch stand out on
 * the map, so a reader can see which line is which (Keith 2026-12-04: "How
 * can we show where these new stretches are?").
 */
export default function NewInTownList({ opened, mapTitle, locale = 'en' }: { opened: OpenedItem[]; mapTitle: string; locale?: SiteLocale }) {
  const [selected, setSelected] = useState<number | null>(null)
  const drawn = opened.map((o, i) => ({ o, i })).filter(({ o }) => hasLine(o))
  const mapIndex = (i: number) => {
    const k = drawn.findIndex((d) => d.i === i)
    return k < 0 ? null : k
  }

  return (
    <>
      {drawn.length > 0 && (
        <figure className="mb-4">
        <div className="overflow-hidden rounded-2xl border border-navy/10">
          <InfraMap
            lines={drawn.map(({ o }) => ({ line: o.line!, label: o.name ?? openedTitle(o, locale) }))}
            selected={selected === null ? null : mapIndex(selected)}
            width={720}
            height={480}
            minZoom={11}
            maxZoom={16}
            title={mapTitle}
            className="aspect-[3/2] w-full"
          />
        </div>
        <figcaption className="mt-1 text-right text-[12px] text-ink-soft">{DRAWN_MAP_ATTRIBUTION}</figcaption>
        </figure>
      )}
      <ul className="divide-y divide-navy/10 border-y border-navy/15" onMouseLeave={() => setSelected(null)}>
        {opened.map((o, i) => (
          <li
            key={i}
            className={`py-3 transition-colors ${selected === i ? 'bg-green-deep/5' : ''}`}
            onMouseEnter={() => setSelected(i)}
            onFocus={() => setSelected(i)}
            onClick={() => setSelected(i)}
          >
            <NewInfraRow o={o} onRoute={false} showTown={false} tone="town" locale={locale} />
          </li>
        ))}
      </ul>
    </>
  )
}
