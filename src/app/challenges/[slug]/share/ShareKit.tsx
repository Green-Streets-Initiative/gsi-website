'use client'

import { useState } from 'react'
import Link from 'next/link'
import { SignHero, StreetSection, StreetHeading, H3 } from '../_components/street'
import { cardsFor, factsFor, linkFor, postsFor, type Judge } from './kit'
import { translator, type SiteLocale } from '@/lib/site-i18n'
import { kitStrings } from '@/lib/site-strings/share-kit'
import { breakStrings } from '@/lib/site-strings/commercial-break'
import { track } from '../_lib/track'
import BackToList from '../_components/BackToList'

const BTN = 'inline-flex min-h-[48px] items-center justify-center rounded-full bg-forest px-6 text-[16px] font-bold text-white hover:bg-forest/90'
const BTN_SOFT = 'inline-flex min-h-[44px] items-center justify-center rounded-full border-2 border-navy px-5 text-[15px] font-bold text-navy hover:bg-navy/[0.06]'

function CopyButton({ text, label, done, what, soft = false }: { text: string; label: string; done: string; what: string; soft?: boolean }) {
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
    track('creative_share_tap', { kit: what })
    setTimeout(() => setCopied(false), 2500)
  }
  return (
    <button type="button" onClick={copy} className={soft ? BTN_SOFT : BTN} aria-live="polite">
      {copied ? done : label}
    </button>
  )
}

export default function ShareKit({ judge, content, locale }: { judge: Judge | null; content: string; locale: SiteLocale }) {
  const t = translator(kitStrings, locale)
  const link = linkFor(content)
  const cards = cardsFor(judge, t, locale)
  const posts = postsFor(judge, link, t)
  const [before, after] = t('end.questions').split('{email}')
  return (
    <>
      <SignHero
        title={judge ? t('hero.title_judge', { first: judge.first }) : t('hero.title')}
        lede={t('hero.lede')}
        after={
          // The four parts a tap away (review 6): most people come for one of them.
          <>
          <nav id="sections" aria-label={translator(breakStrings, locale)('nav.aria')} className="mt-4 scroll-mt-[84px]">
            <ul className="flex flex-wrap gap-2">
              {([['#link', 'link.title'], ['#pics', 'pics.title'], ['#words', 'words.title'], ['#facts', 'facts.title']] as const).map(([href, key]) => (
                <li key={href}>
                  <a href={href} className="inline-flex min-h-[44px] items-center rounded-full border-2 border-navy/[0.14] bg-white px-4 text-[15px] font-bold text-navy hover:border-navy/40">{t(key)}</a>
                </li>
              ))}
            </ul>
          </nav>
          <BackToList target="sections" label={translator(breakStrings, locale)('nav.aria')} />
          </>
        }
      />

      <StreetSection id="link">
        <StreetHeading title={t('link.title')} lede={link.includes('from=') ? t('link.lede_tagged') : t('link.lede')} />
        <div className="flex flex-col gap-4 rounded-[20px] bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="break-all text-[15px] leading-relaxed text-navy">{link}</p>
          <div className="shrink-0"><CopyButton text={link} label={t('link.copy')} done={t('copied')} what="link" /></div>
        </div>
      </StreetSection>

      <StreetSection tone="white" id="pics">
        <StreetHeading title={t('pics.title')} lede={t('pics.lede')} />
        <div className={`grid gap-8 ${cards.length > 1 ? 'md:grid-cols-2' : 'max-w-[520px]'}`}>
          {cards.map((c) => (
            <figure key={c.id}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.square} alt={c.alt} width={1080} height={1080} className="w-full rounded-[16px] border-2 border-navy/[0.08]" />
              <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <span className={H3}>{c.label}</span>
                <span className="flex flex-wrap gap-3">
                  <a href={c.square} download className={BTN_SOFT} onClick={() => track('creative_share_tap', { kit: `${c.id} square` })}>{t('pics.save_square')}</a>
                  <a href={c.story} download className={BTN_SOFT} onClick={() => track('creative_share_tap', { kit: `${c.id} story` })}>{t('pics.save_story')}</a>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </StreetSection>

      <StreetSection id="words">
        <StreetHeading title={t('words.title')} lede={t('words.lede')} />
        <div className="grid gap-6 md:grid-cols-2">
          {posts.map((p) => (
            <div key={p.id} className="flex min-w-0 flex-col rounded-[20px] bg-white p-6">
              <h3 className={H3}>{p.label}</h3>
              <p className="mt-3 whitespace-pre-line text-[16px] [overflow-wrap:anywhere] leading-[1.6] text-navy">{p.text}</p>
              <div className="mt-auto pt-5"><CopyButton text={p.text} label={t('copy')} done={t('copied')} what={p.id} soft /></div>
            </div>
          ))}
        </div>
      </StreetSection>

      <StreetSection tone="white" width="read" closing id="facts">
        <StreetHeading title={t('facts.title')} lede={t('facts.lede')} />
        <dl className="border-t-2 border-navy/[0.14]">
          {factsFor(t).map((f) => (
            <div key={f.k} className="grid gap-1 border-b-2 border-navy/[0.14] py-4 sm:grid-cols-[200px_1fr] sm:gap-6">
              <dt className="text-[16px] font-bold text-navy">{f.k}</dt>
              <dd className="text-[16px] leading-[1.6] text-navy">{f.v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-[16px] text-navy">
          <Link href="/challenges/commercial-break/rules" className="font-bold text-forest underline underline-offset-4">{t('end.rules')}</Link>
          <span>{before}<a href="mailto:info@gogreenstreets.org" className="font-bold text-forest underline underline-offset-4 [overflow-wrap:anywhere]">info@gogreenstreets.org</a>{after}</span>
        </p>
      </StreetSection>
    </>
  )
}
