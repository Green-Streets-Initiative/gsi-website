'use client'

import posthog from 'posthog-js'
import { useEffect, useRef, useState } from 'react'
import { supabase } from '@/lib/supabase'
import {
  ArrowClockwise, Camera, CheckCircle, Microphone, ThumbsUp, Warning, X,
} from '@phosphor-icons/react'
import VolunteerRouteMap from '@/components/volunteer-route/VolunteerRouteMap'
import PhotoLightbox from '@/components/walk-audit/PhotoLightbox'
import { useDictation } from '@/components/walk-audit/useDictation'
import { shrinkPhoto } from '@/components/walk-audit/shrinkPhoto'
import { useDialog } from '@/components/walk-audit/useDialog'

export interface AuditObservation {
  id: string
  lat: number
  lng: number
  valence: 'good' | 'problem'
  category: string | null
  severity: number | null
  note: string | null
  photo: { url: string; path?: string } | null
  observer_name: string | null
  created_at: string
}

// One list of what a spot is (Impeccable F7). A problem kind that a town
// fixes from a work order carries its Report a spot kind (Shift 01979), so
// the organizer can send it to the town from the results page.
const PROBLEM_KINDS: { id: string; label: string; category: string; repair?: string }[] = [
  { id: 'sidewalk_broken', label: 'Broken sidewalk', category: 'sidewalk', repair: 'sidewalk_broken' },
  { id: 'sidewalk_blocked', label: 'Blocked sidewalk', category: 'sidewalk', repair: 'sidewalk_blocked' },
  { id: 'curb_ramp', label: 'No curb ramp', category: 'sidewalk', repair: 'curb_ramp' },
  { id: 'crosswalk_faded', label: 'Faded crosswalk', category: 'crossing', repair: 'crosswalk_faded' },
  { id: 'walk_signal', label: 'Walk signal', category: 'crossing', repair: 'walk_signal' },
  { id: 'crossing', label: 'Hard to cross', category: 'crossing' },
  { id: 'traffic', label: 'Traffic', category: 'traffic' },
  { id: 'dark_at_night', label: 'Too dark', category: 'feels_unsafe', repair: 'dark_at_night' },
  { id: 'snow_ice', label: 'Snow or ice', category: 'sidewalk', repair: 'snow_ice' },
  { id: 'biking', label: 'Biking', category: 'biking' },
  { id: 'other', label: 'Something else', category: 'other' },
]
const GOOD_KINDS: { id: string; label: string; category: string }[] = [
  { id: 'sidewalk', label: 'Sidewalk', category: 'sidewalk' },
  { id: 'crossing', label: 'Crossing', category: 'crossing' },
  { id: 'traffic', label: 'Calm street', category: 'traffic' },
  { id: 'biking', label: 'Biking', category: 'biking' },
  { id: 'other', label: 'Something else', category: 'other' },
]
const SEVERITIES = [
  { level: 2, label: 'Annoying' },
  { level: 3, label: 'Hard to get past' },
  { level: 5, label: 'Blocked' },
]

interface Props {
  token: string
  auditId: string
  observer: string
  routeCoordinates: [number, number][]
  fallbackCenter: { lat: number; lng: number } | null
  /** Names the fallback spot when there's no GPS, e.g. "Stop 2: Mid-route crossing". */
  fallbackLabel?: string | null
  onSaved: (obs: AuditObservation) => void
  onClose: () => void
}

