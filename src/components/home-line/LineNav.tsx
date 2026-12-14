'use client'

import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export interface Stop { id: string; label: string; sub: string }

/**
 * The page's own menu, drawn as a transit line: one station per section.
 * It sticks under the site header, and the station for the section in view
 * fills in as you scroll (the direction contract's signature interaction).
 */
export default function LineNav({ stops, label, more, back }: { stops: Stop[]; label: string; more: string; back: string }) {
  const [current, setCurrent] = useState(stops[0]?.id ?? '')
  const listRef = useRef<HTMLOListElement>(null)

  const clicked = useRef<string | null>(null)
  const [stuck, setStuck] = useState(false)
  const navRef = useRef<HTMLElement>(null)
  // On a phone the line is wider than the screen: arrows show there is more.
  const [edges, setEdges] = useState({ left: false, right: false })
  const measure = () => {
    const strip = listRef.current?.parentElement
    if (!strip) return
    const max = strip.scrollWidth - strip.clientWidth
    setEdges({ left: strip.scrollLeft > 8, right: max > 8 && strip.scrollLeft < max - 8 })
  }
  useEffect(() => {
    const strip = listRef.current?.parentElement
    if (!strip) return
    measure()
    strip.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', measure)
    return () => { strip.removeEventListener('scroll', measure); window.removeEventListener('resize', measure) }
  }, [])
  const nudge = (dir: 1 | -1) => listRef.current?.parentElement?.scrollBy({ left: dir * 220, behavior: 'smooth' })

  // Jump so the section's heading lands just under the pinned line, whatever its height.
  const go = (e: React.MouseEvent, id: string) => {
    const el = document.getElementById(id)
    if (!el) return
    e.preventDefault()
    clicked.current = id
    setCurrent(id)
    const lineH = navRef.current?.getBoundingClientRect().height ?? 60
    const stuckH = Math.min(lineH, window.innerWidth <= 760 ? 76 : 64)
    const pad = parseFloat(getComputedStyle(el).paddingTop) || 0
    // Before it pins, the line is taller; once pinned it shrinks and the page
    // below moves up by the difference, so take that off the target too.
    const shrink = stuck ? 0 : Math.max(0, lineH - stuckH)
    const y = el.getBoundingClientRect().top + window.scrollY + pad - 60 - stuckH - 20 - shrink
    window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' })
    history.replaceState(null, '', `#${id}`)
  }
  const sentinel = useRef<HTMLDivElement>(null)

  // Once the line sticks under the header it drops its sub-labels to take less room.
  useEffect(() => {
    const el = sentinel.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting), { rootMargin: '-61px 0px 0px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const sections = stops
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => !!el)
      .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
    if (!sections.length) return
    const pick = () => {
      // The last section whose top has passed a line a third of the way down.
      // Two stops side by side (lessons and the route planner) share a top:
      // light the one the visitor picked, else the first.
      const y = window.innerHeight * 0.33
      let hit = sections[0]
      for (const el of sections) if (el.getBoundingClientRect().top <= y) hit = el
      const top = hit.getBoundingClientRect().top
      const row = sections.filter((el) => Math.abs(el.getBoundingClientRect().top - top) < 4)
      const id = row.find((el) => el.id === clicked.current)?.id ?? row[0].id
      setCurrent(id)
    }
    pick()
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(pick)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [stops])

  // On a phone the line scrolls sideways: keep the current station in view.
  useEffect(() => {
    const list = listRef.current
    const strip = list?.parentElement
    const a = list?.querySelector<HTMLElement>(`a[href="#${current}"]`)
    if (!strip || !a || strip.scrollWidth <= strip.clientWidth) return
    const r = a.getBoundingClientRect()
    const sr = strip.getBoundingClientRect()
    const left = strip.scrollLeft + (r.left - sr.left) - strip.clientWidth / 2 + r.width / 2
    strip.scrollTo({ left, behavior: 'smooth' })
  }, [current])

  return (
    <>
    <div ref={sentinel} className="hl-sentinel" aria-hidden="true" />
    <nav ref={navRef} className={`hl-line${stuck ? ' stuck' : ''}`} aria-label={label}>
      <div className="hl-wrap">
        <ol ref={listRef}>
          {stops.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} onClick={(e) => go(e, s.id)} aria-current={current === s.id ? 'true' : undefined}>
                <b>{s.label}</b>
                <span>{s.sub}</span>
              </a>
            </li>
          ))}
        </ol>
      </div>
      {edges.left && (
        <button type="button" className="hl-line-more left" onClick={() => nudge(-1)} aria-label={back}><ChevronLeft size={22} aria-hidden="true" /></button>
      )}
      {edges.right && (
        <button type="button" className="hl-line-more" onClick={() => nudge(1)} aria-label={more}><ChevronRight size={22} aria-hidden="true" /></button>
      )}
    </nav>
    </>
  )
}
