'use client'

import FormSkeleton from '../_components/FormSkeleton'
import { FormatIcon } from '../_components/FormatIcon'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import {
  ApiError, categoryLabel, errorText, fetchChallenge, joinNewsletter, lastDay, longDay, post, readPerson, teenOpen, withPreview, writePerson,
  type ChallengeView, type EntryView, type Person,
} from '../_lib/api'
import EmailGate, { INPUT, LABEL, PRIMARY } from '../_components/EmailGate'
import ShareButton from '../_components/ShareButton'
import { track } from '../_lib/track'
import { ACCEPT, MAX_MB, probeVideo, sendFile, typeOf, type Probe } from '../_lib/upload'
import { IMAGE_ACCEPT, IMAGE_MAX_MB, imageTypeOf, readImage, type ImageRead } from '../_lib/image'
import { translator, withLang, type SiteLocale } from '@/lib/site-i18n'
import { creativeStrings, rich } from '@/lib/site-strings/challenges'
import { breakStrings } from '@/lib/site-strings/commercial-break'
import { callStrings } from '@/lib/site-strings/creative-calls'
import { isBreak } from '../_lib/break'

/**
 * Entering: confirm an email (first time only), then one short form, then the
 * ad's own page to share. Asks only what judging and a prize need; the rest is
 * read from the video itself: an uploaded file (the browser reads its length
 * and stills) or a YouTube, Vimeo or TikTok link (the platform tells us).
 *
 * From 9:55 AM ET Tue Dec 8, 2026 (teenOpen), Commercial Break asks "18 or
 * older" or "13 to 17" in place of the 18+ box; a teen adds a parent's email,
 * is credited by first name and last initial, and their ad waits for the
 * parent's OK (Keith 2026-12-02), as on the monthly calls.
 */
export default function EnterFlow({ c, preview, locale = 'en' }: { c: ChallengeView; preview: string; locale?: SiteLocale }) {
  const t = translator(creativeStrings, locale)
  const [person, setPerson] = useState<Person | null>(null)
  const [ready, setReady] = useState(false)
  const [done, setDone] = useState<{ entry: EntryView; share_url: string } | null>(null)
  /** How many ads this person has in, read once they're signed in, so the last one allowed ends the flow (gate reviews 16, 17). */
  const [count, setCount] = useState<number | null>(null)

  useEffect(() => {
    setPerson(readPerson())
    setReady(true)
  }, [])

  useEffect(() => {
    if (!person) { setCount(null); return }
    let live = true
    fetchChallenge(c.slug, preview, person.token)
      .then((r) => { if (live) setCount(r?.me?.entries.length ?? 0) })
      .catch(() => { /* the server still refuses a fourth ad */ })
    return () => { live = false }
  }, [person, c.slug, preview])

  const max = c.max_entries_per_person
  const full = max != null && count != null && count >= max
  const finished = (entry: { entry: EntryView; share_url: string }) => { setDone(entry); setCount((n) => (n ?? 0) + 1) }

  const link = (path: string) => withLang(withPreview(path, preview), locale)
  const back = link(`/challenges/${c.slug}`)

  if (c.phase !== 'open') {
    return (
      <Panel title={c.phase === 'soon' ? t('enter.not_yet') : t('enter.closed')}>
        <p className="text-[16px] text-navy">
          {c.phase === 'soon' ? t('enter.come_back') : t('enter.thanks')}
        </p>
        <Link href={back} className={`${PRIMARY} mt-5`}>{t('enter.back', { title: c.title })}</Link>
      </Panel>
    )
  }

  if (done?.entry.waiting_parent) {
    return (
      <Panel title={t('done.title_teen')}>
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
          {full ? <p className="inline-flex min-h-[44px] items-center text-[1rem] text-navy">{translator(breakStrings, locale)('mine.full', { n: max ?? 3 })}</p> : (
          <button type="button" onClick={() => setDone(null)} className="inline-flex min-h-[44px] items-center font-bold text-navy underline-offset-4 hover:underline">
            {t('mine.another')}
          </button>)}
        </div>
      </Panel>
    )
  }

  if (done) {
    return (
      <Panel title={t('done.title')}>
        <p className="text-[16px] leading-relaxed text-navy">
          {rich(t(done.entry.status === 'pending' ? 'done.pending' : 'done.ok'), {
            title: <span className="font-bold">{done.entry.title}</span>,
          })}
        </p>
        <p className="mt-3 text-[16px] leading-relaxed text-navy">
          {done.entry.platform === 'image' ? translator(breakStrings, locale)('done.send_still', { n: c.finalist_count }) : t('done.send', { n: c.finalist_count })}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <ShareButton url={done.share_url} title={done.entry.title} locale={locale} />
          <Link href={link(`/challenges/${c.slug}/e/${done.entry.id}`)} className="inline-flex min-h-[48px] items-center px-2 font-bold text-forest underline-offset-4 hover:underline">
            {t('done.see_page')}
          </Link>
        </div>
        <div className="mt-8 flex flex-wrap gap-x-6 border-t-2 border-navy/[0.1] pt-5">
          {full ? <p className="inline-flex min-h-[44px] items-center text-[1rem] text-navy">{translator(breakStrings, locale)('mine.full', { n: max ?? 3 })}</p> : (
          <button type="button" onClick={() => setDone(null)} className="inline-flex min-h-[44px] items-center font-bold text-navy underline-offset-4 hover:underline">
            {t('mine.another')}
          </button>)}
          <Link href={back} className="inline-flex min-h-[44px] items-center font-bold text-navy underline-offset-4 hover:underline">
            {t('enter.back', { title: c.title })}
          </Link>
        </div>
      </Panel>
    )
  }

  if (!ready) return <Panel title={t('enter.title', { title: c.title })}><FormSkeleton label={t('gate.checking')} /></Panel>

  if (!person) {
    return (
      <Panel title={t('enter.title', { title: c.title })}>
        <EmailGate
          slug={c.slug}
          preview={preview}
          intro={isBreak(c.slug) ? translator(breakStrings, locale)('enter.intro') : t('enter.intro')}
          onVerified={setPerson}
          locale={locale}
        />
      </Panel>
    )
  }

  if (full) {
    return (
      <Panel title={t('enter.title', { title: c.title })}>
        <p className="text-[1rem] leading-relaxed text-navy">{translator(breakStrings, locale)('mine.full', { n: max ?? 3 })}</p>
        <Link href={back} className={`${PRIMARY} mt-5`}>{t('enter.back', { title: c.title })}</Link>
      </Panel>
    )
  }

  return (
    <Panel title={t('enter.title', { title: c.title })}>
      <EntryForm c={c} preview={preview} person={person} onDone={finished} locale={locale}
        onSignOut={() => {
          // "Not you?" clears the saved draft too: on a shared family or school computer the next
          // person mustn't find someone else's half-written ad (gate review 11).
          try { localStorage.removeItem(`gsi-creative-draft:${c.slug}`); localStorage.removeItem(`gsi-creative-age:${c.slug}`) } catch { /* private mode */ }
          writePerson(null); setPerson(null)
        }} />
    </Panel>
  )
}

