'use client'

import { useEffect, useRef, useState } from 'react'

export interface Stop { id: string; label: string; sub: string }

/**
 * The page's own menu, drawn as a transit line: one station per section.
 * It sticks under the site header, and the station for the section in view
 * fills in as you scroll (the direction contract's signature interaction).
 */
export default function LineNav({ stops, label }: { stops: Stop[]; label: string }) {
  const [current, setCurrent] = useState(stops[0]?.id ?? '')
  const listRef = useRef<HTMLOListElement>(null)

  const clicked = useRef<string | null>(null)
  const [stuck, setStuck] = useState(false)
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
    const left = a.offsetLeft - strip.clientWidth / 2 + a.offsetWidth / 2
    strip.scrollTo({ left, behavior: 'smooth' })
  }, [current])

  return (
    <>
    <div ref={sentinel} className="hl-sentinel" aria-hidden="true" />
    <nav className={`hl-line${stuck ? ' stuck' : ''}`} aria-label={label}>
      <div className="hl-wrap">
        <ol ref={listRef}>
          {stops.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} onClick={() => { clicked.current = s.id; setCurrent(s.id) }} aria-current={current === s.id ? 'true' : undefined}>
                <b>{s.label}</b>
                <span>{s.sub}</span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </nav>
    </>
  )
}
