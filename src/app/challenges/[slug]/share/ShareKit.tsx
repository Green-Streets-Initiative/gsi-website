'use client'

import { useState } from 'react'
import Link from 'next/link'
import { SignHero, StreetSection, StreetHeading, H3 } from '../_components/street'
import { cardsFor, FACTS, linkFor, postsFor, type Judge } from './kit'
import { track } from '../_lib/track'

const BTN = 'inline-flex min-h-[48px] items-center justify-center rounded-full bg-forest px-6 text-[16px] font-bold text-white hover:bg-forest/90'
const BTN_SOFT = 'inline-flex min-h-[44px] items-center justify-center rounded-full border-2 border-navy px-5 text-[15px] font-bold text-navy hover:bg-navy/[0.06]'

function CopyButton({ text, label, what, soft = false }: { text: string; label: string; what: string; soft?: boolean }) {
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
      {copied ? 'Copied' : label}
    </button>
  )
}

export default function ShareKit({ judge, content }: { judge: Judge | null; content: string }) {
  const link = linkFor(content)
  const cards = cardsFor(judge)
  const posts = postsFor(judge, link)
  return (
    <>
      <SignHero
        title={judge ? `${judge.first}, thanks for judging` : 'Help spread the word'}
        lede="If you’d like to post about the contest, it’s all here, ready to copy or change."
      />

      <StreetSection>
        <StreetHeading title="Your link" lede="Use this link in your post. Green Streets sees one number from it: how many people visited the contest page from your post." />
        <div className="flex flex-col gap-4 rounded-[20px] bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="break-all text-[15px] leading-relaxed text-navy">{link}</p>
          <div className="shrink-0"><CopyButton text={link} label="Copy link" what="link" /></div>
        </div>
      </StreetSection>

      <StreetSection tone="white">
        <StreetHeading title="Pictures" lede="Square for feeds, tall for stories." />
        <div className={`grid gap-8 ${cards.length > 1 ? 'md:grid-cols-2' : 'max-w-[520px]'}`}>
          {cards.map((c) => (
            <figure key={c.label}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.square} alt={c.alt} width={1080} height={1080} className="w-full rounded-[16px] border-2 border-navy/[0.08]" />
              <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <span className={H3}>{c.label}</span>
                <span className="flex flex-wrap gap-3">
                  <a href={c.square} download className={BTN_SOFT} onClick={() => track('creative_share_tap', { kit: `${c.label} square` })}>Save square</a>
                  <a href={c.story} download className={BTN_SOFT} onClick={() => track('creative_share_tap', { kit: `${c.label} story` })}>Save story</a>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </StreetSection>

      <StreetSection>
        <StreetHeading title="Words to post" lede="Copy one and change anything you like. Your link is already in it." />
        <div className="grid gap-6 md:grid-cols-2">
          {posts.map((p) => (
            <div key={p.label} className="flex min-w-0 flex-col rounded-[20px] bg-white p-6">
              <h3 className={H3}>{p.label}</h3>
              <p className="mt-3 whitespace-pre-line text-[16px] [overflow-wrap:anywhere] leading-[1.6] text-navy">{p.text}</p>
              <div className="mt-auto pt-5"><CopyButton text={p.text} label="Copy" what={p.label} soft /></div>
            </div>
          ))}
        </div>
      </StreetSection>

      <StreetSection tone="white" width="read" closing>
        <StreetHeading title="Writing your own?" lede="These are the facts to get right." />
        <dl className="border-t-2 border-navy/[0.14]">
          {FACTS.map((f) => (
            <div key={f.k} className="grid gap-1 border-b-2 border-navy/[0.14] py-4 sm:grid-cols-[200px_1fr] sm:gap-6">
              <dt className="text-[16px] font-bold text-navy">{f.k}</dt>
              <dd className="text-[16px] leading-[1.6] text-navy">{f.v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-[16px] text-navy">
          <Link href="/challenges/commercial-break/rules" className="font-bold text-forest underline underline-offset-4">Read the full rules</Link>
          <span>Questions? Write to Keith at <a href="mailto:keith@gogreenstreets.org" className="font-bold text-forest underline underline-offset-4">keith@gogreenstreets.org</a>.</span>
        </p>
      </StreetSection>
    </>
  )
}
