'use client'

import { useEffect, useState } from 'react'

/**
 * The rules and the share kit run many phone screens (review 7): once their
 * list of sections has scrolled away, a small button brings it back.
 */
export default function BackToList({ target, label }: { target: string; label: string }) {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const el = document.getElementById(target)
    if (!el) return
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting && e.boundingClientRect.top < 0))
    io.observe(el)
    return () => io.disconnect()
  }, [target])
  return (
    <a
      href={`#${target}`}
      inert={!show}
      className={`fixed bottom-[max(16px,env(safe-area-inset-bottom))] right-4 z-40 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-navy px-5 text-[15px] font-bold text-white shadow-[0_6px_20px_rgba(25,26,46,0.25)] transition-[opacity,transform] duration-200 ${show ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'}`}
    >
      <span aria-hidden>↑</span>{label}
    </a>
  )
}
