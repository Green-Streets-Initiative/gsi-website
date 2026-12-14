'use client'

import { useEffect, useRef, useState } from 'react'
import posthog from 'posthog-js'
import { Camera, Check, Image as ImageIcon, X } from '@phosphor-icons/react'
import 'maplibre-gl/dist/maplibre-gl.css'
import { loadMaplibre } from '@/lib/map/loadMaplibre'
import { haversineMeters } from '@/lib/geo/measure'
import { resolvePlaceLabel } from '@/lib/nearby/neighborhood'
import { supabase } from '@/lib/supabase'
import { EmailField, emailProblem } from '@/components/spot/EmailField'
import { devFileKinds, filingTest } from '@/lib/dev/filing-test'
import { fetchTownLimit, readLimit, type TownLimit } from '@/lib/town-limit'
import PhotoLightbox from '@/components/walk-audit/PhotoLightbox'
import { toJpeg } from '@/lib/photo/to-jpeg'
import { useNearbyT } from '@/components/nearby/NearbyI18n'
import {
  NOTE_MAX, NOT_FOR_TOWN, SPOT_DETAILS, SPOT_KINDS, copiedText, filesHere, isSpotKind,
  type SpotChoice, type SpotDestination, type SpotFiled, type SpotHeld, type SpotSurface,
} from './spotCopy'
import { gsiMapStyle } from '@/lib/maps/drawn/style'

/*
 * "Report a spot" (version 1) on gogreenstreets.org. One sheet, top to
 * bottom: one tap for what's wrong (and a second for the kinds in
 * SPOT_DETAILS), the spot under a fixed pin, the wheelchair line, an
 * optional note and photo, then a line that says where it goes next,
 * and Send. Saved through /api/spot/report (Shift's report-route-issue).
 * For a visitor, Shift never submits to the town: when the town has a
 * report page on file, the thanks opens it in a new tab with the words
 * already copied. A member signed in on this site (the Nearby sign-in)
 * is filed for the way the app files (version 2): where the town takes
 * this kind from Shift (report_spot_destination's file_kinds, which the
 * signed-in call fills in), Shift sends it, and the thanks says so.
 *
 * Borrows the route report sheet's look and behaviour
 * (components/commute/ReportRouteSheet.tsx): a bottom sheet on a phone, a
 * centred dialog on desktop, every way out handled by the dialog's close.
 * Copy: the Report a spot contract (shared with the app), in Nearby's
 * languages (src/lib/nearby/i18n.ts spot.*). Outside Nearby it reads English.
 * The words copied for the town's own form stay in English (spotCopy.ts).
 */

type Spot = { lat: number; lng: number }

export interface ReportSpotSheetProps {
  surface: SpotSurface
  open: boolean
  onClose: () => void
  /** Where the pin starts. */
  spot: Spot
  /** The street, stretch or place at the starting spot ("Brown School"). Used
   *  for "Near …" while the pin stays close to where it started. */
  label?: string | null
}

type SendState = 'idle' | 'sending' | 'sent' | 'error' | 'too_many'
type Photo = { status: 'none' } | { status: 'working' } | { status: 'failed' } | { status: 'ready'; blob: Blob; url: string }
type Answer = { id: string | null; destination: SpotDestination | null; held: SpotHeld | null; filed: SpotFiled | null; promised?: boolean; limit?: TownLimit | null }

/** The label passed in names the starting spot; past this, the pin is somewhere else. */
const LABEL_RADIUS_M = 75

/* Photo: resized and re-encoded in the browser (src/lib/photo/to-jpeg.ts),
 * so the camera's EXIF never leaves the device. Shared with route notes. */

function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text).then(() => true, () => legacyCopy(text))
  } catch { /* fall back */ }
  return Promise.resolve(legacyCopy(text))
}

function legacyCopy(text: string): boolean {
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  } catch {
    return false
  }
}

function safeUrl(u: string | null | undefined): string | null {
  return u && /^https?:\/\//i.test(u) ? u : null
}

/* ── The map: move it, the pin stays in the middle ──────────────────── */

