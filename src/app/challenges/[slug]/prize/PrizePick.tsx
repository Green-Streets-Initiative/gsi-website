'use client'

import Link from 'next/link'
import posthog from 'posthog-js'
import QRCode from 'qrcode'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ApiError, longDay } from '../_lib/api'
import { PRIMARY, QUIET } from '../_components/EmailGate'
import { CONTAINER, H3, SignHero, StreetHeading, StreetSection } from '../_components/street'
import { translator, withLang, type SiteLocale } from '@/lib/site-i18n'
import { rich } from '@/lib/site-strings/challenges'
import { prizeStrings } from '@/lib/site-strings/challenge-prize'
import {
  code128Svg, GROUPS, groupOf, openCard, pickPrize, readPrize,
  type Group, type PrizeBrand, type PrizeCard, type PrizeLink, type PrizeShop, type PrizeView,
} from './prize'

/** Prize-pick events (features.json web-creative-challenges). Analytics never blocks. */
function track(event: string, props: Record<string, unknown> = {}) {
  try { posthog.capture(event, props) } catch { /* ignore */ }
}

/**
 * The prize page: the winner (or a 13-to-17 winner's parent) chooses one
 * gift card. Two cards side by side say the two ways (a local shop, with a
 * photo of one; Amazon or Visa, ready in minutes), then the local shops, full
 * width, searchable and grouped by kind as on the Walk/Ride Day page. Choosing
 * opens one sheet: what happens next, the rules' eligibility box the first
 * time, a location when the shop's card is tied to one, and the button.
 * After the choice the same link shows where the card stands, then the card.
 */

const INFO = 'info@gogreenstreets.org'
/** Toscanini's, Central Square, Cambridge: one of the shops at every prize amount. John Phelan, CC BY 3.0, Wikimedia Commons. */
const SHOP_PHOTO = 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ef/Toscanini%27s%2C_Cambridge_MA.jpg/960px-Toscanini%27s%2C_Cambridge_MA.jpg'
const SHOP_PHOTO_PAGE = 'https://commons.wikimedia.org/wiki/File:Toscanini%27s,_Cambridge_MA.jpg'
/** "Amazon.com" and "Virtual Visa" are Tremendous's names; people say Amazon and Visa. */
const shortBrand = (name: string) => name.replace(/\.com$/i, '').replace(/^Virtual\s+/i, '')
type Choice = { kind: 'brand'; brand: PrizeBrand } | { kind: 'shop'; shop: PrizeShop }