export default function ObservationCapture({
  token, auditId, observer, routeCoordinates, fallbackCenter, fallbackLabel, onSaved, onClose,
}: Props) {
  const [pos, setPos] = useState<{ lat: number; lng: number } | null>(null)
  const [located, setLocated] = useState(false)
  const [photo, setPhoto] = useState<{
    status: 'none' | 'uploading' | 'done' | 'failed'
    file?: File
    previewUrl?: string
    path?: string
    url?: string
  }>({ status: 'none' })
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null)
  const [valence, setValence] = useState<'good' | 'problem' | null>(null)
  const [severity, setSeverity] = useState<number | null>(null)
  const [kind, setKind] = useState<string | null>(null)
  const savingRef = useRef(false)
  const [usedFallback, setUsedFallback] = useState(false)
  const picked = (valence === 'problem' ? PROBLEM_KINDS : GOOD_KINDS).find((k) => k.id === kind) as
    | { id: string; label: string; category: string; repair?: string } | undefined
  const category = picked?.category ?? null
  const repair = valence === 'problem' ? picked?.repair ?? null : null
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const sheetRef = useRef<HTMLDivElement>(null)
  // Anything entered that a stray tap would throw away.
  const dirty = photo.status !== 'none' || valence !== null || note.trim() !== '' || kind !== null
  const [confirmClose, setConfirmClose] = useState(false)
  function requestClose() {
    if (dirty && !saving) setConfirmClose(true)
    else onClose()
  }
  useDialog(sheetRef, lightboxSrc ? null : requestClose)

  const dictation = useDictation((transcript) => {
    setNote((prev) => (prev ? `${prev} ${transcript}` : transcript))
  })

  useEffect(() => {
    if (!('geolocation' in navigator)) {
      setPos(fallbackCenter)
      setUsedFallback(true)
      setLocated(true)
      return
    }
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setPos({ lat: p.coords.latitude, lng: p.coords.longitude })
        setLocated(true)
      },
      () => {
        setPos(fallbackCenter)
        setUsedFallback(true)
        setLocated(true)
      },
      { enableHighAccuracy: true, timeout: 6000, maximumAge: 15000 },
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function uploadPhoto(original: File) {
    const previewUrl = URL.createObjectURL(original)
    setPhoto({ status: 'uploading', file: original, previewUrl })
    const file = await shrinkPhoto(original)
    const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
    const path = `${auditId}/${Date.now()}-${cleanName}`
    const { error: upErr } = await supabase.storage
      .from('walk-audit-photos')
      .upload(path, file, { contentType: file.type })
    if (upErr) {
      setPhoto((prev) => ({ ...prev, status: 'failed' }))
      return
    }
    const { data } = supabase.storage.from('walk-audit-photos').getPublicUrl(path)
    setPhoto((prev) => ({ ...prev, status: 'done', path, url: data.publicUrl }))
  }

  async function handleSave() {
    if (savingRef.current) return
    if (!valence) {
      setError('Is this a problem, or something that works well? One tap.')
      return
    }
    if (!pos) {
      setError("We couldn't get a location. Tap the map to place this observation.")
      return
    }
    if (photo.status === 'uploading') {
      setError('The photo is still uploading. One moment.')
      return
    }
    savingRef.current = true
    setSaving(true)
    setError(null)
    try {
      const args = {
        p_token: token,
        p_observer: observer,
        p_lat: pos.lat,
        p_lng: pos.lng,
        p_valence: valence,
        p_category: category,
        p_severity: valence === 'problem' ? severity : null,
        p_note: note,
        p_photo: photo.status === 'done' ? { url: photo.url, path: photo.path } : null,
      }
      const kind = valence === 'problem' ? repair : null
      let { data, error: rpcErr } = kind
        ? await supabase.rpc('submit_walk_audit_observation', { ...args, p_report_kind: kind, p_report_detail: null })
        : await supabase.rpc('submit_walk_audit_observation', args)
      // An older database without the repair tap: save the spot anyway.
      if (rpcErr && kind && /function|PGRST202/i.test(`${rpcErr.code ?? ''} ${rpcErr.message}`)) {
        ;({ data, error: rpcErr } = await supabase.rpc('submit_walk_audit_observation', args))
      }
      if (rpcErr) throw rpcErr
      if (!data) {
        setError('This walk link is no longer active. Check with your organizer.')
        return
      }
      try { posthog.capture('walk_audit_spot_saved', { valence, has_photo: photo.status === 'done', category }) } catch { /* analytics never blocks */ }
      onSaved(data as AuditObservation)
      onClose()
    } catch (err) {
      console.error(err)
      setError("That didn't send. Check your signal and try again. Your photo and note are still here.")
    } finally {
      savingRef.current = false
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-30 flex items-end justify-center bg-black/40" onClick={requestClose}>
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="spot-sheet-title"
        className="max-h-[92vh] w-full max-w-[600px] overflow-y-auto overscroll-contain rounded-t-2xl bg-[#F4F8EE] p-4 pb-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 id="spot-sheet-title" className="text-[18px] font-bold text-[#191A2E]">Photo of this spot</h2>
          <button onClick={requestClose} aria-label="Close" className="-mr-2 flex h-11 w-11 items-center justify-center rounded-lg text-[#4B5563] hover:text-[#191A2E]">
            <X size={20} weight="bold" />
          </button>
        </div>
        {confirmClose && (
          <div role="alertdialog" aria-labelledby="spot-discard-q" className="mb-3 rounded-xl border border-[#B45309] bg-[#FFF7ED] p-3">
            <p id="spot-discard-q" className="text-[15px] font-semibold text-[#7C2D12]">Close without saving this spot?</p>
            <div className="mt-2 flex gap-2">
              <button onClick={() => setConfirmClose(false)} autoFocus className="min-h-[44px] flex-1 rounded-lg bg-[#2966E5] text-[15px] font-bold text-white">Keep it</button>
              <button onClick={onClose} className="min-h-[44px] flex-1 rounded-lg border border-gray-400 bg-white text-[15px] font-semibold text-[#191A2E]">Close it</button>
            </div>
          </div>
        )}

        {/* Photo */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) void uploadPhoto(f)
            e.target.value = ''
          }}
        />
        {photo.status === 'none' ? (
          <button
            onClick={() => fileInputRef.current?.click()}
            className="mb-3 flex w-full flex-col items-center gap-1.5 rounded-xl border-2 border-dashed border-[#2966E5]/40 bg-white py-6 text-[#2966E5]"
          >
            <Camera size={28} weight="regular" />
            <span className="text-[16px] font-bold">Take a photo</span>
            <span className="text-[15px] text-[#374151]">A photo helps the city find it. You can skip it.</span>
          </button>
        ) : (
          <div className="mb-3 flex items-center gap-3 rounded-xl bg-white p-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <button
              type="button"
              aria-label="See the photo larger"
              onClick={() => {
                const src = photo.url ?? photo.previewUrl
                if (src) setLightboxSrc(src)
              }}
              className="shrink-0"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.url ?? photo.previewUrl}
                alt=""
                className={`h-20 w-24 rounded-lg object-cover ${photo.status !== 'done' ? 'opacity-50 motion-safe:animate-pulse' : ''}`}
              />
            </button>
            <div role="status" className="min-w-0 flex-1 text-[15px] text-[#374151]">
              {photo.status === 'uploading' && 'Uploading…'}
              {photo.status === 'done' && (
                <span className="inline-flex items-center gap-1 text-[#1F6B45]">
                  <CheckCircle size={16} weight="bold" /> Photo saved
                </span>
              )}
              {photo.status === 'failed' && (
                <button
                  onClick={() => photo.file && uploadPhoto(photo.file)}
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-md bg-red-50 px-3 font-semibold text-red-700"
                >
                  <ArrowClockwise size={16} weight="bold" /> Didn&apos;t upload. Try again
                </button>
              )}
            </div>
            <button
              onClick={() => setPhoto({ status: 'none' })}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-[#4B5563] hover:text-red-700"
              aria-label="Remove photo"
            >
              <X size={18} weight="bold" />
            </button>
          </div>
        )}

        {/* Works well or a problem */}
        <div className="mb-3 grid grid-cols-2 gap-2" role="group" aria-label="Works well or a problem">
          <button
            type="button"
            aria-pressed={valence === 'good'}
            onClick={() => { setValence('good'); setKind(null); setSeverity(null); setError(null) }}
            className={`flex min-h-[52px] items-center justify-center gap-2 rounded-xl border-2 text-[16px] font-bold transition ${
              valence === 'good'
                ? 'border-[#3D5407] bg-[#BAF14D] text-[#191A2E]'
                : 'border-gray-400 bg-white text-[#374151]'
            }`}
          >
            <ThumbsUp size={18} weight={valence === 'good' ? 'fill' : 'regular'} /> Works well
          </button>
          <button
            type="button"
            aria-pressed={valence === 'problem'}
            onClick={() => { setValence('problem'); setKind(null); setError(null) }}
            className={`flex min-h-[52px] items-center justify-center gap-2 rounded-xl border-2 text-[16px] font-bold transition ${
              valence === 'problem'
                ? 'border-[#92400E] bg-[#B45309] text-white'
                : 'border-gray-400 bg-white text-[#374151]'
            }`}
          >
            <Warning size={18} weight={valence === 'problem' ? 'fill' : 'regular'} /> Problem
          </button>
        </div>

        {/* One set of kinds (Impeccable F7): a repair kind also sets the spot's category */}
        {valence && (
          <div className="mb-3">
            <p id="spot-kind" className="mb-1.5 text-[15px] font-semibold text-[#191A2E]">
              {valence === 'problem' ? 'What is it? (optional)' : 'What works? (optional)'}
            </p>
            <div className="flex flex-wrap gap-1.5" role="group" aria-labelledby="spot-kind">
              {(valence === 'problem' ? PROBLEM_KINDS : GOOD_KINDS).map((k) => (
                <button
                  key={k.id}
                  type="button"
                  aria-pressed={kind === k.id}
                  onClick={() => setKind(kind === k.id ? null : k.id)}
                  className={`min-h-[44px] rounded-lg border px-3 text-[15px] transition ${
                    kind === k.id
                      ? 'border-[#2966E5] bg-[#2966E5]/10 font-semibold text-[#1D4FC4]'
                      : 'border-gray-400 bg-white text-[#374151]'
                  }`}
                >
                  {k.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* How bad: three words instead of five faces (F8), shown with Problem so nothing below moves later */}
        {valence === 'problem' && (
          <div className="mb-3">
            <p id="spot-severity" className="mb-1.5 text-[15px] font-semibold text-[#191A2E]">How bad? (optional)</p>
            <div className="grid grid-cols-3 gap-1.5" role="group" aria-labelledby="spot-severity">
              {SEVERITIES.map((sv) => (
                <button
                  key={sv.level}
                  type="button"
                  aria-pressed={severity === sv.level}
                  onClick={() => setSeverity(severity === sv.level ? null : sv.level)}
                  className={`min-h-[48px] rounded-lg border px-2 text-[15px] leading-tight transition ${
                    severity === sv.level
                      ? 'border-[#92400E] bg-[#B45309] font-semibold text-white'
                      : 'border-gray-400 bg-white text-[#374151]'
                  }`}
                >
                  {sv.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Note with mic button */}
        <div className="relative mb-3">
          <label htmlFor="spot-note" className="mb-1.5 block text-[15px] font-semibold text-[#191A2E]">What do you see? (optional)</label>
          <textarea
            id="spot-note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={2}
            className="w-full rounded-lg border border-gray-500 bg-white px-3 py-2 pr-14 text-[16px] focus:border-[#2966E5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2966E5]/40"
          />
          {dictation.supported && (
            <button
              onClick={dictation.toggle}
              aria-label={dictation.listening ? 'Stop dictating' : 'Dictate your observation'}
              type="button"
              className={`absolute bottom-2.5 right-1.5 flex h-10 w-10 items-center justify-center rounded-full transition ${
                dictation.listening
                  ? 'motion-safe:animate-pulse bg-red-700 text-white'
                  : 'bg-gray-100 text-[#4B5563] hover:bg-[#2966E5]/10 hover:text-[#2966E5]'
              }`}
            >
              <Microphone size={18} weight={dictation.listening ? 'fill' : 'regular'} />
            </button>
          )}
        </div>

        {/* Location */}
        {located && (pos || routeCoordinates.length >= 2) && (
          <div className="mb-3">
            <p className="mb-1.5 text-[15px] font-semibold text-[#191A2E]">
              {usedFallback && fallbackLabel && pos
                ? <>Pinned at {fallbackLabel}. Tap the map to move it.</>
                : <>Where: {pos ? 'tap the map if the pin is off' : 'tap the map to place the pin'}</>}
            </p>
            <VolunteerRouteMap
              routeCoordinates={routeCoordinates}
              center={pos}
              pins={pos ? [{ lat: pos.lat, lng: pos.lng, note: '', category: null, unnumbered: true }] : []}
              onMapClick={(lat, lng) => setPos({ lat, lng })}
              heightClass="h-40"
            />
          </div>
        )}

        {error && (
          <div role="alert" className="mb-3 rounded-xl border border-red-200 bg-red-50 p-3">
            <p className="text-[15px] font-medium text-red-700">{error}</p>
          </div>
        )}

        <button
          onClick={handleSave}
          disabled={saving}
          className="min-h-[52px] w-full rounded-xl bg-[#2966E5] text-[16px] font-bold text-white disabled:opacity-50"
        >
          {saving ? 'Saving…' : 'Save and keep walking'}
        </button>
      </div>

      {lightboxSrc && (
        <PhotoLightbox src={lightboxSrc} onClose={() => setLightboxSrc(null)} />
      )}
    </div>
  )
}
