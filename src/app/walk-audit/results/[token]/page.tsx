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
}: {
  params: Promise<{ token: string }>
}) {
  const { token } = await params
  const supabase = createServerSupabaseClient()
  const [{ data }, { data: repairs }] = await Promise.all([
    supabase.rpc('get_walk_audit_results', { p_organizer_token: token }),
    // Repairs the town can fix (Shift 01979); null if that isn't live yet.
    supabase.rpc('walk_audit_repairs', { p_organizer_token: token }),
  ])

  if (!data || !data.audit) return notFound()

  return <WalkAuditResultsClient data={data} token={token} repairs={repairs?.items ? repairs : null} />
}
