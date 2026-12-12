'use client'

/**
 * gogreenstreets.org/data: walk audits, sidewalk reports and path conditions
 * for the groups Keith approves (WalkMassachusetts, town bike/ped
 * committees). Sign in with an email link (no new accounts here:
 * shouldCreateUser is off; approval creates the sign-in). Shift 01980.
 *
 * Never shown or exported: walker names, emails, anyone's notes. Walk audit
 * photos show here to signed-in partners and never go in a download.
 */

import { Suspense, useEffect, useMemo, useState, type FormEvent } from 'react'
import { useSearchParams } from 'next/navigation'
import type { Session } from '@supabase/supabase-js'
import { DownloadSimple, MapPin, PersonSimpleWalk, Snowflake, Wrench } from '@phosphor-icons/react'
import posthog from 'posthog-js'
import { supabase } from '@/lib/supabase'
import { toCsv } from '@/lib/csv'
import { useTurnstile } from '@/lib/useTurnstile'
import { repairLabel } from '@/components/walk-audit/RepairsCard'
import PhotoLightbox from '@/components/walk-audit/PhotoLightbox'
import {
  downloadText, walkmassRow, walksGeoJson, weakSpots, WALKMASS_FIELDS, type PortalWalk,
} from '@/lib/data-portal/walkmass'
import { STOP_QUESTIONS } from '@/components/walk-audit/stopModel'

const HEAD = '[font-family:var(--font-overpass),Trebuchet_MS,sans-serif] font-extrabold text-navy'
const BTN = 'inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-navy px-6 text-[16px] font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60'
const BTN_LINE = 'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-navy/25 bg-white px-5 text-[15px] font-semibold text-navy hover:border-navy/50'
const INPUT = 'min-h-[48px] rounded-[12px] border border-navy/25 px-4 text-[17px] text-navy placeholder:text-navy/60 focus:border-navy focus:outline-none'

interface SpotReport {
  kind: string
  detail: string | null
  access_barrier: boolean
  lat: number
  lng: number
  street: string | null
  town: string | null
  road_owner: string | null
  reported_on: string
  from_walk_audit: boolean
  status: 'open' | 'closed'
  sent_to_311: boolean
  external_url: string | null
}

interface PathReport {
  place_kind: 'trail' | 'lane'
  place_name: string
  town: string | null
  from: string | null
  to: string | null
  condition: string
  reported_at: string
}

const CONDITION: Record<string, string> = {
  clear: 'Clear',
  some_snow: 'Some snow or slush',
  icy: 'Icy patches',
  not_cleared: 'Not plowed or blocked',
}

function day(iso: string) {
  return new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', timeZone: iso.length === 10 ? 'UTC' : 'America/New_York',
  })
}

export default function DataPortal() {
  const [session, setSession] = useState<Session | null | undefined>(undefined)
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])
  const preview = process.env.NODE_ENV === 'development' && typeof window !== 'undefined'
    && new URLSearchParams(window.location.search).get('preview') === 'partner'
  if (session === undefined) return <p className="py-20 text-center text-[17px] text-navy/75">Loading…</p>
  if (preview) return <Suspense fallback={null}><SignedIn session={null} preview /></Suspense>
  return session ? (
    <Suspense fallback={null}>
      <SignedIn session={session} />
    </Suspense>
  ) : (
    <SignedOut />
  )
}

