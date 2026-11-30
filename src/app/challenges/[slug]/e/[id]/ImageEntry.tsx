'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { fetchEntry, monthLabel, readPerson, withPreview, type EntryResponse } from '../../_lib/api'
import { PRIMARY } from '../../_components/EmailGate'
import ShareButton from '../../_components/ShareButton'
import { callCategory } from '../../enter/ImageEnterFlow'
import { translator, withLang, type SiteLocale } from '@/lib/site-i18n'
import { rich } from '@/lib/site-strings/challenges'
import { callStrings } from '@/lib/site-strings/creative-calls'

/**
 * One photo or meme's page: the image first, who made it, the credit line to
 * copy (anyone may use it under CC BY 4.0), then the one next step: make
 * your own.
 */
export default function ImageEntry({ initial, preview, locale = 'en' }: { initial: EntryResponse; preview: string; locale?: SiteLocale }) {
  const t = translator(callStrings, locale)
  const [data, setData] = useState(initial)
  const [copied, setCopied] = useState(false)
  const { challenge: c, entry: e } = data
  const meme = c.slug.startsWith('meme')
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
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {e.picked && e.round && (
          <span className="rounded-full bg-gold px-3 py-1 text-[14px] font-bold text-navy">{t('picked.badge', { month: monthLabel(e.round, locale) })}</span>
        )}
        <span className="rounded-full bg-white px-3 py-1 text-[14px] font-bold text-navy">{callCategory(c, e.category, locale)}</span>
      </div>
      <h1 className="mt-3 font-headline text-[clamp(2rem,4.6vw,3rem)] font-extrabold leading-[1.05] tracking-[-0.01em] text-navy">{e.title}</h1>
      <p className="mt-2 text-[16px] text-ink-soft">{t('entry.by', { name: e.credit_name })}</p>

      {e.image_url && (
        <figure className="mt-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={e.image_url} alt={e.says} width={e.image_width ?? undefined} height={e.image_height ?? undefined}
            className="mx-auto h-auto max-h-[80vh] w-auto max-w-full rounded-[16px] bg-white" />
          <figcaption className="mt-4 text-[1.125rem] leading-relaxed text-navy">{e.says}</figcaption>
        </figure>
      )}

      {e.mine && e.status === 'pending' && (
        <p className="mt-5 rounded-[14px] bg-white px-4 py-3 text-[15px] text-navy">{t('entry.pending_only')}</p>
      )}

      {e.credit_line && (
        <div className="mt-6 rounded-[16px] border-2 border-navy/[0.12] bg-white p-4">
          <p className="text-[14px] font-bold uppercase tracking-[0.04em] text-ink-soft">{t('entry.credit')}</p>
          <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <p className="font-mono text-[15px] text-navy">{e.credit_line}</p>
            <button type="button" onClick={copy} className="inline-flex min-h-[44px] items-center font-bold text-forest underline-offset-4 hover:underline">
              {copied ? t('entry.copied') : t('entry.copy')}
            </button>
          </div>
          <p className="mt-2 text-[15px] text-ink-soft">
            {rich(t('entry.license'), {
              link: <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" className="font-bold text-forest underline underline-offset-4">CC BY 4.0</a>,
            })}
          </p>
        </div>
      )}

      <div className="mt-8 rounded-[20px] bg-white p-5 sm:p-6">
        <p className="font-headline text-[1.375rem] font-extrabold text-navy">{t('entry.make')}</p>
        <p className="mt-1 text-[16px] text-ink-soft">{t('entry.make_d')}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
          {c.phase === 'open' && (
            <Link href={link(`/challenges/${c.slug}/enter`)} className={PRIMARY}>{t(meme ? 'cta.meme' : 'cta.photo')}</Link>
          )}
          <Link href={link(`/challenges/${c.slug}#entries`)} className="inline-flex min-h-[44px] items-center font-bold text-forest underline-offset-4 hover:underline">
            {t('entry.see_all')}
          </Link>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <ShareButton url={e.share_url} title={e.title} locale={locale} />
      </div>
    </div>
  )
}
