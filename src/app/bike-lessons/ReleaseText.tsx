'use client'

import { useEffect, useState } from 'react'

/*
 * The release and instructor terms for free street lessons (Shift 01954):
 * the exact words stored in lesson_terms, so what a person reads is what we
 * keep with their agreement. Paragraphs are separated by a blank line; a
 * paragraph that opens with **Heading.** shows that heading in bold.
 */

export type Terms = { id: string; kind: 'release' | 'teacher'; title: string; body: string }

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

export default function ReleaseText({ terms, scroll = true }: { terms: Terms; scroll?: boolean }) {
  const paras = terms.body.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
  return (
    <div
      className={`${scroll ? 'max-h-[320px] overflow-y-auto' : ''} rounded-xl border border-navy/15 bg-white px-4 py-3`}
      tabIndex={scroll ? 0 : undefined}
      role={scroll ? 'region' : undefined}
      aria-label={terms.title}
    >
      <p className="text-[1.0625rem] font-bold leading-snug text-navy">{terms.title}</p>
      {paras.map((p, i) => {
        const m = p.match(/^\*\*(.+?)\*\*\s*([\s\S]*)$/)
        return (
          <p key={i} className="mt-3 text-[0.9375rem] leading-[1.6] text-navy">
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
    </div>
  )
}
