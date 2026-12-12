'use client'

import { useCallback, useEffect, useRef } from 'react'

/*
 * Cloudflare Turnstile for the email sign-up forms (Shift product item 33;
 * the server side is in lib/signup-guard and Shift's email-subscriptions
 * function). Real people almost never see it: the widget runs in the
 * background and shows a checkbox only when Cloudflare is unsure.
 *
 * The script loads the first time someone touches the form (focus), not with
 * the page, so pages don't pay for it. `token()` waits briefly for the answer
 * and then resets the widget, since each token works once.
 *
 * The site key is public (it sits in every page that shows the widget), so it
 * lives here; the secret is only in Supabase (TURNSTILE_SECRET_KEY). Widget
 * "GSI email sign-ups", Managed, gogreenstreets.org (Keith 2026-11-11). The dev
 * server uses Cloudflare's always-pass test key, since localhost isn't on the
 * widget's hostname list.
 */

const SITE_KEY =
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ||
  (process.env.NODE_ENV === 'development' ? '1x00000000000000000000AA' : '0x4AAAAAAF8wyV7oQDgPAADD')
const SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
const WAIT_MS = 8000

type Turnstile = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string
  getResponse: (id: string) => string | undefined
  reset: (id: string) => void
  remove: (id: string) => void
}
declare global {
  interface Window {
    turnstile?: Turnstile
  }
}

let loading: Promise<Turnstile | null> | null = null
function load(): Promise<Turnstile | null> {
  if (typeof window === 'undefined') return Promise.resolve(null)
  if (window.turnstile) return Promise.resolve(window.turnstile)
  loading ??= new Promise((resolve) => {
    const s = document.createElement('script')
    s.src = SRC
    s.async = true
    s.onload = () => resolve(window.turnstile ?? null)
    s.onerror = () => {
      loading = null
      resolve(null)
    }
    document.head.appendChild(s)
  })
  return loading
}

export function useTurnstile() {
  const boxRef = useRef<HTMLDivElement>(null)
  const widget = useRef<string | null>(null)
  // The element the widget was drawn in. A form that shows the box in a new
  // place (the volunteer sign-up moves it from the email step to the results)
  // gets a fresh widget there.
  const drawnIn = useRef<HTMLElement | null>(null)
  // True while Cloudflare is showing the box and waiting for a click: token()
  // then answers at once instead of waiting out WAIT_MS.
  const needsClick = useRef(false)

  /** Start the check in the background (call on focus). */
  const prime = useCallback(async () => {
    if (!SITE_KEY || !boxRef.current) return
    if (widget.current && drawnIn.current === boxRef.current) return
    const ts = await load()
    if (!ts || !boxRef.current) return
    if (widget.current && drawnIn.current === boxRef.current) return
    if (widget.current) {
      try { ts.remove(widget.current) } catch { /* already gone with its element */ }
      widget.current = null
    }
    drawnIn.current = boxRef.current
    needsClick.current = false
    const el = boxRef.current
    widget.current = ts.render(el, {
      sitekey: SITE_KEY,
      appearance: 'interaction-only',
      'refresh-expired': 'auto',
      // The full box needs 300px; in a narrower column (a card on a phone) it
      // would push the page wider than the screen.
      size: el.clientWidth > 0 && el.clientWidth < 300 ? 'compact' : 'flexible',
      'before-interactive-callback': () => { needsClick.current = true },
      callback: () => {
        needsClick.current = false
        el.dispatchEvent(new CustomEvent('turnstile-solved', { bubbles: true }))
      },
    })
  }, [])

  /**
   * The token to send with the sign-up ('' when Turnstile is off or never answered).
   * By default it waits up to WAIT_MS, which gives a person time to tick the box.
   * `{ early: true }` answers '' at once when the box is waiting for a click; only
   * for forms that then tell the person to tick it (the volunteer sign-up).
   */
  const token = useCallback(async (opts?: { early?: boolean }): Promise<string> => {
    if (!SITE_KEY) return ''
    await prime()
    const ts = window.turnstile
    const id = widget.current
    if (!ts || !id) return ''
    const start = Date.now()
    let t = ts.getResponse(id) ?? ''
    while (!t && !(opts?.early && needsClick.current) && Date.now() - start < WAIT_MS) {
      await new Promise((r) => setTimeout(r, 200))
      t = ts.getResponse(id) ?? ''
    }
    if (t) ts.reset(id)
    return t
  }, [prime])

  useEffect(
    () => () => {
      if (widget.current) window.turnstile?.remove(widget.current)
      widget.current = null
    },
    [],
  )

  return { boxRef, prime, token }
}
