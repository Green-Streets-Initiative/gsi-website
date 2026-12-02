'use client'

import { useEffect, useState } from 'react'
import NotFound from '@/app/not-found'
import EntryShare from './EntryShare'
import ImageEntry from './ImageEntry'
import { fetchEntry, isMonthly, readPerson, type EntryResponse } from '../../_lib/api'
import type { SiteLocale } from '@/lib/site-i18n'

/**
 * An entry the public can't see yet, such as a 13-to-17 entrant's while it
 * waits for a parent's OK. The server has no sign-in, so this asks again with
 * the entrant's own token from this browser; anyone else gets "not found".
 */
export default function OwnEntry({ slug, id, preview, locale }: { slug: string; id: string; preview: string; locale: SiteLocale }) {
  const [data, setData] = useState<EntryResponse | null | 'loading'>('loading')
  useEffect(() => {
    const p = readPerson()
    const load = p ? fetchEntry(id, preview, p.token).then((d) => (d && d.challenge.slug === slug ? d : null)) : Promise.resolve(null)
    load.catch(() => null).then(setData)
  }, [slug, id, preview])
  useEffect(() => {
    // The server titled the page "not found"; its entrant sees their entry's title.
    if (data && data !== 'loading') document.title = `${data.entry.title} | ${data.challenge.title} | Green Streets Initiative`
  }, [data])
  if (data === 'loading') return <main className="min-h-[70vh] bg-cream" />
  if (!data) return <NotFound />
  return (
    <main className="min-h-[70vh] bg-cream">
      {isMonthly(data.challenge)
        ? <ImageEntry initial={data} preview={preview} locale={locale} />
        : <EntryShare initial={data} preview={preview} locale={locale} />}
    </main>
  )
}