/** A file's size as people say it: 92 KB, 4.3 MB. */
function fileSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  const mb = bytes / 1024 / 1024
  return `${mb < 10 ? mb.toFixed(1) : Math.round(mb)} MB`
}

function EntryForm({ c, preview, person, onDone, onSignOut, locale }: {
  c: ChallengeView
  preview: string
  person: Person
  onDone: (d: { entry: EntryView; share_url: string }) => void
  onSignOut: () => void
  locale: SiteLocale
}) {
  const t = translator(creativeStrings, locale)
  const [source, setSource] = useState<'upload' | 'link'>('upload')
  const [link, setLink] = useState('')
  // What the pasted link turned out to be: its still, its title and (where the platform says) its length.
  const [linkSeen, setLinkSeen] = useState<{ thumbnail: string | null; title: string | null; duration: number | null } | null>(null)
  const [linkChecking, setLinkChecking] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [probe, setProbe] = useState<Probe | null>(null)
  const [probing, setProbing] = useState(false)
  const [fileError, setFileError] = useState<string | null>(null)
  const [progress, setProgress] = useState<number | null>(null)
  const [title, setTitle] = useState('')
  const [says, setSays] = useState('')
  const [category, setCategory] = useState('')
  // Someone who signed in to vote gave only an email: the entry asks for the first name.
  const needFirst = !person.first_name
  const [firstName, setFirstName] = useState('')
  const first = person.first_name || firstName.trim()
  const [lastName, setLastName] = useState(person.last_name ?? '')
  const [town, setTown] = useState(person.town ?? '')
  const [credit, setCredit] = useState('')
  const [eligible, setEligible] = useState(false)
  // Read once, so the form can't change under someone at 9:55 on Dec 8.
  const [teenTrack] = useState(() => teenOpen(c.slug))
  const [age, setAge] = useState<'' | 'adult' | 'teen'>('')
  const [parentEmail, setParentEmail] = useState('')
  // Staff entering for a youth team can name the program; a gift card goes out in its name.
  const [orgName, setOrgName] = useState('')
  const [rights, setRights] = useState(false)
  const [rules, setRules] = useState(false)
  // Commercial Break asks every entrant whether AI tools were used, and for what (Keith 2026-12-08).
  const tb = translator(breakStrings, locale)
  const askAi = isBreak(c.slug)
  const [aiUsed, setAiUsed] = useState<'' | 'no' | 'yes'>('')
  const [aiNote, setAiNote] = useState('')
  // A video ad or a still ad (one image), where the contest has a still-ad prize.
  const takesStills = !!c.takes_stills
  const [kind, setKind] = useState<'video' | 'still'>('video')
  const still = takesStills && kind === 'still'
  const tc = translator(callStrings, locale)
  const [img, setImg] = useState<File | null>(null)
  const [imgRead, setImgRead] = useState<ImageRead | null>(null)
  const [imgReading, setImgReading] = useState(false)
  useEffect(() => () => { if (imgRead) URL.revokeObjectURL(imgRead.preview) }, [imgRead])
  const [newsletter, setNewsletter] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // What's still missing, each message under its own answer; the page scrolls to the first.
  const [missing, setMissing] = useState<Partial<Record<Field, string>>>({})

  /*
   * The answers are kept on this device as they are typed, so a reload, a
   * dropped connection or a trip to the rules page doesn't wipe the form
   * (gate review 2026-12-08). The video file itself can't be kept: a browser
   * won't hand a chosen file back after a reload. Cleared once the ad is in.
   */
  const draftKey = `gsi-creative-draft:${c.slug}`
  const [restored, setRestored] = useState(false)
  /** The name of a file picked before a reload, so the form can ask for it again by name. */
  const [lostFile, setLostFile] = useState<string | null>(null)
  useEffect(() => {
    try {
      const d = JSON.parse(localStorage.getItem(draftKey) ?? 'null') as Record<string, string> | null
      if (d) {
        if (d.source === 'link' || d.source === 'upload') setSource(d.source)
        if (d.kind === 'still' && c.takes_stills) setKind('still')
        if (d.link) setLink(d.link)
        if (d.title) setTitle(d.title)
        if (d.says) setSays(d.says)
        if (d.category && c.categories.some((k) => k.key === d.category)) setCategory(d.category)
        if (d.lastName) setLastName(d.lastName)
        if (d.town) setTown(d.town)
        if (d.credit) setCredit(d.credit)
        if (d.age === 'adult' || d.age === 'teen') setAge(d.age)
        if (d.parentEmail) setParentEmail(d.parentEmail)
        if (d.orgName) setOrgName(d.orgName)
        if (d.aiUsed === 'no' || d.aiUsed === 'yes') setAiUsed(d.aiUsed)
        if (d.aiNote) setAiNote(d.aiNote)
        if (d.fileName && (d.kind === 'still' ? c.takes_stills : d.source === 'upload')) setLostFile(d.fileName)
      }
      if (!d?.age) {
        // The next ad after one just entered: same person, same age (gate review 16).
        const a = localStorage.getItem(`gsi-creative-age:${c.slug}`)
        if (a === 'adult' || a === 'teen') setAge(a)
      }
    } catch { /* nothing saved, or private mode */ }
    setRestored(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => {
    if (!restored) return
    try {
      const fileName = (kind === 'still' ? img?.name : source === 'upload' ? file?.name : '') || lostFile || ''
      localStorage.setItem(draftKey, JSON.stringify({ kind, source, link, title, says, category, lastName, town, credit, age, parentEmail, orgName, aiUsed, aiNote, fileName }))
    } catch { /* private mode: the form still works, it just isn't kept */ }
  }, [restored, draftKey, kind, source, link, title, says, category, lastName, town, credit, age, parentEmail, orgName, aiUsed, aiNote, img, file, lostFile])

  /** Says what's missing under the answer it belongs to, and takes the person there. */
  const [missed, setMissed] = useState(0)
  // After the messages are on the page (an effect, so it also runs in a background tab, where animation frames don't).
  useEffect(() => {
    const first = FIELDS.find((f) => missing[f])
    if (!missed || !first) return
    const el = document.getElementById(`cb-f-${first}`)
    if (!el) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' })
    el.querySelector<HTMLElement>('input:not([type=file]), textarea')?.focus({ preventScroll: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [missed])
  const errUnder = (at: Field) => missing[at]
    ? <p role="alert" className="mt-2 text-[15px] font-semibold text-ep-danger">{missing[at]}</p>
    : null
  // A pasted link is checked as soon as the typing stops: the person sees their video's still, or what's wrong
  // with the link, before filling in the rest. A server that doesn't know the check yet says nothing.
  useEffect(() => {
    setLinkSeen(null)
    const url = link.trim()
    if (source !== 'link' || url.length < 12 || !/\./.test(url)) { setLinkChecking(false); return }
    let stale = false
    setLinkChecking(true)
    const timer = setTimeout(async () => {
      try {
        const r = await post<{ thumbnail: string | null; title: string | null; duration: number | null }>({ action: 'check_link', slug: c.slug, preview, link: url }, person.token)
        if (!stale) { setLinkSeen(r); setMissing((m) => (m.video ? { ...m, video: undefined } : m)) }
      } catch (err) {
        if (stale || !(err instanceof ApiError)) return
        if (['bad_link', 'cant_open', 'too_long', 'too_short'].includes(err.code)) {
          const text = errorText(err, locale, '', { action: 'enter', maxEntries: c.max_entries_per_person, source: 'link', maxMb: MAX_MB })
          if (text) setMissing((m) => ({ ...m, video: text }))
        }
      } finally {
        if (!stale) setLinkChecking(false)
      }
    }, 700)
    return () => { stale = true; clearTimeout(timer) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [link, source])
  // Ticking the last of the three boxes clears their message.
  useEffect(() => {
    if (eligible && rights && rules) setMissing((m) => (m.confirm ? { ...m, confirm: undefined } : m))
  }, [eligible, rights, rules])

  /** An answer that has just been given loses its message. */
  const clear = (at: Field) => setMissing((m) => (m[at] ? { ...m, [at]: undefined } : m))

  const defaultCredit = `${first}${lastName.trim() ? ` ${lastName.trim()[0].toUpperCase()}.` : ''}`
  const teen = teenTrack && age === 'teen'

  const minS = c.min_seconds ?? 30
  const maxS = c.max_seconds ?? 60

  async function pick(f: File | null) {
    if (f) setLostFile(null)
    setFile(null)
    setProbe(null)
    setFileError(null)
    setMissing((m) => (m.video ? { ...m, video: undefined } : m))
    if (!f) return
    const type = typeOf(f)
    if (!type) { setFileError(t('file.type')); return }
    if (f.size > MAX_MB * 1024 * 1024) {
      setFileError(t('file.too_big', { size: Math.round(f.size / 1024 / 1024), max: MAX_MB }))
      return
    }
    setProbing(true)
    try {
      const p = await probeVideo(f, locale)
      if (p.duration > maxS + 5 || p.duration < minS - 5) {
        setFileError(t('api.length', { min: minS, max: maxS, len: mmss(p.duration) }))
        return
      }
      setFile(f)
      setProbe(p)
    } catch (err) {
      setFileError((err as Error).message)
    } finally {
      setProbing(false)
    }
  }

  const minPx = c.min_long_side ?? 1080
  async function pickImage(f: File | null) {
    if (f) setLostFile(null)
    setImg(null)
    setImgRead(null)
    setFileError(null)
    setMissing((m) => (m.video ? { ...m, video: undefined } : m))
    if (!f) return
    if (!imageTypeOf(f)) { setFileError(tc('file.type')); return }
    if (f.size > IMAGE_MAX_MB * 1024 * 1024) {
      setFileError(t('file.too_big', { size: Math.round(f.size / 1024 / 1024), max: IMAGE_MAX_MB }))
      return
    }
    setImgReading(true)
    try {
      const r = await readImage(f)
      const long = Math.max(r.width, r.height)
      if (long < minPx) {
        URL.revokeObjectURL(r.preview)
        setFileError(tb('form.still_small', { px: long.toLocaleString(), min: minPx.toLocaleString() }))
        return
      }
      setImg(f)
      setImgRead(r)
    } catch {
      setFileError(tc('file.cant_read'))
    } finally {
      setImgReading(false)
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    // The button always works: pressed early, it marks every answer still missing and goes to the first.
    const m: Partial<Record<Field, string>> = {}
    if (still) { if (!img || !imgRead) m.video = tc('file.first') }
    else if (source === 'upload' && (!file || !probe)) m.video = t('file.first')
    else if (source === 'link' && !link.trim()) m.video = t('api.bad_link')
    if (!title.trim()) m.title = t('api.title')
    if (!says.trim()) m.says = t('api.says')
    if (!still && !category) m.category = t('api.category')
    if (askAi && !aiUsed) m.ai = tb('form.ai_err')
    else if (askAi && aiUsed === 'yes' && !aiNote.trim()) m.ai = tb('form.ai_what_err')
    if (teenTrack && !age) m.age = t('api.age')
    if (needFirst && !firstName.trim()) m.first = t('gate.name_required')
    if (!lastName.trim()) m.last = t('api.last_name')
    if (!town.trim()) m.town = t('api.town')
    if (teen && !parentEmail.trim()) m.parent = t('api.parent_email')
    if (!eligible || !rights || !rules) m.confirm = askAi ? tb('form.confirm_err') : t('api.confirm')
    setMissing(m)
    if (Object.keys(m).length) { setError(null); setMissed((n) => n + 1); return }
    setBusy(true)
    setError(null)
    try {
      let upload: Record<string, unknown> | undefined
      let image: Record<string, unknown> | undefined
      if (still && img && imgRead) {
        const type = imageTypeOf(img)!
        const start = await post<{ path: string; upload_url: string }>({ action: 'upload_start', slug: c.slug, preview, type, size: img.size, still: true }, person.token)
        setProgress(0)
        await sendFile(start.upload_url, img, type, setProgress, locale)
        image = { path: start.path, width: imgRead.width, height: imgRead.height, display: imgRead.display }
      } else if (source === 'upload' && file && probe) {
        const type = typeOf(file)!
        const start = await post<{ path: string; upload_url: string }>({ action: 'upload_start', slug: c.slug, preview, type, size: file.size }, person.token)
        setProgress(0)
        await sendFile(start.upload_url, file, type, setProgress, locale)
        upload = { path: start.path, duration_s: probe.duration, codec: probe.codec, thumb: probe.thumb, sheet: probe.sheet }
      }
      const r = await post<{ entry: EntryView; share_url: string }>({
        action: 'enter', slug: c.slug, preview, ...(image ? { still: true, image } : upload ? { upload } : { link: link.trim() }), title, says,
        ...(image ? {} : { category }),
        ...(needFirst ? { first_name: firstName.trim() } : {}),
        last_name: lastName, town, credit_name: teen ? defaultCredit : credit.trim() || defaultCredit,
        confirm: teenTrack
          ? { age, resident: eligible, rights, people: rights, rules }
          : { adult: eligible, resident: eligible, rights, people: rights, rules },
        ...(teen ? { parent_email: parentEmail.trim() } : {}),
        ...(teenTrack && age === 'adult' && orgName.trim() ? { org_name: orgName.trim() } : {}),
        ...(askAi ? { ai_used: aiUsed === 'yes', ai_note: aiUsed === 'yes' ? aiNote.trim() : '' } : {}),
        locale,
      }, person.token)
      writePerson({ ...person, first_name: first, last_name: lastName.trim(), town: town.trim() })
      if (newsletter) joinNewsletter(person.email, first)
      try { localStorage.removeItem(draftKey); if (age) localStorage.setItem(`gsi-creative-age:${c.slug}`, age) } catch { /* private mode */ }
      track('creative_entry_submitted', { slug: c.slug, category: still ? 'still' : category, platform: r.entry.platform, newsletter, ...(teenTrack ? { age } : {}), ...(askAi ? { ai_used: aiUsed === 'yes' } : {}) })
      onDone(r)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) { onSignOut(); return }
      const fallback = t('err.try_minute')
      setError(err instanceof ApiError
        ? errorText(err, locale, fallback, { action: 'enter', maxEntries: c.max_entries_per_person, source: still ? 'upload' : source, maxMb: still ? IMAGE_MAX_MB : MAX_MB }) || fallback
        : err instanceof Error && err.message ? err.message : fallback)
    } finally {
      setBusy(false)
      setProgress(null)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <p className="text-[15px] text-ink-soft">
        {needFirst ? <span>{person.email}</span> : rich(t('form.as'), { name: <span className="font-bold text-navy">{person.first_name}</span>, email: person.email })}{' '}
        <button type="button" onClick={onSignOut} className="font-bold text-forest underline-offset-4 hover:underline">{t('form.not_you')}</button>
      </p>

      {takesStills && (
        <fieldset className="min-w-0">
          <legend className={LABEL}>{tb('form.kind_q')}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {(['video', 'still'] as const).map((k) => (
              <label key={k} className={`inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-full border-2 px-5 text-[16px] font-bold ${kind === k ? 'border-navy bg-navy text-white' : 'border-navy/[0.16] bg-white text-navy hover:border-navy/40'}`}>
                <input type="radio" name="kind" value={k} checked={kind === k} onChange={() => { setKind(k); setError(null); setFileError(null); clear('video') }} className="sr-only" />
                <FormatIcon kind={k} className={kind === k ? '!text-white' : ''} />
                {k === 'video' ? tb('form.kind_video', { min: minS, max: maxS }) : tb('form.kind_still')}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {still ? (
        <fieldset id="cb-f-video" className="min-w-0">
          <legend className={LABEL}>{tb('form.still_label')}</legend>
          <div className="mt-2">
            {lostFile && <p role="status" className="mb-3 rounded-[12px] border-2 border-forest/30 bg-white px-4 py-3 text-[16px] leading-snug text-navy">{tb('form.file_again', { name: lostFile })}</p>}
            {imgRead && img ? (
              <div className="rounded-[16px] bg-white p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imgRead.preview} alt={tb('form.still_label')} className="mx-auto max-h-[320px] w-auto rounded-[10px]" />
                <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4">
                  <p className="min-w-0 truncate text-[15px] text-ink-soft">
                    {tc('form.size', { w: imgRead.width.toLocaleString(), h: imgRead.height.toLocaleString() })} · {fileSize(img.size)}
                  </p>
                  <label className="inline-flex min-h-[44px] cursor-pointer items-center font-bold text-forest underline-offset-4 hover:underline">
                    {t('form.choose_other')}
                    <input type="file" accept={IMAGE_ACCEPT} className="sr-only" onChange={(e) => void pickImage(e.target.files?.[0] ?? null)} />
                  </label>
                </div>
              </div>
            ) : (
              <label className="flex min-h-[160px] cursor-pointer flex-col items-center justify-center rounded-[16px] border-2 border-dashed border-navy/[0.24] bg-white px-4 py-6 text-center hover:border-navy/50">
                <span className="text-[17px] font-bold text-navy">{imgReading ? tc('form.reading') : tb('form.still_choose')}</span>
                <span className="mt-1 text-[15px] text-navy">{tb('form.still_hint')}</span>
                <input id="cb-image" type="file" accept={IMAGE_ACCEPT} className="sr-only" disabled={imgReading} onChange={(e) => void pickImage(e.target.files?.[0] ?? null)} />
              </label>
            )}
            {fileError && <p role="alert" className="mt-2 text-[15px] font-semibold text-ep-danger">{fileError}</p>}
          </div>
          {errUnder('video')}
        </fieldset>
      ) : (
      <fieldset id="cb-f-video" className="min-w-0">
        <legend className={LABEL}>{t('form.video')}</legend>
        <div className="mt-2 flex flex-wrap gap-2" role="radiogroup">
          {([['upload', t('form.upload')], ['link', t('form.link')]] as const).map(([k, label]) => (
            <label key={k} className={`inline-flex min-h-[46px] cursor-pointer items-center rounded-full border-2 px-5 text-[16px] font-bold ${source === k ? 'border-navy bg-navy text-white' : 'border-navy/[0.16] bg-white text-navy hover:border-navy/40'}`}>
              <input type="radio" name="source" value={k} checked={source === k} onChange={() => { setSource(k); setError(null); clear('video') }} className="sr-only" />
              {label}
            </label>
          ))}
        </div>

        {source === 'upload' ? (
          <div className="mt-4">
            {lostFile && <p role="status" className="mb-3 rounded-[12px] border-2 border-forest/30 bg-white px-4 py-3 text-[16px] leading-snug text-navy">{tb('form.file_again', { name: lostFile })}</p>}
            {probe && file ? (
              <div className="flex items-center gap-4 rounded-[16px] bg-white p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={probe.thumb} alt="" className={`shrink-0 rounded-[10px] bg-navy object-cover ${probe.portrait ? 'h-28 w-16' : 'h-20 w-36'}`} />
                <div className="min-w-0">
                  <p className="truncate text-[16px] font-bold text-navy">{file.name}</p>
                  <p className="text-[15px] text-ink-soft">{mmss(probe.duration)} · {fileSize(file.size)}</p>
                  <label className="mt-1 inline-flex min-h-[40px] cursor-pointer items-center font-bold text-forest underline-offset-4 hover:underline">
                    {t('form.choose_other')}
                    <input id="cb-file-change" type="file" accept={ACCEPT} className="sr-only" onChange={(e) => void pick(e.target.files?.[0] ?? null)} />
                  </label>
                </div>
              </div>
            ) : (
              <label className="flex min-h-[120px] cursor-pointer flex-col items-center justify-center rounded-[16px] border-2 border-dashed border-navy/[0.24] bg-white px-4 py-6 text-center hover:border-navy/50">
                <span className="text-[17px] font-bold text-navy">{probing ? t('form.reading') : t('form.choose')}</span>
                <span className="mt-1 text-[15px] text-navy">{t('form.file_hint', { mb: MAX_MB, min: minS, max: maxS })}</span>
                <input id="cb-file" type="file" accept={ACCEPT} className="sr-only" disabled={probing} onChange={(e) => void pick(e.target.files?.[0] ?? null)} />
              </label>
            )}
            {fileError && <p role="alert" className="mt-2 text-[15px] font-semibold text-ep-danger">{fileError}</p>}
          </div>
        ) : (
          <label className="mt-4 block">
            <span className="sr-only">{t('form.link_label')}</span>
            <input id="cb-link" required value={link} onChange={(e) => { setLink(e.target.value); clear('video') }} inputMode="url" autoComplete="off"
              placeholder={t('form.link_placeholder')} className={INPUT} />
            <span className="mt-1.5 block text-[15px] text-navy">{linkChecking ? t('form.checking') : t('form.link_hint', { min: minS, max: maxS })}</span>
            {linkSeen && (
              <span className="mt-3 flex items-center gap-4 rounded-[16px] bg-white p-3">
                {linkSeen.thumbnail && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={linkSeen.thumbnail} alt="" className="h-20 w-36 shrink-0 rounded-[10px] bg-navy object-cover" />
                )}
                <span className="min-w-0">
                  {linkSeen.title && <span className="block truncate text-[16px] font-bold text-navy">{linkSeen.title}</span>}
                  {linkSeen.duration != null && <span className="block text-[15px] text-ink-soft">{mmss(linkSeen.duration)}</span>}
                </span>
              </span>
            )}
          </label>
        )}
        {errUnder('video')}
      </fieldset>
      )}

      <label id="cb-f-title" className="block">
        <span className={LABEL}>{t('form.title')}</span>
        <input required value={title} onChange={(e) => { setTitle(e.target.value); clear('title') }} maxLength={80} className={INPUT} />
        {errUnder('title')}
      </label>

      <label id="cb-f-says" className="block">
        <span className={LABEL}>{t('form.says')}</span>
        {/* Two rows, so the example and a full line both show on a phone. */}
        <textarea required rows={2} value={says} onChange={(e) => { setSays(e.target.value.replace(/\n/g, ' ')); clear('says') }} maxLength={140}
          placeholder={t('form.says_placeholder')} className={`${INPUT} block resize-none`} />
        {errUnder('says')}
      </label>

      {!still && <fieldset id="cb-f-category">
        <legend className={LABEL}>{t('form.about')}</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {c.categories.map((k) => (
            <label key={k.key} className={`inline-flex min-h-[46px] cursor-pointer items-center rounded-full border-2 px-5 text-[16px] font-bold ${category === k.key ? 'border-forest bg-forest text-white' : 'border-navy/[0.16] bg-white text-navy hover:border-navy/40'}`}>
              <input type="radio" name="category" value={k.key} checked={category === k.key} onChange={() => { setCategory(k.key); clear('category') }} required className="sr-only" />
              {categoryLabel(c, k.key, locale)}
            </label>
          ))}
        </div>
        {errUnder('category')}
      </fieldset>}

      {askAi && (
        <fieldset id="cb-f-ai">
          <legend className={LABEL}>{tb('form.ai_q')}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {(['no', 'yes'] as const).map((a) => (
              <label key={a} className={`inline-flex min-h-[46px] cursor-pointer items-center rounded-full border-2 px-5 text-[16px] font-bold ${aiUsed === a ? 'border-forest bg-forest text-white' : 'border-navy/[0.16] bg-white text-navy hover:border-navy/40'}`}>
                <input type="radio" name="ai_used" value={a} checked={aiUsed === a} onChange={() => { setAiUsed(a); clear('ai') }} required className="sr-only" />
                {tb(a === 'no' ? 'form.ai_no' : 'form.ai_yes')}
              </label>
            ))}
          </div>
          {aiUsed === 'yes' && (
            <label className="mt-4 block">
              <span className={LABEL}>{tb('form.ai_what')}</span>
              <input required value={aiNote} onChange={(e) => { setAiNote(e.target.value); clear('ai') }} maxLength={200} className={INPUT} />
              <span className="mt-1.5 block text-[15px] text-navy">{tb('form.ai_what_hint')}</span>
            </label>
          )}
          {errUnder('ai')}
        </fieldset>
      )}

      {teenTrack && (
        <fieldset id="cb-f-age">
          <legend className={LABEL}>{t('age.legend')}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {(['adult', 'teen'] as const).map((a) => (
              <label key={a} className={`inline-flex min-h-[46px] cursor-pointer items-center rounded-full border-2 px-5 text-[16px] font-bold ${age === a ? 'border-forest bg-forest text-white' : 'border-navy/[0.16] bg-white text-navy hover:border-navy/40'}`}>
                <input type="radio" name="age" value={a} checked={age === a} onChange={() => { setAge(a); clear('age') }} required className="sr-only" />
                {t(a === 'adult' ? 'age.adult' : 'age.teen')}
              </label>
            ))}
          </div>
          <p className="mt-2 text-[15px] text-navy">{t('age.hint')}</p>
          {errUnder('age')}
        </fieldset>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        {needFirst && (
          <label id="cb-f-first" className="block">
            <span className={LABEL}>{t('gate.first_name')}</span>
            <input required value={firstName} onChange={(e) => { setFirstName(e.target.value); clear('first') }} maxLength={40} autoComplete="given-name" className={INPUT} />
            {errUnder('first')}
          </label>
        )}
        <label id="cb-f-last" className="block">
          <span className={LABEL}>{t('form.last')}</span>
          <input required value={lastName} onChange={(e) => { setLastName(e.target.value); clear('last') }} maxLength={40} autoComplete="family-name" className={INPUT} />
          <span className="mt-1.5 block text-[15px] text-navy">{t('form.last_hint')}</span>
          {errUnder('last')}
        </label>
        <label id="cb-f-town" className="block">
          <span className={LABEL}>{t('form.town')}</span>
          <input required value={town} onChange={(e) => { setTown(e.target.value); clear('town') }} maxLength={60} autoComplete="address-level2" placeholder={t('form.town_placeholder')} className={INPUT} />
          {errUnder('town')}
        </label>
      </div>

      {teen ? (
        <label id="cb-f-parent" className="block">
          <span className={LABEL}>{t('parent.label')}</span>
          <input required type="email" value={parentEmail} onChange={(e) => { setParentEmail(e.target.value); clear('parent') }} maxLength={200} autoComplete="off" inputMode="email" className={INPUT} />
          <span className="mt-1.5 block text-[15px] text-navy">{t(still ? 'parent.hint_still' : 'parent.hint', { name: defaultCredit.replace(' ', '\u00a0') })}</span>
          {errUnder('parent')}
        </label>
      ) : (
        <label className="block">
          <span className={LABEL}>{t('form.credit')}</span>
          <input value={credit} onChange={(e) => setCredit(e.target.value)} maxLength={80} placeholder={defaultCredit} className={INPUT} />
          <span className="mt-1.5 block text-[15px] text-navy">{t('form.credit_hint')}</span>
        </label>
      )}

      {teenTrack && age === 'adult' && (
        <label className="block">
          <span className={LABEL}>{t('program.label')}</span>
          <input value={orgName} onChange={(e) => setOrgName(e.target.value)} maxLength={120} autoComplete="organization" className={INPUT} />
          <span className="mt-1.5 block text-[15px] text-navy">{t('program.hint')}</span>
        </label>
      )}

      <div id="cb-f-confirm" className="space-y-3 rounded-[16px] bg-white p-4">
        <Check checked={eligible} onChange={setEligible}>{t(teenTrack ? 'form.eligible_teen' : 'form.eligible')}</Check>
        <Check checked={rights} onChange={setRights}>{t(teenTrack ? 'form.rights_teen' : 'form.rights')}</Check>
        <Check checked={rules} onChange={setRules}>
          {rich(t('form.agree'), {
            link: (
              <Link href={withLang(withPreview(`/challenges/${c.slug}/rules`, preview), locale)} target="_blank" className="font-bold text-forest underline underline-offset-4">
                {t('form.agree_link')}
              </Link>
            ),
          })}
        </Check>
        <Check checked={newsletter} onChange={setNewsletter}>{t('form.newsletter')}</Check>
        {errUnder('confirm')}
      </div>

      {error && <p role="alert" className="text-[15px] font-semibold text-ep-danger">{error}</p>}
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={busy} className={PRIMARY}>
          {progress != null ? t('form.uploading', { pct: Math.round(progress * 100) }) : busy ? (kind === 'still' ? tb('form.checking_still') : t('form.checking')) : t('form.submit')}
        </button>
        <span className="text-[15px] text-ink-soft">{t('form.closes', { date: lastDay(c.entries_close_at, locale) })}</span>
      </div>
    </form>
  )
}

// Top to bottom, as the form shows them.
const FIELDS = ['video', 'title', 'says', 'category', 'ai', 'age', 'first', 'last', 'town', 'parent', 'confirm'] as const
type Field = (typeof FIELDS)[number]

function mmss(s: number): string {
  const t = Math.round(s)
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`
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
