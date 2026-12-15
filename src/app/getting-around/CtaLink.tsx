'use client'

import posthog from 'posthog-js'
import type { ReactNode } from 'react'
import { gaEvent } from '@/lib/ga'

/** The event every button on the town-to-town pages sends (PostHog and GA4). */
export const GETTING_AROUND_CTA = 'getting_around_cta'

/**
 * A plain link that records the click before the browser follows it:
 * `cta` is which button ("plan", "shift"), `trip` which trip it was on.
 */
export default function CtaLink({ href, cta, trip, className, children }: {
  href: string
  cta: 'plan' | 'shift'
  trip?: string
  className?: string
  children: ReactNode
}) {
  const track = () => {
    const pair = window.location.pathname.split('/')[2] ?? null
    const props = { cta, pair, trip: trip ?? null }
    posthog.capture(GETTING_AROUND_CTA, props)
    gaEvent(GETTING_AROUND_CTA, props)
  }
  return (
    <a href={href} onClick={track} className={className}>
      {children}
    </a>
  )
}
