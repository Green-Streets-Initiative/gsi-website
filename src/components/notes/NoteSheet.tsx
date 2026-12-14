'use client'

import { useEffect, useRef, useState } from 'react'
import { Camera, Check, Image as ImageIcon, X } from '@phosphor-icons/react'
import 'maplibre-gl/dist/maplibre-gl.css'
import { loadMaplibre } from '@/lib/map/loadMaplibre'
import { toJpeg } from '@/lib/photo/to-jpeg'
import type { SiteLocale } from '@/lib/site-i18n'
import {
  NOTE_KINDS, NOTE_MAX, OSM_KINDS, nearestOnLine, pointAhead, noteKindLabel, notesT,
  type LatLng, type NoteSheetKind, type NoteSurface,
} from '@/lib/route-notes'
import { notesStrings, type NotesKey } from '@/lib/site-strings/notes'
import { copyText, detailsOf, forTown, kindRow, safeUrl, sheetChoices, useReportKinds } from '@/lib/street-reports'
import { mapsLink } from '@/components/spot/spotCopy'
import { supabase } from '@/lib/supabase'
import { EmailField, emailProblem } from '@/components/spot/EmailField'
import { devFileKinds, filingTest } from '@/lib/dev/filing-test'
import { fetchTownLimit, readLimit, type TownLimit } from '@/lib/town-limit'
import { defaultTrack, type Track } from './NoteDetail'
import { gsiMapStyle } from '@/lib/maps/drawn/style'

/*
 * "Add a note" (route notes, Shift 01763; sketch screen 3).
 *
 * The route being looked at is drawn and the pin starts on it; the person
 * moves the map so the pin sits on the spot. The street and the direction
 * come from the line under the pin ("Commonwealth Ave · heading east");
 * "Both ways" covers a note that holds for both. One tap says what it was
 * like; words and one photo are optional. A map fact ("Bike lane ends",
 * "This map is wrong") with words can also go to OpenStreetMap when they
 * tick the box.
 *
 * Twin of Shift components/notes/NoteSheet.tsx, built from this site's
 * Report a spot sheet (components/spot/ReportSpotSheet.tsx): the same map
 * and pin, the same photo handling (resized and re-encoded here, so the
 * camera's location never leaves the device), the same dialog. Saved
 * through /api/notes/add. Mount it to open it; it closes through onClose.
 *
 * One street-report framework (Shift 01818): the choices, their second tap
 * (lane blocked: car, bins, construction, snow) and which go to the town or
 * OpenStreetMap come from the shared list (src/lib/street-reports.ts). A
 * town work order (pothole, blocked lane) ends with "Open <town>'s report
 * page", the words copied, as Report a spot does; on a state road it says
 * who runs the street instead. The words copied for the town's form are
 * English, as Report a spot's are (spotCopy.ts).
 */

type Spot = LatLng
type SendState = 'idle' | 'sending' | 'sent' | 'error' | 'too_many' | 'closed'
type Photo = { status: 'none' } | { status: 'working' } | { status: 'failed' } | { status: 'ready'; blob: Blob; url: string }
/** Where a town work order goes (01818): the town's own report page, or why the town can't fix it. */
type NoteTown = { town: string; url: string | null }
type NoteHeld = { owner: 'massdot' | 'dcr' | 'state'; street: string | null }
type SentTo = { id: string | null; town: NoteTown | null; held: NoteHeld | null; filed: { town: string; combined: boolean; url: string | null; pending?: boolean } | null; text: string; promised?: boolean; limit?: TownLimit | null }

/** Whether this site has words for a key (the app's i18n.exists). */
const hasWords = (key: string): boolean => key in notesStrings.en
/** English words for the town's form, as Report a spot copies (spotCopy.ts copiedText). */
const enT = notesT('en')

const BOSTON: Spot = { lat: 42.3601, lng: -71.0589 }
/** Farther than this from the line, the direction can't be told: both ways. */
const ON_LINE_M = 60

export interface NoteSheetProps {
  onClose: () => void
  surface: NoteSurface
  /** The route, in the order it's ridden. */
  line?: LatLng[] | null
  /** The line's order isn't the way it's ridden (a bike route's mapped
   *  pieces): drawn and snapped to, but the note holds both ways. */
  unordered?: boolean
  /** Where the pin starts; else the middle of the line. */
  spot?: LatLng | null
  /** Called after a note is saved (the box reloads). */
  onAdded?: () => void
  locale?: SiteLocale
  track?: Track
}

/* ── The map: move it, the pin stays in the middle ──────────────────── */

