'use client'

import { useEffect, useState } from 'react'

/*
 * The release and instructor terms for free street lessons (Shift 01954):
 * the exact words stored in lesson_terms, so what a person reads is what we
 * keep with their agreement. Paragraphs are separated by a blank line; a
 * paragraph that opens with **Heading.** shows that heading in bold.
 */

export type Terms = { id: string; kind: 'release' | 'teacher'; title: string; body: string; since?: string | null }

/** The release and instructor terms in force. `?terms=draft` on the page shows the wording waiting for approval. */
export function useLessonTerms(): { release: Terms | null; teacher: Terms | null; ready: boolean } {
  const [state, setState] = useState<{ release: Terms | null; teacher: Terms | null; ready: boolean }>({
    release: null,
    teacher: null,
    ready: false,
  })
  useEffect(() => {
    let draft = false
    try {
      draft = new URLSearchParams(window.location.search).get('terms') === 'draft'
    } catch {
      /* no URL: the terms in force */
    }
    fetch('/api/free-lesson', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'terms_get', draft }),
    })
      .then((r) => r.json())
      .then((d) => setState({ release: d?.release ?? null, teacher: d?.teacher ?? null, ready: true }))
      .catch(() => setState({ release: null, teacher: null, ready: true }))
  }, [])
  return state
}

/** The paragraphs, at full height: the page scrolls, never a box inside it (gate 2026-12-09, must-fix 2). */
function Paragraphs({ terms }: { terms: Terms }) {
  const paras = terms.body.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
  return (
    <>
      {paras.map((p, i) => {
        const m = p.match(/^\*\*(.+?)\*\*\s*([\s\S]*)$/)
        return (
          <p key={i} className="mt-3 break-words text-[1rem] leading-[1.6] text-navy">
            {m ? (
              <>
                <b>{m[1]}</b> {m[2]}
              </>
            ) : (
              p
            )}
          </p>
        )
      })}
    </>
  )
}

/**
 * The release. In the lesson form it sits behind an opener (`opener` is its
 * label), so the form stays short; on its own pages it is printed in full.
 */
export default function ReleaseText({ terms, opener, titled = false }: { terms: Terms; opener?: string; titled?: boolean }) {
  if (opener) {
    return (
      <details className="group min-w-0 rounded-xl border border-navy/15 bg-white">
        <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-[1rem] font-bold text-forest [&::-webkit-details-marker]:hidden">
          <span className="min-w-0 break-words">{opener}</span>
          <span aria-hidden="true" className="shrink-0 text-[1.25rem] leading-none transition-transform group-open:rotate-45">+</span>
        </summary>
        <div className="border-t border-navy/10 px-4 pb-4">
          <p className="mt-3 text-[1.0625rem] font-bold leading-snug text-navy">{terms.title}</p>
          <Paragraphs terms={terms} />
        </div>
      </details>
    )
  }
  return (
    <div className="min-w-0">
      {titled && <p className="text-[1.0625rem] font-bold leading-snug text-navy">{terms.title}</p>}
      <Paragraphs terms={terms} />
    </div>
  )
}
