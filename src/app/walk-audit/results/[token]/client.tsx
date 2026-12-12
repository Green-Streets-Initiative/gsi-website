'use client'

import { useMemo, useState } from 'react'
import { Camera, CopySimple, DownloadSimple, ThumbsUp, Warning } from '@phosphor-icons/react'
import { moduleById } from '@/components/walk-audit/moduleModel'
import VolunteerRouteMap from '@/components/volunteer-route/VolunteerRouteMap'
import PhotoLightbox from '@/components/walk-audit/PhotoLightbox'
import { downloadCsv } from '@/lib/csv'
import StopResults, { summarizeStops } from '@/components/walk-audit/StopResults'
import { cleanStops, STOP_QUESTIONS, stopQuestionSentence, type AuditStop } from '@/components/walk-audit/stopModel'

interface BlockDef {
  i: number
  name: string | null
}

interface BlockCheck {
  block_index: number
  block_name: string | null
  observer_name: string | null
  verdict: 'fine' | 'soso' | 'rough'
}

interface Observation {
  id: string
  lat: number
  lng: number
  valence: 'good' | 'problem'
  category: string | null
  severity: number | null
  note: string | null
  photo: { url: string } | null
  observer_name: string | null
  created_at: string
}

interface Submission {
  id: string
  module: string
  observer_name: string | null
  answers: Record<string, unknown>
  submitted_at: string
}

interface ResultsData {
  audit: {
    id: string
    title: string
    org_name: string | null
    purpose: string
    area_type: 'route' | 'location'
    area: { lat: number; lng: number }[] | { lat: number; lng: number }
    area_label: string | null
    city: string | null
    scheduled_for: string | null
    participant_token: string
    enabled_modules: string[]
    blocks: BlockDef[] | null
    stops?: AuditStop[] | null
    hazard_context: {
      crash_clusters?: { lat: number; lng: number; crashCount?: number }[]
      summary?: { cluster_count: number; total_crashes: number }
    } | null
    created_at: string
  }
  observations: Observation[]
  submissions: Submission[]
  block_checks: BlockCheck[]
  waivers?: Waiver[]
}

interface Waiver {
  signer_name: string
  child_name: string | null
  waiver_version: string
  agreed_at: string
}

const CATEGORY_LABELS: Record<string, string> = {
  crossing: 'Crossings',
  sidewalk: 'Sidewalks',
  traffic: 'Traffic',
  biking: 'Biking',
  feels_unsafe: 'Feels unsafe',
  other: 'Other',
}

const LENS_LABELS: Record<string, string> = {
  safety: 'Safety',
  comfort: 'Comfort',
  crossings: 'Getting across',
  destinations: 'Places to go',
}

const VERDICT_LABELS: Record<string, string> = {
  great: 'Great',
  acceptable: 'Acceptable',
  mixed: 'Mixed',
  poor: 'Poor',
}

const BLOCK_VERDICT_COLORS: Record<string, string> = {
  fine: 'bg-[#52B788] text-white',
  soso: 'bg-[#D97706] text-white',
  rough: 'bg-[#DC2626] text-white',
}

function n(count: number, singular: string, plural?: string): string {
  if (count === 1) return `1 ${singular}`
  return `${count} ${plural ?? singular + 's'}`
}

