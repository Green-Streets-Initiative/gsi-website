import type { Metadata } from 'next'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { notFound } from 'next/navigation'
import WalkAuditResultsClient from './client'

// Organizer-only: keep it out of search and give the tab a real name.
export const metadata: Metadata = {
  title: 'Walk audit results | Green Streets Initiative',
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
  const [{ data }, { data: repairs }, { data: kept }] = await Promise.all([
    supabase.rpc('get_walk_audit_results', { p_organizer_token: token }),
    // Repairs the town can fix (Shift 01979); null if that isn't live yet.
    supabase.rpc('walk_audit_repairs', { p_organizer_token: token }),
    // What the organizer chose not to send (Shift 01982); an error before then.
    supabase.from('walk_audits').select('repairs_skipped').eq('organizer_token', token).maybeSingle(),
  ])

  if (!data || !data.audit) return notFound()

  // Development only: ?preview=confirmed shows it after confirming with the
  // town off, ?preview=on shows the card as it looks once the town
  // takes reports, ?preview=sent as it looks weeks after sending.
  let shown = repairs?.items ? { ...repairs, skipped: (kept?.repairs_skipped as string[] | undefined) ?? [] } : null
  if (shown && process.env.NODE_ENV === 'development' && preview === 'confirmed') {
    // Confirmed while the town is off, with the last repair unticked.
    const last = shown.items[shown.items.length - 1]?.item
    shown = { ...shown, confirmed_at: new Date().toISOString(), skipped: last ? [last] : [] }
  }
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
              city_note: i % 4 === 0 ? 'Repaired Jan 6.' : i % 4 === 3 ? 'Scheduled for spring repainting.' : null,
            },
      ),
    }
  }

  return <WalkAuditResultsClient data={data} token={token} repairs={shown} />
}