function SpotPinMap({ start, onSettle }: { start: Spot; onSettle: (p: Spot) => void }) {
  const boxRef = useRef<HTMLDivElement>(null)
  const onSettleRef = useRef(onSettle)
  onSettleRef.current = onSettle

  useEffect(() => {
    let cancelled = false
    let map: maplibregl.Map | null = null
    ;(async () => {
      const maplibregl = await loadMaplibre()
      if (cancelled || !boxRef.current) return
      map = new maplibregl.Map({
        container: boxRef.current,
        style: gsiMapStyle(),
        center: [start.lng, start.lat],
        zoom: 17,
        maxZoom: 19,
        minZoom: 12,
        attributionControl: false,
        dragRotate: false,
        pitchWithRotate: false,
      })
      map.touchZoomRotate.disableRotation()
      map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right')
      map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right')
      requestAnimationFrame(() => map?.resize())
      map.on('moveend', () => {
        const c = map!.getCenter()
        onSettleRef.current({ lat: c.lat, lng: c.lng })
      })
    })()
    return () => {
      cancelled = true
      map?.remove()
    }
    // The map is made once per opening; moving it is the person's job.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="relative mt-2 h-[200px] overflow-hidden rounded-[10px] border-[1.5px] border-[rgba(25,26,46,0.15)] sm:h-[220px]">
      {/* h-full, not absolute inset-0: maplibre's own CSS makes its container
          position: relative, which collapses an inset-only box to 0 high. */}
      <div ref={boxRef} className="h-full w-full" />
      {/* The pin's tip is the spot: the map's centre. */}
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-full">
        <svg width="30" height="40" viewBox="0 0 30 40">
          <path d="M15 1C7.3 1 1 7.2 1 14.9 1 25.3 15 39 15 39s14-13.7 14-24.1C29 7.2 22.7 1 15 1z" fill="#2D6A4F" stroke="#fff" strokeWidth="2" />
          <circle cx="15" cy="15" r="5" fill="#fff" />
        </svg>
      </div>
    </div>
  )
}

/** Who owns the street under the pin (MassDOT's records), through /api/spot/report. */
type Road = { street: string | null; stateRoad: boolean; townTakes: string[] }

async function fetchRoad(p: Spot): Promise<Road | null> {
  try {
    const res = await fetch('/api/spot/report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ road: { lat: Number(p.lat.toFixed(6)), lng: Number(p.lng.toFixed(6)) } }),
    })
    if (!res.ok) return null
    const data = await res.json() as Record<string, unknown>
    const r = data.road as { street?: unknown } | null
    if (!r) return null
    return {
      street: typeof r.street === 'string' ? r.street : null,
      stateRoad: data.state_road === true,
      townTakes: Array.isArray(data.town_takes) ? data.town_takes.filter((k): k is string => typeof k === 'string') : [],
    }
  } catch {
    return null
  }
}

/* ── The sheet ───────────────────────────────────────────────────────── */

/** A signed-in member's access token (the Nearby sign-in), or null for a visitor. */
async function memberToken(): Promise<string | null> {
  try {
    const { data } = await supabase.auth.getSession()
    return data.session?.access_token ?? null
  } catch {
    return null
  }
}

