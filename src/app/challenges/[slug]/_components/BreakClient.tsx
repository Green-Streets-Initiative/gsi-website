'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { translator, type SiteLocale, type T } from '@/lib/site-i18n'
import type { BreakKey } from '@/lib/site-strings/commercial-break'
import { StreetSection } from './street'
import ShareButton from './ShareButton'
import { cardsFor, linkFor, postsFor, shown } from '../share/kit'
import { kitStrings } from '@/lib/site-strings/share-kit'
import { track } from '../_lib/track'

type Tb = T<BreakKey>

const SOFT = 'inline-flex min-h-[48px] items-center justify-center rounded-full border-2 border-navy px-6 text-[1rem] font-bold text-navy hover:bg-navy/[0.06]'

function CopyButton({ text, label, done, what }: { text: string; label: string; done: string; what: string }) {
  const [copied, setCopied] = useState(false)
  async function copy() {
    let ok = false
    try {
      await navigator.clipboard.writeText(text)
      ok = true
    } catch {
      // In-app browsers (Gmail, Instagram) often block the clipboard API; the older copy command still works there.
      const area = document.createElement('textarea')
      area.value = text
      area.setAttribute('readonly', '')
      area.style.position = 'fixed'
      area.style.opacity = '0'
      document.body.appendChild(area)
      area.select()
      try { ok = document.execCommand('copy') } catch { ok = false }
      area.remove()
    }
    if (!ok) return
    setCopied(true)
    track('creative_share_tap', { kit: what, from: 'challenge_page' })
    setTimeout(() => setCopied(false), 2500)
  }
  return (
    <button type="button" onClick={copy} className={SOFT} aria-live="polite">
      {copied ? done : label}
    </button>
  )
}

/**
 * The share kit, on the page (Keith 2026-12-08): the link, the two contest
 * pictures and the short post from the judges' kit (share/kit.ts), for a
 * visitor who knows someone who'd enter. Links are tagged ?from=page so the
 * visits they bring can be counted.
 */
export function SharePanel({ t, tone, title, locale }: { t: Tb; tone: 'white' | 'cream'; title: string; locale: SiteLocale }) {
  const link = linkFor('page')
  const tk = translator(kitStrings, locale)
  const card = cardsFor(null, tk, locale)[0]
  // The share kit's short post, in the page's language.
  const post = postsFor(null, link, tk)[0].text
  return (
    <StreetSection id="share" closing roomy tone={tone} className="scroll-mt-[112px]">
      <div className="grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-14">
        {/* Phones: the heading and post first, the picture after (gate run 3). */}
        <figure className="order-2 lg:order-none">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={card.square} alt={card.alt} width={1080} height={1080} loading="lazy" className="w-full rounded-[20px] border-2 border-navy/[0.08]" />
          <figcaption className="mt-4 flex flex-wrap gap-3">
            <a href={card.square} download className={SOFT} onClick={() => track('creative_share_tap', { kit: 'contest square', from: 'challenge_page' })}>{t('share.save_square')}</a>
            <a href={card.story} download className={SOFT} onClick={() => track('creative_share_tap', { kit: 'contest story', from: 'challenge_page' })}>{t('share.save_story')}</a>
          </figcaption>
        </figure>
        <div className="order-1 lg:order-none">
          <h2 className="text-balance font-headline text-[clamp(2rem,4.4vw,3.25rem)] font-extrabold leading-[1.02] tracking-[-0.02em] text-navy">{t('share.title')}</h2>
          <p className="mt-4 max-w-[560px] text-[1.0625rem] leading-[1.6] text-navy">{t('share.lede')}</p>
          <div className="mt-7 flex flex-col gap-4 rounded-[20px] border-2 border-navy/[0.1] bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
            {/* The box shows the plain address; the copied link carries ?from=page so its visits can be counted. */}
            <p className="text-[16px] font-bold leading-snug text-navy">
              {shown(link).split('?')[0].split('/').map((part, i) => <span key={i}>{i > 0 && <>/<wbr /></>}{part}</span>)}
            </p>
            <div className="flex shrink-0 flex-wrap gap-3">
              <CopyButton text={link} label={t('share.copy_link')} done={t('share.copied')} what="link" />
              {/* On a phone this opens the share sheet with the link in it. */}
              <ShareButton url={link} title={title} locale={locale} />
            </div>
          </div>
          <div className="mt-4 rounded-[20px] border-2 border-navy/[0.1] bg-white p-5">
            {/* Shown without the counting tag; the copied post keeps it. */}
            <p className="text-pretty text-[16px] leading-[1.6] text-navy [overflow-wrap:anywhere]">{post.replace(/\?from=[a-z-]+/, '')}</p>
            <div className="mt-4"><CopyButton text={post} label={t('share.copy_post')} done={t('share.copied')} what="short post" /></div>
          </div>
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
