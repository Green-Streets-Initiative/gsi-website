'use client'

import FormSkeleton from '../_components/FormSkeleton'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import {
  ApiError, byKind, callKind, categoryLabel, errorText, LICENSE, joinNewsletter, longDay, monthLabel, post, readPerson, teenOpen, withPreview, writePerson,
  type AskedPlace, type CallKind, type ChallengeView, type EntryView, type Person,
} from '../_lib/api'
import EmailGate, { INPUT, LABEL, PRIMARY } from '../_components/EmailGate'
import ShareButton from '../_components/ShareButton'
import { track } from '../_lib/track'
import { sendFile } from '../_lib/upload'
import { IMAGE_ACCEPT, IMAGE_MAX_MB, imageTypeOf, readImage, type ImageRead } from '../_lib/image'
import { translator, withLang, type SiteLocale } from '@/lib/site-i18n'
import { creativeStrings, rich } from '@/lib/site-strings/challenges'
import { callStrings } from '@/lib/site-strings/creative-calls'
import { photoAskStrings } from '@/lib/site-strings/photo-asks'

/**
 * Sending a photo, meme or artwork to a monthly call: confirm an email (first time
 * only), choose the image, four short fields and four boxes. The browser
 * reads the image's size and makes the gallery copy; the original goes
 * straight to storage.
 *
 * From Mar 1, 2027 (teenOpen): "18 or older" or "13 to 17" in place of the
 * 18+ box; a teen adds a parent's email, is credited by first name and last
 * initial, and their entry waits for the parent's OK (Keith 2026-11-30).
 */
