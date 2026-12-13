import type { Metadata } from 'next'
import { cache } from 'react'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { notFound } from 'next/navigation'
import WalkAuditClient from './client'
import type { AuditStop, StopActivity } from '@/components/walk-audit/stopModel'

export interface BlockDef {
  i: number
  name: string | null
  mid: { lat: number; lng: number }
  start: { lat: number; lng: number }
  end: { lat: number; lng: number }
}

export interface BlockCheck {
  block_index: number
  block_name: string | null
  observer_name: string | null
  verdict: 'fine' | 'soso' | 'rough'
  created_at: string
}

export interface WalkAuditMeta {
  id: string
  title: string
  org_name: string | null
  organizer_name?: string | null
  purpose: string
  area_type: 'route' | 'location'
  area: { lat: number; lng: number }[] | { lat: number; lng: number }
  area_label: string | null
  city: string | null
  scheduled_for: string | null
  starts_at?: string | null
  meet_place?: string | null
  enabled_modules: string[]
  blocks: BlockDef[] | null
  stops?: AuditStop[] | null
  stop_activity?: StopActivity[] | null
  hazards: {
    crash_clusters?: { lat: number; lng: number; crashCount?: number; type?: string }[]
    summary?: { cluster_count: number; total_crashes: number }
  } | null
  observations: unknown[]
  block_checks: BlockCheck[]
}

const loadAudit = cache(async (token: string) => {
  const supabase = createServerSupabaseClient()
  const { data } = await supabase.rpc('get_walk_audit', { p_token: token })
  return (data ?? null) as WalkAuditMeta | null
})

// What a texted link shows: the walk's name, when and where (gate 10).
export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const { token } = await params
  const audit = await loadAudit(token)
  if (!audit) return { title: 'Walk audit | Green Streets Initiative', robots: { index: false } }
  let when = ''
  if (audit.scheduled_for) {
    const [y, m, d] = audit.scheduled_for.split('-').map(Number)
    when = new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
  }
  const description = [when, audit.meet_place ? `Meet at ${audit.meet_place}` : audit.area_label, 'Free walk audit with neighbors, about an hour.']
    .filter(Boolean).join('. ')
  const title = `${audit.title} | Walk audit`
  const url = `https://www.gogreenstreets.org/walk-audit/${token}`
  return {
    title,
    description,
    robots: { index: false, follow: false },
    openGraph: { title, description, url, siteName: 'Green Streets Initiative', type: 'website', images: [{ url: 'https://www.gogreenstreets.org/images/walk-audits/walk-audit-phone-v3.jpg', width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image', title, description },
  }
}

export default async function WalkAuditPage({
  params,
}: {
  params: Promise<{ token: string }>
}) {
  const { token } = await params
  const data = await loadAudit(token)

  if (!data) return notFound()

  return <WalkAuditClient token={token} audit={data} />
}
