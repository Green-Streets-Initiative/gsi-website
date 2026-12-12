'use client'

import { useEffect, type RefObject } from 'react'

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * Pop-up behavior for a sheet or photo viewer: focus moves in, Tab stays
 * inside, Escape closes, and focus returns to what opened it. Pass null as
 * onEscape while a pop-up on top of this one owns the keyboard.
 */
export function useDialog(ref: RefObject<HTMLElement | null>, onEscape: (() => void) | null) {
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    const el = ref.current
    if (el && !el.contains(document.activeElement)) {
      const first = el.querySelector<HTMLElement>(FOCUSABLE)
      ;(first ?? el).focus({ preventScroll: true })
    }
    return () => { opener?.focus?.({ preventScroll: true }) }
  }, [ref])

  useEffect(() => {
    if (!onEscape) return
    function onKey(e: KeyboardEvent) {
      const el = ref.current
      if (!el) return
      if (e.key === 'Escape') {
        e.preventDefault()
        onEscape!()
        return
      }
      if (e.key !== 'Tab') return
      const items = [...el.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((n) => n.offsetParent !== null)
      if (items.length === 0) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [ref, onEscape])
}
