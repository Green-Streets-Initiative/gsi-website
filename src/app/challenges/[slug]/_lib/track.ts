'use client'

import { trackEvents } from '@/components/events/events-analytics'
import { trackAdConversion } from '@/lib/ad-pixels'
import { currentAttribution } from '@/lib/store-attribution'

/**
 * Creative challenge events in PostHog, read by the launch readout
 * (Shift docs/programs/launches/commercial-break/plan.md). Page views come
 * free as $pageview; these are the actions: creative_entry_submitted,
 * creative_vote_cast, creative_share_tap.
 *
 * Every action carries the visit's utm tags (the landing page's, kept for the
 * visit by PageviewTracker), so an entry is counted for the post or ad that
 * brought the person even when they entered on a later page. An entry also
 * fires the Meta and Reddit pixels' conversion (CreativeEntrySubmitted), so
 * Ads Manager reports entries for the boosted posts (Keith 2026-12-10).
 */
export function track(name: 'creative_entry_submitted' | 'creative_vote_cast' | 'creative_share_tap', props: Record<string, unknown>) {
  const a = currentAttribution()
  const utm = a
    ? { utm_source: a.source, utm_medium: a.medium, utm_campaign: a.campaign, utm_content: a.content }
    : {}
  trackEvents(name, { ...utm, ...props })
  if (name === 'creative_entry_submitted') {
    trackAdConversion('CreativeEntrySubmitted', {
      slug: typeof props.slug === 'string' ? props.slug : undefined,
      utm_source: a?.source,
      utm_campaign: a?.campaign,
    })
  }
}
