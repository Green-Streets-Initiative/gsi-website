'use client'

import { MapPin } from 'lucide-react'
import posthog from 'posthog-js'
import { gaEvent } from '@/lib/ga'
import { HOME_CTA_EVENT } from '@/components/home/tracking'

/**
 * The first screen's one button: jumps to this week's cards and asks for the
 * visitor's location, so the nearest rides and walks come first.
 */
export default function NearMeButton({ label }: { label: string }) {
  return (
    <a
      className="hl-btn pri hl-topcta"
      href="#this-week"
      onClick={() => {
        const props = { placement: 'home_top', destination: '#this-week:near', audience: 'individual' }
        posthog.capture(HOME_CTA_EVENT, props)
        gaEvent(HOME_CTA_EVENT, props)
        window.dispatchEvent(new Event('hl-near'))
      }}
    >
      <MapPin size={18} aria-hidden="true" />
      {label}
    </a>
  )
}
