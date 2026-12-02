'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { byKind, callKind, fetchEntry, LICENSE, longDay, monthLabel, readPerson, withPreview, type EntryResponse } from '../../_lib/api'
import { PRIMARY } from '../../_components/EmailGate'
import ShareButton from '../../_components/ShareButton'
import { callCategory } from '../../enter/ImageEnterFlow'
import { translator, withLang, type SiteLocale } from '@/lib/site-i18n'
import { rich } from '@/lib/site-strings/challenges'
import { callStrings } from '@/lib/site-strings/creative-calls'

/**
 * One photo, meme or artwork's page: the image first, who made it, the credit line to
 * copy (anyone may use it under CC BY-NC 4.0), then the one next step: make
 * your own.
 */
export default function ImageEntry({ initial, preview, locale = 'en' }: { initial: EntryResponse; preview: string; locale?: SiteLocale }) {
  const t = translator(callStrings, locale)
  const [data, setData] = useState(initial)
  const [copied, setCopied] = useState(false)
  const { challenge: c, entry: e } = data
  const kind = callKind(c.slug)
  const link = (path: string) => withLang(withPreview(path, preview), locale)

  useEffect(() => {
    const p = readPerson()
    if (p) fetchEntry(e.id, preview, p.token).then((d) => d && setData(d)).catch(() => {})
  }, [e.id, preview])

  async function copy() {
    if (!e.credit_line) return
    try {
      await navigator.clipboard.writeText(e.credit_line)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch { /* the line stays on screen to copy by hand */ }
  }

  return (
    <div className="mx-auto w-full max-w-[880px] px-6 pb-20 pt-[76px]">
      <Link href={link(`/challenges/${c.slug}`)} className="inline-flex min-h-[44px] items-center text-[15px] font-bold text-forest underline-offset-4 hover:underline">
        &larr; {c.title}
      </Link>
      {/* Title first; the pick and the category sit with the byline under it (no eyebrow: Keith 2026-11-30). */}
      <h1 className="mt-3 font-headline text-[clamp(2rem,4.6vw,3rem)] font-extrabold leading-[1.05] tracking-[-0.01em] text-navy">{e.title}</h1>
      <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-[16px] text-ink-soft">
        <span>{t('entry.by', { name: e.credit_name })} · {callCategory(c, e.category, locale)}</span>
        {e.picked && e.round && (
          <span className="rounded-full bg-gold px-3 py-1 text-[14px] font-bold text-navy">{t('picked.badge', { month: monthLabel(e.round, locale) })}</span>
        )}
      </p>

      {e.image_url && (
        <figure className="mt-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={e.image_url} alt={e.says} width={e.image_width ?? undefined} height={e.image_height ?? undefined}
            className="mx-auto h-auto max-h-[80vh] w-auto max-w-full rounded-[16px] bg-white" />
          <figcaption className="mt-4 text-[1.125rem] leading-relaxed text-navy">{e.says}</figcaption>
        </figure>
      )}

      {e.mine && e.waiting_parent ? (
        <p className="mt-5 rounded-[14px] bg-white px-4 py-3 text-[15px] text-navy">
          {t('entry.waiting_parent', { email: e.parent_email, date: e.parent_deadline ? longDay(e.parent_deadline, locale) : '' })}
        </p>
      ) : e.mine && e.status === 'pending' && (
        <p className="mt-5 rounded-[14px] bg-white px-4 py-3 text-[15px] text-navy">{t('entry.pending_only')}</p>
      )}

      {e.credit_line && (
        <div className="mt-6 rounded-[16px] border-2 border-navy/[0.12] bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <p className="text-[16px] text-navy"><span className="font-bold">{t('entry.credit')}:</span> {e.credit_line}</p>
            <button type="button" onClick={copy} className="inline-flex min-h-[44px] items-center font-bold text-forest underline-offset-4 hover:underline">
              {copied ? t('entry.copied') : t('entry.copy')}
            </button>
          </div>
          <p className="mt-2 text-[15px] text-ink-soft">
            {rich(t('entry.license'), {
              link: <a href={LICENSE.url} target="_blank" rel="noopener noreferrer" className="font-bold text-forest underline underline-offset-4">{LICENSE.name}</a>,
            })}
          </p>
        </div>
      )}

      <div className="mt-8 rounded-[20px] bg-white p-5 sm:p-6">
        <p className="font-headline text-[1.375rem] font-extrabold text-navy">{t(kind === 'photo' ? 'entry.make_photo' : 'entry.make')}</p>
        <p className="mt-1 text-[16px] text-ink-soft">{t('entry.make_d', { title: c.title })}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
          {c.phase === 'open' && (
            <Link href={link(`/challenges/${c.slug}/enter`)} className={PRIMARY}>{t(byKind(kind, { photo: 'cta.photo', meme: 'cta.meme', art: 'cta.art' }))}</Link>
          )}
          <Link href={link(`/challenges/${c.slug}#entries`)} className="inline-flex min-h-[44px] items-center font-bold text-forest underline-offset-4 hover:underline">
            {t('entry.see_all')}
          </Link>
        </div>
      </div>

      {!e.waiting_parent && (
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <ShareButton url={e.share_url} title={e.title} locale={locale} />
        </div>
      )}
    </div>
  )
}