export default function WalkAuditResultsClient({ data }: { data: ResultsData }) {
  const { audit, observations, submissions, block_checks: blockChecks } = data
  const [copied, setCopied] = useState(false)
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null)

  const routeCoordinates: [number, number][] =
    audit.area_type === 'route' && Array.isArray(audit.area)
      ? audit.area
          .filter((p) => typeof p?.lat === 'number' && typeof p?.lng === 'number')
          .map((p) => [p.lng, p.lat] as [number, number])
      : []
  const locationCenter =
    audit.area_type === 'location' && !Array.isArray(audit.area) ? audit.area : null

  const problems = observations.filter((o) => o.valence === 'problem')
  const goods = observations.filter((o) => o.valence === 'good')
  const wrapUps = submissions.filter((s) => s.module === 'wrap_up')
  const extraSubs = submissions.filter(
    (s) => !['wrap_up', 'stop_check', 'stop_discussion'].includes(s.module),
  )
  const stops = useMemo(() => cleanStops(audit.stops), [audit.stops])
  const stopSummaries = useMemo(() => summarizeStops(stops, submissions), [stops, submissions])
  const stopCheckCount = stopSummaries.reduce((sum, st) => sum + st.people, 0)
  const stopsWithAnswers = stopSummaries.filter((st) => st.people > 0 || st.discussions.length > 0)
  const worstAtStops = useMemo(() => {
    let worst: { key: string; stopName: string; no: number; total: number } | null = null
    for (const st of stopSummaries) {
      const top = st.tallies.find((t) => t.no > 0)
      if (top && (!worst || top.no / top.total > worst.no / worst.total || (top.no / top.total === worst.no / worst.total && top.no > worst.no))) {
        worst = { key: top.key, stopName: st.stop.name, no: top.no, total: top.total }
      }
    }
    return worst
  }, [stopSummaries])

  const walkerCount = useMemo(() => {
    const names = new Set<string>()
    let anonymous = 0
    for (const o of observations) {
      if (o.observer_name) names.add(o.observer_name)
      else anonymous++
    }
    for (const s of wrapUps) {
      if (s.observer_name) names.add(s.observer_name)
    }
    for (const s of submissions) {
      if (s.module === 'stop_check' && s.observer_name) names.add(s.observer_name)
    }
    // Everyone who walks signs first, so the waiver list is the head count
    // (adults plus the children they signed for), the same number "Who walked"
    // shows. Walks from before the waiver fall back to the names on answers.
    const signed = data.waivers ?? []
    if (signed.length > 0) return signed.length + signed.filter((w) => w.child_name).length
    const mostAtOneStop = Math.max(0, ...stopSummaries.map((st) => st.people))
    return Math.max(names.size + (anonymous > 0 ? 1 : 0), wrapUps.length, mostAtOneStop, 1)
  }, [observations, wrapUps, submissions, stopSummaries, data.waivers])

  const topCategory = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const o of problems) {
      const c = o.category ?? 'other'
      counts[c] = (counts[c] ?? 0) + 1
    }
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1])
    return sorted[0] ? { label: CATEGORY_LABELS[sorted[0][0]] ?? sorted[0][0], count: sorted[0][1] } : null
  }, [problems])

  const verdictSentences = useMemo(() => {
    if (wrapUps.length === 0) return []
    return Object.keys(LENS_LABELS).flatMap((lens) => {
      const votes = wrapUps
        .map((s) => (s.answers?.verdicts as Record<string, string> | undefined)?.[lens])
        .filter(Boolean) as string[]
      if (votes.length === 0) return []
      const concerned = votes.filter((v) => v === 'mixed' || v === 'poor').length
      if (concerned > 0) {
        return [`${concerned} of ${votes.length} rated ${LENS_LABELS[lens].toLowerCase()} Mixed or Poor`]
      }
      return [`${votes.length} of ${votes.length} rated ${LENS_LABELS[lens].toLowerCase()} ${votes.every((v) => v === 'great') ? 'Great' : 'Great or Acceptable'}`]
    })
  }, [wrapUps])

  const topFixes = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const s of wrapUps) {
      const f = s.answers?.top_fix as string | undefined
      if (f) counts[f] = (counts[f] ?? 0) + 1
    }
    return Object.entries(counts).sort((a, b) => b[1] - a[1])
  }, [wrapUps])

  const connections = wrapUps
    .map((s) => s.answers?.connected_with as string | undefined)
    .filter((c): c is string => !!c && c.trim().length > 0)

  // Block verdict aggregation
  const roughestBlock = useMemo(() => {
    if (!blockChecks || blockChecks.length === 0) return null
    const byBlock = new Map<number, { name: string | null; rough: number; total: number }>()
    for (const c of blockChecks) {
      const entry = byBlock.get(c.block_index) ?? { name: c.block_name, rough: 0, total: 0 }
      entry.total++
      if (c.verdict === 'rough') entry.rough++
      byBlock.set(c.block_index, entry)
    }
    let worst: { index: number; name: string | null; rough: number; total: number } | null = null
    for (const [index, entry] of byBlock) {
      if (entry.rough > 0 && (!worst || entry.rough > worst.rough)) {
        worst = { index, ...entry }
      }
    }
    return worst
  }, [blockChecks])

  const blockStripData = useMemo(() => {
    const blocks = audit.blocks ?? []
    if (blocks.length === 0 || !blockChecks || blockChecks.length === 0) return null
    const verdictByBlock = new Map<number, string>()
    for (const c of blockChecks) {
      const counts: Record<string, number> = {}
      blockChecks
        .filter((bc) => bc.block_index === c.block_index)
        .forEach((bc) => { counts[bc.verdict] = (counts[bc.verdict] ?? 0) + 1 })
      const dominant = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]
      if (dominant) verdictByBlock.set(c.block_index, dominant[0])
    }
    return { blocks, verdictByBlock }
  }, [audit.blocks, blockChecks])

  const mapPins = useMemo(
    () => [
      ...(audit.hazard_context?.crash_clusters ?? []).slice(0, 12).map((c) => ({
        lat: c.lat, lng: c.lng,
        note: `${c.crashCount ?? 1} reported crash${(c.crashCount ?? 1) === 1 ? '' : 'es'} near here (MassDOT)`,
        category: null, color: '#DC2626', hazard: true,
      })),
      ...observations.map((o) => ({
        lat: o.lat, lng: o.lng,
        note: [o.note || (o.valence === 'good' ? 'Works well' : 'Problem'), o.observer_name ? `(${o.observer_name})` : '']
          .filter(Boolean).join(' '),
        category: o.category,
        color: o.valence === 'good' ? '#BAF14D' : '#D97706',
      })),
    ],
    [observations, audit.hazard_context],
  )

  function downloadObservations() {
    const header = ['when', 'who', 'good_or_problem', 'what_kind', 'how_bad_1to5', 'note', 'photo', 'lat', 'lng']
    const rows = observations.map((o) => [
      o.created_at, o.observer_name ?? '', o.valence,
      o.category ? (CATEGORY_LABELS[o.category] ?? o.category) : '',
      o.severity ?? '', o.note ?? '', o.photo?.url ?? '', o.lat, o.lng,
    ])
    downloadCsv(`walk-audit-${audit.title.replace(/[^a-zA-Z0-9]/g, '_')}.csv`, [header, ...rows])
  }

  function downloadWrapUps() {
    const lenses = Object.keys(LENS_LABELS)
    const header = ['when', 'who', ...lenses.map((l) => LENS_LABELS[l]), 'fix_first', 'fix_first_note', 'connected_with']
    const rows = wrapUps.map((w) => {
      const v = (w.answers?.verdicts ?? {}) as Record<string, string>
      return [
        w.submitted_at, w.observer_name ?? '',
        ...lenses.map((l) => (v[l] ? VERDICT_LABELS[v[l]] ?? v[l] : '')),
        (w.answers?.top_fix as string) ?? '', (w.answers?.top_fix_note as string) ?? '', (w.answers?.connected_with as string) ?? '',
      ]
    })
    downloadCsv(`walk-audit-wrapups-${audit.title.replace(/[^a-zA-Z0-9]/g, '_')}.csv`, [header, ...rows])
  }

  /** The same rows without names: what the waiver lets us share with the city. */
  function downloadForCity() {
    const header = ['what', 'stop', 'when', 'question_or_kind', 'answer', 'how_bad_1to5', 'note', 'photo', 'lat', 'lng']
    const rows: unknown[][] = observations.map((o) => [
      o.valence === 'good' ? 'Spot that works well' : 'Problem spot', '', o.created_at,
      o.category ? (CATEGORY_LABELS[o.category] ?? o.category) : '', '',
      o.severity ?? '', o.note ?? '', o.photo?.url ?? '', o.lat, o.lng,
    ])
    for (const sub of submissions) {
      if (sub.module === 'stop_check') {
        const checks = (sub.answers?.checks ?? {}) as Record<string, string>
        const notes = (sub.answers?.notes ?? {}) as Record<string, string>
        const photos = (sub.answers?.photos ?? {}) as Record<string, { url?: string }>
        for (const q of STOP_QUESTIONS) {
          if (!checks[q.key]) continue
          rows.push(['Stop question', sub.answers?.stop_name ?? '', sub.submitted_at, stopQuestionSentence(q.key), checks[q.key], '', notes[q.key] ?? '', photos[q.key]?.url ?? '', '', ''])
        }
      } else if (sub.module === 'stop_discussion' && sub.answers?.notes) {
        rows.push(['Group notes', sub.answers?.stop_name ?? '', sub.submitted_at, '', '', '', sub.answers.notes, '', '', ''])
      } else if (sub.module === 'wrap_up') {
        const verdicts = (sub.answers?.verdicts ?? {}) as Record<string, string>
        for (const lens of Object.keys(LENS_LABELS)) {
          if (verdicts[lens]) rows.push(['Overall rating', '', sub.submitted_at, LENS_LABELS[lens], VERDICT_LABELS[verdicts[lens]] ?? verdicts[lens], '', '', '', '', ''])
        }
      }
    }
    for (const [fix, votes] of topFixes) {
      rows.push(['Fix first (votes)', '', '', fix, votes, '', '', '', '', ''])
    }
    downloadCsv(`walk-audit-for-the-city-${audit.title.replace(/[^a-zA-Z0-9]/g, '_')}.csv`, [header, ...rows])
  }

  async function copyParticipantLink() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/walk-audit/${audit.participant_token}`)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch { /* ignore */ }
  }

  function ObservationRow({ o }: { o: Observation }) {
    return (
      <div className="flex items-start gap-3 border-b border-gray-100 py-3 last:border-0">
        {o.photo?.url ? (
          <button onClick={() => setLightboxSrc(o.photo!.url)} className="shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={o.photo.url} alt="" className="h-16 w-20 cursor-pointer rounded-lg object-cover" />
          </button>
        ) : (
          <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${o.valence === 'good' ? 'bg-[#BAF14D]/40 text-[#3D5407]' : 'bg-[#D97706]/15 text-[#B45309]'}`}>
            {o.valence === 'good' ? <ThumbsUp size={15} weight="fill" /> : <Warning size={15} weight="fill" />}
          </span>
        )}
        <div className="min-w-0">
          <p className="text-[15px] text-[#191A2E]">{o.note || (o.valence === 'good' ? 'Works well here' : 'A problem here')}</p>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {o.category && (
              <span className="rounded-full bg-[#F1F3F5] px-2.5 py-0.5 text-[14px] text-[#374151]">{CATEGORY_LABELS[o.category] ?? o.category}</span>
            )}
            {o.severity ? (
              <span className="rounded-full bg-[#FEF3E2] px-2.5 py-0.5 text-[14px] text-[#92400E]">How bad: {o.severity} of 5</span>
            ) : null}
            {o.observer_name && (
              <span className="rounded-full bg-white px-2.5 py-0.5 text-[14px] text-[#4B5563] ring-1 ring-gray-200">{o.observer_name}</span>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-[#F4F8EE]">
      <div className="bg-[#191A2E] px-4 py-6">
        <div className="mx-auto max-w-[800px]">
          <h1 className="text-[22px] font-bold text-white">What the {audit.title} found</h1>
          <p className="mt-1 text-[15px] text-white/80">
            {[audit.area_label, audit.city, audit.org_name].filter(Boolean).join(', ')}
          </p>
        </div>
      </div>
      <div className="h-[3px] bg-[#52B788]" />
      <div className="bg-[#FFF8E6] px-4 py-2.5">
        <p className="mx-auto max-w-[800px] text-[15px] text-[#5C4400]">
          Your organizer copy shows walkers&apos; names. Send the city the no-names file.
        </p>
      </div>

      <div className="mx-auto max-w-[800px] space-y-5 px-4 py-6">
      {stopsWithAnswers.length > 0 && (
            <nav aria-label="Jump to" className="sticky top-0 z-20 -mx-4 flex gap-2 overflow-x-auto [scrollbar-width:none] bg-[#F4F8EE]/95 px-4 py-2.5 text-[15px] font-semibold backdrop-blur">
              <a href="#stops" className="rounded-full border shrink-0 whitespace-nowrap border-gray-300 bg-white px-3.5 py-2 text-[#191A2E] hover:border-[#2966E5]">Stop by stop</a>
              {problems.length > 0 && (
                <a href="#problems" className="rounded-full border shrink-0 whitespace-nowrap border-gray-300 bg-white px-3.5 py-2 text-[#191A2E] hover:border-[#2966E5]">{n(problems.length, 'problem')} flagged</a>
              )}
              {goods.length > 0 && (
                <a href="#working" className="rounded-full border shrink-0 whitespace-nowrap border-gray-300 bg-white px-3.5 py-2 text-[#191A2E] hover:border-[#2966E5]">{goods.length} working well</a>
              )}
            </nav>
          )}
        {/* The story */}
        <div className="rounded-xl bg-white p-5 shadow-sm">
          {observations.length === 0 && wrapUps.length === 0 && stopsWithAnswers.length === 0 ? (
            <p className="text-[15px] text-[#374151]">
              No findings yet. Share the walking link. As people photograph spots, this page becomes the
              story of what they found.
            </p>
          ) : (
            <>
              <p className="text-[17px] leading-snug text-[#191A2E]">
                <strong>{walkerCount === 1 ? '1 person' : `${walkerCount} people`}</strong> walked. The group marked{' '}
                <strong>{n(observations.length, 'spot')}</strong>
                {observations.length > 0 && (
                  <>: <strong className="text-[#B45309]">{n(problems.length, 'problem')}</strong> and{' '}
                  <strong className="text-[#3D5407]">{goods.length} that work{goods.length === 1 ? 's' : ''} well</strong></>
                )}
                {topCategory && topCategory.count > 1 && (
                  <>. The most-marked problem: <strong>{topCategory.label.toLowerCase()}</strong> ({n(topCategory.count, 'spot')})</>
                )}
                .
              </p>
              {stopCheckCount > 0 && (
                <p className="mt-2 text-[15px] text-[#374151]">
                  The group answered yes-or-no questions at{' '}
                  <strong>{n(stopsWithAnswers.length, 'stop')}</strong>
                  {worstAtStops && (
                    <>
                      . The clearest one: at <strong>{worstAtStops.stopName}</strong>,{' '}
                      {worstAtStops.no} of {worstAtStops.total} answered no to &ldquo;{stopQuestionSentence(worstAtStops.key)}.&rdquo;
                    </>
                  )}
                  {!worstAtStops && '.'}
                </p>
              )}
              {roughestBlock && (
                <p className="mt-2 text-[15px] text-[#374151]">
                  The roughest stretch: <strong>{roughestBlock.name ?? `Block ${roughestBlock.index + 1}`}</strong>{' '}
                  ({roughestBlock.rough} of {roughestBlock.total} called it rough).
                </p>
              )}
              {verdictSentences.length > 0 && (
                <p className="mt-2 text-[15px] text-[#374151]">
                  In the wrap-ups, {verdictSentences.join('; ')}.
                </p>
              )}
              {topFixes.length > 0 && (
                <p className="mt-2 text-[15px] text-[#374151]">
                  Asked what to fix first, the group said: <strong>{topFixes[0][0]}</strong>
                  {topFixes[0][1] > 1 ? ` (${n(topFixes[0][1], 'vote')})` : ''}
                  {(() => {
                    const rest = topFixes.slice(1)
                    if (rest.length === 0) return ''
                    const v = rest[0][1]
                    const tied = rest.filter(([, c]) => c === v).map(([f]) => f)
                    const names = tied.length > 1 ? `${tied.slice(0, -1).join(', ')} and ${tied[tied.length - 1]}` : tied[0]
                    return `, then ${names} (${n(v, 'vote')}${tied.length > 1 ? ' each' : ''})`
                  })()}.
                </p>
              )}
              {audit.hazard_context?.summary && audit.hazard_context.summary.cluster_count > 0 && (
                <p className="mt-2 text-[15px] text-[#374151]">
                  MassDOT records {audit.hazard_context.summary.total_crashes} pedestrian/cyclist
                  crash{audit.hazard_context.summary.total_crashes === 1 ? '' : 'es'} in {n(audit.hazard_context.summary.cluster_count, 'cluster')}{' '}
                  around this area: the red dots on the map.
                </p>
              )}
            </>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              onClick={copyParticipantLink}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-[15px] font-semibold text-[#191A2E] hover:border-[#2966E5]"
            >
              <CopySimple size={14} weight="bold" /> {copied ? 'Copied!' : 'Copy walking link'}
            </button>
            {observations.length > 0 && (
              <button
                onClick={downloadObservations}
                className="order-3 inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-2 text-[15px] font-semibold text-[#191A2E] hover:border-[#2966E5]"
              >
                <DownloadSimple size={14} weight="bold" /> Download spots with names (for you)
              </button>
            )}
            {wrapUps.length > 0 && (
              <button
                onClick={downloadWrapUps}
                className="order-4 inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-2 text-[15px] font-semibold text-[#191A2E] hover:border-[#2966E5]"
              >
                <DownloadSimple size={14} weight="bold" /> Download wrap-ups with names (for you)
              </button>
            )}
            {observations.length > 0 && (
              <button
                onClick={downloadForCity}
                className="order-first inline-flex items-center gap-1.5 rounded-lg bg-[#2966E5] px-3 py-2 text-[15px] font-semibold text-white hover:bg-[#2966E5]/90"
              >
                <DownloadSimple size={14} weight="bold" /> Download for the city (no names)
              </button>
            )}
          </div>
        </div>

        {/* Who walked: everyone who agreed to the waiver (Keith 2026-12-11) */}
        <div className="rounded-xl bg-white p-5 shadow-sm">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-[17px] font-bold text-[#191A2E]">Who walked</h2>
            {(data.waivers ?? []).length > 0 && (
              <button
                onClick={() => {
                  const header = ['Name', 'Child', 'Agreed at', 'Waiver version']
                  const rows = (data.waivers ?? []).map((w) => [w.signer_name, w.child_name ?? '', new Date(w.agreed_at).toLocaleString('en-US', { timeZone: 'America/New_York' }), w.waiver_version])
                  downloadCsv(`walk-audit-waivers-${audit.title.replace(/[^a-zA-Z0-9]/g, '_')}.csv`, [header, ...rows])
                }}
                className="text-[15px] font-semibold text-[#2966E5] hover:underline"
              >
                Download list
              </button>
            )}
          </div>
          {(data.waivers ?? []).length === 0 ? (
            <p className="mt-2 text-[15px] text-[#374151]">Nobody has signed the waiver yet. Everyone signs it when they open the walk link.</p>
          ) : (
            <>
              <div className="mt-3 flex flex-wrap gap-3">
                <div className="rounded-[10px] bg-[#E7F5EC] px-4 py-2">
                  <p className="text-[24px] font-extrabold text-[#1F6B45]">{(data.waivers ?? []).length}</p>
                  <p className="text-[14px] text-[#1F3B2C]">{(data.waivers ?? []).length === 1 ? 'adult signed the waiver' : 'adults signed the waiver'}</p>
                </div>
                {(data.waivers ?? []).some((w) => w.child_name) && (
                  <div className="rounded-[10px] bg-[#F4F6FA] px-4 py-2">
                    <p className="text-[24px] font-extrabold text-[#191A2E]">{(data.waivers ?? []).filter((w) => w.child_name).length}</p>
                    <p className="text-[14px] text-[#374151]">{(data.waivers ?? []).filter((w) => w.child_name).length === 1 ? 'child walking with them' : 'children walking with them'}</p>
                  </div>
                )}
              </div>
              <ul className="mt-3 divide-y divide-gray-100">
                {(data.waivers ?? []).map((w, i) => (
                  <li key={i} className="flex flex-wrap justify-between gap-x-4 py-2.5 text-[15px] text-[#191A2E]">
                    <span>{w.signer_name}{w.child_name ? ` and ${w.child_name}` : ''}</span>
                    <span className="text-[14px] text-[#4B5563]">{new Date(w.agreed_at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' })}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        {/* Block strip */}
        {blockStripData && (
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <h2 className="mb-2 text-base font-bold text-[#191A2E]">Block by block</h2>
            <div className="flex gap-1 overflow-x-auto pb-1">
              {blockStripData.blocks.map((b) => {
                const verdict = blockStripData.verdictByBlock.get(b.i)
                const className = verdict
                  ? `flex h-9 shrink-0 items-center justify-center rounded-lg px-2.5 text-[14px] font-bold ${BLOCK_VERDICT_COLORS[verdict]}`
                  : 'flex h-9 shrink-0 items-center justify-center rounded-lg px-2.5 text-[14px] font-bold bg-gray-100 text-[#9CA3AF]'
                return (
                  <div key={b.i} className={className} title={b.name ?? `Block ${b.i + 1}`}>
                    {b.name ? (b.name.length > 18 ? b.name.slice(0, 16) + '…' : b.name) : b.i + 1}
                  </div>
                )
              })}
            </div>
            <div className="mt-2 flex items-center gap-3 text-[14px] text-[#4B5563]">
              <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-[#52B788]"></span> Fine</span>
              <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-[#D97706]"></span> So-so</span>
              <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-[#DC2626]"></span> Rough</span>
              <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-gray-200"></span> Not checked</span>
            </div>
          </div>
        )}

        {/* Map */}
        <div className="rounded-xl bg-white p-2 shadow-sm">
          <VolunteerRouteMap
            routeCoordinates={routeCoordinates}
            center={locationCenter}
            pins={mapPins}
            heightClass="h-80"
            stops={stops.map((st) => ({ lat: st.lat, lng: st.lng, name: st.name }))}
          />
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-2 py-1.5 text-[14px] text-[#4B5563]">
            <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-[#BAF14D] border border-[#3D5407]/30"></span> works well</span>
            <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-[#D97706]"></span> problem</span>
            {stops.length > 0 && (
              <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-[3px] bg-[#191A2E]"></span> stop</span>
            )}
            {(audit.hazard_context?.crash_clusters?.length ?? 0) > 0 && (
              <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-[#DC2626]"></span> reported crashes (MassDOT)</span>
            )}
            <span className="ml-auto">Tap a pin for the note</span>
          </div>
        </div>

        {/* Stop by stop */}
        {stopsWithAnswers.length > 0 && (
          <StopResults
            summaries={stopSummaries}
            onPhoto={setLightboxSrc}
            onDownload={() => {
              const header = ['stop', 'who', 'when', 'question', 'answer', 'note', 'photo']
              const rows: unknown[][] = []
              for (const s of submissions) {
                if (s.module === 'stop_check') {
                  const checks = (s.answers?.checks ?? {}) as Record<string, string>
                  const notes = (s.answers?.notes ?? {}) as Record<string, string>
                  const photos = (s.answers?.photos ?? {}) as Record<string, { url?: string }>
                  for (const q of STOP_QUESTIONS) {
                    if (!checks[q.key]) continue
                    rows.push([s.answers?.stop_name ?? '', s.observer_name ?? '', s.submitted_at, stopQuestionSentence(q.key), checks[q.key], notes[q.key] ?? '', photos[q.key]?.url ?? ''])
                  }
                } else if (s.module === 'stop_discussion') {
                  rows.push([s.answers?.stop_name ?? '', s.observer_name ?? '', s.submitted_at, 'Group discussion', '', s.answers?.notes ?? '', ''])
                }
              }
              downloadCsv(`walk-audit-stops-${audit.title.replace(/[^a-zA-Z0-9]/g, '_')}.csv`, [header, ...rows])
            }}
          />
        )}

        {/* Problems */}
        {problems.length > 0 && (
          <div id="problems" className="scroll-mt-4 rounded-xl bg-white p-5 shadow-sm">
            <h2 className="mb-1 flex items-center gap-2 text-base font-bold text-[#191A2E]">
              <Warning size={18} weight="fill" className="text-[#D97706]" /> {n(problems.length, 'problem')} flagged
            </h2>
            {problems
              .slice()
              .sort((a, b) => (b.severity ?? 0) - (a.severity ?? 0))
              .map((o) => <ObservationRow key={o.id} o={o} />)}
          </div>
        )}

        {/* What works */}
        {goods.length > 0 && (
          <div id="working" className="scroll-mt-4 rounded-xl bg-white p-5 shadow-sm">
            <h2 className="mb-1 flex items-center gap-2 text-base font-bold text-[#191A2E]">
              <ThumbsUp size={18} weight="fill" className="text-[#52B788]" /> {n(goods.length, 'spot')} working well
            </h2>
            {goods.map((o) => <ObservationRow key={o.id} o={o} />)}
          </div>
        )}

        {/* Who the walk connected */}
        {connections.length > 0 && (
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <h2 className="mb-2 text-base font-bold text-[#191A2E]">Who the walk connected</h2>
            <ul className="list-disc space-y-1 pl-5">
              {connections.map((c, i) => (
                <li key={i} className="text-[15px] text-[#374151]">{c}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Extra forms */}
        {extraSubs.length > 0 && (
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <h2 className="mb-2 text-base font-bold text-[#191A2E]">Extra forms the organizer requested</h2>
            {extraSubs.map((s) => {
              const m = moduleById(s.module)
              const answered = Object.entries(s.answers ?? {}).filter(
                ([k, v]) => !['notes', 'rollup'].includes(k) && v !== null && v !== '' && !(Array.isArray(v) && v.length === 0),
              )
              return (
                <div key={s.id} className="border-b border-gray-100 py-3 last:border-0">
                  <p className="text-[15px] font-semibold text-[#191A2E]">
                    {m?.name ?? s.module}
                    {s.observer_name && <span className="ml-2 font-normal text-[#4B5563]">by {s.observer_name}</span>}
                    {typeof s.answers?.rollup === 'string' && (
                      <span className="ml-2 rounded-full bg-gray-100 px-2 py-0.5 text-[14px] font-semibold text-[#374151]">
                        {VERDICT_LABELS[s.answers.rollup as string] ?? (s.answers.rollup as string)}
                      </span>
                    )}
                  </p>
                  <p className="mt-0.5 text-[14px] text-[#4B5563]">{n(answered.length, 'answer')} recorded</p>
                  {typeof s.answers?.notes === 'string' && s.answers.notes && (
                    <p className="mt-0.5 text-[15px] text-[#374151]">&ldquo;{s.answers.notes}&rdquo;</p>
                  )}
                </div>
              )
            })}
            <button
              onClick={() => {
                const keys = new Set<string>()
                for (const s of extraSubs) for (const k of Object.keys(s.answers ?? {})) keys.add(k)
                const answerKeys = [...keys].sort()
                const header = ['when', 'form', 'who', ...answerKeys]
                const rows = extraSubs.map((s) => [
                  s.submitted_at,
                  moduleById(s.module)?.name ?? s.module,
                  s.observer_name ?? '',
                  ...answerKeys.map((k) => s.answers?.[k]),
                ])
                downloadCsv(`walk-audit-forms-${audit.title.replace(/[^a-zA-Z0-9]/g, '_')}.csv`, [header, ...rows])
              }}
              className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-[14px] font-semibold text-[#191A2E] hover:border-[#2966E5]"
            >
              <DownloadSimple size={13} weight="bold" /> Download extra forms with names (CSV)
            </button>
          </div>
        )}

        {observations.length === 0 && wrapUps.length === 0 && stopsWithAnswers.length === 0 && (
          <p className="flex items-center justify-center gap-1.5 pt-4 text-center text-[14px] text-[#4B5563]">
            <Camera size={14} weight="fill" className="text-[#D97706]" /> Waiting for the first photo…
          </p>
        )}
      </div>

      {lightboxSrc && (
        <PhotoLightbox src={lightboxSrc} onClose={() => setLightboxSrc(null)} />
      )}
    </main>
  )
}
