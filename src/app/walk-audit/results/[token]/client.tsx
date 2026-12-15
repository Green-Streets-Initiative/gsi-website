'use client'

import { useMemo, useState } from 'react'
import { ArrowDown, Camera, CopySimple, DownloadSimple, ThumbsUp, Warning } from '@phosphor-icons/react'
import { moduleById } from '@/components/walk-audit/moduleModel'
import VolunteerRouteMap from '@/components/volunteer-route/VolunteerRouteMap'
import PhotoLightbox from '@/components/walk-audit/PhotoLightbox'
import { downloadCsv } from '@/lib/csv'
import RepairsCard, { type RepairsData } from '@/components/walk-audit/RepairsCard'
import StopResults, { summarizeStops } from '@/components/walk-audit/StopResults'
import { answerFor, cleanStops, STOP_QUESTIONS, stopQuestionSentence, type AuditStop } from '@/components/walk-audit/stopModel'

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
      crash_clusters?: { lat: number; lng: number; crashCount?: number; period?: string }[]
      summary?: { cluster_count: number; total_crashes: number; radius_miles?: number }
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

// Words through the copy step (build plan, Tue Dec 15).
const COPY_TOP_CATEGORY = (places: number) => `most-marked kind of problem (${places} ${places === 1 ? 'place' : 'places'} on the map)`
const COPY_WORST_LEAD = 'Biggest share saying no:'

// Jump links that look like links: an arrow and a blue edge (review 12 Next 2).
const PILL = 'inline-flex min-h-[44px] items-center gap-1.5 rounded-full border-2 border-blue/40 bg-white px-3.5 text-navy underline decoration-blue/40 underline-offset-4 hover:border-blue'

const LENS_LABELS: Record<string, string> = {
  safety: 'Safety',
  comfort: 'Comfort',
  crossings: 'Crossing the street',
  destinations: 'Places to go',
}

// Same words and order as the walker's wrap-up (ROLLUP_OPTIONS), best first.
const VERDICT_LABELS: Record<string, string> = {
  great: 'Great',
  acceptable: 'OK',
  mixed: 'Not great',
  poor: 'Poor',
}
const VERDICT_ORDER = ['great', 'acceptable', 'mixed', 'poor'] as const
const VERDICT_COLORS: Record<string, string> = {
  great: '#2C7A52',
  acceptable: '#8DBF9F',
  mixed: '#E8A867',
  poor: '#B45309',
}

const BLOCK_VERDICT_COLORS: Record<string, string> = {
  fine: 'bg-wa-good text-white',
  soso: 'bg-wa-problem text-white',
  rough: 'bg-[#B91C1C] text-white',
}

