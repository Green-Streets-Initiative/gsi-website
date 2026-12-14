'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { translator, type SiteLocale, type T } from '@/lib/site-i18n'
import type { BreakKey } from '@/lib/site-strings/commercial-break'
import { StreetSection } from './street'
import { Check, ShareNetwork } from '@phosphor-icons/react'
import { cardsFor, linkFor } from '../share/kit'
import { creativeStrings } from '@/lib/site-strings/challenges'
import { kitStrings } from '@/lib/site-strings/share-kit'
import { track } from '../_lib/track'

type Tb = T<BreakKey>

const SOFT = 'inline-flex min-h-[48px] items-center justify-center rounded-full border-2 border-navy px-6 text-[1rem] font-bold text-navy hover:bg-navy/[0.06]'


/** Copies text, falling back to the old copy command where in-app browsers (Gmail, Instagram) block the clipboard API. */
async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    let ok = false
    try { ok = document.execCommand('copy') } catch { ok = false }
    area.remove()
    return ok
  }
}

/**
 * Sharing the contest (Keith 2026-12-11: "people expect a conventional share button"): one Share button that opens
 * the device's share sheet, or, where there is none (most desktop browsers), the usual choices: copy the link,
 * email, Facebook, LinkedIn. The square picture stays, with two small links to save it for a post or a story,
 * for groups that post it (Northampton Open Media asked for one, 2026-12-10). Links are tagged ?from=page so the
 * visits they bring can be counted.
 */
