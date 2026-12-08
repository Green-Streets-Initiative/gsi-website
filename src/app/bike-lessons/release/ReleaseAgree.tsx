'use client'

import { useEffect, useState } from 'react'
import { translator, type SiteLocale } from '@/lib/site-i18n'
import { bikeLessonsStrings } from '@/lib/site-strings/bike-lessons'
import ReleaseText, { useLessonTerms } from '../ReleaseText'

/*
 * The release for a free street lesson (Shift 01954). Without a token it is
 * the release to read (linked from the release itself and the instructor
 * terms). With the learner's token (from the email that says who will teach
 * them) it asks them to agree, for anyone who asked before the release
 * existed or from an older app.
 */

const FIELD =
  'min-h-[48px] w-full rounded-xl border border-navy/15 bg-white px-4 py-3 text-[1rem] text-navy outline-none transition-colors focus:border-forest'
const LABEL = 'mb-1 block text-[0.9375rem] font-semibold text-navy'

type View = { state: 'loading' } | { state: 'missing' } | { state: 'ok'; first: string | null; signed: boolean }

export default function ReleaseAgree({ token, locale = 'en', title }: { token?: string; locale?: SiteLocale; title?: string }) {
  const t = translator(bikeLessonsStrings, locale)
  const { release, ready } = useLessonTerms()
  const [view, setView] = useState<View>(token ? { state: 'loading' } : { state: 'ok', first: null, signed: false })
  const [signer, setSigner] = useState<'self' | 'parent'>('self')
  const [parentName, setParentName] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!token) return
    fetch('/api/free-lesson', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'release_get', token }),
    })
      .then((r) => r.json())
      .then((d) => setView(d?.ok ? { state: 'ok', first: d.first ?? null, signed: !!d.signed } : { state: 'missing' }))
      .catch(() => setView({ state: 'missing' }))
  }, [token])

  async function agree(e: React.FormEvent) {
    e.preventDefault()
    if (!release || !token) return
    if (signer === 'parent' && parentName.trim().length < 2) return setError(t('lessons.err_parent'))
    if (!agreed) return setError(t('lessons.err_release'))
    setSending(true)
    try {
      const res = await fetch('/api/free-lesson', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'release_agree',
          token,
          release: { terms: release.id, signer, parent_name: signer === 'parent' ? parentName.trim() : null },
        }),
      })
      const d = await res.json().catch(() => null)
      if (res.ok && d?.ok) {
        setView({ state: 'ok', first: d.first ?? null, signed: !!d.signed })
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
      else setError(t('lessons.err_failed'))
    } catch {
      setError(t('lessons.err_failed'))
    } finally {
      setSending(false)
    }
  }

  if (view.state === 'missing') return <p className="text-[1rem] leading-[1.55] text-navy">{t('lessons.release_missing')}</p>
  if (!ready || view.state === 'loading') return <div className="h-[320px] animate-pulse rounded-xl bg-navy/5" aria-hidden="true" />
  if (!release) return <p className="text-[1rem] leading-[1.55] text-navy">{t('lessons.release_missing')}</p>

  if (token && view.signed) {
    return (
      <div className="rounded-2xl border border-forest/30 bg-forest/10 px-5 py-4">
        <p className="text-[1.125rem] font-bold leading-snug text-forest">{t('lessons.release_done')}</p>
        <p className="mt-2 text-[1rem] leading-[1.55] text-navy">{t('lessons.release_done_body')}</p>
      </div>
    )
  }

  return (
    <form onSubmit={agree} noValidate>
      {title && <h1 className="mb-4 text-[1.75rem] font-bold leading-tight text-navy">{title}</h1>}
      <ReleaseText terms={release} scroll={!!token} />
      {locale !== 'en' && <p className="mt-2 text-[0.875rem] leading-snug text-navy/80">{t('lessons.release_english')}</p>}
      {token && (
        <>
          <p className={`${LABEL} mt-5`}>{t('lessons.release_for')}</p>
          <div className="flex flex-col gap-2 sm:flex-row" role="radiogroup" aria-label={t('lessons.release_for')}>
            {(['self', 'parent'] as const).map((v) => (
              <label
                key={v}
                className={`flex min-h-[48px] flex-1 cursor-pointer items-center gap-3 rounded-xl border px-4 ${
                  signer === v ? 'border-forest bg-forest/10' : 'border-navy/15 bg-white'
                }`}
              >
                <input
                  type="radio"
                  name="release-signer"
                  checked={signer === v}
                  onChange={() => {
                    setSigner(v)
                    setError('')
                  }}
                  className="h-5 w-5 shrink-0 accent-forest"
                />
                <span className="text-[1rem] text-navy">{t(v === 'self' ? 'lessons.release_me' : 'lessons.release_child')}</span>
              </label>
            ))}
          </div>
          {signer === 'parent' && (
            <label className="mt-3 block">
              <span className={LABEL}>{t('lessons.release_parent')}</span>
              <input
                type="text"
                value={parentName}
                onChange={(e) => {
                  setParentName(e.target.value)
                  setError('')
                }}
                autoComplete="name"
                maxLength={80}
                className={FIELD}
              />
            </label>
          )}
          <label className="mt-4 flex min-h-[48px] cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => {
                setAgreed(e.target.checked)
                setError('')
              }}
              className="mt-0.5 h-5 w-5 shrink-0 accent-forest"
            />
            <span className="text-[1rem] font-semibold leading-snug text-navy">{t('lessons.release_agree')}</span>
          </label>
          <button
            type="submit"
            disabled={sending}
            className="mt-4 min-h-[48px] w-full rounded-full bg-forest px-6 text-[1rem] font-bold text-white hover:opacity-90 disabled:opacity-50"
          >
            {t('lessons.release_send')}
          </button>
          {error && (
            <p className="mt-2 text-[0.9375rem] font-semibold text-[#B42318]" role="alert">
              {error}
            </p>
          )}
        </>
      )}
    </form>
  )
}