function SignedOut() {
  const [mode, setMode] = useState<'ask' | 'signin'>('ask')
  return (
    <div className="grid items-start gap-8 py-10 md:grid-cols-[minmax(0,1fr)_300px] md:gap-14 md:py-16">
      <div className="max-w-[560px]">
        <h1 className={`${HEAD} text-[clamp(30px,4.2vw,40px)] leading-[1.05]`}>Walk audit data</h1>
        <p className="mt-3 text-[18px] leading-snug text-navy/85">
          What neighbors found on walk audits with Green Streets, stop by stop, plus the repairs sent to each town.
          Free for town committees and walking and biking groups.
        </p>
        <ul className="mt-5 grid gap-2 sm:grid-cols-3">
          {[
            { icon: <DownloadSimple size={20} />, text: 'Spreadsheet or map file' },
            { icon: <PersonSimpleWalk size={20} />, text: 'New walks added as they finish' },
            { icon: <MapPin size={20} />, text: 'No names, no photos in downloads' },
          ].map((f) => (
            <li key={f.text} className="flex items-center gap-2 rounded-[14px] border border-navy/10 bg-white px-3 py-3 text-[15px] font-semibold text-navy">
              <span className="text-[#2D6A4F]">{f.icon}</span>{f.text}
            </li>
          ))}
        </ul>
        <div className="mt-6 flex gap-2" role="tablist">
          {(['ask', 'signin'] as const).map((m) => (
            <button
              key={m}
              role="tab"
              aria-selected={mode === m}
              onClick={() => setMode(m)}
              className={`min-h-[44px] rounded-full px-5 text-[15px] font-semibold ${mode === m ? 'bg-navy text-white' : 'border border-navy/25 bg-white text-navy'}`}
            >
              {m === 'signin' ? 'I have access' : 'Ask for access'}
            </button>
          ))}
        </div>
        {mode === 'signin' ? <SignIn onAsk={() => setMode('ask')} /> : <AskForAccess />}
      </div>
      <figure className="order-first mx-auto w-full max-w-[200px] md:order-none md:max-w-[300px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/walk-audits/stop-questions-phone.jpg"
          width={914}
          height={1564}
          alt="A phone showing stop 1 of a walk audit: yes-or-no questions about the sidewalk and the walk signal"
          className="w-full rounded-[22px] border border-navy/10 shadow-sm"
        />
        <figcaption className="mt-3 text-[15px] leading-snug text-navy/80">
          At each stop, every walker answers the same yes-or-no questions. That makes walks easy to compare.
        </figcaption>
      </figure>
    </div>
  )
}

function SignIn({ onAsk }: { onAsk: () => void }) {
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState<string | null>(null)
  const [err, setErr] = useState<'none' | 'email' | 'account' | 'rate' | 'failed'>('none')

  async function send(e: FormEvent) {
    e.preventDefault()
    const addr = email.trim().toLowerCase()
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(addr)) return setErr('email')
    setBusy(true)
    setErr('none')
    const { error } = await supabase.auth.signInWithOtp({
      email: addr,
      options: { emailRedirectTo: `${window.location.origin}/data`, shouldCreateUser: false },
    })
    setBusy(false)
    if (error) {
      setErr(/signup|not allowed|not found/i.test(error.message) ? 'account' : /seconds|rate/i.test(error.message) ? 'rate' : 'failed')
      return
    }
    setSent(addr)
    try { posthog.capture('data_portal_signin_link_sent') } catch { /* analytics never blocks */ }
  }

  if (sent) {
    return (
      <div className="mt-5 rounded-[18px] border border-navy/10 bg-white p-6">
        <p className={`${HEAD} text-[22px]`}>Check your email</p>
        <p className="mt-2 text-[17px] leading-relaxed text-navy/85">We sent a sign-in link to <strong>{sent}</strong>.</p>
      </div>
    )
  }
  return (
    <form onSubmit={send} className="mt-5 grid gap-4 rounded-[18px] border border-navy/10 bg-white p-6">
      <label htmlFor="data-email" className="text-[15px] font-semibold text-navy">Email</label>
      <input id="data-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.org" className={`-mt-2 ${INPUT}`} />
      {err === 'email' && <p className="text-[15px] text-[#B42318]">Enter your email address.</p>}
      {err === 'account' && (
        <p className="text-[15px] leading-snug text-[#B42318]">
          That email doesn&apos;t have access yet.{' '}
          <button type="button" onClick={onAsk} className="font-semibold underline underline-offset-2">Ask for access</button>
        </p>
      )}
      {err === 'rate' && <p className="text-[15px] text-[#B42318]">We just sent you a link. Wait a minute, then try again.</p>}
      {err === 'failed' && <p className="text-[15px] text-[#B42318]">That didn&apos;t go through. Try again, or email info@gogreenstreets.org.</p>}
      <button type="submit" className={BTN} disabled={busy}>{busy ? 'Sending…' : 'Email me a sign-in link'}</button>
    </form>
  )
}