export default function PrizePick({ locale = 'en' }: { locale?: SiteLocale }) {
  const t = translator(prizeStrings, locale)
  const [link, setLink] = useState<PrizeLink | null>(null)
  const [view, setView] = useState<PrizeView | null>(null)
  const [bad, setBad] = useState(false)
  const [choice, setChoice] = useState<Choice | null>(null)
  const [slow, setSlow] = useState(false)

  useEffect(() => {
    const h = new URLSearchParams(window.location.hash.slice(1))
    const r = h.get('r') ?? '', k = h.get('k') ?? ''
    if (!r || !k) { setBad(true); return }
    setLink({ r, k })
    readPrize({ r, k })
      .then((v) => { setView(v); track('prize_link_opened', { state: v.state, parent: v.parent, amount: v.prize.amount }) })
      .catch(() => { setBad(true); track('prize_link_failed') })
    // A different link pasted into the same tab is a different prize.
    const reload = () => window.location.reload()
    window.addEventListener('hashchange', reload)
    return () => window.removeEventListener('hashchange', reload)
  }, [])

  // An Amazon or Visa card is issued in a minute or two: look again until it's ready.
  useEffect(() => {
    if (!link || view?.state !== 'sending') return
    let tries = 0
    const id = window.setInterval(async () => {
      tries++
      if (tries > 24) { setSlow(true); window.clearInterval(id); return }
      const next = await readPrize(link).catch(() => null)
      if (next && next.state !== 'sending') { setView(next); window.clearInterval(id) }
    }, 5000)
    return () => window.clearInterval(id)
  }, [link, view?.state])

  // Once the card is chosen the page is short: start it at the top, with the
  // heading read out, so the person sees what happens next.
  const lastState = useRef<string | null>(null)
  useEffect(() => {
    const now = view?.state ?? null
    if (lastState.current === 'pick' && now && now !== 'pick') {
      window.scrollTo({ top: 0 })
      const h = document.querySelector<HTMLElement>('main h1')
      if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }) }
    }
    lastState.current = now
  }, [view?.state])

  const mail = <a href={`mailto:${INFO}`} className="font-bold text-forest underline underline-offset-4">{INFO}</a>

  if (bad) {
    return (
      <SignHero
        title={t('bad.title')}
        lede={<p>{rich(t('bad.body'), { email: <a href={`mailto:${INFO}`} className="font-bold text-white underline underline-offset-4">{INFO}</a> })}</p>}
      />
    )
  }
  if (!view || !link) {
    // Shaped like what's coming: the green hero, then two card tiles.
    return (
      <section className="min-h-[70vh] bg-cream pt-[60px]" aria-busy="true">
        <div className={`${CONTAINER} animate-pulse py-10 lg:py-12`}>
          <div className="h-[220px] max-w-[720px] rounded-[24px] bg-forest/25" />
          <div className="mt-6 h-5 w-48 rounded bg-navy/10" />
          <div className="mt-12 grid max-w-[720px] grid-cols-2 gap-4">
            <div className="h-[112px] rounded-[16px] bg-navy/[0.07] md:h-[136px]" />
            <div className="h-[112px] rounded-[16px] bg-navy/[0.07] md:h-[136px]" />
          </div>
        </div>
      </section>
    )
  }

  const amount = view.prize.amount
  const brandList = view.brands.map((b) => shortBrand(b.name)).join(` ${t('or')} `)
  const first = view.first_name
  const titleQ = `“${view.entry.title}”`
  const aside = view.entry.thumbnail_url ? (
    <figure className="hidden lg:block">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={view.entry.thumbnail_url} alt="" className="aspect-video w-full rounded-[20px] object-cover" />
      <figcaption className="mt-3 text-[15px] leading-snug text-navy">
        <span className="font-bold">{view.entry.title}</span> · {view.entry.credit_name}
      </figcaption>
    </figure>
  ) : undefined
  // On a phone the still sits under the hero: the winner's own ad is the
  // quickest proof that this email is real.
  const proof = view.entry.thumbnail_url ? (
    <figure className="mt-5 flex items-center gap-3 lg:hidden">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={view.entry.thumbnail_url} alt="" className="aspect-video w-[112px] shrink-0 rounded-[12px] object-cover" />
      <figcaption className="text-[15px] leading-snug text-navy">
        <span className="font-bold">{view.entry.title}</span> · {view.entry.credit_name}
      </figcaption>
    </figure>
  ) : null

  if (view.state !== 'pick' && view.picked) {
    const name = view.picked.brand ? shortBrand(view.picked.name) : view.picked.name
    return (
      <>
        {view.state === 'buying' && (
          <SignHero title={t('buying.title', { name })} lede={<p>{t('buying.lede', { email: view.to })}</p>} after={proof} aside={aside} />
        )}
        {view.state === 'sending' && (
          <SignHero
            title={t('sending.title', { name })}
            lede={<p aria-live="polite">{slow ? t('sending.slow', { email: view.to }) : t('sending.lede')}</p>}
            aside={aside}
          />
        )}
        {view.state === 'ready' && (
          <ReadyCard view={view} link={link} locale={locale} aside={aside} />
        )}
        <StreetSection closing width="read">
          <p className="text-[16px] leading-relaxed text-ink-soft">{rich(t('help'), { email: mail })}</p>
        </StreetSection>
      </>
    )
  }

  return (
    <>
      <SignHero
        title={t(view.parent ? 'title.pick_parent' : 'title.pick', { amount, first })}
        lede={<p>{t(view.parent ? 'lede.pick_parent' : 'lede.pick', { title: titleQ, prize: view.prize.label, challenge: view.challenge.title, first })} {view.brands.length > 0
          ? t('lede.choices', { brands: brandList })
          : t('lede.choices_shops')}</p>}
        after={<>
          <p className="mt-4 text-[16px] font-bold text-navy">{t('pick_by', { date: longDay(view.pick_by, locale) })}</p>
          {proof}
        </>}
        aside={aside}
      />
      <Ways view={view} locale={locale} brandList={brandList} onBrand={(brand) => setChoice({ kind: 'brand', brand })} />
      <Shops view={view} locale={locale} onPick={(shop) => setChoice({ kind: 'shop', shop })} />
      <StreetSection closing width="read">
        <p className="text-[16px] leading-relaxed text-ink-soft">{rich(t('help'), { email: mail })}</p>
      </StreetSection>
      {choice && (
        <Sheet
          view={view}
          link={link}
          choice={choice}
          locale={locale}
          onClose={() => setChoice(null)}
          onDone={(next) => {
            setChoice(null)
            setView(next)
          }}
        />
      )}
    </>
  )
}

