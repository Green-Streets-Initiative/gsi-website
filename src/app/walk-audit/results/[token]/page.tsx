import type { Metadata } from 'next'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { notFound } from 'next/navigation'
import WalkAuditResultsClient from './client'

// Organizer-only: keep it out of search and give the tab a real name.
export const metadata: Metadata = {
  title: 'Walk results | Green Streets Initiative',
  robots: { index: false, follow: false },
}

export default async function WalkAuditResultsPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>
  searchParams: Promise<{ preview?: string }>
}) {
  const { token } = await params
  const { preview } = await searchParams
  const supabase = createServerSupabaseClient()
  const [{ data }, { data: repairs }] = await Promise.all([
    supabase.rpc('get_walk_audit_results', { p_organizer_token: token }),
    // Repairs the town can fix (Shift 01979); null if that isn't live yet.
    supabase.rpc('walk_audit_repairs', { p_organizer_token: token }),
  ])

  if (!data || !data.audit) return notFound()

  // Development only: ?preview=on shows the card as it looks once the town
  // takes reports, ?preview=sent as it looks weeks after sending.
  let shown = repairs?.items ? repairs : null
  if (shown && process.env.NODE_ENV === 'development' && (preview === 'on' || preview === 'sent')) {
    shown = {
      ...shown,
      items: shown.items.map((it: Record<string, unknown>, i: number) =>
        preview === 'on'
          ? { ...it, town_on: true }
          : {
              ...it,
              town_on: true,
              status: (['fixed', 'sent', 'sent', 'closed'] as const)[i % 4],
              external_url: 'https://seeclickfix.com/',
              city_note: i % 4 === 0 ? 'Sidewalk panel replaced Jan 6.' : i % 4 === 3 ? 'Scheduled for spring repainting.' : null,
            },
      ),
    }
  }

  return <WalkAuditResultsClient data={data} token={token} repairs={shown} />
}