function AskForAccess() {
  const [form, setForm] = useState({ org_name: '', contact_name: '', email: '', area: '', use_for: '', website: '' })
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const { boxRef, prime, token } = useTurnstile()
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }))

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (form.org_name.trim().length < 2 || form.contact_name.trim().length < 2 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) {
      return setErr('Fill in your group, your name and your email.')
    }
    setBusy(true)
    setErr(null)
    const res = await fetch('/api/data/request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, turnstile: await token() }),
    }).catch(() => null)
    setBusy(false)
    if (!res?.ok) return setErr("That didn't go through. Try again, or email info@gogreenstreets.org.")
    setDone(true)
    try { posthog.capture('data_portal_access_asked') } catch { /* analytics never blocks */ }
  }

  if (done) {
    return (
      <div className="mt-5 rounded-[18px] border border-navy/10 bg-white p-6">
        <p className={`${HEAD} text-[22px]`}>Thanks, we have it</p>
        <p className="mt-2 text-[17px] leading-relaxed text-navy/85">We&apos;ll email you a sign-in link once Keith approves your group.</p>
      </div>
    )
  }
  return (
    <form onSubmit={submit} onFocus={prime} className="mt-5 grid gap-3 rounded-[18px] border border-navy/10 bg-white p-6">
      <label className="grid gap-1 text-[15px] font-semibold text-navy">Your group
        <input value={form.org_name} onChange={set('org_name')} placeholder="Your committee or group" className={`font-normal ${INPUT}`} />
      </label>
      <label className="grid gap-1 text-[15px] font-semibold text-navy">Your name
        <input value={form.contact_name} onChange={set('contact_name')} autoComplete="name" className={`font-normal ${INPUT}`} />
      </label>
      <label className="grid gap-1 text-[15px] font-semibold text-navy">Email
        <input type="email" value={form.email} onChange={set('email')} autoComplete="email" className={`font-normal ${INPUT}`} />
      </label>
      <label className="grid gap-1 text-[15px] font-semibold text-navy">Towns you work in (optional)
        <input value={form.area} onChange={set('area')} placeholder="e.g. Arlington" className={`font-normal ${INPUT}`} />
      </label>
      <label className="grid gap-1 text-[15px] font-semibold text-navy">What you&apos;ll use it for (optional)
        <textarea value={form.use_for} onChange={set('use_for')} rows={2} className={`py-2 font-normal ${INPUT}`} />
      </label>
      <input value={form.website} onChange={set('website')} tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <div ref={boxRef} />
      {err && <p className="text-[15px] text-[#B42318]">{err}</p>}
      <p className="text-[15px] leading-snug text-navy/80">
        Keith Anderson at Green Streets approves each group, usually within a week, and emails you a sign-in link.
      </p>
      <button type="submit" className={BTN} disabled={busy}>{busy ? 'Sending…' : 'Ask for access'}</button>
    </form>
  )
}

type Tab = 'walks' | 'spots' | 'paths'

