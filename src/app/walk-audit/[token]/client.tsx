'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import posthog from 'posthog-js'
import { supabase } from '@/lib/supabase'
import { WAIVER_PARAGRAPHS, WAIVER_TITLE, WAIVER_VERSION, waiverKey, waiverText } from '@/lib/walk-audit-waiver'
import {
  ArrowLeft, ArrowRight, Binoculars, Camera, CheckCircle, Clock, Eye,
  HandHeart, MapPin, Microphone, PersonSimpleWalk, Phone, Signpost, X,
  Baby, CloudRain, EnvelopeSimple, FlagCheckered,
} from '@phosphor-icons/react'
import { ROLLUP_OPTIONS, moduleById } from '@/components/walk-audit/moduleModel'
import ModuleForm, { type Answers } from '@/components/walk-audit/ModuleForm'
import { RadioGroup, FreeTextField } from '@/components/volunteer-route/inputs'
import ObservationCapture, { type AuditObservation } from '@/components/walk-audit/ObservationCapture'
import VolunteerRouteMap from '@/components/volunteer-route/VolunteerRouteMap'
import BlockStrip from '@/components/walk-audit/BlockStrip'
import { useDictation } from '@/components/walk-audit/useDictation'
import type { WalkAuditMeta, BlockDef, BlockCheck } from './page'
import { haversineMeters, buildClientBlocks } from '@/components/walk-audit/blocks'
import StopCheck, { stopDraftKey } from '@/components/walk-audit/StopCheck'
import {
  auditMinutes, cleanStops, minutesLabel, STOP_TALK_MINUTES,
  type StopActivity,
} from '@/components/walk-audit/stopModel'

// How close a walker has to be before the page offers the stop's questions.
const STOP_RADIUS_METERS = 45

const PURPOSE_LABELS: Record<string, string> = {
  engage: 'Community walk audit',
  designate_route: 'Route review',
  technical_evaluation: 'Technical walk audit',
  activate_leaders: 'Walk audit for local leaders',
}

const LENSES = [
  { key: 'safety', name: 'Safety', prompt: 'Do you feel safe? Crossings, speeds, seeing and being seen, lighting.' },
  { key: 'comfort', name: 'Comfort', prompt: 'Is it pleasant? Shade, places to rest, noise, upkeep.' },
  { key: 'crossings', name: 'Crossing the street', prompt: 'Can you cross where you need to, with enough time?' },
  { key: 'destinations', name: 'Places to go', prompt: 'Can you walk to shops, schools, parks and the bus from here?' },
]

// Words through the copy step (build plan, Tue Dec 15).
const COPY_LED_BY = (name: string) => `Led by ${name} with Green Streets Initiative, a Somerville nonprofit that takes neighbors’ findings to the city`
const COPY_RUN_BY = 'Run by Green Streets Initiative, a Somerville nonprofit that takes neighbors’ findings to the city'
const COPY_NEXT_LATER = 'Next: sign a one-page waiver, then add the walk audit to your calendar.'
const COPY_NEXT_NOW = 'Next: sign a one-page waiver, then start walking.'
const COPY_HOST_LEAD = 'Want a walk audit on your own street?'
const COPY_HOST_LINK = 'Host one'
const COPY_WRAP_CARD = 'Four quick ratings and your top fix for this street: about 2 minutes.'
const COPY_TOP_FIX = 'If one thing on this street got fixed first, it should be:'
const COPY_MET = 'Did the walk audit connect you with anyone?'
const COPY_MET_PLACEHOLDER = 'A neighbor, a shop owner…'
const COPY_CARD_PHOTO = 'Photo of this spot'

const TOP_FIX_OPTIONS = [
  'Safer crossings', 'Fix the sidewalks', 'Slower traffic', 'Better lighting',
  'A protected bike lane', 'More shade and green', 'Places to sit',
  'Clear snow and ice better', 'Something else',
]

interface Props {
  token: string
  audit: WalkAuditMeta
}