function Shops({ view, locale, onPick }: { view: PrizeView; locale: SiteLocale; onPick: (s: PrizeShop) => void }) {
  const t = translator(prizeStrings, locale)
  const [q, setQ] = useState('')
  const [group, setGroup] = useState<Group | 'all'>('all')
  const present = useMemo(() => GROUPS.filter((g) => view.shops.some((s) => groupOf(s.group) === g)), [view.shops])
  const query = q.trim().toLowerCase()
  const shown = view.shops.filter((s) =>
    (group === 'all' || groupOf(s.group) === group) &&
    (!query || s.name.toLowerCase().includes(query) || s.towns.some((c) => c.toLowerCase().includes(query)) ||
      t(`g.${groupOf(s.group)}`).toLowerCase().includes(query)))
  // Typing from further down the list: bring the matches up under the search box.
  const top = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!query) return
    const el = top.current
    // A shorter list can leave the page scrolled past it, down at the footer.
    const y = el?.getBoundingClientRect().top ?? 0
    if (el && (y < 0 || y > window.innerHeight / 3)) el.scrollIntoView({ block: 'start' })
  }, [query])
  const sections = present
    .map((g) => ({ g, shops: shown.filter((s) => groupOf(s.group) === g) }))
    .filter((x) => x.shops.length > 0)

  return (
    <StreetSection id="shops">
      <div ref={top} className="scroll-mt-[60px]" />
      <StreetHeading title={t('shops.title')} />
      <div className="sticky top-[60px] z-10 -mx-6 bg-cream/95 px-6 pb-4 pt-2 backdrop-blur lg:-mx-8 lg:px-8">
        <label className="block">
          <span className="sr-only">{t('search')}</span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t('search')}
            className="h-12 w-full max-w-[420px] rounded-full border-2 border-navy/[0.16] bg-white px-5 text-[16px] text-navy placeholder:text-navy/60 focus:border-forest focus:outline-none"
          />
        </label>
        <div className="relative mt-3">
        <div className="flex gap-2 overflow-x-auto pb-1 pr-10 md:flex-wrap md:overflow-visible md:pr-0" role="group" aria-label={t('shops.title')}>
          {(['all', ...present] as (Group | 'all')[]).map((g) => (
            <button
              key={g}
              type="button"
              aria-pressed={group === g}
              onClick={() => setGroup(g)}
              className={`h-10 shrink-0 rounded-full border-2 px-4 text-[15px] font-semibold transition-colors ${group === g ? 'border-navy bg-navy text-white' : 'border-navy/[0.16] bg-white text-navy hover:border-navy/40'}`}
            >
              {g === 'all' ? t('filter.all') : t(`g.${g}`)}
            </button>
          ))}
        </div>
        {/* On a phone the row scrolls: the fade says there's more. */}
        <span aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-cream to-transparent md:hidden" />
        </div>
      </div>
      {sections.length === 0 ? (
        <p className="mt-6 text-[16px] text-navy">{t('empty', { q })}</p>
      ) : (
        <div className="mt-6 space-y-10">
          {sections.map(({ g, shops }) => (
            <div key={g}>
              <h3 className={H3}>{t(`g.${g}`)}</h3>
              <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-5">
                {shops.map((s) => (
                  <li key={s.id} className="min-w-0">
                    <button
                      type="button"
                      onClick={() => { track('prize_panel_opened', { kind: 'shop' }); onPick(s) }}
                      className="group block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                    >
                      <span className="flex h-[88px] items-center justify-center rounded-[14px] border-2 border-navy/[0.12] bg-white px-4 transition-colors group-hover:border-forest md:h-[104px]">
                        {s.logo_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={s.logo_url} alt="" loading="lazy" className="max-h-[56px] w-auto max-w-[82%] object-contain md:max-h-[64px]" />
                        ) : (
                          // No logo on file: the name, set as a wordmark, reads as the shop's sign.
                          <span aria-hidden className="line-clamp-2 text-center font-headline text-[1.25rem] font-extrabold leading-[1.1] text-forest md:text-[1.375rem]">{s.name}</span>
                        )}
                      </span>
                      <span className="mt-2 block text-[15px] font-bold leading-snug text-navy group-hover:underline group-hover:underline-offset-4">{s.name}</span>
                      <span className="block text-[15px] leading-snug text-ink-soft">
                        {!s.in_store ? t('online_only') : s.towns.join(' · ')}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </StreetSection>
  )
}

function Sheet({ view, link, choice, locale, onClose, onDone }: {
  view: PrizeView
  link: PrizeLink
  choice: Choice
  locale: SiteLocale
  onClose: () => void
  onDone: (v: PrizeView) => void
}) {
  const t = translator(prizeStrings, locale)
  const [confirm, setConfirm] = useState(view.confirmed)
  const [location, setLocation] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const name = choice.kind === 'brand' ? shortBrand(choice.brand.name) : choice.shop.name
  const locations = choice.kind === 'shop' ? choice.shop.locations : null
  const onlineOnly = choice.kind === 'shop' && !choice.shop.in_store && choice.shop.online

  useEffect(() => {
    box.current?.querySelector<HTMLElement>('button, input, select')?.focus()
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape' && !busy) onClose() }
    window.addEventListener('keydown', esc)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', esc); document.body.style.overflow = prev }
  }, [busy, onClose])

  async function go() {
    if (!confirm) { setError(t('sheet.need_confirm')); return }
    if (locations && !location) { setError(t('sheet.need_location')); return }
    setBusy(true)
    setError(null)
    try {
      const next = await pickPrize(link, choice.kind === 'brand'
        ? { product_id: choice.brand.product_id, confirm }
        : { merchant_id: choice.shop.id, location_id: location, confirm })
      track('prize_card_chosen', { kind: choice.kind, name, parent: view.parent })
      onDone(next)
    } catch (err) {
      const code = err instanceof ApiError ? err.code : ''
      setError(
        code === 'sold_out' ? t('err.sold_out')
          : code === 'ended' ? t('err.ended')
          : ['merchant_unavailable', 'value_not_purchasable', 'brand_unavailable'].includes(code) ? t('err.unavailable')
          : code === 'expired' ? t('err.expired', { email: INFO })
          : code === 'confirm' ? t('sheet.need_confirm')
          : code === 'location_required' ? t('sheet.need_location')
          : t('err.generic'),
      )
      setBusy(false)
    }
  }

  const rules = (
    <Link href={withLang(`/challenges/${view.challenge.slug}/rules`, locale)} target="_blank" className="font-bold text-forest underline underline-offset-4">
      {t('sheet.rules')}
    </Link>
  )
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-navy/50 sm:items-center" onClick={() => { if (!busy) onClose() }}>
      <div
        ref={box}
        role="dialog"
        aria-modal="true"
        aria-labelledby="prize-sheet-title"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-[560px] overflow-y-auto rounded-t-[24px] bg-cream px-6 pb-8 pt-7 sm:rounded-[24px] sm:px-8"
      >
        <h2 id="prize-sheet-title" className="font-headline text-[1.75rem] font-extrabold leading-[1.1] text-navy">
          {t('sheet.title', { amount: view.prize.amount, name })}
        </h2>
        <p className="mt-4 text-[16px] leading-relaxed text-navy">
          {choice.kind === 'brand' ? t('sheet.brand') : t('sheet.shop', { name })}
        </p>
        {/* What Tremendous's card page says (checked with a $1 card, 2026-12-08). */}
        {choice.kind === 'brand' && name === 'Visa' && <p className="mt-3 text-[16px] leading-relaxed text-ink-soft">{t('sheet.visa')}</p>}
        {onlineOnly && <p className="mt-3 text-[16px] font-semibold leading-relaxed text-navy">{t('sheet.online_only', { name })}</p>}
        {locations && (
          <fieldset className="mt-5">
            <legend className="text-[16px] font-bold text-navy">{t('sheet.location')}</legend>
            <p className="mt-1 text-[15px] text-ink-soft">{t('sheet.location_note', { name })}</p>
            <div className="mt-3 space-y-2">
              {locations.map((l) => (
                <label key={l.id} className="flex min-h-[48px] cursor-pointer items-center gap-3 rounded-[12px] border-2 border-navy/[0.12] bg-white px-4 py-2 has-[:checked]:border-forest">
                  <input type="radio" name="loc" value={l.id} checked={location === l.id} onChange={() => setLocation(l.id)} className="h-5 w-5 accent-forest" />
                  <span className="text-[16px] text-navy">{[l.label, l.street, l.city].filter(Boolean).join(', ')}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
        {!view.confirmed && (
          <div className="mt-5 rounded-[14px] bg-white p-4">
            <label className="flex cursor-pointer gap-3">
              <input type="checkbox" checked={confirm} onChange={(e) => setConfirm(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-forest" />
              <span className="text-[16px] leading-relaxed text-navy">
                {view.parent ? t('sheet.confirm_parent', { first: view.first_name }) : t('sheet.confirm')}
              </span>
            </label>
            <p className="mt-2 pl-8 text-[15px] leading-relaxed text-ink-soft">{rich(t('sheet.confirm_why'), { link: rules })}</p>
          </div>
        )}
        <p className="mt-5 text-[15px] text-ink-soft">{t('sheet.final')}</p>
        {error && <p role="alert" className="mt-3 text-[15px] font-semibold text-ep-danger">{error}</p>}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button type="button" onClick={() => void go()} disabled={busy} className={PRIMARY}>
            {busy ? t('sheet.saving') : t(view.parent ? 'sheet.cta_parent' : 'sheet.cta', { name })}
          </button>
          <button type="button" onClick={onClose} disabled={busy} className={QUIET}>{t('sheet.back')}</button>
        </div>
      </div>
    </div>
  )
}

function ReadyCard({ view, link, locale, aside }: { view: PrizeView; link: PrizeLink; locale: SiteLocale; aside?: React.ReactNode }) {
  const t = translator(prizeStrings, locale)
  const [card, setCard] = useState<PrizeCard | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState<string | null>(null)
  const [qr, setQr] = useState<string | null>(null)
  const picked = view.picked!
  const name = picked.brand ? shortBrand(picked.name) : picked.name

  const show = useCallback(async () => {
    setBusy(true)
    setError(null)
    try {
      setCard(await openCard(link))
      track('prize_card_shown')
    } catch {
      setError(t('err.generic'))
    } finally {
      setBusy(false)
    }
  }, [link, t])

  // Amazon and Visa open on Tremendous's page: fetch the link straight away.
  useEffect(() => { if (picked.brand) void show() }, [picked.brand, show])

  useEffect(() => {
    if (card?.symbology === 'qr' && card.payload) {
      QRCode.toString(card.payload, { type: 'svg', margin: 1, color: { dark: '#191A2E', light: '#ffffff' } }).then(setQr).catch(() => setQr(null))
    }
  }, [card])

  async function copy(label: string, value: string) {
    await navigator.clipboard?.writeText(value).catch(() => null)
    setCopied(label)
    window.setTimeout(() => setCopied(null), 2000)
  }

  const bar = card?.symbology === 'code128' && card.payload ? code128Svg(card.payload) : null
  const lede = picked.brand ? t('ready.lede_brand') : t('ready.lede_shop', { name })

  return (
    <>
      <SignHero title={t('ready.title', { amount: view.prize.amount, name })} lede={<p>{lede}</p>} aside={aside} />
      <section className="bg-cream">
        <div className={`${CONTAINER} pb-4`}>
          <div className="max-w-[560px]">
            {error && <p role="alert" className="mb-4 text-[15px] font-semibold text-ep-danger">{error}</p>}
            {picked.brand ? (
              card?.hosted_page_url ? (
                <a href={card.hosted_page_url} target="_blank" rel="noopener noreferrer" className={PRIMARY}>{t('card.open_brand', { name })}</a>
              ) : (
                <button type="button" onClick={() => void show()} disabled={busy} className={PRIMARY}>{t('card.open_brand', { name })}</button>
              )
            ) : !card ? (
              <button type="button" onClick={() => void show()} disabled={busy} className={PRIMARY}>{t('ready.show')}</button>
            ) : (
              <div className="rounded-[20px] bg-white p-6">
                {qr && <div className="mx-auto w-[220px]" dangerouslySetInnerHTML={{ __html: qr }} />}
                {bar && <div className="h-[96px] w-full" dangerouslySetInnerHTML={{ __html: bar }} />}
                {card.card_number && (
                  <div className={qr || bar ? 'mt-5' : ''}>
                    <p className="text-[15px] font-semibold text-ink-soft">{t('card.number')}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-3">
                      <span className="font-mono text-[22px] font-bold tracking-[0.06em] text-navy">{card.card_number}</span>
                      <button type="button" onClick={() => void copy('n', card.card_number!)} className="min-h-[44px] rounded-full px-3 text-[15px] font-bold text-forest hover:bg-forest/10">
                        {copied === 'n' ? t('card.copied') : t('card.copy')}
                      </button>
                    </div>
                  </div>
                )}
                {card.pin && (
                  <div className="mt-4">
                    <p className="text-[15px] font-semibold text-ink-soft">{t('card.pin')}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-3">
                      <span className="font-mono text-[22px] font-bold tracking-[0.06em] text-navy">{card.pin}</span>
                      <button type="button" onClick={() => void copy('p', card.pin!)} className="min-h-[44px] rounded-full px-3 text-[15px] font-bold text-forest hover:bg-forest/10">
                        {copied === 'p' ? t('card.copied') : t('card.copy')}
                      </button>
                    </div>
                  </div>
                )}
                <div className="mt-5 flex flex-wrap gap-x-5 gap-y-1">
                  {card.wallet_url && <a href={card.wallet_url} className="inline-flex min-h-[44px] items-center font-bold text-forest underline-offset-4 hover:underline">{t('card.apple')}</a>}
                  {card.google_wallet_url && <a href={card.google_wallet_url} className="inline-flex min-h-[44px] items-center font-bold text-forest underline-offset-4 hover:underline">{t('card.google')}</a>}
                  {card.hosted_page_url && <a href={card.hosted_page_url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center font-bold text-forest underline-offset-4 hover:underline">{t('card.open_page')}</a>}
                  {card.balance_url && <a href={card.balance_url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center font-bold text-forest underline-offset-4 hover:underline">{t('card.balance')}</a>}
                  {picked.website_url && <a href={picked.website_url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center font-bold text-forest underline-offset-4 hover:underline">{t('card.website', { name })}</a>}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  )
}

/** The two ways to take the prize, side by side: a local shop (with a photo of one), or Amazon or Visa. */
function Ways({ view, locale, brandList, onBrand }: {
  view: PrizeView
  locale: SiteLocale
  brandList: string
  onBrand: (b: PrizeBrand) => void
}) {
  const t = translator(prizeStrings, locale)
  const card = 'flex flex-col overflow-hidden rounded-[20px] border-2 border-navy/[0.12] bg-white'
  return (
    <StreetSection className="-mt-6 lg:-mt-10">
      <div className={`grid gap-6 ${view.brands.length > 0 ? 'lg:grid-cols-[3fr_2fr]' : 'max-w-[720px]'}`}>
        <div className={`${card} sm:flex-row`}>
          <figure className="sm:w-[46%] sm:shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={SHOP_PHOTO} alt={t('way.photo')} className="aspect-[16/9] w-full object-cover sm:aspect-auto sm:h-full" />
          </figure>
          <div className="flex flex-1 flex-col p-6">
            <h2 className="font-headline text-[1.75rem] font-extrabold leading-tight text-navy">{t('way.shop.title')}</h2>
            <p className="mt-3 text-[16px] leading-relaxed text-ink-soft">{t('way.shop.body', { n: view.shops.length })}</p>
            <a href="#shops" className={`${PRIMARY} mt-5 self-start`}>{t('way.shop.button')}</a>
            <p className="mt-auto pt-5 text-[13px] leading-snug text-ink-soft">
              {t('way.photo')}{' '}
              <a href={SHOP_PHOTO_PAGE} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{t('way.credit')}</a>
            </p>
          </div>
        </div>
        {view.brands.length > 0 && (
          <div className={`${card} p-6`}>
            <h2 className="font-headline text-[1.75rem] font-extrabold leading-tight text-navy">{brandList}</h2>
            <p className="mt-3 text-[16px] leading-relaxed text-ink-soft">{t('way.brand.body')}</p>
            <ul className="mt-5 grid gap-3">
              {view.brands.map((b) => (
                <li key={b.product_id}>
                  <button
                    type="button"
                    onClick={() => { track('prize_panel_opened', { kind: 'brand' }); onBrand(b) }}
                    className="flex h-16 w-full items-center gap-4 rounded-[14px] border-2 border-navy/[0.16] bg-white px-3 text-left text-[17px] font-bold text-navy transition-colors hover:border-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                  >
                    {b.image_url
                      // eslint-disable-next-line @next/next/no-img-element
                      ? <img src={b.image_url} alt="" className="h-10 w-16 rounded-[8px] bg-white object-contain" />
                      : null}
                    {t('way.brand.button', { name: shortBrand(b.name) })}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </StreetSection>
  )
}
