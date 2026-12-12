import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Nav from '@/components/Nav'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { CONTAINER } from '../../../move-in/sign'
import OsmDecision from './OsmDecision'

// Keith reviews one batch of walk audit map edits before it goes to
// OpenStreetMap (Shift 01981). The token in his email link is the secret.
export const metadata: Metadata = { title: 'Map edits to review | Green Streets Initiative', robots: { index: false, follow: false } }
export const dynamic = 'force-dynamic'

const TAG_WORDS: Record<string, (v: string) => string> = {
  lit: (v) => (v === 'yes' ? 'Street is lit' : 'Street is not lit'),
  kerb: () => 'Curb ramp at this crossing',
  tactile_paving: () => 'Bumpy warning strip at this crossing',
  'crossing:markings': () => 'Crosswalk is painted',
  'traffic_signals:sound': () => 'Walk signal makes a sound',
  'traffic_signals:countdown': () => 'Walk signal counts down',
}

export default async function OsmReviewPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  if (!/^[0-9a-f]{32}$/.test(token)) notFound()
  const supabase = createServerSupabaseClient()
  const { data: batch } = await supabase
    .from('osm_walk_audit_batches')
    .select('id, status, changeset_id, created_at')
    .eq('review_token', token)
    .single()
  if (!batch) notFound()
  const { data: edits } = await supabase
    .from('osm_walk_audit_edits')
    .select('osm_type, osm_id, osm_name, tag, value, stop_name, answers, status, walk_audits(title, city)')
    .eq('batch_id', batch.id)
    .order('stop_name')
  const rows = (edits ?? []) as unknown as {
    osm_type: string; osm_id: number; osm_name: string | null; tag: string; value: string
    stop_name: string | null; answers: number; status: string; walk_audits: { title: string; city: string | null } | null
  }[]

  return (
    <>
      <Nav variant="light" />
      <main className="min-h-screen bg-cream pt-[60px]">
        <div className={CONTAINER}>
          <div className="mx-auto max-w-[720px] py-10">
            <h1 className="[font-family:var(--font-overpass),Trebuchet_MS,sans-serif] text-[32px] font-extrabold leading-tight text-navy">
              {rows.length} map edit{rows.length === 1 ? '' : 's'} to review
            </h1>
            <p className="mt-2 text-[17px] text-navy/85">Things every walker at a stop agreed on, which OpenStreetMap doesn&apos;t have yet.</p>
            <ul className="mt-6 divide-y divide-navy/10 rounded-[18px] border border-navy/10 bg-white">
              {rows.map((r) => (
                <li key={`${r.osm_type}${r.osm_id}${r.tag}`} className="flex items-center justify-between gap-4 px-5 py-4">
                  <div className="min-w-0">
                    <p className="text-[16px] font-bold text-navy">{(TAG_WORDS[r.tag] ?? (() => r.tag))(r.value)}</p>
                    <p className="text-[15px] text-navy/80">
                      {[r.osm_name, r.stop_name, r.walk_audits?.city].filter(Boolean).join(' · ')} · {r.answers} walkers agreed
                    </p>
                  </div>
                  <a
                    href={`https://www.openstreetmap.org/${r.osm_type}/${r.osm_id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 text-[15px] font-semibold text-[#2966E5] underline underline-offset-2"
                  >
                    See on the map
                  </a>
                </li>
              ))}
            </ul>
            <OsmDecision token={token} status={batch.status} changeset={batch.changeset_id} />
          </div>
        </div>
      </main>
    </>
  )
}