function NotePinMap({ start, line, onSettle }: { start: Spot; line: Spot[]; onSettle: (p: Spot) => void }) {
  const boxRef = useRef<HTMLDivElement>(null)
  const onSettleRef = useRef(onSettle)
  useEffect(() => { onSettleRef.current = onSettle }, [onSettle])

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
      if (line.length >= 2) {
        map.on('load', () => {
          if (!map) return
          map.addSource('note-route', {
            type: 'geojson',
            data: { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: line.map((p) => [p.lng, p.lat]) } },
          })
          map.addLayer({ id: 'note-route-casing', type: 'line', source: 'note-route', layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': '#ffffff', 'line-width': 8 } })
          map.addLayer({ id: 'note-route-line', type: 'line', source: 'note-route', layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': '#2966E5', 'line-width': 5 } })
        })
      }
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
    <div className="relative h-[200px] overflow-hidden rounded-[10px] border-[1.5px] border-[rgba(25,26,46,0.15)] sm:h-[220px]">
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

/** The street and nearest cross street under a point (MassDOT's road records, as streetAt). */
async function roadAt(p: Spot): Promise<{ street: string | null; cross: string | null }> {
  try {
    const res = await fetch('/api/spot/report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ road: { lat: Number(p.lat.toFixed(6)), lng: Number(p.lng.toFixed(6)) } }),
    })
    if (!res.ok) return { street: null, cross: null }
    const data = (await res.json()) as { road?: { street?: unknown; cross?: unknown } | null }
    const str = (v: unknown) => (typeof v === 'string' && v ? v : null)
    return { street: str(data.road?.street), cross: str(data.road?.cross) }
  } catch {
    return { street: null, cross: null }
  }
}

/** The street under the pin, from MassDOT's road records (through /api/spot/report, which saves nothing). */
async function streetAt(p: Spot): Promise<string | null> {
  try {
    const res = await fetch('/api/spot/report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ road: { lat: Number(p.lat.toFixed(6)), lng: Number(p.lng.toFixed(6)) } }),
    })
    if (!res.ok) return null
    const data = (await res.json()) as { road?: { street?: unknown } | null }
    return typeof data.road?.street === 'string' && data.road.street ? data.road.street : null
  } catch {
    return null
  }
}

/* ── The sheet ───────────────────────────────────────────────────────── */

export default function NoteSheet({ onClose, surface, line, unordered = false, spot, onAdded, locale = 'en', track = defaultTrack }: NoteSheetProps) {
  const t = notesT(locale)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const takeRef = useRef<HTMLInputElement>(null)
  const chooseRef = useRef<HTMLInputElement>(null)
  const openedAt = useRef(0)
  const closedBy = useRef('close')
  const pressStartedOnBackdrop = useRef(false)
  const settleTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const askSeq = useRef(0)

  const [usable] = useState<Spot[]>(() => (line ?? []).filter((p) => Number.isFinite(p?.lat) && Number.isFinite(p?.lng)))
  const [start] = useState<Spot>(() => spot ?? (usable.length > 0 ? usable[Math.floor(usable.length / 2)] : BOSTON))
  const [center, setCenter] = useState<Spot>(start)
  const [street, setStreet] = useState<string | null>(null)
  // The next street ahead on the route: "Main Street, toward Salem Street".
  const [toward, setToward] = useState<string | null>(null)
  const [kind, setKindRaw] = useState<NoteSheetKind | null>(null)
  const [detail, setDetail] = useState<string | null>(null)
  const setKind = (k: NoteSheetKind | null) => {
    setKindRaw(k)
    setDetail(null)
  }
  const reportKinds = useReportKinds()
  const [sentTo, setSentTo] = useState<SentTo | null>(null)
  const [copied, setCopied] = useState(false)
  const [copyFailed, setCopyFailed] = useState(false)
  const [bothWays, setBothWays] = useState(false)
  const [note, setNote] = useState('')
  // A town work order the town takes from Green Streets (Shift 01988): filed
  // for them, and an email is how they hear back.
  const [email, setEmail] = useState('')
  const [fileKinds, setFileKinds] = useState<string[] | null>(null)
  const [fileTown, setFileTown] = useState<string | null>(null)
  // Used up the town's daily sends: offer its page instead (gate 6).
  const [limit, setLimit] = useState<TownLimit | null>(null)
  // After Send, focus moves to the title that says what happened.
  const titleRef = useRef<HTMLHeadingElement>(null)
  const [emailChecked, setEmailChecked] = useState(false)
  const [photo, setPhoto] = useState<Photo>({ status: 'none' })
  const [osm, setOsm] = useState(false)
  const [state, setState] = useState<SendState>('idle')
  const [sentWith, setSentWith] = useState<{ words: boolean; photo: boolean; osm: boolean } | null>(null)
  const [canTakePhoto] = useState(() => {
    try { return window.matchMedia('(pointer: coarse)').matches } catch { return false }
  })

  const titleId = `note-sheet-${surface}`
  const onLine = usable.length >= 2 ? nearestOnLine(usable, center) : null
  const heading = !unordered && onLine && onLine.metres <= ON_LINE_M ? onLine.heading : null
  const both = bothWays || heading == null
  const at = onLine && onLine.metres <= ON_LINE_M ? onLine.at : center

  // Opening: the dialog, the event, and the street at the starting spot.
  useEffect(() => {
    openedAt.current = Date.now()
    const d = dialogRef.current
    if (d && !d.open) d.showModal()
    track('note_sheet_opened', { surface, has_line: usable.length >= 2 })
    lookUp(start)
    return () => { if (settleTimer.current) clearTimeout(settleTimer.current) }
    // Once per opening.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // A photo preview is a blob URL: let it go when it's replaced or the sheet goes.
  useEffect(() => {
    if (photo.status !== 'ready') return
    const url = photo.url
    return () => URL.revokeObjectURL(url)
  }, [photo])

  /** Once the pin settles: the street's name, at the line's point when the pin is on it. */
  function lookUp(p: Spot) {
    if (settleTimer.current) clearTimeout(settleTimer.current)
    settleTimer.current = setTimeout(() => {
      const seq = ++askSeq.current
      const near = usable.length >= 2 ? nearestOnLine(usable, p) : null
      const spot = near && near.metres <= ON_LINE_M ? near.at : p
      void streetAt(spot).then((name) => {
        if (seq === askSeq.current) setStreet(name)
        // Which way: the next other street about 250 m ahead on the route.
        const ahead = !unordered && near && near.metres <= ON_LINE_M ? pointAhead(usable, spot, 250) : null
        if (!ahead) {
          if (seq === askSeq.current) setToward(null)
          return
        }
        void roadAt(ahead).then((r) => {
          if (seq !== askSeq.current) return
          const other = (s: string | null) => (s && s !== name ? s : null)
          setToward(other(r.street) ?? other(r.cross))
        })
      })
      // Which choices this town takes from Green Streets right here.
      void Promise.resolve(supabase.rpc('report_spot_destination', { p_lat: spot.lat, p_lng: spot.lng })).then(({ data }) => {
        if (seq !== askSeq.current) return
        const d = data as { file_kinds?: unknown; town?: unknown } | null
        const k = d?.file_kinds
        const kinds = Array.isArray(k) ? k.filter((x): x is string => typeof x === 'string') : []
        const town = typeof d?.town === 'string' ? d.town : null
        setFileTown(town)
        setLimit(null)
        const checkLimit = (ks: string[]) => {
          if (town && ks.length > 0) void fetchTownLimit(spot, town).then((l) => { if (seq === askSeq.current) setLimit(l) })
        }
        // Dev only (?filing_test): the town's real filing choices while it is off.
        if (kinds.length === 0 && town && filingTest()) {
          void devFileKinds(town).then((dk) => {
            if (seq !== askSeq.current) return
            setFileKinds(dk)
            checkLimit(dk)
          })
        } else {
          setFileKinds(kinds)
          checkLimit(kinds)
        }
      }).catch(() => {})
    }, 450)
  }

  const settle = (p: Spot) => {
    setCenter((c) => (Math.abs(c.lat - p.lat) < 1e-7 && Math.abs(c.lng - p.lng) < 1e-7 ? c : p))
    lookUp(p)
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
    dialogRef.current?.close()
  }

  // One handler for every way out (button, Escape, backdrop, Done).
  const onClosed = () => {
    if (state !== 'sent' && state !== 'sending') {
      track('note_sheet_dismissed', {
        surface,
        affordance: closedBy.current,
        kind,
        seconds_on_screen: Math.round((Date.now() - openedAt.current) / 1000),
      })
    }
    onClose()
  }

  const words = note.trim()
  const row = kindRow(reportKinds, kind)
  const osmKind = row ? row.osm : !!kind && OSM_KINDS.has(kind)
  const canOsm = !!kind && osmKind && words.length > 0
  const working = photo.status === 'working'
  const details = detailsOf(reportKinds, kind, (k, d) => hasWords(`notes.detail_${k}_${d}`))
  const needsDetail = details.length > 0 && !detail
  const toTown = forTown(row, detail)
  const fileKey = kind ? (detail ? `${kind}:${detail}` : kind) : ''
  const atLimit = !!limit && !!fileTown && limit.town.toLowerCase() === fileTown.toLowerCase()
  const willFile = toTown && !atLimit && !!kind && !!fileKinds && (fileKinds.includes(fileKey) || fileKinds.includes(kind))
  useEffect(() => { if (state === 'sent') titleRef.current?.focus() }, [state])
  // Before a pick: say up front that street problems go to the town.
  const townFiles = (fileKinds?.length ?? 0) > 0 && !atLimit
  const canSend = !!kind && state !== 'sending' && state !== 'closed' && !working && !needsDetail
  const bikeChoices = sheetChoices(reportKinds, 'bike', (k) => hasWords(`notes.kind_${k}`)) as NoteSheetKind[]
  const choices: NoteSheetKind[] = bikeChoices.length > 0 ? bikeChoices : [...NOTE_KINDS]

  const send = async () => {
    if (!kind || state === 'sending' || working || needsDetail) return
    if (willFile && emailProblem(email)) {
      setEmailChecked(true)
      const field = document.getElementById(`${titleId}-email`)
      field?.focus()
      field?.scrollIntoView({ block: 'center' })
      return
    }
    setState('sending')
    const body = {
      surface,
      kinds: [kind],
      detail: detail ?? null,
      note: words || null,
      heading: both ? null : Math.round(heading ?? 0) % 360,
      both_ways: both,
      osm: canOsm && osm,
      segment: { lat: Number(at.lat.toFixed(6)), lng: Number(at.lng.toFixed(6)), ...(street ? { label: street.slice(0, 120) } : {}) },
      ...(willFile && email.trim() ? { email: email.trim().slice(0, 254) } : {}),
      // Dev only: the server sends it as the test member, a dry run (api/notes/add).
      ...(filingTest() ? { filing_test: filingTest() } : {}),
    }
    const form = new FormData()
    form.append('note', JSON.stringify(body))
    if (photo.status === 'ready') form.append('photo', photo.blob, 'note.jpg')
    try {
      const res = await fetch('/api/notes/add', { method: 'POST', body: form })
      const data = (await res.json().catch(() => null)) as
        { ok?: boolean; id?: unknown; destination?: { town?: unknown; url?: unknown } | null; held?: { owner?: unknown; street?: unknown } | null; filed?: { town?: unknown; combined?: unknown; url?: unknown } | null; pending?: { town?: unknown } | null } | null
      if (res.ok && data?.ok) {
        setSentWith({ words: !!body.note, photo: photo.status === 'ready', osm: body.osm })
        // A town work order: where to send it, or why the town can't fix it.
        const d = data.destination
        const h = data.held
        const owner = h && (h.owner === 'massdot' || h.owner === 'dcr' || h.owner === 'state') ? h.owner : null
        const problem = detail
          ? `${noteKindLabel(enT, kind)}: ${enT(`notes.detail_${kind}_${detail}` as NotesKey)}`
          : noteKindLabel(enT, kind)
        const sentFiled = data.filed && typeof data.filed.town === 'string'
          ? { town: data.filed.town, combined: data.filed.combined === true, url: safeUrl(typeof data.filed.url === 'string' ? data.filed.url : null) }
          : data.pending && typeof data.pending.town === 'string' ? { town: data.pending.town, combined: false, url: null, pending: true } : null
        setSentTo({
          id: typeof data.id === 'string' ? data.id : null,
          town: d && typeof d.town === 'string' ? { town: d.town, url: safeUrl(typeof d.url === 'string' ? d.url : null) } : null,
          held: owner ? { owner, street: typeof h?.street === 'string' ? h.street : null } : null,
          filed: sentFiled,
          // The sheet said "Send to <town>": if it didn't go, say so (gate 2026-12-13).
          promised: willFile,
          limit: readLimit((data as { limit?: unknown }).limit),
          text: [street ? `${problem} near ${street}.` : `${problem}.`, words, `Map: ${mapsLink(at.lat, at.lng)}`].filter(Boolean).join(' '),
        })
        setState('sent')
        onAdded?.()
        // Never the words or the place: what was picked and how.
        track('note_added', {
          surface,
          kind,
          detail,
          both_ways: both,
          has_note: !!body.note,
          has_photo: photo.status === 'ready',
          has_email: !!body.email,
          filed: sentFiled ? (sentFiled.pending ? 'pending' : sentFiled.combined ? 'combined' : 'filed') : 'no',
          osm: body.osm,
          seconds_on_screen: Math.round((Date.now() - openedAt.current) / 1000),
        })
        return
      }
      // The route_notes switch is off for this caller: retrying can't help.
      setState(res.status === 429 ? 'too_many' : (data as { error?: unknown } | null)?.error === 'notes_off' ? 'closed' : 'error')
      track('note_add_failed', { surface, status: res.status })
    } catch {
      setState('error')
      track('note_add_failed', { surface, status: 0 })
    }
  }

  // The town's page opens in a new tab with the words copied. A real link,
  // so no browser blocks it as a pop-up; the copy starts first. The hand-off
  // goes through /api/spot/report, which forwards it as this visitor.
  const openTownPage = () => {
    if (!sentTo) return
    void copyText(sentTo.text).then((ok) => {
      setCopied(ok)
      setCopyFailed(!ok)
    })
    if (sentTo.id) {
      void fetch('/api/spot/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ handoff: sentTo.id }),
        keepalive: true,
      }).catch(() => {})
    }
    track('note_handed_off', { surface, kind, detail, town: sentTo.town?.town ?? null })
  }

  // The stretch by its streets; which side is the My side / Both sides choice.
  const where = street
    ? heading != null && toward ? t('notes.where_toward', { street, place: toward }) : heading != null ? street : t('notes.where_both', { street })
    : heading != null
      ? toward ? t('notes.where_toward', { street: t('notes.this_stretch'), place: toward }) : t('notes.this_stretch')
      : t('notes.where_unknown')

  const tile = (on: boolean) =>
    `min-h-[48px] cursor-pointer rounded-xl border px-3 py-2 text-left text-[0.9375rem] font-semibold leading-tight transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D6A4F] ${
      on ? 'border-[#2D6A4F] bg-[#2D6A4F] text-white' : 'border-[rgba(25,26,46,0.18)] bg-white text-[#191A2E] hover:border-[#2D6A4F]'
    }`
  // Report a spot's second-tap chip (components/spot/ReportSpotSheet.tsx).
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
      onCancel={() => { closedBy.current = 'escape' }}
      onPointerDown={(e) => { pressStartedOnBackdrop.current = e.target === e.currentTarget }}
      onClick={(e) => { if (e.target === e.currentTarget && pressStartedOnBackdrop.current) close('backdrop') }}
      className="m-0 mt-auto max-h-[94vh] w-full max-w-none rounded-t-2xl bg-white p-0 text-[#191A2E] shadow-[0_-8px_32px_rgba(25,26,46,0.18)] backdrop:bg-[rgba(25,26,46,0.55)] sm:m-auto sm:max-w-[480px] sm:rounded-2xl"
    >
      <div className="flex max-h-[94vh] flex-col">
        <div className="flex items-start justify-between gap-3 border-b border-[rgba(25,26,46,0.08)] px-5 pb-3 pt-4">
          <div className="min-w-0">
            <h2 id={titleId} ref={titleRef} tabIndex={-1} className="text-[1.0625rem] font-extrabold leading-snug outline-none">
              {state === 'sent'
                ? sentTo?.filed && !sentTo.filed.combined ? t(sentTo.filed.pending ? 'notes.pending_title' : 'notes.filed_title', { town: sentTo.filed.town }) : t('notes.thanks_title')
                : t('notes.sheet_title')}
            </h2>
            {state !== 'sent' && <p className="mt-0.5 text-[0.9375rem] leading-snug text-[#4A4D68]">{townFiles && fileTown && (!kind || needsDetail || willFile) ? t('notes.sheet_sub_file', { town: fileTown }) : t('notes.sheet_sub')}</p>}
          </div>
          <button
            type="button"
            onClick={() => close('close')}
            aria-label={t('common.close')}
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[rgba(25,26,46,0.15)] text-[#4A4D68] transition-colors hover:bg-[#F4F8EE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D6A4F]"
          >
            <X size={18} weight="bold" aria-hidden />
          </button>
        </div>

        {state === 'sent' && sentWith ? (
          <div className="px-5 pb-2 pt-6" role="status">
            <p className="text-[1rem] leading-snug text-[#191A2E]">{kind === 'map_wrong' ? t('notes.thanks_map') : t('notes.thanks_body')}</p>
            {(sentWith.words || sentWith.photo) && (
              <p className="mt-2 text-[0.9375rem] leading-snug text-[#4A4D68]">{sentWith.photo ? t('notes.thanks_photo') : t('notes.thanks_words')}</p>
            )}
            {sentWith.osm && <p className="mt-2 text-[0.9375rem] leading-snug text-[#4A4D68]">{t('notes.thanks_osm_web')}</p>}
            {sentTo?.filed ? (
              <>
                {sentTo.filed.pending && (
                  <p className="mt-4 text-[1rem] leading-snug text-[#191A2E]">{t('notes.pending_body')}</p>
                )}
                {sentTo.filed.combined && (
                  <p className="mt-4 text-[1rem] leading-snug text-[#191A2E]">{t('notes.filed_combined_body', { town: sentTo.filed.town })}</p>
                )}
                {email.trim() && (
                  <p className="mt-2 text-[1rem] leading-snug text-[#191A2E]">{t('notes.filed_body_email', { town: sentTo.filed.town })}</p>
                )}
                {sentTo.filed.url && (
                  <a href={sentTo.filed.url} target="_blank" rel="noopener noreferrer"
                    className="mt-3 inline-flex min-h-[44px] items-center text-[0.9375rem] font-semibold text-[#2D6A4F] underline underline-offset-[3px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D6A4F]">
                    {t('notes.filed_link', { town: sentTo.filed.town })}
                  </a>
                )}
              </>
            ) : sentTo?.held ? (
              <p className="mt-2 text-[0.9375rem] leading-snug text-[#4A4D68]">
                {t('notes.held_body', {
                  street: sentTo.held.street ?? t('spot_report.this_street'),
                  owner: t(`spot_report.owner_${sentTo.held.owner}`),
                  town: sentTo.town?.town ?? t('spot_report.the_town'),
                })}
              </p>
            ) : sentTo?.town?.url ? (
              <>
                <p className="mt-4 text-[1rem] leading-snug text-[#191A2E]">{sentTo.limit
                  ? t('notes.limit_body', { town: sentTo.town.town, cap: String(sentTo.limit.cap) })
                  : t(sentTo.promised ? 'notes.not_filed' : 'notes.thanks_town_body', { town: sentTo.town.town })}</p>
                <a
                  href={sentTo.town.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={openTownPage}
                  className={`${primary} mt-3 flex items-center justify-center px-4 text-center`}
                >
                  {t('spot_report.open_town', { town: sentTo.town.town })}
                </a>
                <p className="mt-2 text-center text-[0.875rem] leading-snug text-[#4A4D68]">
                  {copied ? t('spot_report.copied_done') : t('spot_report.copied_note', { town: sentTo.town.town })}
                </p>
                {copyFailed && (
                  <textarea
                    readOnly
                    value={sentTo.text}
                    rows={3}
                    onFocus={(e) => e.currentTarget.select()}
                    aria-label={t('spot_report.copied_label')}
                    className="mt-2 block w-full resize-none rounded-[10px] border-[1.5px] border-[rgba(25,26,46,0.15)] bg-white px-3 py-2.5 text-[0.9375rem] text-[#191A2E]"
                  />
                )}
              </>
            ) : null}
            <div className="pt-5" style={{ paddingBottom: 'max(14px, env(safe-area-inset-bottom))' }}>
              <button
                type="button"
                onClick={() => close('done')}
                className="min-h-[48px] w-full cursor-pointer rounded-full border border-[rgba(25,26,46,0.18)] bg-white text-[1rem] font-bold text-[#191A2E] transition-colors hover:border-[#2D6A4F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D6A4F]"
              >
                {t('common.done')}
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4">
              {/* Where: the route under the pin */}
              <NotePinMap start={start} line={usable} onSettle={settle} />
              {/* The stretch on its own line; which side below it, wrapping on a phone (gate 6). */}
              <div className="mt-2">
                <p className="text-[0.9375rem] font-semibold leading-snug text-[#191A2E]" aria-live="polite">{where}</p>
                {heading != null && (
                  <div role="radiogroup" aria-labelledby={`${titleId}-side`} className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1.5">
                    <span id={`${titleId}-side`} className="w-full text-[0.875rem] font-semibold text-[#4A4D68] min-[420px]:w-auto">{t(street ? 'notes.which_side' : 'notes.which_side_path')}</span>
                    {([false, true] as const).map((b) => (
                      <button
                        key={String(b)}
                        type="button"
                        role="radio"
                        aria-checked={bothWays === b}
                        onClick={() => setBothWays(b)}
                        className={`min-h-[44px] cursor-pointer rounded-full border px-3.5 text-[0.875rem] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D6A4F] ${
                          bothWays === b ? 'border-[#2D6A4F] bg-[#2D6A4F] text-white' : 'border-[rgba(25,26,46,0.25)] bg-white text-[#191A2E] hover:border-[#2D6A4F]'
                        }`}
                      >
                        {t(b ? 'notes.both_ways' : 'notes.my_side')}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* What it was like (one tap) */}
              <fieldset className="m-0 mt-5 border-0 p-0">
                <legend className="mb-2 text-[0.9375rem] font-bold">{t('notes.what_like')}</legend>
                {kind ? (
                  // Picked: the choice stays in view with a way back, and the
                  // second tap sits right under it (Report a spot's pattern).
                  <div className="flex min-h-[48px] items-center gap-2 rounded-2xl bg-[#2D6A4F] pl-4 pr-1 text-white">
                    <Check size={18} weight="bold" aria-hidden />
                    <span className="flex-1 text-[0.9375rem] font-semibold">{noteKindLabel(t, kind)}</span>
                    <button
                      type="button"
                      onClick={() => setKind(null)}
                      aria-label={t('spot_report.change_label')}
                      className="min-h-[44px] cursor-pointer rounded-full px-3 text-[0.9375rem] font-semibold underline underline-offset-[3px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      {t('spot_report.change')}
                    </button>
                  </div>
                ) : (<>
                <div role="radiogroup" aria-label={t('notes.what_like')} className="grid grid-cols-2 gap-2">
                  {choices.map((k) => (
                    <button key={k} type="button" role="radio" aria-checked={kind === k} onClick={() => setKind(kind === k ? null : k)} className={tile(kind === k)}>
                      {noteKindLabel(t, k)}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  role="radio"
                  aria-checked={kind === 'map_wrong'}
                  onClick={() => setKind(kind === 'map_wrong' ? null : 'map_wrong')}
                  className={`mt-2 inline-flex min-h-[44px] cursor-pointer items-center rounded-full border border-dashed px-3.5 text-[0.9375rem] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D6A4F] ${
                    kind === 'map_wrong' ? 'border-[#2D6A4F] bg-[#2D6A4F] text-white' : 'border-[rgba(25,26,46,0.35)] bg-white text-[#2F3150] hover:border-[#2D6A4F]'
                  }`}
                >
                  {noteKindLabel(t, 'map_wrong')}
                </button>
                </>)}
              </fieldset>

              {/* The second tap, where it decides who fixes it and how long it lasts */}
              {kind && details.length > 0 && (
                <div className="mt-4">
                  <p id={`${titleId}-which`} className="mb-2 text-[0.9375rem] font-bold">{t('spot_report.which_one')}</p>
                  <div role="radiogroup" aria-labelledby={`${titleId}-which`} className="flex flex-wrap gap-2">
                    {details.map((d) => (
                      <button key={d} type="button" role="radio" aria-checked={detail === d} onClick={() => setDetail(detail === d ? null : d)} className={chip(detail === d)}>
                        {t(`notes.detail_${kind}_${d}` as NotesKey)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {kind && (
                <>
                  {/* Words (optional) */}
                  <label className="mt-5 block text-[0.9375rem] font-bold" htmlFor={`${titleId}-note`}>
                    {t('notes.say_more')} <span className="font-normal text-[#4A4D68]">{t('notes.optional')}</span>
                  </label>
                  <textarea
                    id={`${titleId}-note`}
                    value={note}
                    onChange={(e) => setNote(Array.from(e.target.value).slice(0, NOTE_MAX).join(''))}
                    rows={3}
                    placeholder={t(kind === 'map_wrong' ? 'notes.placeholder_map' : kind && detail && `notes.placeholder_${kind}_${detail}` in notesStrings.en ? (`notes.placeholder_${kind}_${detail}` as NotesKey) : kind && `notes.placeholder_${kind}` in notesStrings.en ? (`notes.placeholder_${kind}` as NotesKey) : 'notes.placeholder')}
                    aria-describedby={`${titleId}-count`}
                    className="mt-1.5 block w-full resize-none rounded-[10px] border-[1.5px] border-[rgba(25,26,46,0.15)] bg-white px-3 py-2.5 text-[1rem] text-[#191A2E] outline-none placeholder:text-[#6B6E85] focus:border-[#2D6A4F]"
                  />
                  <p id={`${titleId}-count`} className="mt-1 text-right text-[0.875rem] tabular-nums text-[#4A4D68]">
                    {t('route_report.left', { count: NOTE_MAX - Array.from(note).length })}
                  </p>

                  {/* One photo (optional) */}
                  <input ref={takeRef} type="file" accept="image/*" capture="environment" className="hidden"
                    onChange={(e) => { void pickPhoto(e.target.files?.[0]); e.target.value = '' }} />
                  <input ref={chooseRef} type="file" accept="image/*" className="hidden"
                    onChange={(e) => { void pickPhoto(e.target.files?.[0]); e.target.value = '' }} />
                  <div className="mt-3">
                    {photo.status === 'ready' ? (
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={photo.url} alt="" className="h-16 w-20 shrink-0 rounded-lg object-cover" />
                        <p className="min-w-0 flex-1 text-[0.9375rem] leading-snug text-[#2F3150]">{t('notes.photo_added')}</p>
                        <button type="button" onClick={() => setPhoto({ status: 'none' })}
                          className="min-h-[44px] shrink-0 cursor-pointer px-2 text-[0.9375rem] font-semibold text-[#4A4D68] underline underline-offset-[3px] hover:text-[#191A2E]">
                          {t('spot_report.photo_remove')}
                        </button>
                      </div>
                    ) : photo.status === 'working' ? (
                      <p className="text-[0.9375rem] text-[#4A4D68]" role="status">{t('spot_report.photo_uploading')}</p>
                    ) : (
                      <div>
                        <div className="flex flex-wrap gap-2">
                          {/* A computer has no camera to choose: only the files. */}
                          {canTakePhoto && (
                            <button type="button" onClick={() => takeRef.current?.click()} className={quietButton}>
                              <Camera size={18} aria-hidden /> {t('spot_report.photo_take')}
                            </button>
                          )}
                          <button type="button" onClick={() => chooseRef.current?.click()} className={quietButton}>
                            <ImageIcon size={18} aria-hidden /> {t('spot_report.photo_choose')}
                          </button>
                        </div>
                        <p className="mt-1.5 text-[0.875rem] leading-snug text-[#4A4D68]">{willFile && fileTown ? t('notes.photo_hint_filed', { town: fileTown }) : t('notes.photo_hint')}</p>
                        {photo.status === 'failed' && (
                          <p role="alert" className="mt-1 text-[0.9375rem] text-[#9B2C2C]">{t('spot_report.photo_failed')}</p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Email (optional), last before Send: how they hear back once it's filed */}
                  {willFile && (
                    <EmailField
                      id={`${titleId}-email`}
                      value={email}
                      onChange={setEmail}
                      checked={emailChecked}
                      onBlur={() => setEmailChecked(true)}
                      label={t('notes.email_label')}
                      optional={t('notes.optional')}
                      hint={fileTown ? t('notes.email_hint', { town: fileTown }) : t('notes.email_hint_any')}
                      error={t('notes.email_bad')}
                    />
                  )}

                  {/* A map fact can also go to OpenStreetMap, in their words */}
                  {osmKind && (
                    <label className={`mt-4 flex min-h-[44px] items-center gap-3 text-[0.9375rem] leading-snug ${canOsm ? 'cursor-pointer text-[#191A2E]' : 'text-[#4A4D68]'}`}>
                      <input
                        type="checkbox"
                        checked={canOsm && osm}
                        disabled={!canOsm}
                        onChange={(e) => setOsm(e.target.checked)}
                        className="h-5 w-5 shrink-0 cursor-pointer accent-[#2D6A4F] disabled:cursor-not-allowed"
                      />
                      {canOsm ? t('notes.osm_box') : t('notes.osm_box_needs_words')}
                    </label>
                  )}
                </>
              )}
            </div>

            <div className="border-t border-[rgba(25,26,46,0.08)] px-5 pt-3" style={{ paddingBottom: 'max(14px, env(safe-area-inset-bottom))' }}>
              {state === 'error' || state === 'too_many' || state === 'closed' ? (
                <p role="alert" className="mb-2 text-[0.9375rem] text-[#9B2C2C]">
                  {state === 'too_many' ? t('route_report.too_many') : state === 'closed' ? t('notes.closed') : t('route_report.failed')}
                </p>
              ) : (
                <p className="mb-2 text-[0.9375rem] leading-snug text-[#4A4D68]">{kind === 'map_wrong' ? t('notes.next_map')
                  // Nothing promised until the pick is complete (gate 6).
                  : !kind || needsDetail ? t('notes.next')
                  : willFile && fileTown ? t('notes.next_file', { town: fileTown })
                  : toTown && atLimit && fileTown ? t('notes.next_limit', { town: fileTown, cap: String(limit?.cap ?? '') })
                  : toTown ? t('notes.next_town', { town: fileTown ?? t('spot_report.the_town') })
                  : t('notes.next')}</p>
              )}
              <button type="button" onClick={() => void send()} disabled={!canSend} className={primary}>
                {state === 'sending' || working ? (
                  <span role="status" aria-label={t('notes.send')} className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-[rgba(25,26,46,0.2)] border-t-[#191A2E] align-middle" />
                ) : !kind ? t('notes.send_pick_first') : needsDetail ? t('spot_report.send_pick_detail') : willFile && fileTown ? t('notes.send_file', { town: fileTown }) : toTown && fileTown && kind !== 'map_wrong' ? t('notes.send_tell', { town: fileTown }) : t('notes.send')}
              </button>
            </div>
          </>
        )}
      </div>
    </dialog>
  )
}