export default function ReportSpotSheet({ surface, open, onClose, spot, label }: ReportSpotSheetProps) {
  const tr = useNearbyT()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const takeRef = useRef<HTMLInputElement>(null)
  const chooseRef = useRef<HTMLInputElement>(null)
  const openedAt = useRef(0)
  const closedBy = useRef('close')
  const pressStartedOnBackdrop = useRef(false)
  const settleTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const askSeq = useRef(0)

  const [photo, setPhoto] = useState<Photo>({ status: 'none' })
  const [lightbox, setLightbox] = useState(false)
  const [choice, setChoice] = useState<SpotChoice | null>(null)
  const [detail, setDetail] = useState<string | null>(null)
  const [access, setAccess] = useState(false)
  // A visitor (not signed in) leaves an email to hear back (Shift 01988);
  // a member hears in the app.
  const [email, setEmail] = useState('')
  // null until the sign-in check answers, so a member never sees the field flash.
  const [isMember, setIsMember] = useState<boolean | null>(null)
  const [emailChecked, setEmailChecked] = useState(false)
  const [note, setNote] = useState('')
  const [pin, setPin] = useState<Spot>(spot)
  const [dest, setDest] = useState<SpotDestination | null>(null)
  const [road, setRoad] = useState<Road | null>(null)
  // Used up the town's daily sends: offer its page instead (gate 6).
  const [limit, setLimit] = useState<TownLimit | null>(null)
  const [place, setPlace] = useState<string | null>(label ?? null)
  const [state, setState] = useState<SendState>('idle')
  const [answer, setAnswer] = useState<Answer | null>(null)
  // After Send, focus moves to what happened, not the page body.
  const sentRef = useRef<HTMLDivElement>(null)
  useEffect(() => { if (state === 'sent') sentRef.current?.focus() }, [state])
  const [copyFailed, setCopyFailed] = useState(false)
  const [canTakePhoto, setCanTakePhoto] = useState(false)

  const titleId = `spot-title-${surface}`

  // Fresh every time it opens, at the spot it was opened for.
  useEffect(() => {
    if (!open) return
    setPhoto({ status: 'none' })
    setLightbox(false)
    setChoice(null)
    setDetail(null)
    setAccess(false)
    setNote('')
    // A fresh email each time: a shared computer never carries one person's address to the next report.
    setEmail('')
    setEmailChecked(false)
    setIsMember(null)
    void memberToken().then((t) => setIsMember(!!t))
    setPin(spot)
    setDest(null)
    setRoad(null)
    setPlace(label ?? null)
    setState('idle')
    setAnswer(null)
    setCopyFailed(false)
    closedBy.current = 'close'
    openedAt.current = Date.now()
    try { setCanTakePhoto(window.matchMedia('(pointer: coarse)').matches) } catch { setCanTakePhoto(false) }
    posthog.capture('spot_sheet_opened', { surface, has_label: !!label })
    settle(spot)
    // Opening is the trigger; the spot and label are read as they are then.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  useEffect(() => {
    const d = dialogRef.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  // A photo preview is a blob URL: let it go when it's replaced or the sheet goes.
  useEffect(() => {
    if (photo.status !== 'ready') return
    const url = photo.url
    return () => URL.revokeObjectURL(url)
  }, [photo])

  useEffect(() => () => { if (settleTimer.current) clearTimeout(settleTimer.current) }, [])

  /** Where the pin landed: the town and its report page, and a place name. */
  function settle(p: Spot) {
    setPin(p)
    if (settleTimer.current) clearTimeout(settleTimer.current)
    settleTimer.current = setTimeout(() => void lookUp(p), 400)
  }

  async function lookUp(p: Spot) {
    const seq = ++askSeq.current
    const nearStart = haversineMeters(p.lat, p.lng, spot.lat, spot.lng) <= LABEL_RADIUS_M
    let d: SpotDestination | null = null
    // Who owns the street, alongside the town (the same rule the server holds by).
    void fetchRoad(p).then((r) => { if (seq === askSeq.current) setRoad(r) })
    try {
      const { data, error } = await supabase.rpc('report_spot_destination', { p_lat: p.lat, p_lng: p.lng })
      const r = data as Record<string, unknown> | null
      if (!error && r && typeof r.town === 'string') {
        d = {
          town: r.town,
          name: typeof r.name === 'string' ? r.name : null,
          url: typeof r.url === 'string' ? r.url : null,
          action_label: typeof r.action_label === 'string' ? r.action_label : null,
          // Filled in only for a signed-in member, as in the app.
          file_kinds: Array.isArray(r.file_kinds) ? r.file_kinds.filter((k): k is string => typeof k === 'string') : [],
        }
      }
    } catch { /* no town: the sheet still saves */ }
    // Dev only (?filing_test): the town's real filing choices while it is off.
    if (d && (d.file_kinds?.length ?? 0) === 0 && filingTest()) d.file_kinds = await devFileKinds(d.town)
    if (seq !== askSeq.current) return
    setDest(d)
    setLimit(null)
    if (d && (d.file_kinds?.length ?? 0) > 0) {
      void fetchTownLimit(p, d.town).then((l) => { if (seq === askSeq.current) setLimit(l) })
    }

    if (label && nearStart) {
      setPlace(label)
      return
    }
    // The neighbourhood, from the circles the app uses. With the town
    // already known this is a lookup in a cached table, never a geocode.
    if (!d) {
      setPlace(null)
      return
    }
    try {
      const pl = await resolvePlaceLabel(p.lat, p.lng, d.town)
      if (seq !== askSeq.current) return
      const hood = pl.neighborhood && pl.neighborhood.toLowerCase() !== d.town.toLowerCase() ? pl.neighborhood : null
      setPlace(hood ? `${hood}, ${d.town}` : d.town)
    } catch {
      if (seq === askSeq.current) setPlace(d.town)
    }
  }

  async function pickPhoto(file: File | undefined) {
    if (!file) return
    setPhoto({ status: 'working' })
    try {
      const blob = await toJpeg(file)
      setPhoto({ status: 'ready', blob, url: URL.createObjectURL(blob) })
    } catch {
      setPhoto({ status: 'failed' })
    }
  }

  const close = (affordance: string) => {
    closedBy.current = affordance
    onClose()
  }

  const onClosed = () => {
    if (state !== 'sent' && state !== 'sending') {
      posthog.capture('spot_sheet_dismissed', {
        surface,
        seconds_on_screen: Math.round((Date.now() - openedAt.current) / 1000),
        affordance: closedBy.current,
        picked: !!choice,
      })
    }
    onClose()
  }

  const send = async () => {
    if (!choice || needsDetail || state === 'sending' || photo.status === 'working') return
    if (isMember === false && willFile && emailProblem(email)) {
      setEmailChecked(true)
      const field = document.getElementById(`${titleId}-email`)
      field?.focus()
      field?.scrollIntoView({ block: 'center' })
      return
    }
    setState('sending')
    const form = new FormData()
    form.append('report', JSON.stringify({
      surface,
      kinds: [choice],
      detail: choice === 'map_wrong' ? null : detail,
      access_barrier: choice !== 'map_wrong' && access,
      note: note.trim() || null,
      ...(isMember === false && email.trim() ? { email: email.trim().slice(0, 254) } : {}),
      segment: { lat: Number(pin.lat.toFixed(6)), lng: Number(pin.lng.toFixed(6)), ...(place ? { label: place.slice(0, 120) } : {}) },
      // Dev only: show the "sending" screen a slow filing gets.
      ...(filingTest() ? { filing_test: filingTest() } : {}),
    }))
    if (photo.status === 'ready') form.append('photo', photo.blob, 'spot.jpg')
    try {
      const token = await memberToken()
      const res = await fetch('/api/spot/report', {
        method: 'POST',
        body: form,
        ...(token ? { headers: { Authorization: `Bearer ${token}` } } : {}),
      })
      const data = await res.json().catch(() => null) as Record<string, unknown> | null
      if (res.ok && data?.ok) {
        const d = data.destination as SpotDestination | null | undefined
        const h = data.held as { owner?: unknown; street?: unknown } | null | undefined
        const held: SpotHeld | null = h && (h.owner === 'massdot' || h.owner === 'dcr' || h.owner === 'state')
          ? { owner: h.owner, street: typeof h.street === 'string' ? h.street : null }
          : null
        const f = data.filed as { town?: unknown; combined?: unknown; url?: unknown } | null | undefined
        const p = data.pending as { town?: unknown } | null | undefined
        const filed: SpotFiled | null = f && typeof f.town === 'string'
          ? { town: f.town, combined: f.combined === true, url: safeUrl(typeof f.url === 'string' ? f.url : null) }
          : p && typeof p.town === 'string' ? { town: p.town, combined: false, url: null, pending: true } : null
        setAnswer({
          id: typeof data.id === 'string' ? data.id : null,
          destination: d && typeof d.town === 'string' ? d : null,
          held,
          filed,
          // The sheet said "Send to <town>": if it didn't go, say so (gate 2026-12-13).
          promised: willFile,
          limit: readLimit(data.limit),
        })
        if (data.limit) setLimit(readLimit(data.limit))
        setState('sent')
        // Never the note: what was picked, and what came with it.
        posthog.capture('spot_reported', {
          surface,
          kind: choice,
          detail,
          access_barrier: choice !== 'map_wrong' && access,
          held: held?.owner ?? null,
          has_photo: photo.status === 'ready',
          has_note: !!note.trim(),
          has_email: isMember === false && !!email.trim(),
          has_town: !!d?.town,
          has_town_page: !!safeUrl(d?.url),
          filed: filed ? (filed.pending ? 'pending' : filed.combined ? 'combined' : 'filed') : 'no',
          seconds_on_screen: Math.round((Date.now() - openedAt.current) / 1000),
        })
        return
      }
      setState(res.status === 429 ? 'too_many' : 'error')
      posthog.capture('spot_report_failed', { surface, status: res.status })
    } catch {
      setState('error')
      posthog.capture('spot_report_failed', { surface, status: 0 })
    }
  }

  // Thanks: the town's page opens in a new tab with the words copied. A real
  // link, so no browser blocks it as a pop-up; the copy starts first.
  const kindDetails = choice && isSpotKind(choice) ? SPOT_DETAILS[choice] : undefined
  const needsDetail = !!kindDetails && !detail
  const notForTown = !!choice && NOT_FOR_TOWN.has(`${choice}:${detail ?? ''}`)
  const townUrl = answer?.held || answer?.filed || notForTown ? null : safeUrl(answer?.destination?.url)
  const town = answer?.destination?.town ?? null
  const handoffText = choice && isSpotKind(choice) ? copiedText(choice, detail, place, note, pin.lat, pin.lng, access) : ''
  const openTownPage = () => {
    void copyToClipboard(handoffText).then((ok) => setCopyFailed(!ok))
    if (answer?.id) {
      const id = answer.id
      // The member's token too, so the hand-off matches the report's sender.
      void memberToken().then((token) => fetch('/api/spot/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ handoff: id }),
        keepalive: true,
      })).catch(() => {})
    }
    posthog.capture('spot_handoff_opened', { surface })
  }

  // A state road (MassDOT or DCR): the town can't fix most problems there.
  const stateRoad = !!choice && isSpotKind(choice) && !notForTown && !!road?.stateRoad &&
    !road.townTakes.includes(detail ? `${choice}:${detail}` : choice) && !road.townTakes.includes(choice)

  // "Near …": the street under the pin once it's known (the app gets it from
  // the phone's own lookup), unless the pin is still on the place we opened with.
  const placeShown = road?.street && dest && place !== label ? `${road.street}, ${dest.town}` : place

  // Shift files it with the town for this member (version 2, as in the app).
  const atLimit = !!limit && !!dest && limit.town.toLowerCase() === dest.town.toLowerCase()
  const willFile = !!choice && isSpotKind(choice) && !notForTown && !stateRoad && !atLimit && filesHere(dest, choice, detail)
  // Before a pick: this town takes reports from Green Streets, so the sheet
  // promises the same thing from its first line to Send (gate 2026-12-13).
  const townFiles = !!dest && (dest.file_kinds?.length ?? 0) > 0 && !atLimit

  // The line above Send: what happens next.
  const nextLine = choice === 'map_wrong'
    ? tr('spot.next_map')
    // Nothing promised until the pick is complete (gate 5).
    : !choice || needsDetail
      ? null
    : notForTown
      ? tr('spot.next_no_town')
    : stateRoad
      ? tr('spot.next_held', { street: road?.street ?? tr('spot.this_street'), town: dest?.town ?? tr('spot.the_town') })
    : willFile && dest
      ? tr('spot.next_file', { town: dest.town })
    : atLimit && dest && safeUrl(dest.url)
      ? tr('spot.next_limit', { town: dest.town, cap: String(limit?.cap ?? '') })
    : dest && safeUrl(dest.url)
      ? tr('spot.next_town', { town: dest.town })
      : dest
        ? tr('spot.next_no_page', { town: dest.town })
        : tr('spot.next_no_town')

  // The person sends it themselves: the button says so.
  const handOffNext = !!choice && !needsDetail && choice !== 'map_wrong' && !notForTown && !stateRoad && !willFile && !!dest && !!safeUrl(dest.url)

  const chip = (on: boolean) =>
    `min-h-[44px] cursor-pointer rounded-full border px-3.5 text-left text-[0.9375rem] font-semibold leading-tight transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D6A4F] ${
      on ? 'border-[#2D6A4F] bg-[#2D6A4F] text-white' : 'border-[rgba(25,26,46,0.18)] bg-white text-[#191A2E] hover:border-[#2D6A4F]'
    }`
  const quietButton =
    'inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[rgba(25,26,46,0.18)] bg-white px-3.5 text-[0.9375rem] font-semibold text-[#191A2E] transition-colors hover:border-[#2D6A4F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D6A4F]'
  const primary =
    'min-h-[48px] w-full cursor-pointer rounded-full bg-[#2D6A4F] text-[1rem] font-bold text-white transition-colors hover:bg-[#1F4D3A] disabled:cursor-not-allowed disabled:bg-[rgba(25,26,46,0.12)] disabled:text-[#4A4D68] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D6A4F]'

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClosed}
      onCancel={(e) => {
        // Escape closes the photo first, then the sheet.
        if (lightbox) { e.preventDefault(); return }
        closedBy.current = 'escape'
      }}
      onPointerDown={(e) => { pressStartedOnBackdrop.current = e.target === e.currentTarget }}
      onClick={(e) => { if (e.target === e.currentTarget && pressStartedOnBackdrop.current) close('backdrop') }}
      className="m-0 mt-auto max-h-[92vh] w-full max-w-none rounded-t-2xl bg-white p-0 text-[#191A2E] shadow-[0_-8px_32px_rgba(25,26,46,0.18)] backdrop:bg-[rgba(25,26,46,0.55)] sm:m-auto sm:max-w-[480px] sm:rounded-2xl"
    >
      {open && (
        <div className="flex max-h-[92vh] flex-col">
          <div className="flex items-start justify-between gap-3 border-b border-[rgba(25,26,46,0.08)] px-5 pb-3 pt-4">
            <div className="min-w-0">
              <h2 id={titleId} className="text-[1.0625rem] font-extrabold leading-snug">{tr('spot.title')}</h2>
              {state !== 'sent' && (
                <p className="mt-0.5 text-[0.9375rem] leading-snug text-[#4A4D68]">
                  {townFiles && (!choice || needsDetail || willFile) ? tr('spot.sub_file') : tr('spot.sub')}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => close('close')}
              aria-label={tr('spot.close')}
              className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[rgba(25,26,46,0.15)] text-[#4A4D68] transition-colors hover:bg-[#F4F8EE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D6A4F]"
            >
              <X size={18} weight="bold" aria-hidden />
            </button>
          </div>

          {state === 'sent' ? (
            <div ref={sentRef} tabIndex={-1} className="px-5 pb-2 pt-6 outline-none" role="status">
              {choice === 'map_wrong' ? (
                <p className="text-[1.0625rem] font-bold">{tr('spot.thanks_map')}</p>
              ) : answer?.held ? (
                <>
                  <p className="text-[1.0625rem] font-bold">{tr('spot.thanks_title')}</p>
                  <p className="mt-1 text-[0.9375rem] text-[#4A4D68]">
                    {tr('spot.held_body', {
                      street: answer.held.street ?? tr('spot.this_street'),
                      owner: tr(`spot.owner_${answer.held.owner}`),
                      town: town ?? tr('spot.the_town'),
                    })}
                  </p>
                </>
              ) : answer?.filed ? (
                <>
                  <p className="text-[1.0625rem] font-bold">{tr(answer.filed.pending ? 'spot.pending_title' : 'spot.filed_title', { town: answer.filed.town })}</p>
                  {answer.filed.pending && <p className="mt-1 text-[0.9375rem] text-[#4A4D68]">{tr('spot.pending_body')}</p>}
                  <p className="mt-1 text-[0.9375rem] text-[#4A4D68]">
                    {answer.filed.combined
                      ? tr('spot.filed_combined_body', { town: answer.filed.town })
                      : tr(isMember === false && email.trim() ? 'spot.filed_body_email' : 'spot.filed_body_web', { town: answer.filed.town })}
                  </p>
                  {answer.filed.combined && isMember === false && email.trim() && (
                    <p className="mt-1 text-[0.9375rem] text-[#4A4D68]">{tr('spot.filed_body_email', { town: answer.filed.town })}</p>
                  )}
                  {answer.filed.url && (
                    <a
                      href={answer.filed.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex min-h-[44px] items-center text-[0.9375rem] font-semibold text-[#2D6A4F] underline underline-offset-[3px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D6A4F]"
                    >
                      {tr('spot.filed_link', { town: answer.filed.town })}
                    </a>
                  )}
                </>
              ) : townUrl && town ? (
                <>
                  <p className="text-[1.0625rem] font-bold">{tr('spot.thanks_town_title', { town })}</p>
                  <p className="mt-1 text-[0.9375rem] text-[#4A4D68]">
                    {answer?.limit
                      ? tr('spot.limit_body', { town, cap: String(answer.limit.cap) })
                      : tr(answer?.promised ? 'spot.not_filed' : 'spot.thanks_town_body', { town })}
                  </p>
                  <a
                    href={townUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={openTownPage}
                    className={`${primary} mt-5 flex items-center justify-center px-4 text-center`}
                  >
                    {tr('spot.open_town', { town })}
                  </a>
                  <p className="mt-2 text-center text-[0.875rem] text-[#4A4D68]">
                    {tr('spot.copied_done', { town })}
                  </p>
                  {copyFailed && (
                    <textarea
                      readOnly
                      value={handoffText}
                      rows={3}
                      onFocus={(e) => e.currentTarget.select()}
                      aria-label={tr('spot.copied_label')}
                      className="mt-2 block w-full resize-none rounded-[10px] border-[1.5px] border-[rgba(25,26,46,0.15)] bg-white px-3 py-2.5 text-[0.9375rem] text-[#191A2E]"
                    />
                  )}
                </>
              ) : (
                <p className="text-[1.0625rem] font-bold">{tr('spot.thanks_saved')}</p>
              )}
              <div className="pt-4" style={{ paddingBottom: 'max(14px, env(safe-area-inset-bottom))' }}>
                <button
                  type="button"
                  onClick={() => close('done')}
                  className="min-h-[48px] w-full cursor-pointer rounded-full border border-[rgba(25,26,46,0.18)] bg-white text-[1rem] font-bold text-[#191A2E] transition-colors hover:border-[#2D6A4F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D6A4F]"
                >
                  {tr('spot.done')}
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4">
                {/* Photo (optional) */}
                <input ref={takeRef} type="file" accept="image/*" capture="environment" className="hidden"
                  onChange={(e) => { void pickPhoto(e.target.files?.[0]); e.target.value = '' }} />
                <input ref={chooseRef} type="file" accept="image/*" className="hidden"
                  onChange={(e) => { void pickPhoto(e.target.files?.[0]); e.target.value = '' }} />
                {/* What's wrong: one tap */}
                <fieldset className="m-0 border-0 p-0">
                  <legend className="mb-2 text-[0.9375rem] font-bold">{tr('spot.whats_wrong')}</legend>
                  <div role="radiogroup" aria-labelledby={`${titleId}-what`}>
                  <span id={`${titleId}-what`} className="sr-only">{tr('spot.whats_wrong')}</span>
                  {choice && isSpotKind(choice) ? (
                    // Picked: the choice stays in view with a way back, and the
                    // second tap sits right under it, so the map stays close.
                    <div className="flex min-h-[48px] items-center gap-2 rounded-2xl bg-[#2D6A4F] pl-4 pr-1 text-white">
                      <Check size={18} weight="bold" aria-hidden />
                      <span className="flex-1 text-[0.9375rem] font-semibold">{tr(`spot.kind_${choice}`)}</span>
                      <button
                        type="button"
                        onClick={() => { setChoice(null); setDetail(null) }}
                        aria-label={tr('spot.change_label')}
                        className="min-h-[44px] cursor-pointer rounded-full px-3 text-[0.9375rem] font-semibold underline underline-offset-[3px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                      >
                        {tr('spot.change')}
                      </button>
                    </div>
                  ) : (
                  // Two even columns, as in the app; nothing here is picked
                  // (a pick folds the grid into the row above).
                  <div className="grid grid-cols-2 gap-2">
                    {SPOT_KINDS.map((k) => (
                      <button key={k} type="button" role="radio" aria-checked={false} onClick={() => { setChoice(k); setDetail(null) }}
                        className={`${chip(false)} min-h-[48px] !rounded-xl py-2 ${k === 'spot_other' ? 'col-span-2' : ''}`}>
                        {tr(`spot.kind_${k}`)}
                      </button>
                    ))}
                  </div>
                  )}
                  {/* The second tap, where it decides who fixes it */}
                  {kindDetails && (
                    <div className="mt-3">
                      <p id={`${titleId}-which`} className="mb-2 text-[0.9375rem] font-bold">{tr('spot.which_one')}</p>
                      <div role="radiogroup" aria-labelledby={`${titleId}-which`} className="flex flex-wrap gap-2">
                        {kindDetails.map((d) => (
                          <button key={d.key} type="button" role="radio" aria-checked={detail === d.key} onClick={() => setDetail(d.key)} className={chip(detail === d.key)}>
                            {tr(`spot.detail_${choice}_${d.key}`)}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {!(choice && isSpotKind(choice)) && (
                  <button
                    type="button"
                    role="radio"
                    aria-checked={choice === 'map_wrong'}
                    onClick={() => { setChoice('map_wrong'); setDetail(null) }}
                    // A choice like the others, not a link (gate 2026-12-13: readers took it for one).
                    className={`mt-2 ${chip(choice === 'map_wrong')}`}
                  >
                    {tr('spot.kind_map_wrong')}
                  </button>
                  )}
                  </div>
                </fieldset>

                {/* Where */}
                <p className="mt-4 text-[0.9375rem] font-bold">{tr('spot.where')}</p>
                <p className="text-[0.875rem] text-[#4A4D68]">{tr('spot.where_hint')}</p>
                <SpotPinMap start={spot} onSettle={settle} />
                {placeShown && <p className="mt-1.5 text-[0.9375rem] text-[#191A2E]">{tr('spot.near', { place: placeShown })}</p>}

                {choice && choice !== 'map_wrong' && (
                  <label className="mt-5 flex min-h-[44px] cursor-pointer items-center gap-3 text-[0.9375rem] text-[#191A2E]">
                    <input
                      type="checkbox"
                      checked={access}
                      onChange={(e) => setAccess(e.target.checked)}
                      className="h-5 w-5 shrink-0 cursor-pointer accent-[#2D6A4F]"
                    />
                    {tr('spot.access_barrier')}
                  </label>
                )}

                {/* Note (optional) */}
                <label className="mt-5 block text-[0.9375rem] font-bold" htmlFor={`${titleId}-note`}>
                  {tr('spot.note_label')} <span className="font-normal text-[#4A4D68]">{tr('spot.optional')}</span>
                </label>
                <textarea
                  id={`${titleId}-note`}
                  value={note}
                  onChange={(e) => setNote(e.target.value.slice(0, NOTE_MAX))}
                  maxLength={NOTE_MAX}
                  rows={3}
                  placeholder={choice === 'spot_other' ? tr('spot.note_placeholder_other') : undefined}
                  aria-describedby={`${titleId}-count`}
                  className="mt-1.5 block w-full resize-none rounded-[10px] border-[1.5px] border-[rgba(25,26,46,0.15)] bg-white px-3 py-2.5 text-[1rem] text-[#191A2E] outline-none placeholder:text-[#6B6E85] focus:border-[#2D6A4F]"
                />
                <p id={`${titleId}-count`} className="mt-1 text-right text-[0.875rem] tabular-nums text-[#4A4D68]">
                  {tr('spot.left', { n: NOTE_MAX - note.length })}
                </p>

                {/* Photo (optional), then the email: towns get the words and the spot */}
                <div className="mt-4">
                  {photo.status === 'ready' ? (
                    <div className="flex items-center gap-3">
                      <button type="button" onClick={() => setLightbox(true)} aria-label={tr('spot.photo_see')} className="shrink-0 cursor-pointer rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D6A4F]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={photo.url} alt="" className="h-16 w-20 rounded-lg object-cover" />
                      </button>
                      <p className="min-w-0 flex-1 text-[0.9375rem] font-semibold">{tr('spot.photo_added')}</p>
                      <button type="button" onClick={() => setPhoto({ status: 'none' })}
                        className="min-h-[44px] cursor-pointer px-2 text-[0.9375rem] font-semibold text-[#4A4D68] underline underline-offset-[3px] hover:text-[#191A2E]">
                        {tr('spot.photo_remove')}
                      </button>
                    </div>
                  ) : photo.status === 'working' ? (
                    <p className="text-[0.9375rem] text-[#4A4D68]" role="status">{tr('spot.photo_working')}</p>
                  ) : (
                    <div>
                      <div className="flex flex-wrap gap-2">
                        {/* A computer has no camera to choose: only the files. */}
                        {canTakePhoto && (
                          <button type="button" onClick={() => takeRef.current?.click()} className={quietButton}>
                            <Camera size={18} aria-hidden /> {tr('spot.photo_take')}
                          </button>
                        )}
                        <button type="button" onClick={() => chooseRef.current?.click()} className={quietButton}>
                          <ImageIcon size={18} aria-hidden /> {tr('spot.photo_choose')}
                        </button>
                      </div>
                      <p className="mt-1.5 text-[0.875rem] text-[#4A4D68]">
                        {willFile && dest ? tr('spot.photo_hint_filed', { town: dest.town }) : tr('spot.photo_hint')}
                      </p>
                      {photo.status === 'failed' && (
                        <p role="alert" className="mt-1 text-[0.9375rem] text-[#9B2C2C]">{tr('spot.photo_failed')}</p>
                      )}
                    </div>
                  )}
                </div>

                {/* Email (optional, visitors), last before Send: how they hear back once it's filed */}
                {isMember === false && willFile && (
                  <EmailField
                    id={`${titleId}-email`}
                    value={email}
                    onChange={setEmail}
                    checked={emailChecked}
                    onBlur={() => setEmailChecked(true)}
                    label={tr('spot.email_label')}
                    optional={tr('spot.optional')}
                    hint={dest?.town ? tr('spot.email_hint', { town: dest.town }) : tr('spot.email_hint_any')}
                    error={tr('spot.email_bad')}
                  />
                )}
              </div>

              <div className="border-t border-[rgba(25,26,46,0.08)] px-5 pt-3" style={{ paddingBottom: 'max(14px, env(safe-area-inset-bottom))' }}>
                {state === 'error' || state === 'too_many' ? (
                  <p role="alert" className="mb-2 text-[0.9375rem] text-[#9B2C2C]">
                    {state === 'too_many' ? tr('spot.too_many') : tr('spot.failed')}
                  </p>
                ) : (
                  nextLine && <p className="mb-2 text-[0.9375rem] leading-snug text-[#4A4D68]">{nextLine}</p>
                )}
                <button
                  type="button"
                  onClick={send}
                  disabled={!choice || needsDetail || state === 'sending' || photo.status === 'working'}
                  className={primary}
                >
                  {state === 'sending' ? tr('spot.sending') : !choice ? tr('spot.send_pick_first') : needsDetail ? tr('spot.send_pick_detail') : willFile && dest ? tr('spot.send_file', { town: dest.town }) : handOffNext && dest ? tr('spot.send_town', { town: dest.town }) : tr('spot.send')}
                </button>
              </div>
            </>
          )}

          {lightbox && photo.status === 'ready' && (
            <PhotoLightbox src={photo.url} alt={tr('spot.photo_alt')} onClose={() => setLightbox(false)} />
          )}
        </div>
      )}
    </dialog>
  )
}