function ObservationRow({ o, onPhoto }: { o: Observation; onPhoto: (url: string) => void }) {
  return (
    <div className="flex items-start gap-3 border-b border-gray-100 py-3 last:border-0">
      {o.photo?.url ? (
        <button onClick={() => onPhoto(o.photo!.url)} className="shrink-0" aria-label="Open the photo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={o.photo.url} alt="" loading="lazy" decoding="async" className="h-16 w-20 cursor-pointer rounded-lg object-cover" />
        </button>
      ) : (
        <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${o.valence === 'good' ? 'bg-lime/40 text-wa-olive' : 'bg-wa-problem/15 text-wa-problem'}`}>
          {o.valence === 'good' ? <ThumbsUp size={15} weight="fill" /> : <Warning size={15} weight="fill" />}
        </span>
      )}
      <div className="min-w-0">
        <p className="max-w-[65ch] text-[15px] text-navy text-pretty">{o.note || (o.valence === 'good' ? 'Works well here' : 'A problem here')}</p>
        <div className="mt-1 flex flex-wrap gap-1.5">
          {o.category && (
            <span className="rounded-full bg-[#F1F3F5] px-2.5 py-0.5 text-[14px] text-wa-body">{CATEGORY_LABELS[o.category] ?? o.category}</span>
          )}
          {o.severity ? (
            <span className="rounded-full bg-[#FEF3E2] px-2.5 py-0.5 text-[14px] text-[#92400E]">{severityWord(o.severity)}</span>
          ) : null}
          {o.observer_name && (
            <span className="rounded-full bg-white px-2.5 py-0.5 text-[14px] text-wa-body ring-1 ring-gray-300">{o.observer_name}</span>
          )}
        </div>
      </div>
    </div>
  )
}

function n(count: number, singular: string, plural?: string): string {
  if (count === 1) return `1 ${singular}`
  return `${count} ${plural ?? singular + 's'}`
}

export default function WalkAuditResultsClient({
  data, token, repairs,
}: { data: ResultsData; token: string; repairs: RepairsData | null }) {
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
    // Same count as the stop cards: "looked fine" walkers are in it (review 17 must-fix 1).
    for (const st of stopSummaries) {
      for (const t of st.tallies) {
        if (t.no === 0) continue
        const total = t.total + t.glance
        // A share from 3 or more walkers beats a 2-of-2 the city would wave off.
        const solid = total >= 3, worstSolid = !!worst && worst.total >= 3
        if (!worst || (solid && !worstSolid) || (solid === worstSolid && (t.no / total > worst.no / worst.total || (t.no / total === worst.no / worst.total && t.no > worst.no)))) {
          worst = { key: t.key, stopName: st.stop.name, no: t.no, total }
        }
      }
    }
    return worst
  }, [stopSummaries])
  // Per repair row, how many more walkers said the stop looked fine, so the
  // repairs card counts like the stop cards ("4 of 11", not "4 of 4").
  const repairsFine = useMemo(() => {
    const out: Record<string, number> = {}
    for (const it of repairs?.items ?? []) {
      if (it.source !== 'stop') continue
      const stopId = it.item.split(':')[1]
      const st = stopSummaries.find((s) => s.stop.id === stopId)
      const keys = it.questions ?? []
      const glance = Math.max(0, ...(st?.tallies.filter((t) => keys.includes(t.key)).map((t) => t.glance) ?? []))
      if (glance > 0) out[it.item] = glance
    }
    return out
  }, [repairs, stopSummaries])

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

  // One bar per topic: how many rated it Great, OK, Not great, Poor.
  const ratingRows = useMemo(() => {
    if (wrapUps.length === 0) return []
    return Object.keys(LENS_LABELS).flatMap((lens) => {
      const votes = wrapUps
        .map((s) => (s.answers?.verdicts as Record<string, string> | undefined)?.[lens])
        .filter((v): v is string => typeof v === 'string' && v in VERDICT_LABELS)
      if (votes.length === 0) return []
      const counts = Object.fromEntries(VERDICT_ORDER.map((v) => [v, votes.filter((x) => x === v).length]))
      return [{ lens, label: LENS_LABELS[lens], total: votes.length, counts }]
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

  const hasFindings = observations.length > 0 || stopCheckCount > 0 || wrapUps.length > 0

  // One line per walker: a walker who sent the wrap-up twice counts once (review 14 Next 1).
  const connections = useMemo(() => {
    const byWalker = new Map<string, string>()
    for (const s of wrapUps) {
      const c = (s.answers?.connected_with as string | undefined)?.trim()
      if (!c) continue
      const who = (s.observer_name?.trim().toLowerCase() || `anon:${s.id}`)
      byWalker.set(who, c)
    }
    return [...new Set(byWalker.values())]
  }, [wrapUps])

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
      ...(audit.hazard_context?.crash_clusters ?? []).map((c) => ({
        lat: c.lat, lng: c.lng,
        note: `${c.crashCount ?? 1} reported crash${(c.crashCount ?? 1) === 1 ? '' : 'es'} near here (MassDOT)`,
        category: null, color: '#DC2626', hazard: true,
      })),
      ...observations.map((o) => ({
        lat: o.lat, lng: o.lng,
        note: [o.note || (o.valence === 'good' ? 'Works well' : 'Problem'), o.observer_name ? `(${o.observer_name})` : '']
          .filter(Boolean).join(' '),
        category: o.category,
        color: o.valence === 'good' ? '#BAF14D' : '#B45309',
      })),
    ],
    [observations, audit.hazard_context],
  )

  function downloadObservations() {
    const header = ['when', 'who', 'good_or_problem', 'what_kind', 'how_bad', 'note', 'photo', 'lat', 'lng']
    const rows = observations.map((o) => [
      o.created_at, o.observer_name ?? '', o.valence,
      o.category ? (CATEGORY_LABELS[o.category] ?? o.category) : '',
      (o.severity ? severityWord(o.severity) : ''), o.note ?? '', o.photo?.url ?? '', o.lat, o.lng,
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
    const header = ['what', 'stop', 'when', 'question_or_kind', 'answer', 'how_bad', 'note', 'photo', 'lat', 'lng']
    const rows: unknown[][] = observations.map((o) => [
      o.valence === 'good' ? 'Spot that works well' : 'Problem spot', '', o.created_at,
      o.category ? (CATEGORY_LABELS[o.category] ?? o.category) : '', '',
      (o.severity ? severityWord(o.severity) : ''), o.note ?? '', o.photo?.url ?? '', o.lat, o.lng,
    ])
    for (const sub of submissions) {
      if (sub.module === 'stop_check') {
        const checks = (sub.answers?.checks ?? {}) as Record<string, string>
        const notes = (sub.answers?.notes ?? {}) as Record<string, string>
        const photos = (sub.answers?.photos ?? {}) as Record<string, { url?: string }>
        const unsure = Array.isArray(sub.answers?.unsure) ? (sub.answers.unsure as string[]) : []
        const fine = Array.isArray(sub.answers?.fine) ? (sub.answers.fine as string[]) : []
        for (const q of STOP_QUESTIONS) {
          const answer = answerFor(checks, q.key) ?? (unsure.includes(q.key) ? 'not sure' : fine.includes(q.key) ? 'fine at a glance' : null)
          if (!answer) continue
          rows.push(['Stop question', sub.answers?.stop_name ?? '', sub.submitted_at, stopQuestionSentence(q.key), answer, '', answerFor(notes, q.key) ?? '', answerFor(photos, q.key)?.url ?? '', '', ''])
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

  return (
    <main className="min-h-screen bg-cream">
      <div className="bg-navy px-4 py-6">
        <div className="mx-auto max-w-[800px]">
          <h1 className="text-[22px] font-bold text-white text-balance">What walkers found on the {audit.title}</h1>
          <p className="mt-1 text-[15px] text-white/80">
            {[audit.area_label, audit.city, audit.org_name].filter(Boolean).join(', ')}
          </p>
        </div>
      </div>
      <div className="h-[3px] bg-wa-good" />
      <div className="bg-[#FFF8E6] px-4 py-2.5">
        <p className="mx-auto max-w-[800px] text-[15px] text-[#5C4400]">
          Your organizer copy shows walkers&apos; names. Send the city the no-names file.
        </p>
      </div>

      <div className="mx-auto max-w-[800px] space-y-5 px-4 py-6">
      {(stopsWithAnswers.length > 0 || ratingRows.length > 0) && (
            <nav aria-label="Jump to" className="-mx-4 flex flex-wrap gap-2 bg-cream/95 px-4 py-2 text-[15px] font-semibold backdrop-blur sm:sticky sm:top-0 sm:z-10">
              {ratingRows.length > 0 && (
                <a href="#ratings" className={PILL}>Ratings <ArrowDown size={14} weight="bold" className="text-blue" aria-hidden /></a>
              )}
              {stopsWithAnswers.length > 0 && <a href="#stops" className={PILL}>Stop by stop <ArrowDown size={14} weight="bold" className="text-blue" aria-hidden /></a>}
              {problems.length > 0 && (
                <a href="#problems" className={PILL}>{n(problems.length, 'problem')} marked <ArrowDown size={14} weight="bold" className="text-blue" aria-hidden /></a>
              )}
              {goods.length > 0 && (
                <a href="#working" className={PILL}>{goods.length} working well <ArrowDown size={14} weight="bold" className="text-blue" aria-hidden /></a>
              )}
            </nav>
          )}
        {/* The story */}
        <div className="rounded-xl bg-white p-5 shadow-sm">
          {observations.length === 0 && wrapUps.length === 0 && stopsWithAnswers.length === 0 ? (
            <p className="text-[15px] text-wa-body">
              No findings yet. Share the walking link. As people mark places, this page becomes the
              story of what they found.
            </p>
          ) : (
            <>
              {/* Four numbers instead of a paragraph (Impeccable F15) */}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  { n: String(walkerCount), label: walkerCount === 1 ? 'person walked' : 'people walked', tone: 'text-navy' },
                  { n: String(problems.length), label: problems.length === 1 ? 'problem marked' : 'problems marked', tone: 'text-wa-problem' },
                  { n: String(goods.length), label: 'working well', tone: 'text-[#2C6E49]' },
                  ...(topCategory ? [{ n: topCategory.label, label: COPY_TOP_CATEGORY(topCategory.count), tone: 'text-navy', word: true }] : []),
                ].map((t) => (
                  <div key={t.label} className="rounded-lg bg-[#F4F6FA] px-3 py-2.5">
                    <p className={`font-(family-name:--font-headline) font-extrabold leading-tight ${t.tone} ${'word' in t ? 'text-[19px]' : 'text-[26px]'}`}>{t.n}</p>
                    <p className="text-[14px] text-wa-body">{t.label}</p>
                  </div>
                ))}
              </div>
              {stopCheckCount > 0 && (
                <p className="mt-3 max-w-[60ch] text-[15px] text-wa-body text-pretty">
                  {worstAtStops ? (
                    <>
                      {COPY_WORST_LEAD} at <strong>{worstAtStops.stopName}</strong>,{' '}
                      {worstAtStops.no} of {worstAtStops.total} said no to &ldquo;{stopQuestionSentence(worstAtStops.key)}.&rdquo;
                    </>
                  ) : (
                    <>Answers from {n(stopsWithAnswers.length, 'stop')}, below.</>
                  )}
                </p>
              )}
              {roughestBlock && (
                <p className="mt-2 text-[15px] text-wa-body">
                  The roughest stretch: <strong>{roughestBlock.name ?? `Block ${roughestBlock.index + 1}`}</strong>{' '}
                  ({roughestBlock.rough} of {roughestBlock.total} called it rough).
                </p>
              )}
              {audit.hazard_context?.summary && audit.hazard_context.summary.cluster_count > 0 && (
                <p className="mt-2 text-[15px] text-wa-body">
                  MassDOT records {audit.hazard_context.summary.total_crashes}{' '}
                  crash{audit.hazard_context.summary.total_crashes === 1 ? '' : 'es'} involving people walking or biking
                  {' '}from {crashYears(audit.hazard_context.crash_clusters)}, in {n(audit.hazard_context.summary.cluster_count, 'cluster')}
                  {audit.hazard_context.summary.radius_miles ? ` within ${audit.hazard_context.summary.radius_miles.toFixed(1)} miles of the route` : ' around this area'}: the red dots on the map.
                </p>
              )}
            </>
          )}
          {hasFindings && (
            <div className="mt-4">
              <button
                onClick={downloadForCity}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border-2 border-blue bg-white px-4 text-[16px] font-bold text-[#1D4FC4] hover:bg-[#EBF0FD]"
              >
                <DownloadSimple size={18} weight="bold" /> Download a spreadsheet for the city
              </button>
              <p className="mt-1.5 text-[15px] text-wa-body">
                No names in it. Send it to {audit.city ? `${audit.city}'s` : 'your city\'s'} transportation or public works office.
              </p>
            </div>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              onClick={copyParticipantLink}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-gray-400 bg-white px-3 text-[15px] font-semibold text-navy hover:border-blue"
            >
              <CopySimple size={16} weight="bold" /> Copy walking link
            </button>
            <span role="status" aria-live="polite" className="text-[15px] font-semibold text-[#1F6B45]">{copied ? 'Copied' : ''}</span>
          </div>
          {(observations.length > 0 || wrapUps.length > 0) && (
            <div className="mt-4 border-t border-gray-100 pt-3">
              <p className="text-[15px] font-semibold text-navy">Your copies, with names</p>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {observations.length > 0 && (
                  <button
                    onClick={downloadObservations}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-gray-400 bg-white px-3 text-[15px] font-semibold text-navy hover:border-blue"
                  >
                    <DownloadSimple size={16} weight="bold" /> Places
                  </button>
                )}
                {wrapUps.length > 0 && (
                  <button
                    onClick={downloadWrapUps}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-gray-400 bg-white px-3 text-[15px] font-semibold text-navy hover:border-blue"
                  >
                    <DownloadSimple size={16} weight="bold" /> Wrap-ups
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {repairs && repairs.items.length > 0 && <RepairsCard token={token} initial={repairs} fine={repairsFine} />}

        {/* How the group rated it, and what to fix first (Impeccable F3: bars, not sentences) */}
        {(ratingRows.length > 0 || topFixes.length > 0) && (
          <div id="ratings" className="scroll-mt-4 rounded-xl bg-white p-5 shadow-sm">
            {ratingRows.length > 0 && (
              <>
                <h2 className="text-[18px] font-bold text-navy">How the group rated the street</h2>
                <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[14px] text-wa-body">
                  {VERDICT_ORDER.map((v) => (
                    <span key={v} className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-sm" style={{ background: VERDICT_COLORS[v] }}></span>{VERDICT_LABELS[v]}
                    </span>
                  ))}
                </div>
                <ul className="mt-3 space-y-3">
                  {ratingRows.map((r) => (
                    <li key={r.lens}>
                      <div className="flex items-baseline justify-between gap-3">
                        <p className="text-[15px] font-semibold text-navy">{r.label}</p>
                        <p className="text-[14px] text-wa-body">{n(r.total, 'rating')}</p>
                      </div>
                      <div
                        className="mt-1 flex h-7 w-full overflow-hidden rounded-md bg-gray-100"
                        role="img"
                        aria-label={`${r.label}: ${VERDICT_ORDER.map((v) => `${r.counts[v]} ${VERDICT_LABELS[v]}`).join(', ')}`}
                      >
                        {VERDICT_ORDER.filter((v) => r.counts[v] > 0).map((v) => (
                          <div
                            key={v}
                            className={`flex items-center justify-center text-[14px] font-bold ${v === 'acceptable' || v === 'mixed' ? 'text-navy' : 'text-white'}`}
                            style={{ width: `${(r.counts[v] / r.total) * 100}%`, background: VERDICT_COLORS[v] }}
                          >
                            {r.counts[v]}
                          </div>
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {topFixes.length > 0 && (
              <div className={ratingRows.length > 0 ? 'mt-6' : ''}>
                <h2 className="text-[18px] font-bold text-navy">What to fix first</h2>
                <ul className="mt-3 space-y-2.5">
                  {topFixes.map(([fix, votes]) => (
                    <li key={fix}>
                      <div className="flex items-baseline justify-between gap-3">
                        <p className="text-[15px] text-navy">{fix}</p>
                        <p className="shrink-0 text-[15px] font-bold text-navy">{n(votes, 'vote')}</p>
                      </div>
                      <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-gray-100">
                        <div className="h-full rounded-full bg-blue" style={{ width: `${(votes / topFixes[0][1]) * 100}%` }} />
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Block strip */}
        {blockStripData && (
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <h2 className="mb-2 text-base font-bold text-navy">Block by block</h2>
            <div className="flex gap-1 overflow-x-auto pb-1">
              {blockStripData.blocks.map((b) => {
                const verdict = blockStripData.verdictByBlock.get(b.i)
                const className = verdict
                  ? `flex h-9 shrink-0 items-center justify-center rounded-lg px-2.5 text-[14px] font-bold ${BLOCK_VERDICT_COLORS[verdict]}`
                  : 'flex h-9 shrink-0 items-center justify-center rounded-lg px-2.5 text-[14px] font-bold bg-gray-100 text-wa-muted'
                return (
                  <div key={b.i} className={className} title={b.name ?? `Block ${b.i + 1}`} role="img" aria-label={`${b.name ?? `Block ${b.i + 1}`}: ${verdict === 'fine' ? 'fine' : verdict === 'soso' ? 'so-so' : verdict === 'rough' ? 'rough' : 'not checked'}`}>
                    {b.name ? (b.name.length > 18 ? b.name.slice(0, 16) + '…' : b.name) : b.i + 1}
                  </div>
                )
              })}
            </div>
            <div className="mt-2 flex items-center gap-3 text-[14px] text-wa-muted">
              <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-wa-good"></span> Fine</span>
              <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-wa-problem"></span> So-so</span>
              <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-[#B91C1C]"></span> Rough</span>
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
            plainSpots
            stops={stops.map((st) => ({ lat: st.lat, lng: st.lng, name: st.name }))}
          />
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-2 py-1.5 text-[14px] text-wa-muted">
            <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-lime border border-wa-olive/30"></span> works well</span>
            <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-wa-problem"></span> problem</span>
            {stops.length > 0 && (
              <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-[3px] bg-navy"></span> stop</span>
            )}
            {(audit.hazard_context?.crash_clusters?.length ?? 0) > 0 && (
              <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-[#DC2626]"></span> reported crashes (MassDOT)</span>
            )}
            <span className="ml-auto text-wa-body">Tap a pin for the note</span>
          </div>
        </div>

        {/* Stop by stop */}
        {stopsWithAnswers.length > 0 && (
          <StopResults
            summaries={stopSummaries}
            walked={walkerCount}
            onPhoto={setLightboxSrc}
            onDownload={() => {
              const header = ['stop', 'who', 'when', 'question', 'answer', 'note', 'photo']
              const rows: unknown[][] = []
              for (const s of submissions) {
                if (s.module === 'stop_check') {
                  const checks = (s.answers?.checks ?? {}) as Record<string, string>
                  const notes = (s.answers?.notes ?? {}) as Record<string, string>
                  const photos = (s.answers?.photos ?? {}) as Record<string, { url?: string }>
                  const unsure = Array.isArray(s.answers?.unsure) ? (s.answers.unsure as string[]) : []
                  const fine = Array.isArray(s.answers?.fine) ? (s.answers.fine as string[]) : []
                  for (const q of STOP_QUESTIONS) {
                    const answer = answerFor(checks, q.key) ?? (unsure.includes(q.key) ? 'not sure' : fine.includes(q.key) ? 'fine at a glance' : null)
                    if (!answer) continue
                    rows.push([s.answers?.stop_name ?? '', s.observer_name ?? '', s.submitted_at, stopQuestionSentence(q.key), answer, answerFor(notes, q.key) ?? '', answerFor(photos, q.key)?.url ?? ''])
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
            <h2 className="mb-1 flex items-center gap-2 text-base font-bold text-navy">
              <Warning size={18} weight="fill" className="text-wa-problem" /> {n(problems.length, 'problem')} marked
            </h2>
            {problems
              .slice()
              .sort((a, b) => (b.severity ?? 0) - (a.severity ?? 0))
              .map((o) => <ObservationRow key={o.id} o={o} onPhoto={setLightboxSrc} />)}
          </div>
        )}

        {/* What works */}
        {goods.length > 0 && (
          <div id="working" className="scroll-mt-4 rounded-xl bg-white p-5 shadow-sm">
            <h2 className="mb-1 flex items-center gap-2 text-base font-bold text-navy">
              <ThumbsUp size={18} weight="fill" className="text-wa-good" /> {n(goods.length, 'spot')} working well
            </h2>
            {goods.map((o) => <ObservationRow key={o.id} o={o} onPhoto={setLightboxSrc} />)}
          </div>
        )}

        {/* Who the walk connected */}
        {connections.length > 0 && (
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <h2 className="mb-2 text-base font-bold text-navy">Who the walk audit connected</h2>
            <ul className="list-disc space-y-1 pl-5">
              {connections.map((c, i) => (
                <li key={i} className="text-[15px] text-wa-body">{c}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Extra forms */}
        {extraSubs.length > 0 && (
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <h2 className="mb-2 text-base font-bold text-navy">Extra forms the organizer requested</h2>
            {extraSubs.map((s) => {
              const m = moduleById(s.module)
              const answered = Object.entries(s.answers ?? {}).filter(
                ([k, v]) => !['notes', 'rollup'].includes(k) && v !== null && v !== '' && !(Array.isArray(v) && v.length === 0),
              )
              return (
                <div key={s.id} className="border-b border-gray-100 py-3 last:border-0">
                  <p className="text-[15px] font-semibold text-navy">
                    {m?.name ?? s.module}
                    {s.observer_name && <span className="ml-2 font-normal text-wa-muted">by {s.observer_name}</span>}
                    {typeof s.answers?.rollup === 'string' && (
                      <span className="ml-2 rounded-full bg-gray-100 px-2 py-0.5 text-[14px] font-semibold text-wa-body">
                        {VERDICT_LABELS[s.answers.rollup as string] ?? (s.answers.rollup as string)}
                      </span>
                    )}
                  </p>
                  <p className="mt-0.5 text-[14px] text-wa-muted">{n(answered.length, 'answer')} recorded</p>
                  {typeof s.answers?.notes === 'string' && s.answers.notes && (
                    <p className="mt-0.5 text-[15px] text-wa-body">&ldquo;{s.answers.notes}&rdquo;</p>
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
              className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-gray-400 px-3 py-2 text-[15px] font-semibold text-navy hover:border-blue"
            >
              <DownloadSimple size={16} weight="bold" /> Extra forms (CSV)
            </button>
          </div>
        )}

        {/* Who walked: everyone who agreed to the waiver (Keith 2026-12-11) */}
        <div className="rounded-xl bg-white p-5 shadow-sm">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-[17px] font-bold text-navy">Who walked</h2>
            {(data.waivers ?? []).length > 0 && (
              <button
                onClick={() => {
                  const header = ['Name', 'Child', 'Agreed at', 'Waiver version']
                  const rows = (data.waivers ?? []).map((w) => [w.signer_name, w.child_name ?? '', new Date(w.agreed_at).toLocaleString('en-US', { timeZone: 'America/New_York' }), w.waiver_version])
                  downloadCsv(`walk-audit-waivers-${audit.title.replace(/[^a-zA-Z0-9]/g, '_')}.csv`, [header, ...rows])
                }}
                className="inline-flex min-h-[44px] items-center text-[15px] font-semibold text-blue hover:underline"
              >
                Download list
              </button>
            )}
          </div>
          {(data.waivers ?? []).length === 0 ? (
            <p className="mt-2 text-[15px] text-wa-body">Nobody has signed the waiver yet. Everyone signs it when they open the walk audit link.</p>
          ) : (
            <>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div className="rounded-[10px] bg-[#E7F5EC] px-4 py-2">
                  <p className="text-[24px] font-extrabold text-[#1F6B45]">{(data.waivers ?? []).length}</p>
                  <p className="text-[14px] text-[#1F3B2C]">{(data.waivers ?? []).length === 1 ? 'adult signed the waiver' : 'adults signed the waiver'}</p>
                </div>
                <div className="rounded-[10px] bg-[#F4F6FA] px-4 py-2">
                  <p className="text-[24px] font-extrabold text-navy">{(data.waivers ?? []).filter((w) => w.child_name).length}</p>
                  <p className="text-[14px] text-wa-body">{(data.waivers ?? []).filter((w) => w.child_name).length === 1 ? 'child walking with them' : 'children walking with them'}</p>
                </div>
              </div>
              <details className="mt-3">
                <summary className="inline-flex min-h-[44px] cursor-pointer items-center text-[15px] font-semibold text-blue">Show names</summary>
              <ul className="mt-1 divide-y divide-gray-100">
                {(data.waivers ?? []).map((w, i) => (
                  <li key={i} className="flex flex-wrap justify-between gap-x-4 py-2.5 text-[15px] text-navy">
                    <span>{w.signer_name}{w.child_name ? ` and ${w.child_name}` : ''}</span>
                    <span className="text-[14px] text-wa-body">{new Date(w.agreed_at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' })}</span>
                  </li>
                ))}
              </ul>
              </details>
            </>
          )}
        </div>

        {observations.length === 0 && wrapUps.length === 0 && stopsWithAnswers.length === 0 && (
          <p className="flex items-center justify-center gap-1.5 pt-4 text-center text-[14px] text-wa-muted">
            <Camera size={14} weight="fill" className="text-wa-problem" /> Waiting for the first photo…
          </p>
        )}
      </div>

      {lightboxSrc && (
        <PhotoLightbox src={lightboxSrc} onClose={() => setLightboxSrc(null)} />
      )}
    </main>
  )
}

/** The walker picks one of three words; older spots used a 1 to 5 scale. */
function severityWord(n: number): string {
  if (n >= 5) return 'Blocked'
  if (n >= 3) return 'Hard to get past'
  return 'Annoying'
}

/** "2016 to 2025": the years the crash clusters cover. Our own hot spots carry
 *  their period; MassDOT's published clusters (the fallback) cover 2014 to 2023. */
function crashYears(clusters?: { period?: string }[]): string {
  const p = clusters?.find((c) => c.period)?.period
  const m = p?.match(/(\d{4})\D+(\d{4})/)
  return m ? `${m[1]} to ${m[2]}` : '2014 to 2023'
}