function SignedIn({ session, preview = false }: { session: Session | null; preview?: boolean }) {
  const params = useSearchParams()
  const [me, setMe] = useState<{ org_name: string } | null | undefined>(undefined)
  const [walks, setWalks] = useState<PortalWalk[]>([])
  const [spots, setSpots] = useState<SpotReport[]>([])
  const [paths, setPaths] = useState<PathReport[]>([])
  const [tab, setTab] = useState<Tab>('walks')
  const [town, setTown] = useState('')
  const [since, setSince] = useState('')

  useEffect(() => {
    let live = true
    if (preview) {
      import('./preview').then(({ PREVIEW_WALKS }) => {
        if (!live) return
        setMe({ org_name: 'Preview group' })
        setWalks(PREVIEW_WALKS)
      })
      return () => { live = false }
    }
    supabase.rpc('data_partner_me').then(async ({ data }) => {
      if (!live) return
      setMe(data ?? null)
      if (!data) return
      const [w, s, p] = await Promise.all([
        supabase.rpc('data_portal_walk_audits'),
        supabase.rpc('data_portal_spot_reports'),
        supabase.rpc('data_portal_path_conditions'),
      ])
      if (!live) return
      setWalks((w.data as PortalWalk[]) ?? [])
      setSpots((s.data as SpotReport[]) ?? [])
      setPaths((p.data as PathReport[]) ?? [])
    })
    return () => { live = false }
  }, [session?.user.id, preview])

  const towns = useMemo(
    () => [...new Set([...walks.map((w) => w.city), ...spots.map((s) => s.town), ...paths.map((p) => p.town)].filter(Boolean))].sort() as string[],
    [walks, spots, paths],
  )
  const keep = (t: string | null, d: string) => (!town || t === town) && (!since || d >= since)
  const shownWalks = walks.filter((w) => keep(w.city, w.walked_on))
  const shownSpots = spots.filter((s) => keep(s.town, s.reported_on))
  const shownPaths = paths.filter((p) => keep(p.town, p.reported_at.slice(0, 10)))

  if (me === undefined) return <p className="py-20 text-center text-[17px] text-navy/75">Loading…</p>
  if (me === null) {
    return (
      <div className="mx-auto max-w-[560px] py-16">
        <h1 className={`${HEAD} text-[32px]`}>Not set up yet</h1>
        <p className="mt-3 text-[17px] text-navy/85">
          {session?.user.email} doesn&apos;t have access to the data yet. Ask for access, and we&apos;ll email you when it&apos;s ready.
        </p>
        <button onClick={() => supabase.auth.signOut()} className={`mt-5 ${BTN_LINE}`}>Use a different email</button>
      </div>
    )
  }

  const yearAgo = new Date(Date.now() - 365 * 86400_000).toISOString().slice(0, 10)
  const quarterAgo = new Date(Date.now() - 92 * 86400_000).toISOString().slice(0, 10)
  const fixed = shownWalks.reduce((a, w) => a + w.repairs.filter((r) => r.status === 'fixed').length, 0)
  const sent = shownWalks.reduce((a, w) => a + w.repairs.filter((r) => r.status && r.status !== 'held' && r.status !== 'failed').length, 0)
  const stamp = new Date().toISOString().slice(0, 10)

  return (
    <div className="py-8 md:py-12">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className={`${HEAD} text-[clamp(28px,4vw,38px)] leading-[1.05]`}>Walk audit data</h1>
          <p className="mt-1 text-[16px] text-navy/80">{me.org_name}</p>
        </div>
        <button onClick={() => supabase.auth.signOut()} className="min-h-[44px] text-[15px] font-semibold text-navy/80 underline underline-offset-2">Sign out</button>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { icon: <PersonSimpleWalk size={22} />, value: shownWalks.length, label: 'walk audits' },
          { icon: <MapPin size={22} />, value: shownSpots.length, label: 'sidewalk reports' },
          { icon: <Wrench size={22} />, value: `${fixed} of ${sent}`, label: 'repairs fixed' },
          { icon: <Snowflake size={22} />, value: shownPaths.length, label: 'path reports' },
        ].map((s) => (
          <div key={s.label} className="rounded-[16px] border border-navy/10 bg-white p-4">
            <div className="text-[#2D6A4F]">{s.icon}</div>
            <p className={`${HEAD} mt-1 text-[26px] leading-none`}>{s.value}</p>
            <p className="mt-1 text-[15px] text-navy/80">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        {([['walks', 'Walk audits'], ['spots', 'Sidewalk reports'], ['paths', 'Paths after snow']] as [Tab, string][]).map(([t, label]) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            aria-pressed={tab === t}
            className={`min-h-[44px] rounded-full px-5 text-[15px] font-semibold ${tab === t ? 'bg-navy text-white' : 'border border-navy/25 bg-white text-navy'}`}
          >
            {label}
          </button>
        ))}
        <span className="mx-1 hidden h-6 w-px bg-navy/15 sm:block" />
        <select value={town} onChange={(e) => setTown(e.target.value)} aria-label="Town" className="min-h-[44px] rounded-full border border-navy/25 bg-white px-4 text-[15px] text-navy">
          <option value="">Every town</option>
          {towns.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <select value={since} onChange={(e) => setSince(e.target.value)} aria-label="When" className="min-h-[44px] rounded-full border border-navy/25 bg-white px-4 text-[15px] text-navy">
          <option value="">Any time</option>
          <option value={quarterAgo}>Last 3 months</option>
          <option value={yearAgo}>Last 12 months</option>
        </select>
      </div>

      {tab === 'walks' && (
        <section className="mt-5">
          <div className="flex flex-wrap gap-2">
            <button
              disabled={shownWalks.length === 0}
              onClick={() => downloadText(`walk-audits-${stamp}.csv`, '﻿' + toCsv([[...WALKMASS_FIELDS], ...shownWalks.map((w) => { const r = walkmassRow(w); return WALKMASS_FIELDS.map((f) => r[f]) })]), 'text/csv;charset=utf-8')}
              className={BTN}
            >
              <DownloadSimple size={18} weight="bold" /> Download (WalkMass fields)
            </button>
            <button
              disabled={shownWalks.length === 0}
              onClick={() => downloadText(`walk-audits-${stamp}.geojson`, JSON.stringify(walksGeoJson(shownWalks)), 'application/geo+json')}
              className={BTN_LINE}
            >
              <DownloadSimple size={16} weight="bold" /> Map file (GeoJSON)
            </button>
          </div>
          {shownWalks.length === 0 ? (
            <p className="mt-6 text-[17px] text-navy/80">No walk audits for these filters yet.</p>
          ) : (
            <ul className="mt-5 grid gap-3">
              {shownWalks.map((w) => <WalkCard key={w.id} walk={w} open={params.get('walk') === w.id} />)}
            </ul>
          )}
        </section>
      )}

      {tab === 'spots' && (
        <section className="mt-5">
          <div className="flex flex-wrap gap-2">
            <button
              disabled={shownSpots.length === 0}
              onClick={() => downloadText(`sidewalk-reports-${stamp}.csv`, '﻿' + toCsv([
                ['problem', 'street', 'town', 'road_owner', 'reported_on', 'hard_for_wheelchairs', 'from_walk_audit', 'sent_to_311', 'status', 'report_link', 'lat', 'lng'],
                ...shownSpots.map((s) => [repairLabel(s.kind, s.detail), s.street ?? '', s.town ?? '', s.road_owner ?? '', s.reported_on, s.access_barrier ? 'yes' : 'no', s.from_walk_audit ? 'yes' : 'no', s.sent_to_311 ? 'yes' : 'no', s.status, s.external_url ?? '', s.lat, s.lng]),
              ]), 'text/csv;charset=utf-8')}
              className={BTN}
            >
              <DownloadSimple size={18} weight="bold" /> Download (CSV)
            </button>
            <button
              disabled={shownSpots.length === 0}
              onClick={() => downloadText(`sidewalk-reports-${stamp}.geojson`, JSON.stringify({
                type: 'FeatureCollection',
                features: shownSpots.map((s) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [s.lng, s.lat] }, properties: { ...s, problem: repairLabel(s.kind, s.detail) } })),
              }), 'application/geo+json')}
              className={BTN_LINE}
            >
              <DownloadSimple size={16} weight="bold" /> Map file (GeoJSON)
            </button>
          </div>
          <p className="mt-3 text-[15px] text-navy/80">Reports cluster where people who use Shift walk, so a quiet street may just have fewer reports.</p>
          <Table
            head={['Problem', 'Where', 'Reported', 'Status']}
            rows={shownSpots.slice(0, 300).map((s) => [
              repairLabel(s.kind, s.detail),
              [s.street, s.town].filter(Boolean).join(', ') || '—',
              day(s.reported_on),
              s.external_url ? <a href={s.external_url} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#2966E5] underline underline-offset-2">{s.status === 'closed' ? 'Closed' : 'In 311'}</a> : s.status === 'closed' ? 'Closed' : 'Open',
            ])}
            empty="No sidewalk reports for these filters yet."
          />
        </section>
      )}

      {tab === 'paths' && (
        <section className="mt-5">
          <button
            disabled={shownPaths.length === 0}
            onClick={() => downloadText(`path-conditions-${stamp}.csv`, '﻿' + toCsv([
              ['path_or_lane', 'kind', 'town', 'from', 'to', 'condition', 'reported_at'],
              ...shownPaths.map((p) => [p.place_name, p.place_kind, p.town ?? '', p.from ?? '', p.to ?? '', CONDITION[p.condition] ?? p.condition, p.reported_at]),
            ]), 'text/csv;charset=utf-8')}
            className={BTN}
          >
            <DownloadSimple size={18} weight="bold" /> Download (CSV)
          </button>
          <Table
            head={['Path or lane', 'Stretch', 'Condition', 'Reported']}
            rows={shownPaths.slice(0, 300).map((p) => [
              p.place_name,
              [p.from, p.to].filter(Boolean).join(' to ') || '—',
              CONDITION[p.condition] ?? p.condition,
              day(p.reported_at),
            ])}
            empty="No path reports for these filters yet. They come in after snow, from people who bike or walk a path that day."
          />
        </section>
      )}
    </div>
  )
}

