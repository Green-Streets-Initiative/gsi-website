import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Nav from '@/components/Nav'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { CONTAINER } from '../../../move-in/sign'
import ApproveButtons from './ApproveButtons'

// Keith's page for one data access request (Shift 01980): the link in his
// email. The token is the secret.
export const metadata: Metadata = { title: 'Approve data access | Green Streets Initiative', robots: { index: false, follow: false } }
export const dynamic = 'force-dynamic'

export default async function ApprovePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  // Development only: /data/approve/preview shows a made-up request (its
  // buttons can't approve anything: the API refuses the token).
  const preview = process.env.NODE_ENV === 'development' && token === 'preview'
  if (!preview && !/^[0-9a-f]{32}$/.test(token)) notFound()
  const { data: found } = preview
    ? { data: null }
    : await createServerSupabaseClient()
        .from('data_partner_requests')
        .select('org_name, contact_name, email, area, use_for, status, created_at')
        .eq('approve_token', token)
        .single()
  const r = preview
    ? { org_name: 'Arlington Bicycle Advisory Committee (preview)', contact_name: 'Dana Example', email: 'dana@example.org', area: 'Arlington, Lexington', use_for: 'Crossings list for town meeting', status: 'pending', created_at: new Date().toISOString() }
    : found
  if (!r) notFound()
  return (
    <>
      <Nav variant="light" />
      <main className="min-h-screen bg-cream pt-[60px]">
        <div className={CONTAINER}>
          <div className="mx-auto max-w-[560px] py-12">
            <h1 className="[font-family:var(--font-overpass),Trebuchet_MS,sans-serif] text-[32px] font-extrabold leading-tight text-navy">
              {r.org_name}
            </h1>
            <p className="mt-2 text-[17px] text-navy/85">wants to see the walk audit data.</p>
            <dl className="mt-6 grid gap-3 rounded-[18px] border border-navy/10 bg-white p-6 text-[16px] text-navy">
              <div><dt className="text-[14px] font-semibold text-navy/75">Who</dt><dd>{r.contact_name}<br />{r.email}</dd></div>
              {r.area && <div><dt className="text-[14px] font-semibold text-navy/75">Where they work</dt><dd>{r.area}</dd></div>}
              {r.use_for && <div><dt className="text-[14px] font-semibold text-navy/75">What it&apos;s for</dt><dd>{r.use_for}</dd></div>}
            </dl>
            <ApproveButtons token={token} status={r.status} org={r.org_name} />
          </div>
        </div>
      </main>
    </>
  )
}
