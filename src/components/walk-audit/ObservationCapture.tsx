'use client'

import posthog from 'posthog-js'
import { useEffect, useRef, useState } from 'react'
import { supabase } from '@/lib/supabase'
import {
  ArrowClockwise, Camera, CheckCircle, Microphone, Smiley, SmileyMeh,
  SmileyNervous, SmileySad, SmileyXEyes, ThumbsUp, Warning, X,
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

const CATEGORIES = [
  { value: 'crossing', label: 'Crossing' },
  { value: 'sidewalk', label: 'Sidewalk' },
  { value: 'traffic', label: 'Traffic' },
  { value: 'biking', label: 'Biking' },
  { value: 'feels_unsafe', label: 'Feels unsafe' },
  { value: 'other', label: 'Other' },
]

// A problem a town fixes from a work order (Report a spot kinds, Shift 01979).
// The organizer sends these to the town in one step from the results page.
const REPAIRS = [
  { kind: 'sidewalk_broken', label: 'Broken sidewalk' },
  { kind: 'sidewalk_blocked', label: 'Blocked sidewalk' },
  { kind: 'curb_ramp', label: 'Curb ramp' },
  { kind: 'crosswalk_faded', label: 'Faded crosswalk' },
  { kind: 'walk_signal', label: 'Walk signal broken' },
  { kind: 'dark_at_night', label: 'Streetlight out' },
  { kind: 'snow_ice', label: 'Snow or ice' },
]

const SEVERITY_ICONS = [Smiley, SmileyMeh, SmileyNervous, SmileySad, SmileyXEyes]

interface Props {
  token: string
  auditId: string
  observer: string
  routeCoordinates: [number, number][]
  fallbackCenter: { lat: number; lng: number } | null
  onSaved: (obs: AuditObservation) => void
  onClose: () => void
}

export default function ObservationCapture({
  token, auditId, observer, routeCoordinates, fallbackCenter, onSaved, onClose,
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
  const [category, setCategory] = useState<string | null>(null)
  const [repair, setRepair] = useState<string | null>(null)
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const sheetRef = useRef<HTMLDivElement>(null)
  // Anything entered that a stray tap would throw away.
  const dirty = photo.status !== 'none' || valence !== null || note.trim() !== '' || category !== null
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
            <span className="text-[15px] text-[#374151]">A photo helps the city find it. You can skip it</span>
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

        {/* Valence */}
        <div className="mb-3 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Works well or a problem">
          <button
            role="radio"
            aria-checked={valence === 'good'}
            onClick={() => { setValence('good'); setError(null) }}
            className={`flex min-h-[52px] items-center justify-center gap-2 rounded-xl border-2 text-[16px] font-bold transition ${
              valence === 'good'
                ? 'border-[#3D5407] bg-[#BAF14D] text-[#191A2E]'
                : 'border-gray-400 bg-white text-[#374151]'
            }`}
          >
            <ThumbsUp size={18} weight={valence === 'good' ? 'fill' : 'regular'} /> Works well
          </button>
          <button
            role="radio"
            aria-checked={valence === 'problem'}
            onClick={() => { setValence('problem'); setError(null) }}
            className={`flex min-h-[52px] items-center justify-center gap-2 rounded-xl border-2 text-[16px] font-bold transition ${
              valence === 'problem'
                ? 'border-[#92400E] bg-[#B45309] text-white'
                : 'border-gray-400 bg-white text-[#374151]'
            }`}
          >
            <Warning size={18} weight={valence === 'problem' ? 'fill' : 'regular'} /> Problem
          </button>
        </div>

        {/* Repair (problems only): what the town fixes */}
        {valence === 'problem' && (
          <div className="mb-3">
            <p id="spot-repair" className="mb-1.5 text-[15px] font-semibold text-[#191A2E]">Needs a repair? (optional)</p>
            <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-labelledby="spot-repair">
              {REPAIRS.map((r) => (
                <button
                  key={r.kind}
                  role="radio"
                  onClick={() => setRepair(repair === r.kind ? null : r.kind)}
                  aria-checked={repair === r.kind}
                  className={`min-h-[44px] rounded-lg border px-3 text-[15px] transition ${
                    repair === r.kind
                      ? 'border-[#B45309] bg-[#B45309]/15 font-semibold text-[#92400E]'
                      : 'border-gray-400 bg-white text-[#374151]'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Severity (problems only) */}
        {valence === 'problem' && (
          <div className="mb-3">
            <p id="spot-severity" className="mb-1.5 text-[15px] font-semibold text-[#191A2E]">How bad? (optional)</p>
            <div className="flex gap-1.5" role="radiogroup" aria-labelledby="spot-severity">
              {SEVERITY_ICONS.map((Icon, i) => {
                const level = i + 1
                return (
                  <button
                    key={level}
                    role="radio"
                    aria-checked={severity === level}
                    onClick={() => setSeverity(severity === level ? null : level)}
                    aria-label={level === 1 ? '1 of 5, minor' : level === 5 ? '5 of 5, impassable' : `${level} of 5`}
                    className={`flex h-11 flex-1 items-center justify-center rounded-lg border transition ${
                      severity === level
                        ? 'border-[#B45309] bg-[#B45309]/15 text-[#92400E]'
                        : 'border-gray-400 bg-white text-[#4B5563]'
                    }`}
                  >
                    <Icon size={22} weight={severity === level ? 'fill' : 'regular'} />
                  </button>
                )
              })}
            </div>
            <div className="mt-0.5 flex justify-between text-[14px] text-[#374151]" aria-hidden="true">
              <span>Minor</span><span>Impassable</span>
            </div>
          </div>
        )}

        {/* Category */}
        <div className="mb-3">
          <p id="spot-kind" className="mb-1.5 text-[15px] font-semibold text-[#191A2E]">What kind of spot? (optional)</p>
          <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-labelledby="spot-kind">
            {CATEGORIES.map((c) => (
              <button
                key={c.value}
                role="radio"
                aria-checked={category === c.value}
                onClick={() => setCategory(category === c.value ? null : c.value)}
                className={`min-h-[44px] rounded-lg border px-3 text-[15px] transition ${
                  category === c.value
                    ? 'border-[#2966E5] bg-[#2966E5]/10 font-semibold text-[#1D4FC4]'
                    : 'border-gray-400 bg-white text-[#374151]'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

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
              Where: {pos ? 'tap the map if the pin is off' : 'tap the map to place the pin'}
            </p>
            <VolunteerRouteMap
              routeCoordinates={routeCoordinates}
              center={pos}
              pins={pos ? [{ lat: pos.lat, lng: pos.lng, note: '', category: null }] : []}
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