export default function WalkAuditClient({ token, audit }: Props) {
  type View = 'welcome' | 'waiver' | 'joined' | 'briefing' | 'walk' | 'wrapup' | 'module' | 'done' | 'stop'
  const [view, setView] = useState<View>('welcome')
  // The waiver (Keith 2026-12-11): signed before anyone reaches the walk.
  const [signerName, setSignerName] = useState('')
  const [withChild, setWithChild] = useState(false)
  const [childName, setChildName] = useState('')
  const [signing, setSigning] = useState(false)
  const [signError, setSignError] = useState<string | null>(null)
  const [waiverId, setWaiverId] = useState<string | null>(null)
  const [updatesEmail, setUpdatesEmail] = useState('')
  const [emailState, setEmailState] = useState<'idle' | 'busy' | 'saved' | 'error'>('idle')
  const [briefCard, setBriefCard] = useState(0)
  const [observer, setObserver] = useState('')
  const [observations, setObservations] = useState<AuditObservation[]>(
    (audit.observations ?? []) as AuditObservation[],
  )
  const [blockChecks, setBlockChecks] = useState<BlockCheck[]>(audit.block_checks ?? [])
  const [visitedBlocks, setVisitedBlocks] = useState<Set<number>>(new Set())
  const [wrapDone, setWrapDone] = useState(false)

  // Planned stops
  const stops = useMemo(() => cleanStops(audit.stops), [audit.stops])
  const hasStops = stops.length > 0
  const [stopActivity, setStopActivity] = useState<StopActivity[]>(audit.stop_activity ?? [])
  const [doneStops, setDoneStops] = useState<Set<string>>(new Set())
  const [activeStop, setActiveStop] = useState<number | null>(null)
  const [nearStop, setNearStop] = useState<number | null>(null)
  // The photo sheet sits over whatever screen opened it (Impeccable F6).
  const [showCapture, setShowCapture] = useState(false)
  const [editName, setEditName] = useState(false)
  const signingRef = useRef(false)
  // Read on the phone after it loads: the server's clock and time zone can differ.
  const [laterOnPhone, setLaterOnPhone] = useState(true)
  const [nameSlot, setNameSlot] = useState(false)
  useEffect(() => { setLaterOnPhone(walkIsLater(audit.scheduled_for)) }, [audit.scheduled_for])
  // Where the walker is, for the you-are-here dot and the distance to the next stop.
  const [me, setMe] = useState<{ lat: number; lng: number } | null>(null)
  // The walk map mounts once and stays, so coming back doesn't reload it (F5).
  const [mapMounted, setMapMounted] = useState(false)
  const promptedStops = useRef<Set<string>>(new Set())
  // Where 'Photo of this spot' returns to (the map, or the stop it was opened from).
  const [captureReturn, setCaptureReturn] = useState<'walk' | 'stop'>('walk')

  // Block check-in prompt
  const [checkInBlock, setCheckInBlock] = useState<number | null>(null)
  const promptedBlocks = useRef<Set<number>>(new Set())

  // Wrap-up state
  const [verdicts, setVerdicts] = useState<Record<string, string | null>>({})
  const [topFix, setTopFix] = useState<string | null>(null)
  const [topFixNote, setTopFixNote] = useState('')
  const [connectedWith, setConnectedWith] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  // Extras
  const [moduleId, setModuleId] = useState<string | null>(null)
  const [moduleAnswers, setModuleAnswers] = useState<Answers>({})
  const [moduleNotes, setModuleNotes] = useState('')
  const [moduleRollup, setModuleRollup] = useState<string | null>(null)
  const [doneModules, setDoneModules] = useState<string[]>([])

  const watchIdRef = useRef<number | null>(null)

  const connectedDictation = useDictation((transcript) => {
    setConnectedWith((prev) => (prev ? `${prev} ${transcript}` : transcript))
  })

  const routePoints: { lat: number; lng: number }[] =
    audit.area_type === 'route' && Array.isArray(audit.area)
      ? audit.area.filter((p) => typeof p?.lat === 'number' && typeof p?.lng === 'number')
      : []
  const routeCoordinates: [number, number][] = routePoints.map((p) => [p.lng, p.lat])
  const locationCenter =
    audit.area_type === 'location' && !Array.isArray(audit.area) ? audit.area : null

  const blocks = useMemo<BlockDef[]>(
    () => (audit.blocks && audit.blocks.length > 0 ? audit.blocks : buildClientBlocks(routePoints)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [audit.blocks, audit.area],
  )
  const routeMiles = useMemo(() => {
    let m = 0
    for (let i = 0; i < routePoints.length - 1; i++) m += haversineMeters(routePoints[i], routePoints[i + 1])
    return m / 1609.34
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audit.area])
  const estMinutes = auditMinutes(routeMiles, stops.length)

  const enabledExtras = (audit.enabled_modules ?? [])
    .map((id) => moduleById(id))
    .filter((m): m is NonNullable<typeof m> => !!m)

  const hazardPins = useMemo(() => {
    const clusters = audit.hazards?.crash_clusters ?? []
    return clusters.slice(0, 12).map((c) => ({
      lat: c.lat,
      lng: c.lng,
      note: `${c.crashCount ?? 1} reported crash${(c.crashCount ?? 1) === 1 ? '' : 'es'} near here. Worth a close look`,
      category: null,
      color: '#DC2626',
      hazard: true,
    }))
  }, [audit.hazards])

  const observationPins = useMemo(
    () => [
      ...hazardPins,
      ...observations.map((o) => ({
        lat: o.lat,
        lng: o.lng,
        note: [o.note || (o.valence === 'good' ? 'Works well' : 'Problem'), o.observer_name ? `(${o.observer_name})` : '']
          .filter(Boolean)
          .join(' '),
        category: o.category,
        color: o.valence === 'good' ? '#BAF14D' : '#B45309',
      })),
    ],
    [observations, hazardPins],
  )

  // ── Boot: restore name, briefed flag, visited blocks ──
  useEffect(() => {
    try {
      const savedName = localStorage.getItem('shift-walk-audit-observer') ?? ''
      setObserver(savedName)
      setSignerName(savedName)
      const signed = localStorage.getItem(waiverKey(token)) === WAIVER_VERSION
      setWaiverId(localStorage.getItem(`${waiverKey(token)}:id`))
      if (localStorage.getItem(`${waiverKey(token)}:email`)) setEmailState('saved')
      if (signed) setView(walkIsLater(audit.scheduled_for) ? 'joined' : localStorage.getItem(`shift-walk-audit-briefed:${token}`) ? 'walk' : 'briefing')
      const raw = localStorage.getItem(`shift-walk-audit-blocks:${token}`)
      if (raw) setVisitedBlocks(new Set(JSON.parse(raw) as number[]))
      if (localStorage.getItem(`shift-walk-audit-wrapped:${token}`)) setWrapDone(true)
      const done = new Set<string>()
      for (const st of stops) {
        const draft = localStorage.getItem(stopDraftKey(token, st.id))
        if (draft && (JSON.parse(draft) as { checked?: boolean }).checked) done.add(st.id)
      }
      setDoneStops(done)
    } catch { /* ignore */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ── Move focus to the new screen's heading, so screen readers hear the change ──
  const firstView = useRef(true)
  useEffect(() => {
    if (firstView.current) { firstView.current = false; return }
    const t = window.setTimeout(() => {
      // The screen's own heading is the last one (the title bar comes first).
      const all = document.querySelectorAll<HTMLElement>('[data-view-heading]')
      const h = all[all.length - 1]
      h?.focus({ preventScroll: true })
    }, 50)
    return () => window.clearTimeout(t)
  }, [view])

  useEffect(() => { if (view === 'walk') setMapMounted(true) }, [view])

  // ── GPS: mark blocks visited while walking, prompt check-in ──
  useEffect(() => {
    if (view !== 'walk' || (blocks.length === 0 && !hasStops) || !('geolocation' in navigator)) return
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const here = { lat: pos.coords.latitude, lng: pos.coords.longitude }
        setMe(here)
        if (hasStops) {
          // An event with planned stops pauses only at the stops.
          const at = stops.findIndex(
            (st) => !promptedStops.current.has(st.id) && haversineMeters(here, st) < STOP_RADIUS_METERS,
          )
          if (at >= 0) {
            promptedStops.current.add(stops[at].id)
            setNearStop(at)
          }
          return
        }
        setVisitedBlocks((prev) => {
          let changed = false
          const next = new Set(prev)
          let newlyVisited: number | null = null
          blocks.forEach((b, i) => {
            if (!next.has(i) && haversineMeters(here, b.mid) < 75) {
              next.add(i)
              changed = true
              newlyVisited = i
            }
          })
          if (changed) {
            try {
              localStorage.setItem(`shift-walk-audit-blocks:${token}`, JSON.stringify([...next]))
            } catch { /* ignore */ }
          }
          if (newlyVisited !== null && !promptedBlocks.current.has(newlyVisited)) {
            promptedBlocks.current.add(newlyVisited)
            setCheckInBlock(newlyVisited)
          }
          return changed ? next : prev
        })
      },
      () => { /* no location — progress stays manual */ },
      { enableHighAccuracy: true, maximumAge: 10000 },
    )
    return () => {
      if (watchIdRef.current !== null) navigator.geolocation.clearWatch(watchIdRef.current)
    }
  }, [view, blocks, token, hasStops, stops])

  // ── Shared map: refresh observations + block checks while walking ──
  useEffect(() => {
    if (view !== 'walk') return
    const interval = setInterval(async () => {
      const { data } = await supabase.rpc('get_walk_audit', { p_token: token })
      if (data?.observations) setObservations(data.observations as AuditObservation[])
      if (data?.block_checks) setBlockChecks(data.block_checks as BlockCheck[])
      if (data?.stop_activity) setStopActivity(data.stop_activity as StopActivity[])
    }, 45000)
    return () => clearInterval(interval)
  }, [view, token])

  async function signWaiver() {
    // Two presses in the same instant save once.
    if (signingRef.current) return
    const name = signerName.trim()
    if (name.length < 2) {
      setSignError('Type your full name first.')
      document.getElementById('waiver-name')?.focus()
      return
    }
    if (withChild && !childName.trim()) {
      setSignError("Type your child's name, or pick Just me.")
      return
    }
    signingRef.current = true
    setSigning(true)
    setSignError(null)
    try {
      const { data, error } = await supabase.rpc('sign_walk_audit_waiver', {
        p_token: token,
        p_name: name,
        p_child_name: withChild ? childName.trim() : null,
        p_version: WAIVER_VERSION,
        p_text: waiverText(),
      })
      if (error) throw error
      if (!data) {
        setSignError('This walk audit link is no longer active. Check with your organizer.')
        return
      }
      try {
        localStorage.setItem(waiverKey(token), WAIVER_VERSION)
        localStorage.setItem(`${waiverKey(token)}:id`, String(data))
      } catch { /* ignore */ }
      setWaiverId(String(data))
      saveObserver(name)
      try { posthog.capture('walk_audit_waiver_signed', { with_child: withChild, before_walk_day: walkIsLater(audit.scheduled_for) }) } catch { /* analytics never blocks */ }
      setBriefCard(0)
      setView(walkIsLater(audit.scheduled_for) ? 'joined' : 'briefing')
      window.scrollTo({ top: 0 })
    } catch {
      setSignError("That didn't save. Check your signal and tap I agree again.")
    } finally {
      signingRef.current = false
      setSigning(false)
    }
  }

  async function saveUpdatesEmail(e: React.FormEvent) {
    e.preventDefault()
    if (!waiverId || emailState === 'busy') return
    setEmailState('busy')
    const { data, error } = await supabase.rpc('set_walk_audit_waiver_email', {
      p_token: token, p_waiver_id: waiverId, p_email: updatesEmail.trim(),
    })
    if (error || !data) {
      setEmailState('error')
      return
    }
    setEmailState('saved')
    try { localStorage.setItem(`${waiverKey(token)}:email`, '1') } catch { /* ignore */ }
    try { posthog.capture('walk_audit_updates_email') } catch { /* analytics never blocks */ }
    // A local dev server shows the event in the console, so a reviewer can check it fired.
    if (process.env.NODE_ENV === 'development') console.info('[analytics] walk_audit_updates_email')
  }

  function markBriefed() {
    // A preview before walk day goes back to "You're in"; only walk day starts the walk.
    if (walkIsLater(audit.scheduled_for)) {
      setView('joined')
      window.scrollTo({ top: 0 })
      return
    }
    try {
      localStorage.setItem(`shift-walk-audit-briefed:${token}`, '1')
    } catch { /* ignore */ }
    setView('walk')
  }

  function openStop(index: number) {
    setNearStop(null)
    setActiveStop(index)
    setView('stop')
    window.scrollTo({ top: 0 })
  }

  function saveObserver(name: string) {
    setObserver(name)
    try {
      if (name.trim()) localStorage.setItem('shift-walk-audit-observer', name.trim())
    } catch { /* ignore */ }
  }

  async function submitBlockCheck(blockIndex: number, verdict: 'fine' | 'soso' | 'rough') {
    const block = blocks[blockIndex]
    setBlockChecks((prev) => [...prev, {
      block_index: blockIndex,
      block_name: block?.name ?? null,
      observer_name: observer.trim() || null,
      verdict,
      created_at: new Date().toISOString(),
    }])
    setCheckInBlock(null)
    // One quick retry: a block check is one tap, so it never blocks the walker.
    for (let attempt = 0; attempt < 2; attempt++) {
      const { error } = await supabase.rpc('submit_walk_audit_block_check', {
        p_token: token,
        p_block_index: blockIndex,
        p_block_name: block?.name ?? null,
        p_observer: observer,
        p_verdict: verdict,
      })
      if (!error) return
      console.error(error)
      await new Promise((r) => setTimeout(r, 3000))
    }
  }

  // Two presses in the same instant send one wrap-up (review 13 Next 1).
  const wrapSendingRef = useRef(false)
  async function submitWrapUp() {
    if (wrapSendingRef.current) return
    wrapSendingRef.current = true
    setSubmitting(true)
    setSubmitError(null)
    try {
      const { data: accepted, error } = await supabase.rpc('submit_walk_audit', {
        p_token: token,
        p_module: 'wrap_up',
        p_observer: observer,
        p_answers: {
          verdicts,
          top_fix: topFix,
          top_fix_note: topFixNote || null,
          connected_with: connectedWith || null,
        },
        p_pins: [],
        p_photos: [],
      })
      if (error) throw error
      if (!accepted) {
        setSubmitError('This walk audit link is no longer active. Check with your organizer.')
        return
      }
      try {
        localStorage.setItem(`shift-walk-audit-wrapped:${token}`, '1')
      } catch { /* ignore */ }
      try { posthog.capture('walk_audit_wrapup_sent', { top_fix: topFix || null }) } catch { /* analytics never blocks */ }
      setWrapDone(true)
      setView('done')
      window.scrollTo({ top: 0 })
    } catch (err) {
      console.error(err)
      setSubmitError("That didn't send. Check your signal and try again. Your answers are still here.")
    } finally {
      wrapSendingRef.current = false
      setSubmitting(false)
    }
  }

  async function submitModule() {
    if (!moduleId) return
    setSubmitting(true)
    setSubmitError(null)
    try {
      const { data: accepted, error } = await supabase.rpc('submit_walk_audit', {
        p_token: token,
        p_module: moduleId,
        p_observer: observer,
        p_answers: { ...moduleAnswers, notes: moduleNotes, rollup: moduleRollup },
        p_pins: [],
        p_photos: [],
      })
      if (error) throw error
      if (!accepted) {
        setSubmitError('This walk audit link is no longer active. Check with your organizer.')
        return
      }
      setDoneModules((prev) => [...prev, moduleId])
      setModuleId(null)
      setModuleAnswers({})
      setModuleNotes('')
      setModuleRollup(null)
      setView('walk')
      window.scrollTo({ top: 0 })
    } catch (err) {
      console.error(err)
      setSubmitError("That didn't send. Check your signal and try again. Your answers are still here.")
    } finally {
      setSubmitting(false)
    }
  }

  const myCount = observations.filter((o) => o.observer_name && o.observer_name === observer.trim()).length
  const problemCount = observations.filter((o) => o.valence === 'problem').length
  const ratedCount = LENSES.filter((l) => verdicts[l.key]).length
  const wrapReady = !hasStops || doneStops.size >= stops.length
  // The fix-first choices: the four this group's photos point to most, then the rest (F9).
  const fixChoices = useMemo(() => {
    const byCategory: Record<string, string> = {
      crossing: 'Safer crossings', sidewalk: 'Fix the sidewalks', traffic: 'Slower traffic',
      feels_unsafe: 'Better lighting', biking: 'A protected bike lane',
    }
    const counts: Record<string, number> = {}
    for (const o of observations) {
      const fix = o.valence === 'problem' && o.category ? byCategory[o.category] : null
      if (fix) counts[fix] = (counts[fix] ?? 0) + 1
    }
    const ranked = [
      ...Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([f]) => f),
      ...TOP_FIX_OPTIONS.filter((f) => f !== 'Something else'),
    ]
    return [...new Set(ranked)].slice(0, 4).concat('Something else')
  }, [observations])
  const goodCount = observations.length - problemCount
  const progressPct = blocks.length > 0 ? Math.round((visitedBlocks.size / blocks.length) * 100) : 0
  const myChecks = new Set(blockChecks.filter((c) => c.observer_name === observer.trim() || (!c.observer_name && !observer.trim())).map((c) => c.block_index))

  const activeModule = moduleId ? moduleById(moduleId) : undefined
  const checkInBlockDef = checkInBlock !== null ? blocks[checkInBlock] : null
  const stopCardUp = nearStop !== null && !!stops[nearStop] && view === 'walk' && !showCapture && !doneStops.has(stops[nearStop].id)
  const blockCardUp = !hasStops && checkInBlock !== null && !!checkInBlockDef && view === 'walk' && !showCapture

  const briefingCards = [
    ...(hasStops
      ? [{
          icon: <Signpost size={30} weight="regular" className="text-blue" />,
          title: `You'll stop at ${stops.length} place${stops.length === 1 ? '' : 's'}`,
          body: (
            <>
              <VolunteerRouteMap
                routeCoordinates={routeCoordinates}
                heightClass="h-40"
                stops={stops.map((st) => ({ lat: st.lat, lng: st.lng, name: st.name }))}
              />
              <ol className="mt-3 space-y-1.5">
                {stops.map((st, i) => (
                  <li key={st.id} className="flex items-center gap-2.5 rounded-lg bg-[#F4F6FA] p-2">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-navy text-[14px] font-extrabold text-white">{i + 1}</span>
                    <span className="text-[15px] font-semibold text-navy">{st.name}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-3 text-[15px] text-wa-body">
                At each one: up to 8 quick questions on your phone (about 2 minutes), then the group talks for about {STOP_TALK_MINUTES} minutes.
              </p>
            </>
          ),
        }]
      : []),
    {
      icon: <Eye size={30} weight="regular" className="text-blue" />,
      title: 'Four things to notice',
      body: (
        <>
          <div className="mt-1 space-y-2">
            {LENSES.map((l) => (
              <div key={l.key} className="rounded-lg bg-[#F4F6FA] p-3">
                <p className="text-[15px] font-bold text-navy">{l.name}</p>
                <p className="text-[14px] text-wa-body">{l.prompt}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[15px] text-wa-body">At the end you rate the street on these four, in about 2 minutes.</p>
        </>
      ),
    },
    {
      icon: <Camera size={30} weight="fill" className="text-wa-problem" />,
      title: 'See something? Take a photo',
      body: (
        <>
          <p className="text-[15px] text-wa-body">
            Tap <strong className="font-bold text-wa-problem">Photo of this spot</strong>{' '}
            and say whether it <strong>works well</strong> or it&apos;s a <strong>problem</strong>.
          </p>
          <p className="mt-2 text-[15px] text-wa-body">
            Places that work well count too.
          </p>
        </>
      ),
    },
  ]

  const when = walkWhen(audit.scheduled_for, audit.starts_at, routeMiles > 0 ? estMinutes : null)
  const leader = audit.organizer_name?.trim() || audit.org_name?.trim() || null
  const cityName = audit.city?.trim() || null

  const intro = view === 'welcome' || view === 'waiver' || view === 'joined'
  const nameError = !!signError && signerName.trim().length < 2
  if (nameError && !nameSlot) setNameSlot(true)
  const meetPoint = routePoints[0] ?? locationCenter
  const directionsHref = meetPoint
    ? `/trip?to=${meetPoint.lat.toFixed(5)},${meetPoint.lng.toFixed(5)}&toName=${encodeURIComponent(audit.meet_place || audit.title)}`
    : null

  return (
    <main className={`min-h-screen ${intro ? 'bg-white' : 'bg-cream'}`}>
      {/* Header */}
      <div className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-[600px] items-center justify-between px-4 py-3">
          {view === 'waiver' ? (
            <button
              onClick={() => setView('welcome')}
              className="inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-bold text-blue"
            >
              <ArrowLeft size={16} weight="bold" /> Back
            </button>
          ) : (
            <span className="font-(family-name:--font-headline) text-[17px] font-extrabold text-navy">Green Streets</span>
          )}
          <span className="text-[14px] text-wa-muted">Walk audit</span>
        </div>
        {!intro && (
          <h1 tabIndex={-1} data-view-heading className="mx-auto max-w-[600px] px-4 pb-3 font-(family-name:--font-headline) text-[17px] font-extrabold text-navy outline-none">{audit.title}</h1>
        )}
      </div>

      {/* ── Welcome: what, when, where to meet ── */}
      {view === 'welcome' && (
        <div className="mx-auto max-w-[600px] pb-10">
          <div className="relative">
            <VolunteerRouteMap
              routeCoordinates={routeCoordinates}
              center={locationCenter}
              heightClass="h-48 sm:h-60"
              stops={stops.map((st) => ({ lat: st.lat, lng: st.lng, name: st.name }))}
            />
            {audit.meet_place && (
              <span className="pointer-events-none absolute left-3 top-3 z-10 rounded-lg bg-white px-3 py-1.5 text-[14px] font-bold text-navy shadow">
                Meet here: {audit.meet_place}
              </span>
            )}
          </div>
          <div className="space-y-4 px-5 pt-5">
            <div>
              <h1 className="font-(family-name:--font-headline) text-[28px] font-extrabold leading-tight text-navy">{audit.title}</h1>
              <p className="mt-1 text-[15px] text-wa-body">
                {audit.organizer_name?.trim() ? COPY_LED_BY(audit.organizer_name.trim()) : COPY_RUN_BY}
              </p>
            </div>
            {when && (
              <div className="flex items-center gap-3.5">
                <div className="w-[60px] shrink-0 overflow-hidden rounded-[10px] border-2 border-navy text-center" aria-hidden>
                  <div className="bg-navy py-0.5 text-[13px] font-bold text-white">{when.month}</div>
                  <div className="font-(family-name:--font-headline) pb-0.5 pt-1 text-[24px] font-extrabold text-navy">{when.day}</div>
                </div>
                <div>
                  <p className="text-[17px] font-bold text-navy">{when.label}</p>
                  {/* The route itself, from its stops, so the line always matches the map (review 2 Next 9). */}
                  {stops.length > 1 ? (
                    <p className="text-[15px] text-wa-body">{stops[0].name} to {stops[stops.length - 1].name}</p>
                  ) : audit.area_label ? <p className="text-[15px] text-wa-body">{audit.area_label}</p> : null}
                </div>
              </div>
            )}
            {!when && audit.area_label && <p className="text-[16px] text-wa-body">{audit.area_label}</p>}
            <div className="grid grid-cols-3 gap-2">
              {routeMiles > 0 && (
                <div className="rounded-[10px] bg-[#F4F6FA] p-2.5 text-center">
                  <p className="font-(family-name:--font-headline) text-[20px] font-extrabold text-navy">{routeMiles.toFixed(1)} mi</p>
                  <p className="text-[14px] text-wa-body">route</p>
                </div>
              )}
              {hasStops && (
                <div className="rounded-[10px] bg-[#F4F6FA] p-2.5 text-center">
                  <p className="font-(family-name:--font-headline) text-[20px] font-extrabold text-navy">{stops.length}</p>
                  <p className="text-[14px] text-wa-body">place{stops.length === 1 ? '' : 's'} to stop</p>
                </div>
              )}
              <div className="rounded-[10px] bg-[#F4F6FA] p-2.5 text-center">
                <p className="font-(family-name:--font-headline) text-[20px] font-extrabold text-navy">
                  {routeMiles > 0 ? minutesLabel(estMinutes).replace('minutes', 'min') : '20 to 30 min'}
                </p>
                <p className="text-[14px] text-wa-body">in all</p>
              </div>
            </div>
            <p className="text-[15px] leading-relaxed text-wa-body">
              It&apos;s free. {hasStops ? 'At each stop you answer' : 'Along the way you answer'} yes-or-no questions on your phone, like &ldquo;Is there enough time to cross?&rdquo;, and take photos.{' '}
              {leader ? `${leader} brings` : 'The organizer brings'} what the group found to {cityName ? `the city of ${cityName}` : 'the city'}.
            </p>
            <button
              onClick={() => {
                try { posthog.capture('walk_audit_join_tapped', { has_date: !!audit.scheduled_for }) } catch { /* analytics never blocks */ }
                setView('waiver')
                window.scrollTo({ top: 0 })
              }}
              className="w-full rounded-xl bg-blue py-4 text-[17px] font-bold text-white"
            >
              Join this walk audit
            </button>
            <div className="text-center text-[15px] text-wa-body">
              <p>{laterOnPhone ? COPY_NEXT_LATER : COPY_NEXT_NOW}</p>
              <details className="mt-1 text-left">
                <summary className="mx-auto w-fit cursor-pointer list-none font-semibold text-blue underline">Read the waiver first</summary>
                <div className="mt-3 space-y-2 rounded-xl border border-gray-200 bg-[#F9FAFB] p-4 text-[15px] leading-relaxed text-wa-body">
                  {WAIVER_PARAGRAPHS.map((para, i) => <p key={i}>{para}</p>)}
                </div>
              </details>
            </div>
            {directionsHref && (
              <a href={directionsHref} className="inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-bold text-blue hover:underline">
                <MapPin size={18} weight="fill" /> {audit.meet_place ? `Get to ${audit.meet_place}` : 'Get to the start'}
              </a>
            )}
            <ul className="space-y-2.5 border-t border-gray-200 pt-4">
              {hasStops && (
                <li className="flex items-start gap-2.5 text-[15px] text-wa-body">
                  <FlagCheckered size={20} weight="fill" className="mt-0.5 shrink-0 text-navy" />
                  <span>{`Ends at ${stops[stops.length - 1].name}`}{routeMiles > 0 ? `, ${routeMiles.toFixed(1)} mi from the start.` : '.'}</span>
                </li>
              )}
              <li className="flex items-start gap-2.5 text-[15px] text-wa-body">
                <Baby size={20} weight="fill" className="mt-0.5 shrink-0 text-navy" />
                <span>Kids welcome: you sign once for you and your child. Strollers and dogs on a leash too. Leave any time.</span>
              </li>
              <li className="flex items-start gap-2.5 text-[15px] text-wa-body">
                <CloudRain size={20} weight="fill" className="mt-0.5 shrink-0 text-navy" />
                <span>We walk in light rain. If it&apos;s pouring or icy, we&apos;ll pick a new date and let you know.</span>
              </li>
              <li className="flex items-start gap-2.5 text-[15px] text-wa-body">
                <EnvelopeSimple size={20} weight="fill" className="mt-0.5 shrink-0 text-navy" />
                <span>Questions? Email <a href="mailto:keith@gogreenstreets.org" className="font-semibold text-blue underline">keith@gogreenstreets.org</a></span>
              </li>
            </ul>
          </div>
        </div>
      )}

      {/* ── Waiver: before anyone walks (Keith 2026-12-11) ── */}
      {view === 'waiver' && (
        <div className="mx-auto max-w-[600px] space-y-5 px-5 pb-12 pt-5">
          <h1 tabIndex={-1} data-view-heading className="font-(family-name:--font-headline) text-[28px] font-extrabold leading-tight text-navy outline-none">Before you walk</h1>
          <ul className="space-y-2.5">
            {[
              { icon: <PersonSimpleWalkIcon />, text: 'Stay on sidewalks and cross at crossings.' },
              { icon: <Camera size={28} weight="regular" className="shrink-0 text-blue" />, text: 'Take photos from the sidewalk.' },
              { icon: <Phone size={28} weight="regular" className="shrink-0 text-blue" />, text: 'Stop any time you feel unsafe. In an emergency, call 911.' },
            ].map((r) => (
              <li key={r.text} className="flex items-center gap-3 rounded-xl bg-[#F4F6FA] p-3">
                {r.icon}
                <span className="text-[16px] font-medium text-navy">{r.text}</span>
              </li>
            ))}
          </ul>
          <section aria-labelledby="waiver-title">
            <h2 id="waiver-title" className="mb-2 font-(family-name:--font-headline) text-[19px] font-extrabold text-navy">{WAIVER_TITLE}</h2>
            <div className="space-y-2.5 rounded-xl border border-gray-300 p-4 text-[15px] leading-relaxed text-[#1F2937]">
              {WAIVER_PARAGRAPHS.map((para) => <p key={para}>{para}</p>)}
            </div>
          </section>
          <div className="space-y-1.5">
            <label htmlFor="waiver-name" className="block text-[15px] font-bold text-navy">Your full name</label>
            <input
              id="waiver-name"
              value={signerName}
              onChange={(e) => { setSignError(null); setSignerName(e.target.value) }}
              autoComplete="name"
              aria-invalid={!!signError && signerName.trim().length < 2}
              aria-describedby={nameError ? 'waiver-name-error' : undefined}
              className={`w-full rounded-[10px] border px-3 py-3 text-[16px] text-navy focus:border-blue focus:outline-none ${nameError ? 'border-2 border-red-700' : 'border-gray-500'}`}
            />
            {/* Once shown, the error's line keeps its space, so "I agree" doesn't
                jump up as the walker starts typing (review 5 Next 7). */}
            {(nameError || nameSlot) && <p id="waiver-name-error" role="alert" className="min-h-[22px] text-[15px] font-medium text-red-700">{nameError ? signError : ''}</p>}
          </div>
          <fieldset className="space-y-2">
            <legend className="pb-1.5 text-[15px] font-bold text-navy">Who is walking?</legend>
            {[
              { v: false, label: 'Just me' },
              { v: true, label: 'Me and my child' },
            ].map((o) => (
              <label
                key={o.label}
                className={`flex min-h-[48px] cursor-pointer items-center gap-2.5 rounded-[10px] px-3 py-3 text-[16px] text-navy ${
                  withChild === o.v ? 'border-2 border-blue bg-[#EBF0FD]' : 'border border-gray-300'
                }`}
              >
                <input type="radio" name="waiver-who" value={o.label} checked={withChild === o.v} onChange={() => { setSignError(null); setWithChild(o.v) }} className="h-4 w-4" />
                {o.label}
              </label>
            ))}
            {withChild && (
              <div className="space-y-1.5 pt-1">
                <label htmlFor="waiver-child" className="block text-[15px] font-bold text-navy">Your child&apos;s name</label>
                <input
                  id="waiver-child"
                  value={childName}
                  onChange={(e) => { setSignError(null); setChildName(e.target.value) }}
                  className="w-full rounded-[10px] border border-gray-400 px-3 py-3 text-[16px] text-navy focus:border-blue focus:outline-none"
                />
              </div>
            )}
          </fieldset>
          <p id="waiver-error" role="alert" className="min-h-[22px] text-[15px] font-medium text-red-700">{nameError ? '' : signError ?? ''}</p>
          <div>
            <button
              onClick={signWaiver}
              disabled={signing}
              className="w-full rounded-xl bg-blue py-4 text-[17px] font-bold text-white disabled:opacity-60"
            >
              {signing ? 'Saving…' : 'I agree'}
            </button>
            <p className="mt-2.5 text-center text-[14px] text-wa-muted">
              No account needed. We save your name and the time, and only the organizer sees them.
            </p>
          </div>
        </div>
      )}

      {/* ── Joined, before the walk day: what to bring, when, how to hear of changes ── */}
      {view === 'joined' && (
        <div className="mx-auto max-w-[600px] space-y-5 px-5 pb-12 pt-6">
          <CheckCircle size={44} weight="fill" className="text-[#1F6B45]" />
          <div>
            <h1 tabIndex={-1} data-view-heading className="font-(family-name:--font-headline) text-[28px] font-extrabold leading-tight text-navy outline-none">You&apos;re in</h1>
            <p className="mt-1 text-[16px] font-semibold text-wa-body">{audit.title}</p>
          </div>
          {when && (
            <div className="flex items-center gap-3.5">
              <div className="w-[60px] shrink-0 overflow-hidden rounded-[10px] border-2 border-navy text-center" aria-hidden>
                <div className="bg-navy py-0.5 text-[13px] font-bold text-white">{when.month}</div>
                <div className="font-(family-name:--font-headline) pb-0.5 pt-1 text-[24px] font-extrabold text-navy">{when.day}</div>
              </div>
              <div>
                <p className="text-[17px] font-bold text-navy">{when.label}</p>
                {audit.meet_place && <p className="text-[15px] text-wa-body">Meet at {audit.meet_place}</p>}
              </div>
            </div>
          )}
          <div className="flex flex-wrap gap-2.5">
            {audit.scheduled_for && audit.starts_at && (
              <a
                href={`/api/walk-audits/ics?t=${token}`}
                className="inline-flex min-h-[48px] items-center rounded-xl bg-blue px-5 text-[16px] font-bold text-white"
              >
                Add to calendar
              </a>
            )}
            {directionsHref && (
              <a href={directionsHref} className="inline-flex min-h-[48px] items-center rounded-xl border border-gray-300 px-4 text-[15px] font-bold text-navy">
                Get directions
              </a>
            )}
          </div>
          <p className="text-[15px] text-wa-body">On the day, open this same link on your phone. Bring a charged phone and shoes for walking.</p>
          {waiverId && (
            <form onSubmit={saveUpdatesEmail} className="space-y-2 rounded-xl bg-[#F4F6FA] p-4">
              <label htmlFor="updates-email" className="block text-[15px] font-bold text-navy">Email me if anything changes (optional)</label>
              {emailState === 'saved' ? (
                <p role="status" className="text-[15px] font-semibold text-[#1F6B45]">Saved. Only the organizer sees it.</p>
              ) : (
                <div className="flex gap-2">
                  <input
                    id="updates-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={updatesEmail}
                    onChange={(e) => { setEmailState('idle'); setUpdatesEmail(e.target.value) }}
                    className="min-w-0 flex-1 rounded-[10px] border border-gray-400 bg-white px-3 py-3 text-[16px] text-navy focus:border-blue focus:outline-none"
                  />
                  <button type="submit" disabled={emailState === 'busy'} className="shrink-0 rounded-[10px] bg-blue px-4 text-[16px] font-bold text-white disabled:opacity-60">
                    {emailState === 'busy' ? 'Saving…' : 'Save'}
                  </button>
                </div>
              )}
              {emailState === 'error' && <p role="alert" className="text-[15px] text-red-700">That didn&apos;t save. Check the address and try again.</p>}
            </form>
          )}
          <button
            onClick={() => {
              setBriefCard(0)
              setView('briefing')
              window.scrollTo({ top: 0 })
            }}
            className="w-full rounded-xl border-2 border-blue bg-white py-3.5 text-[17px] font-bold text-blue"
          >
            See how the walk audit works
          </button>
        </div>
      )}

      <div className={`mx-auto max-w-[600px] px-4 py-5 pb-36 ${intro ? 'hidden' : ''}`}>
        {/* ── Briefing ── */}
        {view === 'briefing' && (
          <div className="pt-2">
            <div className="rounded-2xl bg-white p-5 shadow-sm">
              <div className="mb-3">{briefingCards[briefCard].icon}</div>
              <h2 tabIndex={-1} data-view-heading className="text-lg font-bold text-navy outline-none">{briefingCards[briefCard].title}</h2>
              <div className="mt-2">{briefingCards[briefCard].body}</div>
            </div>
            <div className="fixed inset-x-0 bottom-0 z-20 border-t border-gray-200 bg-white/95 backdrop-blur">
              <div className="mx-auto flex max-w-[600px] items-center justify-between gap-3 px-4 py-3">
                <p className="text-[15px] font-semibold text-wa-body" aria-live="polite">
                  {briefCard + 1} of {briefingCards.length}
                </p>
                <div className="flex gap-2">
                  {(briefCard > 0 || walkIsLater(audit.scheduled_for)) && (
                    <button
                      onClick={() => { if (briefCard > 0) setBriefCard(briefCard - 1); else { setView('joined'); window.scrollTo({ top: 0 }) } }}
                      className="inline-flex min-h-[48px] items-center gap-1 rounded-xl border border-gray-400 bg-white px-4 text-[16px] font-semibold text-wa-body"
                    >
                      <ArrowLeft size={16} weight="bold" /> Back
                    </button>
                  )}
                  {briefCard < briefingCards.length - 1 ? (
                    <button
                      onClick={() => setBriefCard(briefCard + 1)}
                      className="inline-flex min-h-[48px] items-center gap-1 rounded-xl bg-blue px-5 text-[16px] font-bold text-white"
                    >
                      Next <ArrowRight size={16} weight="bold" />
                    </button>
                  ) : (
                    <button
                      onClick={markBriefed}
                      className="inline-flex min-h-[48px] items-center gap-1 rounded-xl bg-blue px-5 text-[16px] font-bold text-white"
                    >
                      {walkIsLater(audit.scheduled_for) ? 'Got it' : <>Start walking <ArrowRight size={16} weight="bold" /></>}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Walk view ── */}
        {mapMounted && (
          <div className={view === 'walk' ? '' : 'hidden'}>
            <div className="rounded-xl bg-white p-2 shadow-sm">
              <VolunteerRouteMap
                routeCoordinates={routeCoordinates}
                center={locationCenter}
                // Before walk day the group's dots and crash dots stay off, so the
                // map isn't covered before anyone has walked (review 12 Next 1).
                pins={laterOnPhone ? [] : observationPins}
                heightClass="h-64"
                stops={stops.map((st) => ({ lat: st.lat, lng: st.lng, name: st.name, done: doneStops.has(st.id) }))}
                onStopClick={openStop}
                me={me}
                plainSpots
              />
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-2 py-1.5 text-[14px] text-wa-muted">
                <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full border-2 border-wa-olive bg-lime"></span> works well</span>
                <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-wa-problem"></span> problem</span>
                {hasStops && (
                  <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-[3px] bg-navy"></span> stop</span>
                )}
                {me && (
                  <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full border-2 border-white bg-blue ring-1 ring-blue"></span> you</span>
                )}
                {hazardPins.length > 0 && (
                  <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-[#DC2626]"></span> reported crashes</span>
                )}
              </div>
            </div>

          </div>
        )}
        {view === 'walk' && (
          <>
            {/* Planned stops */}
            {hasStops && (
              <div className="mt-3 overflow-hidden rounded-xl bg-white shadow-sm">
                <div className="flex items-center justify-between px-4 pt-4 text-sm">
                  <span className="font-semibold text-navy">
                    {doneStops.size} of {stops.length} stop{stops.length === 1 ? '' : 's'} done
                  </span>
                  <span className="text-[14px] text-wa-muted">about {minutesLabel(estMinutes)} in all</span>
                </div>
                <div className="mt-2 divide-y divide-gray-100">
                  {stops.map((st, i) => {
                    const done = doneStops.has(st.id)
                    // "N people have answered" only once the walk has started (review 10 Next 5).
                    const answered = laterOnPhone ? 0 : countPeople(stopActivity.filter((a) => a.stop_id === st.id && a.kind === 'stop_check'))
                    const isNext = !done && stops.findIndex((x) => !doneStops.has(x.id)) === i
                    const away = isNext && me ? distanceLabel(haversineMeters(me, st)) : null
                    const pending = !done && draftPending(token, st.id)
                    return (
                      <button
                        key={st.id}
                        onClick={() => openStop(i)}
                        className="flex w-full items-center gap-3 px-4 py-3 text-left"
                      >
                        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-extrabold text-white ${done ? 'bg-wa-good' : 'bg-navy'}`}>
                          {i + 1}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[15px] font-semibold text-navy">{st.name}</span>
                          {(away || answered > 0 || pending) && (
                            <span className="block text-[14px] text-wa-body">
                              {[pending ? 'Your answers are on your phone. Open to send' : null, away ? `${away} away` : null, answered > 0 ? `${answered} ${answered === 1 ? 'person has' : 'people have'} answered` : null].filter(Boolean).join(' · ')}
                            </span>
                          )}
                        </span>
                        {done ? (
                          <CheckCircle size={20} weight="fill" className="shrink-0 text-wa-good" />
                        ) : isNext ? (
                          <span className="shrink-0 rounded-full bg-blue px-3.5 py-2 text-sm font-bold text-white">Start</span>
                        ) : (
                          <ArrowRight size={16} weight="bold" className="shrink-0 text-wa-muted" />
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Block strip */}
            {!hasStops && blocks.length > 0 && (
              <div className="mt-3 rounded-xl bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-navy">
                    {visitedBlocks.size} of {blocks.length} block{blocks.length === 1 ? '' : 's'} walked
                  </span>
                  <span className="text-[14px] text-wa-muted">{progressPct}%</span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-gray-100">
                  <div className="h-full rounded-full bg-wa-good transition-all" style={{ width: `${progressPct}%` }} />
                </div>
                <BlockStrip
                  blocks={blocks}
                  visitedBlocks={visitedBlocks}
                  blockChecks={blockChecks}
                  onTap={(i) => {
                    if (!myChecks.has(i)) {
                      promptedBlocks.current.add(i)
                      setCheckInBlock(i)
                    }
                  }}
                />
                {blocks.length > 0 && progressPct >= 100 && (
                  <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-wa-olive">
                    <CheckCircle size={16} weight="fill" className="text-wa-good" /> Whole route covered!
                  </p>
                )}
              </div>
            )}

            {/* Collective stats */}
            <div className="mt-3 rounded-xl bg-white p-4 shadow-sm">
              <p className="text-[15px] text-wa-body">
                The group so far: <strong>{observations.length}</strong> {observations.length === 1 ? 'place' : 'places'} marked
                {observations.length > 0 && (
                  <span className="text-wa-muted">, {problemCount} problem{problemCount === 1 ? '' : 's'} and {goodCount} working well</span>
                )}
              </p>
              {myCount > 0 && <p className="mt-0.5 text-[15px] text-wa-muted">You added {myCount}.</p>}
            </div>

            {/* Wrap up + extras */}
            <div className="mt-3 space-y-2">
              <button
                onClick={() => { setView('wrapup'); window.scrollTo({ top: 0 }) }}
                className={`flex w-full items-center justify-between rounded-xl p-4 text-left shadow-sm transition ${
                  wrapDone || !wrapReady ? 'border-2 border-gray-300 bg-white' : 'bg-navy text-white'
                }`}
              >
                <span>
                  <span className={`font-semibold ${wrapDone || !wrapReady ? 'text-navy' : 'text-white'}`}>
                    {wrapDone ? 'Wrap-up sent. Thank you!' : 'Done walking? Wrap up'}
                  </span>
                  <span className={`block text-[14px] ${wrapDone || !wrapReady ? 'text-wa-body' : 'text-white/80'}`}>
                    {wrapDone ? 'You can still add photos.' : COPY_WRAP_CARD}
                  </span>
                </span>
                {wrapDone ? (
                  <CheckCircle size={20} weight="fill" className="shrink-0 text-wa-good" />
                ) : (
                  <ArrowRight size={18} weight="bold" className={`shrink-0 ${wrapReady ? 'text-lime' : 'text-blue'}`} />
                )}
              </button>

              {enabledExtras.length > 0 && (
                <div className="rounded-xl bg-white p-4 shadow-sm">
                  <h2 className="mb-2 inline-flex items-center gap-1.5 text-[16px] font-bold text-navy">
                    <Binoculars size={18} weight="regular" /> Extra forms from the organizer
                  </h2>
                  <div className="space-y-1.5">
                    {enabledExtras.map((m) => (
                      <button
                        key={m.id}
                        onClick={() => {
                          setModuleId(m.id)
                          setView('module')
                          window.scrollTo({ top: 0 })
                        }}
                        className="flex min-h-[48px] w-full items-center justify-between rounded-lg border border-gray-300 px-3 py-2.5 text-left"
                      >
                        <span>
                          <span className="flex items-center gap-1.5 text-[15px] font-semibold text-navy">
                            {m.name}
                            {doneModules.includes(m.id) && (
                              <CheckCircle size={14} weight="fill" className="text-wa-good" />
                            )}
                          </span>
                          <span className="block text-[14px] text-wa-muted">{m.tagline}</span>
                        </span>
                        <ArrowRight size={14} weight="bold" className="shrink-0 text-wa-muted" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {/* ── Wrap-up ── */}
        {view === 'wrapup' && (
          <>
            <button
              onClick={() => setView('walk')}
              className="mb-2 inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-semibold text-blue"
            >
              <ArrowLeft size={16} weight="bold" /> Back to the map
            </button>
            <h2 tabIndex={-1} data-view-heading className="text-lg font-bold text-navy outline-none">Your overall take</h2>
            <p className="mb-3 mt-1 text-[15px] text-wa-body">About two minutes. Your photos are already saved.</p>
            <div className="mb-4" aria-live="polite">
              <p className="text-[15px] font-semibold text-navy">{ratedCount} of {LENSES.length} rated</p>
              <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-gray-200" role="progressbar" aria-valuemin={0} aria-valuemax={LENSES.length} aria-valuenow={ratedCount} aria-label="Ratings given">
                <div className="h-full rounded-full bg-wa-good" style={{ width: `${(ratedCount / LENSES.length) * 100}%` }} />
              </div>
            </div>

            {LENSES.map((l) => (
              <RadioGroup
                key={l.key}
                hint={l.prompt}
                label={`${l.name} along this ${audit.area_type === 'route' ? 'route' : 'area'}:`}
                value={verdicts[l.key] ?? null}
                options={ROLLUP_OPTIONS}
                onChange={(v) => setVerdicts((prev) => ({ ...prev, [l.key]: v }))}
              />
            ))}

            <RadioGroup
              label={COPY_TOP_FIX}
              value={topFix}
              options={fixChoices.map((o) => ({ value: o, label: o }))}
              onChange={(v) => setTopFix(v)}
            />
            {topFix === 'Something else' && (
              <FreeTextField label="What would it be?" value={topFixNote} onChange={setTopFixNote} />
            )}

            <div className="relative mb-4">
              <label htmlFor="wrap-connected" className="mb-1 flex items-center gap-1.5 text-[15px] font-semibold text-navy">
                <HandHeart size={16} weight="regular" className="text-wa-good" /> {COPY_MET} <span className="font-normal text-wa-muted">(optional)</span>
              </label>
              <div className="relative">
                <input
                  id="wrap-connected"
                  value={connectedWith}
                  onChange={(e) => setConnectedWith(e.target.value)}
                  placeholder={COPY_MET_PLACEHOLDER}
                  className="w-full rounded-lg border border-gray-500 bg-white px-3 py-2.5 pr-12 text-[16px] focus:border-blue focus:outline-none focus-visible:ring-2 focus-visible:ring-blue/40"
                />
                {connectedDictation.supported && (
                  <button
                    onClick={connectedDictation.toggle}
                    aria-label={connectedDictation.listening ? 'Stop dictating' : 'Dictate'}
                    type="button"
                    className={`absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full transition ${
                      connectedDictation.listening
                        ? 'motion-safe:animate-pulse bg-red-700 text-white'
                        : 'bg-gray-100 text-wa-muted hover:bg-blue/10 hover:text-blue'
                    }`}
                  >
                    <Microphone size={16} weight={connectedDictation.listening ? 'fill' : 'regular'} />
                  </button>
                )}
              </div>
            </div>

            <div className="mb-4">
              {observer.trim() && !editName ? (
                <p className="flex flex-wrap items-center gap-x-2 text-[15px] text-wa-body">
                  Sending as <strong className="text-navy">{observer.trim()}</strong>
                  <button type="button" onClick={() => setEditName(true)} className="min-h-[44px] font-semibold text-blue">Change</button>
                </p>
              ) : (
                <>
                  <label htmlFor="wrap-name" className="mb-1 block text-[15px] font-semibold text-navy">Your name (optional)</label>
                  <input
                    id="wrap-name"
                    value={observer}
                    autoComplete="name"
                    onChange={(e) => saveObserver(e.target.value)}
                    className="w-full rounded-lg border border-gray-500 bg-white px-3 py-2.5 text-[16px] focus:border-blue focus:outline-none focus-visible:ring-2 focus-visible:ring-blue/40"
                  />
                </>
              )}
            </div>

            {submitError && (
              <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3">
                <p className="text-[15px] font-medium text-red-700">{submitError}</p>
              </div>
            )}

            {/* Quiet until a rating is picked, so skipping never looks like the point (review 14 Next 4). */}
            <button
              onClick={submitWrapUp}
              disabled={submitting}
              className={`w-full rounded-xl py-4 text-base font-bold disabled:opacity-50 ${
                ratedCount === 0 && !topFix ? 'border-2 border-gray-400 bg-white text-navy' : 'bg-blue text-white'
              }`}
            >
              {submitting ? 'Sending…' : ratedCount === 0 && !topFix ? 'Send without ratings' : 'Send my wrap-up'}
            </button>
          </>
        )}

        {/* ── Extra module ── */}
        {view === 'module' && activeModule && (
          <>
            <button
              onClick={() => setView('walk')}
              className="mb-2 inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-semibold text-blue"
            >
              <ArrowLeft size={16} weight="bold" /> Back to the map
            </button>
            <h2 tabIndex={-1} data-view-heading className="text-lg font-bold text-navy outline-none">{activeModule.name}</h2>
            <p className="mb-4 mt-1 text-[15px] text-wa-body">Answer what you can. Skip anything that doesn&apos;t apply.</p>
            <ModuleForm
              module={activeModule}
              answers={moduleAnswers}
              onChange={(key, value) => setModuleAnswers((prev) => ({ ...prev, [key]: value }))}
            />
            <FreeTextField label="Anything else?" value={moduleNotes} onChange={setModuleNotes} />
            <RadioGroup
              label="Overall, this area is…"
              value={moduleRollup}
              options={ROLLUP_OPTIONS}
              onChange={(v) => setModuleRollup(v)}
            />
            {submitError && (
              <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3">
                <p className="text-[15px] font-medium text-red-700">{submitError}</p>
              </div>
            )}
            <button
              onClick={submitModule}
              disabled={submitting}
              className="w-full rounded-xl bg-blue py-4 text-base font-bold text-white disabled:opacity-50"
            >
              {submitting ? 'Submitting…' : 'Submit'}
            </button>
          </>
        )}

        {/* ── A planned stop ── */}
        {view === 'stop' && activeStop !== null && stops[activeStop] && (
          <StopCheck
            key={stops[activeStop].id}
            token={token}
            auditId={audit.id}
            stop={stops[activeStop]}
            index={activeStop}
            total={stops.length}
            observer={observer}
            activity={stopActivity.filter((a) => a.stop_id === stops[activeStop].id)}
            nextStop={stops[activeStop + 1] ?? null}
            beforeWalk={laterOnPhone}
            onChecked={(id) => {
              setDoneStops((prev) => new Set(prev).add(id))
              setStopActivity((prev) => [...prev, { stop_id: id, kind: 'stop_check', observer_name: observer.trim() || null }])
            }}
            onNotesSaved={(id) =>
              setStopActivity((prev) => [...prev, { stop_id: id, kind: 'stop_discussion', observer_name: observer.trim() || null }])
            }
            onBack={() => setView('walk')}
            onFlag={() => {
              setCaptureReturn('stop')
              setShowCapture(true)
            }}
            onNext={() => {
              setView('walk')
              window.scrollTo({ top: 0 })
            }}
          />
        )}

        {/* ── Done ── */}
        {view === 'done' && (
          <div className="space-y-5 pt-4">
            <div className="text-center">
              <CheckCircle size={48} weight="fill" className="mx-auto mb-3 text-wa-good" />
              <h2 tabIndex={-1} data-view-heading className="font-(family-name:--font-headline) text-[26px] font-extrabold text-navy outline-none">Thanks for walking</h2>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              {[
                ...(hasStops ? [{ n: String(doneStops.size), label: doneStops.size === 1 ? 'stop you answered' : 'stops you answered' }] : []),
                { n: String(myCount), label: myCount === 1 ? 'place you marked' : 'places you marked' },
                { n: String(observations.length), label: observations.length === 1 ? 'place the group marked' : 'places the group marked' },
              ].map((t) => (
                <div key={t.label} className="rounded-xl bg-white p-3 shadow-sm">
                  <p className="font-(family-name:--font-headline) text-[26px] font-extrabold text-navy">{t.n}</p>
                  <p className="text-[14px] text-wa-body">{t.label}</p>
                </div>
              ))}
            </div>
            <div className="rounded-xl bg-white p-4 shadow-sm">
              <h3 className="text-[17px] font-bold text-navy">What happens next</h3>
              <p className="mt-1 text-[15px] text-wa-body">
                {leader ?? 'The organizer'} puts the group&apos;s answers and photos into one report and takes it to {cityName ? `the city of ${cityName}` : 'the city'}.
              </p>
              {waiverId && (emailState === 'saved' ? (
                <p role="status" className="mt-3 text-[15px] font-semibold text-[#1F6B45]">We&apos;ll email you what comes of it.</p>
              ) : (
                <form onSubmit={saveUpdatesEmail} className="mt-3 space-y-1.5">
                  <label htmlFor="outcome-email" className="block text-[15px] font-semibold text-navy">Email me what the city does (optional)</label>
                  <div className="flex gap-2">
                    <input
                      id="outcome-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={updatesEmail}
                      onChange={(e) => { setEmailState('idle'); setUpdatesEmail(e.target.value) }}
                      className="min-w-0 flex-1 rounded-[10px] border border-gray-500 bg-white px-3 py-2.5 text-[16px] text-navy focus:border-blue focus:outline-none"
                    />
                    <button type="submit" disabled={emailState === 'busy'} className="min-h-[44px] shrink-0 rounded-[10px] bg-blue px-4 text-[16px] font-bold text-white disabled:opacity-60">
                      {emailState === 'busy' ? 'Saving…' : 'Save'}
                    </button>
                  </div>
                  {emailState === 'error' && <p role="alert" className="text-[15px] text-red-700">That didn&apos;t save. Check the address and try again.</p>}
                </form>
              ))}
            </div>
            <p className="text-center text-[15px] text-wa-body">
              {COPY_HOST_LEAD}{' '}
              <a href="/walk-audits" className="inline-flex min-h-[44px] items-center font-semibold text-blue underline underline-offset-2">{COPY_HOST_LINK}</a>
            </p>
            <div className="flex flex-wrap justify-center gap-2.5">
              <button
                onClick={() => { setCaptureReturn('walk'); setShowCapture(true) }}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border-2 border-wa-problem bg-white px-4 text-[16px] font-bold text-wa-problem"
              >
                <Camera size={18} weight="fill" /> Add a photo
              </button>
              <button
                onClick={() => setView('walk')}
                className="inline-flex min-h-[48px] items-center rounded-xl border border-gray-400 bg-white px-4 text-[16px] font-semibold text-navy"
              >
                Back to the map
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Photo bar: a solid bar at the bottom, so it never sits over the
          group line or the stop list while scrolling (reviews 4 and 5, Next 6). */}
      {!intro && view !== 'briefing' && !showCapture && view !== 'stop' && view !== 'wrapup' && view !== 'done' && !stopCardUp && !blockCardUp && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-gray-200 bg-white/95 backdrop-blur">
          <div className="mx-auto max-w-[600px] px-4 py-3">
            {view === 'walk' && observations.length === 0 && checkInBlock === null && nearStop === null && (
              <p className="mb-2 text-center text-[14px] text-wa-body">
                See something, good or bad? Take a photo and it appears on everyone&apos;s map.
              </p>
            )}
            <button
              onClick={() => {
                setCaptureReturn('walk')
                setShowCapture(true)
              }}
              className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-wa-problem text-[17px] font-bold text-white"
            >
              <Camera size={20} weight="fill" /> Photo of this spot
            </button>
          </div>
        </div>
      )}

      {showCapture && (
        <ObservationCapture
          token={token}
          auditId={audit.id}
          observer={observer}
          routeCoordinates={routeCoordinates}
          fallbackCenter={
            captureReturn === 'stop' && activeStop !== null && stops[activeStop]
              ? { lat: stops[activeStop].lat, lng: stops[activeStop].lng }
              : locationCenter ?? routePoints[0] ?? null
          }
          fallbackLabel={captureReturn === 'stop' && activeStop !== null && stops[activeStop] ? `Stop ${activeStop + 1}: ${stops[activeStop].name}` : null}
          onSaved={(obs) => setObservations((prev) => [...prev, obs])}
          onClose={() => setShowCapture(false)}
        />
      )}

      {/* "You're at a stop" card: it takes the photo bar's place, so Start is
          the one big button under the thumb (review 11 Next 4). */}
      {stopCardUp && nearStop !== null && (
        <div className="fixed bottom-[max(16px,env(safe-area-inset-bottom))] left-1/2 z-30 w-[340px] max-w-[calc(100vw-32px)] -translate-x-1/2 rounded-2xl bg-white p-4 shadow-xl">
          <div className="flex items-start justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy text-sm font-extrabold text-white">{nearStop + 1}</span>
              <div className="min-w-0">
                <p className="text-[14px] text-wa-muted">You&apos;re at stop {nearStop + 1}</p>
                <p className="truncate text-[15px] font-semibold text-navy">{stops[nearStop].name}</p>
              </div>
            </div>
            <button
              onClick={() => setNearStop(null)}
              aria-label="Close"
              className="-mr-2 -mt-2 flex h-11 w-11 items-center justify-center rounded-md text-wa-muted hover:text-navy"
            >
              <X size={18} weight="bold" />
            </button>
          </div>
          <button
            onClick={() => openStop(nearStop)}
            className="mt-3 min-h-[48px] w-full rounded-xl bg-blue text-[16px] font-bold text-white"
          >
            Start the questions
          </button>
          <button
            onClick={() => { setCaptureReturn('walk'); setShowCapture(true) }}
            className="mt-1 flex min-h-[44px] w-full items-center justify-center gap-1.5 text-[15px] font-semibold text-wa-problem"
          >
            <Camera size={16} weight="fill" /> {COPY_CARD_PHOTO}
          </button>
        </div>
      )}

      {/* Block check-in card */}
      {blockCardUp && checkInBlock !== null && checkInBlockDef && (
        <div className="fixed bottom-[max(16px,env(safe-area-inset-bottom))] left-1/2 z-30 w-[340px] max-w-[calc(100vw-32px)] -translate-x-1/2 rounded-2xl bg-white p-4 shadow-xl">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-[15px] font-semibold text-navy">
              {checkInBlockDef.name ?? `Block ${checkInBlock + 1}`}
            </p>
            <button
              onClick={() => setCheckInBlock(null)}
              aria-label="Close"
              className="-mr-2 -mt-2 flex h-11 w-11 items-center justify-center rounded-md text-wa-muted hover:text-navy"
            >
              <X size={18} weight="bold" />
            </button>
          </div>
          <p className="mb-2.5 text-[15px] text-wa-body">How was this block?</p>
          <div className="flex gap-2">
            <button
              onClick={() => submitBlockCheck(checkInBlock, 'fine')}
              className="min-h-[44px] flex-1 rounded-lg bg-wa-good text-[15px] font-bold text-white"
            >
              Fine
            </button>
            <button
              onClick={() => submitBlockCheck(checkInBlock, 'soso')}
              className="min-h-[44px] flex-1 rounded-lg bg-wa-problem text-[15px] font-bold text-white"
            >
              So-so
            </button>
            <button
              onClick={() => submitBlockCheck(checkInBlock, 'rough')}
              className="min-h-[44px] flex-1 rounded-lg bg-[#DC2626] text-[15px] font-bold text-white"
            >
              Rough
            </button>
          </div>
          <button
            onClick={() => {
              setCheckInBlock(null)
              setShowCapture(true)
            }}
            className="mt-2 min-h-[44px] w-full rounded-lg border border-gray-300 text-[15px] font-semibold text-wa-problem"
          >
            <Camera size={13} weight="fill" className="mr-1 inline" /> Take a photo here instead
          </button>
        </div>
      )}

    </main>
  )
}

function PersonSimpleWalkIcon() {
  return <PersonSimpleWalk size={28} weight="regular" className="shrink-0 text-blue" />
}

/** "Saturday, 10 AM" plus the calendar tile, from the audit's date and start time. */
function walkWhen(date: string | null, startsAt: string | null | undefined, minutes: number | null = null) {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null
  const [y, m, d] = date.split('-').map(Number)
  const day = new Date(y, m - 1, d)
  const weekday = day.toLocaleDateString('en-US', { weekday: 'long' })
  let time = ''
  const t = startsAt?.match(/^(\d{1,2}):(\d{2})/)
  const clock = (total: number) => {
    const h = Math.floor(total / 60) % 24
    const mm = total % 60
    return { text: `${h % 12 || 12}${mm === 0 ? '' : `:${String(mm).padStart(2, '0')}`}`, half: h < 12 ? 'AM' : 'PM' }
  }
  if (t) {
    const startMin = Number(t[1]) * 60 + Number(t[2])
    const a = clock(startMin)
    if (minutes && minutes > 0) {
      // Start to end, rounded to 5 minutes: "10 to 10:55 AM".
      const b = clock(startMin + Math.round(minutes / 5) * 5)
      time = a.half === b.half ? `${a.text} to ${b.text} ${b.half}` : `${a.text} ${a.half} to ${b.text} ${b.half}`
    } else {
      time = `${a.text} ${a.half}`
    }
  }
  return {
    month: day.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
    day: d,
    label: time ? `${weekday}, ${time}` : `${weekday}, ${day.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}`,
  }
}

/** A stop whose answers didn't send (no signal) and wait on the phone. */
function draftPending(token: string, stopId: string): boolean {
  try {
    const d = JSON.parse(localStorage.getItem(`shift-walk-audit-stop:${token}:${stopId}`) ?? 'null')
    return !!d?.pending && !d?.checked
  } catch { return false }
}

/** People, not saves: someone who saves a stop twice counts once (F10). */
function countPeople(rows: { observer_name: string | null }[]): number {
  const named = new Set(rows.map((r) => r.observer_name?.trim().toLowerCase()).filter(Boolean))
  return named.size + rows.filter((r) => !r.observer_name?.trim()).length
}

/** "350 ft" under a tenth of a mile, else "0.4 mi". */
function distanceLabel(m: number): string {
  const ft = m * 3.28084
  if (ft < 528) return `${Math.max(50, Math.round(ft / 50) * 50)} ft`
  return `${(m / 1609.34).toFixed(1)} mi`
}

/** True when the walk's date is after today (local time). */
function walkIsLater(date: string | null): boolean {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false
  // Local dev only: ?walkday=1 treats today as walk day, so a test walk set
  // for later can be walked end to end. Never applies on the live site.
  if (process.env.NODE_ENV === 'development' && typeof window !== 'undefined'
    && new URLSearchParams(window.location.search).get('walkday') === '1') return false
  const now = new Date()
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  return date > today
}