function Table({ head, rows, empty }: { head: string[]; rows: React.ReactNode[][]; empty: string }) {
  if (rows.length === 0) return <p className="mt-6 text-[17px] text-navy/80">{empty}</p>
  return (
    <div className="mt-4 overflow-x-auto rounded-[16px] border border-navy/10 bg-white">
      <table className="w-full text-left text-[15px] text-navy">
        <thead>
          <tr className="border-b border-navy/10">
            {head.map((h) => <th key={h} className="px-4 py-3 text-[14px] font-semibold text-navy/75">{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-navy/5 last:border-0">
              {r.map((c, j) => <td key={j} className="px-4 py-3 align-top">{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function WalkCard({ walk: w, open: startOpen }: { walk: PortalWalk; open: boolean }) {
  const [open, setOpen] = useState(startOpen)
  const [lightbox, setLightbox] = useState<string | null>(null)
  const weak = weakSpots(w).slice(0, 5)
  const sent = w.repairs.filter((r) => r.status && r.status !== 'held' && r.status !== 'failed').length
  const fixed = w.repairs.filter((r) => r.status === 'fixed').length
  const problems = w.spots.filter((s) => s.valence === 'problem').length
  const photos = w.spots.filter((s) => s.photo_url)
  const label = (k: string) => STOP_QUESTIONS.find((q) => q.key === k)?.short ?? k

  useEffect(() => {
    if (startOpen) document.getElementById(`walk-${w.id}`)?.scrollIntoView({ block: 'start' })
  }, [startOpen, w.id])

  return (
    <li id={`walk-${w.id}`} className="rounded-[18px] border border-navy/10 bg-white p-5">
      <button onClick={() => setOpen((o) => !o)} className="flex w-full items-start justify-between gap-4 text-left" aria-expanded={open}>
        <div className="min-w-0">
          <p className="text-[18px] font-bold text-navy">{w.title}</p>
          <p className="mt-0.5 text-[15px] text-navy/80">
            {[w.city, day(w.walked_on), `${w.walkers} walker${w.walkers === 1 ? '' : 's'}`, w.org_name].filter(Boolean).join(' · ')}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-[15px] font-bold text-navy">{w.stops.length} stops · {problems} problems</p>
          {sent > 0 && (
            <div className="mt-1.5" aria-label={`${fixed} of ${sent} repairs fixed`}>
              <p className="text-[14px] text-navy/80">{fixed} of {sent} repairs fixed</p>
              <div className="mt-1 h-2 w-28 overflow-hidden rounded-full bg-navy/10">
                <div className="h-full rounded-full bg-[#2F9E55]" style={{ width: `${(fixed / sent) * 100}%` }} />
              </div>
            </div>
          )}
        </div>
      </button>

      {open && (
        <div className="mt-4 grid gap-5 border-t border-navy/10 pt-4">
          {weak.length > 0 && (
            <div>
              <h3 className="text-[15px] font-bold text-navy">Where most walkers said no</h3>
              <ul className="mt-2 grid gap-2">
                {weak.map((x, i) => (
                  <li key={i} className="grid grid-cols-[1fr_auto] items-center gap-3">
                    <span className="text-[15px] text-navy">{label(x.key)}{x.stop ? <span className="text-navy/75"> · {x.stop}</span> : null}</span>
                    <span className="flex items-center gap-2 text-[14px] text-navy/80">
                      <span className="h-2 w-24 overflow-hidden rounded-full bg-navy/10">
                        <span className="block h-full rounded-full bg-[#D97706]" style={{ width: `${(x.no / x.total) * 100}%` }} />
                      </span>
                      {x.no} of {x.total}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {w.repairs.length > 0 && (
            <div>
              <h3 className="text-[15px] font-bold text-navy">Repairs</h3>
              <ul className="mt-2 grid gap-1.5 text-[15px] text-navy">
                {w.repairs.map((r, i) => (
                  <li key={i}>
                    {repairLabel(r.kind, r.detail)}{r.place ? <span className="text-navy/75"> · {r.place}</span> : null}{' '}
                    <span className="font-semibold">
                      {r.status === 'fixed' ? '· Fixed' : r.status === 'closed' ? '· Closed' : r.status === 'sent' || r.status === 'combined' ? '· In 311' : ''}
                    </span>
                    {r.external_url && <a href={r.external_url} target="_blank" rel="noopener noreferrer" className="ml-2 font-semibold text-[#2966E5] underline underline-offset-2">See it</a>}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {photos.length > 0 && (
            <div>
              <h3 className="text-[15px] font-bold text-navy">Photos</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {photos.slice(0, 12).map((s, i) => (
                  <button key={i} onClick={() => setLightbox(s.photo_url)} aria-label="See the photo">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={s.photo_url!} alt="" className="h-20 w-20 rounded-[10px] object-cover" />
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[14px] text-navy/75">For your eyes here; photos stay out of the downloads.</p>
            </div>
          )}
        </div>
      )}
      {lightbox && <PhotoLightbox src={lightbox} onClose={() => setLightbox(null)} />}
    </li>
  )
}