export default function ImageEnterFlow({ c, preview, locale = 'en', place = null }: { c: ChallengeView; preview: string; locale?: SiteLocale; place?: AskedPlace | null }) {
  const t = translator(callStrings, locale)
  const kind = callKind(c.slug)
  const [person, setPerson] = useState<Person | null>(null)
  const [ready, setReady] = useState(false)
  const [done, setDone] = useState<{ entry: EntryView; share_url: string } | null>(null)

  useEffect(() => {
    setPerson(readPerson())
    setReady(true)
  }, [])

  const link = (path: string) => withLang(withPreview(path, preview), locale)
  const back = link(`/challenges/${c.slug}`)
  const title = t(byKind(kind, { photo: 'enter.title_photo', meme: 'enter.title_meme', art: 'enter.title_art' }))
  // This month's ask, above the email step and the form, so nobody has to go back to the contest page to remember it.
  // From a trail or Roam page's photo ask: that place, and where the photo goes (Shift 02014).
  const pa = translator(photoAskStrings, locale)
  const ask = place ? (
    <div className="mb-6 rounded-[16px] bg-forest px-5 py-4 text-white">
      <p className="text-[17px] font-bold leading-snug">
        {place.kind === 'stop' ? pa('form.stop', { stop: place.name, roam: place.roam_name ?? '' }) : pa(place.kind === 'roam' ? 'form.roam' : 'form.place', { name: place.name })}
      </p>
      <p className="mt-1 text-[16px] leading-snug text-white/90">{pa('form.where')}</p>
    </div>
  ) : (
    <div className="mb-6 rounded-[16px] bg-forest px-5 py-4 text-white">
      <p className="text-[17px] font-bold leading-snug">{c.prompt ?? t(byKind(kind, { photo: 'ask.default_photo', meme: 'ask.default_meme', art: 'ask.default_art' }))}</p>
      <Link href={withLang(withPreview(`/challenges/${c.slug}#send`, preview), locale)} className="mt-1 inline-flex min-h-[44px] items-center font-bold text-white underline underline-offset-4">
        {t(byKind(kind, { photo: 'enter.see_photo', meme: 'enter.see_meme', art: 'enter.see_art' }))}
      </Link>
    </div>
  )

  if (c.phase !== 'open') {
    return (
      <Panel title={t('enter.not_yet')}>
        <p className="text-[16px] text-navy">{t('enter.come_back', { date: longDay(c.opens_at, locale) })}</p>
        <Link href={back} className={`${PRIMARY} mt-5`}>{t('enter.back', { title: c.title })}</Link>
      </Panel>
    )
  }

  if (done?.entry.waiting_parent) {
    return (
      <Panel title={t('done.title_teen')}>
        {done.entry.image_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={done.entry.image_url} alt={done.entry.says} className="mb-5 max-h-[360px] w-auto rounded-[16px] bg-white" />
        )}
        <p className="text-[16px] leading-relaxed text-navy">
          {rich(t('done.teen', { date: done.entry.parent_deadline ? longDay(done.entry.parent_deadline, locale) : '' }), {
            email: <span className="font-bold">{done.entry.parent_email}</span>,
            title: <span className="font-bold">{done.entry.title}</span>,
          })}
        </p>
        <div className="mt-8 flex flex-wrap gap-x-6 border-t-2 border-navy/[0.1] pt-5">
          <Link href={link(`/challenges/${c.slug}/e/${done.entry.id}`)} className="inline-flex min-h-[44px] items-center font-bold text-forest underline-offset-4 hover:underline">
            {t('done.see_page')}
          </Link>
          <button type="button" onClick={() => setDone(null)} className="inline-flex min-h-[44px] items-center font-bold text-navy underline-offset-4 hover:underline">
            {t('mine.another')}
          </button>
        </div>
      </Panel>
    )
  }

  if (done) {
    return (
      <Panel title={t(byKind(kind, { photo: 'done.title_photo', meme: 'done.title_meme', art: 'done.title_art' }))}>
        {done.entry.image_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={done.entry.image_url} alt={done.entry.says} className="mb-5 max-h-[360px] w-auto rounded-[16px] bg-white" />
        )}
        <p className="text-[16px] leading-relaxed text-navy">
          {rich(t(done.entry.status === 'pending' ? 'done.pending' : 'done.ok'), {
            title: <span className="font-bold">{done.entry.title}</span>,
          })}
        </p>
        <p className="mt-3 text-[16px] leading-relaxed text-navy">
          {t('done.pick', { month: monthLabel(done.entry.round ?? c.round ?? '', locale) })}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <ShareButton url={done.share_url} title={done.entry.title} locale={locale} />
          <Link href={link(`/challenges/${c.slug}/e/${done.entry.id}`)} className="inline-flex min-h-[48px] items-center px-2 font-bold text-forest underline-offset-4 hover:underline">
            {t('done.see_page')}
          </Link>
        </div>
        <div className="mt-8 flex flex-wrap gap-x-6 border-t-2 border-navy/[0.1] pt-5">
          <button type="button" onClick={() => setDone(null)} className="inline-flex min-h-[44px] items-center font-bold text-navy underline-offset-4 hover:underline">
            {t('mine.another')}
          </button>
          <Link href={back} className="inline-flex min-h-[44px] items-center font-bold text-navy underline-offset-4 hover:underline">
            {t('enter.back', { title: c.title })}
          </Link>
        </div>
      </Panel>
    )
  }

  if (!ready) return <Panel title={title}><FormSkeleton label={translator(creativeStrings, locale)('gate.checking')} /></Panel>

  if (!person) {
    return (
      <Panel title={title}>
        {ask}
        <EmailGate slug={c.slug} preview={preview} intro={t('enter.intro')} onVerified={setPerson} locale={locale} />
      </Panel>
    )
  }

  return (
    <Panel title={title}>
      {ask}
      <ImageForm c={c} kind={kind} preview={preview} person={person} onDone={setDone} locale={locale} place={place}
        onSignOut={() => { writePerson(null); setPerson(null) }} />
    </Panel>
  )
}

/** The server's error codes in the page's language (English shows the server's own words). */
function callError(err: unknown, locale: SiteLocale, c: ChallengeView, fallback: string): string {
  if (!(err instanceof ApiError)) return err instanceof Error && err.message ? err.message : fallback
  if (locale === 'en') return err.message
  const t = translator(callStrings, locale)
  switch (err.code) {
    case 'confirm': return t('api.confirm')
    case 'no_image': return t('api.no_image')
    case 'title': return t('api.title')
    case 'says': return t('api.says')
    case 'category': return t('api.category')
    case 'limit': return t('api.limit', { n: c.max_entries_per_person })
    case 'cant_open': return t('api.cant_open')
    case 'duplicate': return t('api.duplicate')
    case 'bad_type': return t('api.bad_type')
    case 'too_big': return t('api.too_big', { mb: IMAGE_MAX_MB })
    case 'age': return t('api.age')
    case 'parent_email': return t('api.parent_email')
    case 'parent_same': return t('api.parent_same')
    default: return errorText(err, locale, fallback, { action: 'enter' })
  }
}

