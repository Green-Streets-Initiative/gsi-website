'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ApiError, errorText, LICENSE, longDay, post, type EntryView, type ParentView } from '../_lib/api'
import { Player } from '../_components/Video'
import { PRIMARY } from '../_components/EmailGate'
import { translator, withLang, type SiteLocale } from '@/lib/site-i18n'
import { rich } from '@/lib/site-strings/challenges'
import { callStrings } from '@/lib/site-strings/creative-calls'

/**
 * The parent's page: the piece, what saying OK means, one button. Reads
 * #e=<entry>&k=<key> from the link in the parent's email. A Commercial Break
 * ad (view.video) plays here, so the parent watches it before saying OK.
 */
export default function ParentOk({ locale = 'en' }: { locale?: SiteLocale }) {
  const t = translator(callStrings, locale)
  const [ids, setIds] = useState<{ e: string; k: string } | null>(null)
  const [view, setView] = useState<ParentView | null>(null)
  const [bad, setBad] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const h = new URLSearchParams(window.location.hash.slice(1))
    const e = h.get('e') ?? '', k = h.get('k') ?? ''
    if (!e || !k) { setBad(true); return }
    setIds({ e, k })
    post<ParentView>({ action: 'parent_read', entry_id: e, key: k }).then(setView).catch(() => setBad(true))
  }, [])

  async function sayOk() {
    if (!ids) return
    setBusy(true)
    setError(null)
    try {
      setView(await post<ParentView>({ action: 'parent_ok', entry_id: ids.e, key: ids.k }))
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) setBad(true)
      else setError(errorText(err, locale, 'Something went wrong. Try again in a minute.'))
    } finally {
      setBusy(false)
    }
  }

  const mail = <a href="mailto:info@gogreenstreets.org" className="font-bold text-forest underline underline-offset-4 [overflow-wrap:anywhere]">info@gogreenstreets.org</a>
  if (bad) {
    return (
      <Panel title={t('ok.bad_title')}>
        <p className="text-[16px] leading-relaxed text-navy">{rich(t('ok.bad'), { email: mail })}</p>
      </Panel>
    )
  }
  // The card's shape while the ad loads, so the page never sits empty (gate review 16).
  if (!view) {
    const bar = 'rounded-[12px] bg-navy/[0.07] motion-safe:animate-pulse'
    return (
      <Panel title="">
        <div role="status" aria-label={t('ok.loading')} className="space-y-4">
          <div className={`${bar} h-8 w-3/4`} />
          <div className={`${bar} aspect-[4/3] w-full max-h-[340px]`} />
          <div className={`${bar} h-5 w-1/2`} />
          <div className={`${bar} h-5 w-2/3`} />
          <div className={`${bar} h-[52px] w-40 rounded-full`} />
        </div>
      </Panel>
    )
  }

  const e = view.entry
  const first = view.first_name
  const ad = view.video && view.entry.platform ? (
    <figure className="mb-6 rounded-[16px] bg-white p-3">
      <Player entry={{ ...e, category: '', created_at: '', finalist_rank: null, award: null, vote_count: null } as unknown as EntryView} locale={locale} />
      <figcaption className="mt-3 px-1 text-[1rem] leading-snug text-navy">
        <span className="block font-bold">{e.title}</span>
        <span className="mt-0.5 block">{e.says}</span>
      </figcaption>
    </figure>
  ) : null
  const piece = ad ?? (e.image_url && (
    <figure className="mb-6 rounded-[16px] bg-white p-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={e.image_url} alt={e.says} width={e.image_width ?? undefined} height={e.image_height ?? undefined}
        className="mx-auto h-auto max-h-[280px] sm:max-h-[340px] w-auto max-w-full rounded-[10px]" />
      <figcaption className="mt-3 px-1 text-[1rem] leading-snug text-navy">
        <span className="block font-bold">{e.title}</span>
        <span className="mt-0.5 block">{e.says}</span>
      </figcaption>
    </figure>
  ))

  if (view.state === 'removed') {
    return (
      <Panel title={t('ok.removed_title')}>
        <p className="text-[16px] leading-relaxed text-navy">{t('ok.removed', { first })}</p>
      </Panel>
    )
  }

  if (view.state === 'ok') {
    return (
      <Panel title={t('ok.done_title', { title: e.title })}>
        {piece}
        <p className="text-[16px] leading-relaxed text-navy">
          {t('ok.done', { challenge: view.challenge.title, first })}
        </p>
        <Link href={withLang(`/challenges/${view.challenge.slug}/e/${e.id}`, locale)} className={`${PRIMARY} mt-6`}>{t('ok.see')}</Link>
      </Panel>
    )
  }

  const rules = (
    <Link href={withLang(`/challenges/${view.challenge.slug}/rules`, locale)} target="_blank" className="font-bold text-forest underline underline-offset-4">
      {t('confirm.rules_link')}
    </Link>
  )
  return (
    <Panel title={t('ok.title', { first, challenge: view.challenge.title })}>
      {piece}
      <p className="text-[16px] leading-relaxed text-navy">{t('ok.lede', { first })}</p>
      <p className="mt-5 text-[16px] font-bold text-navy">{t('ok.when')}</p>
      <ul className="mt-2 space-y-2">
        {(view.video ? [
          rich(t('ok.gallery_ad', { first, challenge: view.challenge.title }), { credit: <span className="font-bold">{e.credit_name}</span> }),
          t('ok.license_ad', { first, close: view.challenge.entries_close_at ? longDay(view.challenge.entries_close_at, locale) : '' }),
          t(e.platform === 'image' ? 'ok.people_still' : 'ok.people_ad', { first }),
          t(e.platform === 'image' ? 'ok.prize_still' : 'ok.prize_ad'),
        ] : [
          rich(t('ok.gallery', { first }), { credit: <span className="font-bold">{e.credit_name}</span> }),
          rich(t('ok.license', { first }), {
            link: <a href={LICENSE.url} target="_blank" rel="noopener noreferrer" className="font-bold text-forest underline underline-offset-4">{LICENSE.name}</a>,
          }),
          t('ok.prize'),
        ]).map((item, i) => (
          <li key={i} className="flex gap-3 text-[16px] leading-[1.6] text-navy">
            <span aria-hidden className="mt-[0.65em] h-1.5 w-1.5 shrink-0 rounded-full bg-forest" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
      {error && <p role="alert" className="mt-5 text-[15px] font-semibold text-ep-danger">{error}</p>}
      <button type="button" onClick={() => void sayOk()} disabled={busy} className={`${PRIMARY} mt-7`}>
        {busy ? t('ok.saving') : t('ok.button')}
      </button>
      <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">
        {rich(t('ok.agree'), { link: rules })} {t(view.video ? 'ok.no_ad' : 'ok.deadline', { date: longDay(view.deadline, locale) })}
      </p>
    </Panel>
  )
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[640px] px-6 pb-20 pt-[96px]">
      {title && <h1 className="font-headline text-[clamp(2rem,4.6vw,2.75rem)] font-extrabold leading-[1.05] tracking-[-0.01em] text-navy">{title}</h1>}
      <div className="mt-6">{children}</div>
    </div>
  )
}