export function SharePanel({ t, tone, title, locale }: { t: Tb; tone: 'white' | 'cream'; title: string; locale: SiteLocale }) {
  const link = linkFor('page')
  const tk = translator(kitStrings, locale)
  const card = cardsFor(null, tk, locale)[0]
  const tc = translator(creativeStrings, locale)
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  async function share() {
    track('creative_share_tap', { kit: 'share button', from: 'challenge_page' })
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, url: link })
        return
      } catch (e) {
        if ((e as Error)?.name === 'AbortError') return
      }
    }
    setOpen((o) => !o)
  }
  async function copy() {
    if (!(await copyText(link))) return
    track('creative_share_tap', { kit: 'link', from: 'challenge_page' })
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }
  const u = encodeURIComponent(link)
  const options = [
    { label: t('share.email'), href: `mailto:?subject=${encodeURIComponent(title)}&body=${u}`, kit: 'email' },
    { label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${u}`, kit: 'facebook' },
    { label: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`, kit: 'linkedin' },
  ]
  const save = (href: string, label: string, kit: string) => (
    <a href={href} download className="inline-flex min-h-[44px] items-center font-bold text-navy underline underline-offset-4 hover:decoration-2"
      onClick={() => track('creative_share_tap', { kit, from: 'challenge_page' })}>{label}</a>
  )
  return (
    <StreetSection id="share" closing roomy tone={tone} className="scroll-mt-[112px]">
      <div className="grid items-center gap-10 lg:grid-cols-[5fr_7fr] lg:gap-14">
        {/* Phones: the heading and button first, the picture after. */}
        <figure className="order-2 mx-auto w-full max-w-[420px] lg:order-none lg:max-w-none">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={card.square} alt={card.alt} width={1080} height={1080} loading="lazy" className="w-full rounded-[20px] border-2 border-navy/[0.08]" />
          <figcaption className="mt-2 flex flex-wrap gap-x-6">
            {save(card.square, t('share.save_square'), 'contest square')}
            {save(card.story, t('share.save_story'), 'contest story')}
            {/* A one-page flyer for bulletin boards (Keith 2026-12-11), made by scripts/commercial-break-cards/flyer.mjs. */}
            {save(`/challenges/commercial-break/kit/commercial-break-flyer-${locale}.pdf`, t('share.flyer'), 'flyer')}
          </figcaption>
        </figure>
        <div className="order-1 lg:order-none">
          <h2 className="text-balance font-headline text-[clamp(2rem,4.4vw,3.25rem)] font-extrabold leading-[1.02] tracking-[-0.02em] text-navy">{t('share.title')}</h2>
          <p className="mt-4 max-w-[560px] text-[1.0625rem] leading-[1.6] text-navy">{t('share.lede')}</p>
          <button type="button" onClick={share} aria-expanded={open} aria-controls="share-options"
            className="mt-7 inline-flex min-h-[52px] items-center gap-2.5 bg-navy px-7 text-[1.0625rem] font-bold text-white hover:bg-navy/90">
            <ShareNetwork size={22} weight="bold" aria-hidden />
            {tc('share.share')}
          </button>
          {open && (
            <ul id="share-options" className="mt-4 flex flex-wrap gap-3">
              <li>
                <button type="button" onClick={copy} className={SOFT} aria-live="polite">
                  {copied ? <><Check size={18} weight="bold" aria-hidden className="mr-2" />{t('share.copied')}</> : t('share.copy_link')}
                </button>
              </li>
              {options.map((o) => (
                <li key={o.kit}>
                  <a href={o.href} target={o.kit === 'email' ? undefined : '_blank'} rel="noopener noreferrer" className={SOFT}
                    onClick={() => track('creative_share_tap', { kit: o.kit, from: 'challenge_page' })}>{o.label}</a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </StreetSection>
  )
}

/** Whether the element with this id is on screen now (true until the page has been measured, so nothing flashes in). */
function useOnScreen(id: string) {
  const [on, setOn] = useState(true)
  useEffect(() => {
    const el = document.getElementById(id)
    if (!el) return
    // The site header covers the top 60px.
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin: '-60px 0px 0px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [id])
  return on
}

/**
 * On a phone, the Enter button stays at the foot of the screen whenever the
 * first screen's own button is out of sight, and steps aside for the closing
 * sign's button and at the page's end, so it never doubles a button or covers
 * the footer.
 */
export function EnterBar({ href, label, note }: { href: string; label: string; note: string }) {
  const end = useRef<HTMLDivElement>(null)
  const hero = useOnScreen('hero-cta')
  const closing = useOnScreen('closing-cta')
  const [atEnd, setAtEnd] = useState(false)
  useEffect(() => {
    // At the end or past it (the footer), the bar stays down: it must never cover the footer's links (gate review 15).
    const io = new IntersectionObserver(([e]) => setAtEnd(e.isIntersecting || e.boundingClientRect.top < 0))
    if (end.current) io.observe(end.current)
    return () => io.disconnect()
  }, [])
  const show = !hero && !closing && !atEnd
  return (
    <>
      <div ref={end} aria-hidden className="h-px" />
      <div
        className={`cb fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.14] bg-navy px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 transition-transform duration-200 md:hidden ${show ? 'translate-y-0' : 'translate-y-full'}`}
        // Off screen it must not take a tab stop or a screen reader's attention.
        inert={!show}
      >
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <p className="text-[0.9375rem] font-semibold leading-tight text-white">{note}</p>
          <Link href={href} className="cb-btn inline-flex min-h-[48px] max-w-full items-center justify-center gap-2.5 bg-white px-6 py-2 text-center text-[1rem] leading-tight text-navy"><span aria-hidden className="cb-round size-[9px] shrink-0 rounded-full bg-[#E0332B]" />{label}</Link>
        </div>
      </div>
    </>
  )
}

/** Wide screens: the Enter button in the page's row of links, once the first screen's own has scrolled away. */
export function NavEnter({ href, label }: { href: string; label: string }) {
  const hero = useOnScreen('hero-cta')
  return (
    <Link href={href} inert={hero}
      className={`cb-btn inline-flex min-h-[44px] items-center justify-center gap-2.5 bg-white px-5 text-[0.9375rem] text-navy transition-opacity duration-200 hover:bg-[#E8E6DF] ${hero ? 'opacity-0' : 'opacity-100'}`}>
      <span aria-hidden className="cb-round size-[9px] shrink-0 rounded-full bg-[#E0332B]" />{label}
    </Link>
  )
}