function ImageForm({ c, kind, preview, person, onDone, onSignOut, locale, place }: {
  c: ChallengeView
  place: AskedPlace | null
  kind: CallKind
  preview: string
  person: Person
  onDone: (d: { entry: EntryView; share_url: string }) => void
  onSignOut: () => void
  locale: SiteLocale
}) {
  const t = translator(callStrings, locale)
  const minPx = c.min_long_side ?? null
  const [file, setFile] = useState<File | null>(null)
  const [read, setRead] = useState<ImageRead | null>(null)
  const [reading, setReading] = useState(false)
  const [fileError, setFileError] = useState<string | null>(null)
  const [progress, setProgress] = useState<number | null>(null)
  const [title, setTitle] = useState('')
  const [says, setSays] = useState('')
  // A trail or Roam ask picks its own kind of photo; the person can still change it.
  const asked = place ? (place.kind === 'trail' ? 'trail' : 'roam') : ''
  const [category, setCategory] = useState(c.categories.some((k) => k.key === asked) ? asked : '')
  // Someone who signed in to vote gave only an email: the entry asks for the first name.
  const needFirst = !person.first_name
  const [firstName, setFirstName] = useState('')
  const first = person.first_name || firstName.trim()
  const [lastName, setLastName] = useState(person.last_name ?? '')
  const [credit, setCredit] = useState('')
  const [adult, setAdult] = useState(false)
  // Read once, so the form can't change under someone at 9:55 on Mar 1.
  const [teenTrack] = useState(() => teenOpen(c.slug))
  const [age, setAge] = useState<'' | 'adult' | 'teen'>('')
  const [parentEmail, setParentEmail] = useState('')
  const [made, setMade] = useState(false)
  const [people, setPeople] = useState(false)
  const [license, setLicense] = useState(false)
  const [rules, setRules] = useState(false)
  const [newsletter, setNewsletter] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const defaultCredit = `${first}${lastName.trim() ? ` ${lastName.trim()[0].toUpperCase()}.` : ''}`
  const teen = teenTrack && age === 'teen'
  const ageDone = teenTrack ? age === 'adult' || (teen && parentEmail.trim().length > 0) : adult
  const allTicked = ageDone && made && people && license && rules

  useEffect(() => () => { if (read) URL.revokeObjectURL(read.preview) }, [read])

  async function pick(f: File | null) {
    setFile(null)
    setRead(null)
    setFileError(null)
    if (!f) return
    if (!imageTypeOf(f)) { setFileError(t('file.type')); return }
    if (f.size > IMAGE_MAX_MB * 1024 * 1024) {
      setFileError(t('file.too_big', { size: Math.round(f.size / 1024 / 1024), max: IMAGE_MAX_MB }))
      return
    }
    setReading(true)
    try {
      const r = await readImage(f)
      const long = Math.max(r.width, r.height)
      if (minPx && long < minPx) {
        URL.revokeObjectURL(r.preview)
        setFileError(t('file.too_small', { px: long.toLocaleString(), min: minPx.toLocaleString() }))
        return
      }
      setFile(f)
      setRead(r)
    } catch {
      setFileError(t('file.cant_read'))
    } finally {
      setReading(false)
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!file || !read) { setError(t('file.first')); return }
    setBusy(true)
    setError(null)
    try {
      const type = imageTypeOf(file)!
      const start = await post<{ path: string; upload_url: string }>({ action: 'upload_start', slug: c.slug, preview, type, size: file.size }, person.token)
      setProgress(0)
      await sendFile(start.upload_url, file, type, setProgress, locale)
      setProgress(null)
      const r = await post<{ entry: EntryView; share_url: string }>({
        action: 'enter', slug: c.slug, preview, title, says, category,
        image: { path: start.path, width: read.width, height: read.height, display: read.display },
        ...(needFirst ? { first_name: firstName.trim() } : {}),
        ...(place ? { place: place.ref } : {}),
        last_name: lastName, credit_name: teen ? defaultCredit : credit.trim() || defaultCredit,
        confirm: teenTrack ? { age, rights: made, people, license, rules } : { adult, rights: made, people, license, rules },
        ...(teen ? { parent_email: parentEmail.trim() } : {}),
        locale,
      }, person.token)
      writePerson({ ...person, first_name: first, last_name: lastName.trim() })
      if (newsletter) joinNewsletter(person.email, first)
      track('creative_entry_submitted', { slug: c.slug, category, platform: 'image', newsletter, place_kind: place?.kind ?? null })
      onDone(r)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) { onSignOut(); return }
      setError(callError(err, locale, c, 'Something went wrong. Try again in a minute.'))
    } finally {
      setBusy(false)
      setProgress(null)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <p className="text-[15px] text-ink-soft">
        {needFirst ? <span>{person.email}</span> : rich(t('form.as'), { name: <span className="font-bold text-navy">{person.first_name}</span>, email: person.email })}{' '}
        <button type="button" onClick={onSignOut} className="font-bold text-forest underline-offset-4 hover:underline">{t('form.not_you')}</button>
      </p>

      <fieldset>
        <legend className={LABEL}>{t(byKind(kind, { photo: 'form.image_photo', meme: 'form.image_meme', art: 'form.image_art' }))}</legend>
        <div className="mt-2">
          {read && file ? (
            <div className="rounded-[16px] bg-white p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={read.preview} alt="" className="mx-auto max-h-[320px] w-auto rounded-[10px]" />
              <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4">
                <p className="min-w-0 truncate text-[15px] text-ink-soft">
                  {t('form.size', { w: read.width.toLocaleString(), h: read.height.toLocaleString() })} · {Math.max(1, Math.round(file.size / 1024 / 1024))} MB
                </p>
                <label className="inline-flex min-h-[44px] cursor-pointer items-center font-bold text-forest underline-offset-4 hover:underline">
                  {t('form.choose_other')}
                  <input type="file" accept={IMAGE_ACCEPT} className="sr-only" onChange={(e) => void pick(e.target.files?.[0] ?? null)} />
                </label>
              </div>
            </div>
          ) : (
            <label className="flex min-h-[160px] cursor-pointer flex-col items-center justify-center rounded-[16px] border-2 border-dashed border-navy/[0.24] bg-white px-4 py-6 text-center hover:border-navy/50">
              <span className="text-[17px] font-bold text-navy">{reading ? t('form.reading') : t(byKind(kind, { photo: 'form.choose_photo', meme: 'form.choose_meme', art: 'form.choose_art' }))}</span>
              <span className="mt-1 text-[14px] text-ink-soft">
                {kind === 'meme' ? t('form.hint_meme', { mb: IMAGE_MAX_MB }) : t(kind === 'art' ? 'form.hint_art' : 'form.hint_photo', { mb: IMAGE_MAX_MB, px: (minPx ?? 2000).toLocaleString() })}
              </span>
              <input id="cc-image" type="file" accept={IMAGE_ACCEPT} className="sr-only" disabled={reading} onChange={(e) => void pick(e.target.files?.[0] ?? null)} />
            </label>
          )}
          {fileError && <p role="alert" className="mt-2 text-[15px] font-semibold text-ep-danger">{fileError}</p>}
        </div>
      </fieldset>

      <fieldset>
        <legend className={LABEL}>{t(kind === 'photo' ? 'form.about_photo' : 'form.about_meme')}</legend>
        {kind === 'photo' && <p className="mt-1 text-[15px] text-ink-soft">{t('form.about_photo_hint')}</p>}
        <div className="mt-2 flex flex-wrap gap-2">
          {c.categories.map((k) => (
            <label key={k.key} className={`inline-flex min-h-[46px] cursor-pointer items-center rounded-full border-2 px-5 text-[16px] font-bold ${category === k.key ? 'border-forest bg-forest text-white' : 'border-navy/[0.16] bg-white text-navy hover:border-navy/40'}`}>
              <input type="radio" name="category" value={k.key} checked={category === k.key} onChange={() => setCategory(k.key)} required className="sr-only" />
              {callCategory(c, k.key, locale)}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="block">
        <span className={LABEL}>{t('form.title')}</span>
        <input required value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80}
          placeholder={t(byKind(kind, { photo: 'form.title_ph_photo', meme: 'form.title_ph_meme', art: 'form.title_ph_art' }))} className={INPUT} />
      </label>

      <label className="block">
        <span className={LABEL}>{t(kind === 'photo' ? 'form.says_photo' : 'form.says_meme')}</span>
        <input required value={says} onChange={(e) => setSays(e.target.value)} maxLength={200}
          placeholder={t(byKind(kind, { photo: 'form.says_ph_photo', meme: 'form.says_ph_meme', art: 'form.says_ph_art' }))} className={INPUT} />
      </label>

      {teenTrack && (
        <fieldset>
          <legend className={LABEL}>{t('age.legend')}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {(['adult', 'teen'] as const).map((a) => (
              <label key={a} className={`inline-flex min-h-[46px] cursor-pointer items-center rounded-full border-2 px-5 text-[16px] font-bold ${age === a ? 'border-forest bg-forest text-white' : 'border-navy/[0.16] bg-white text-navy hover:border-navy/40'}`}>
                <input type="radio" name="age" value={a} checked={age === a} onChange={() => setAge(a)} required className="sr-only" />
                {t(a === 'adult' ? 'age.adult' : 'age.teen')}
              </label>
            ))}
          </div>
          <p className="mt-2 text-[14px] text-ink-soft">{t('age.hint')}</p>
        </fieldset>
      )}

      <div className={teen ? '' : 'grid gap-6 sm:grid-cols-2'}>
        {needFirst && (
          <label className="block">
            <span className={LABEL}>{translator(creativeStrings, locale)('gate.first_name')}</span>
            <input required value={firstName} onChange={(e) => setFirstName(e.target.value)} maxLength={40} autoComplete="given-name" className={INPUT} />
          </label>
        )}
        <label className="block">
          <span className={LABEL}>{t('form.last')}</span>
          <input required value={lastName} onChange={(e) => setLastName(e.target.value)} maxLength={40} autoComplete="family-name" className={INPUT} />
          <span className="mt-1.5 block text-[14px] text-ink-soft">{t('form.last_hint')}</span>
        </label>
        {!teen && (
          <label className="block">
            <span className={LABEL}>{t('form.credit')}</span>
            <input value={credit} onChange={(e) => setCredit(e.target.value)} maxLength={80} placeholder={defaultCredit} className={INPUT} />
            <span className="mt-1.5 block text-[14px] text-ink-soft">{t('form.credit_hint')}</span>
          </label>
        )}
      </div>

      {teen && (
        <label className="block">
          <span className={LABEL}>{t('parent.label')}</span>
          <input required type="email" value={parentEmail} onChange={(e) => setParentEmail(e.target.value)} maxLength={200} autoComplete="off" inputMode="email" className={INPUT} />
          <span className="mt-1.5 block text-[14px] text-ink-soft">
            {t('parent.hint', { what: t(byKind(kind, { photo: 'what.photo', meme: 'what.meme', art: 'what.art' })), name: defaultCredit.replace(' ', '\u00a0') })}
          </span>
        </label>
      )}

      <div className="space-y-3 rounded-[16px] bg-white p-4">
        {!teenTrack && <Check checked={adult} onChange={setAdult}>{t('confirm.adult')}</Check>}
        <Check checked={made} onChange={setMade}>{t('confirm.made')}</Check>
        <Check checked={people} onChange={setPeople}>{t('confirm.people')}</Check>
        <Check checked={license} onChange={setLicense}>
          {rich(t('confirm.license'), {
            link: (
              <a href={LICENSE.url} target="_blank" rel="noopener noreferrer" className="font-bold text-forest underline underline-offset-4">
                {t('confirm.license_link')}
              </a>
            ),
          })}
        </Check>
        <Check checked={rules} onChange={setRules}>
          {rich(t('confirm.rules'), {
            link: (
              <Link href={withLang(withPreview(`/challenges/${c.slug}/rules`, preview), locale)} target="_blank" className="font-bold text-forest underline underline-offset-4">
                {t('confirm.rules_link')}
              </Link>
            ),
          })}
        </Check>
        <div className="border-t-2 border-navy/[0.08] pt-3">
          <Check checked={newsletter} onChange={setNewsletter}>{t('form.newsletter')}</Check>
        </div>
      </div>

      {error && <p role="alert" className="text-[15px] font-semibold text-ep-danger">{error}</p>}
      <button type="submit" disabled={busy || !allTicked} className={PRIMARY}>
        {progress != null ? t('form.uploading', { pct: Math.round(progress * 100) }) : busy ? t('form.checking') : t(byKind(kind, { photo: 'form.submit_photo', meme: 'form.submit_meme', art: 'form.submit_art' }))}
      </button>
    </form>
  )
}

/** A monthly call's category, in the page's language when it is one we know. */
export function callCategory(c: ChallengeView, key: string, locale: SiteLocale): string {
  const known = ['walking', 'biking', 'transit', 'trail', 'how_to', 'event', 'street', 'roam']
  if (locale !== 'en' && known.includes(key)) return translator(callStrings, locale)(`cat.${key}` as 'cat.walking')
  return c.categories.find((x) => x.key === key)?.label ?? categoryLabel(c, key, locale)
}

function Check({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: React.ReactNode }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 text-[15px] leading-relaxed text-navy">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-forest" />
      <span>{children}</span>
    </label>
  )
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[640px] px-6 pb-20 pt-4">
      <h1 className="font-headline text-[clamp(2rem,4.6vw,2.75rem)] font-extrabold leading-[1.05] tracking-[-0.01em] text-navy">{title}</h1>
      <div className="mt-6">{children}</div>
    </div>
  )
}
