'use client'

import { useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react'
import TrackedLink from '@/components/TrackedLink'
import { Bike, Bus, Footprints, GraduationCap, CalendarDays } from 'lucide-react'
import type { WeekEvent } from '@/lib/home/load'
import { haversine } from '@/lib/events'
import { withLang, type SiteLocale } from '@/lib/site-i18n'

type Kind = 'all' | 'easy' | 'ride' | 'walk' | 'near'

export interface WeekStrings {
  all: string; easy: string; rides: string; walks: string; near: string; away: string; miles: string
  nearWait: string; nearFail: string; empty: string; waits: string
  lvl_easy: string; lvl_moderate: string; lvl_rec: string
  k_walk: string; k_ride: string; k_transit: string; k_class: string
  photo: string
}

const SHOWN = 4

/** The top picks, at most one per host and two of a kind, so the row shows the range. */
function varied(sorted: WeekEvent[]): WeekEvent[] {
  const out: WeekEvent[] = []
  const hosts = new Set<string>()
  const kinds = new Map<string, number>()
  for (const e of sorted) {
    const host = (e.host ?? e.id).toLowerCase()
    if (hosts.has(host) || (kinds.get(e.kind) ?? 0) >= 2) continue
    out.push(e); hosts.add(host); kinds.set(e.kind, (kinds.get(e.kind) ?? 0) + 1)
    if (out.length === SHOWN) return out
  }
  // A thin week (or a narrow filter): fill from what's left, in order.
  for (const e of sorted) {
    if (out.length === SHOWN) break
    if (!out.includes(e)) out.push(e)
  }
  return out
}

function dayParts(ymd: string, locale: SiteLocale) {
  const d = new Date(`${ymd}T12:00:00Z`)
  const tag = locale === 'zh-Hans' ? 'zh-CN' : locale
  return {
    wd: d.toLocaleDateString(tag, { weekday: 'short', timeZone: 'UTC' }),
    n: d.getUTCDate(),
  }
}

function timeLabel(t: string | null, locale: SiteLocale): string | null {
  if (!t) return null
  const [h, m] = t.split(':').map(Number)
  if (!Number.isFinite(h)) return null
  const d = new Date(Date.UTC(2000, 0, 1, h, m || 0))
  const tag = locale === 'zh-Hans' ? 'zh-CN' : locale
  // English reads "10 AM"; other languages need the minutes ("10:00").
  return d.toLocaleTimeString(tag, { hour: 'numeric', minute: m || locale !== 'en' ? '2-digit' : undefined, timeZone: 'UTC' })
}

const KIND_ICON = { ride: Bike, walk: Footprints, transit: Bus, class: GraduationCap, other: CalendarDays }

/**
 * This week's rides and walks as photo cards, with filters that work in
 * place: the weekend's days, easy pace, rides, walks, and nearest first.
 */
export default function ThisWeek({
  events, weekend, locale, s,
}: { events: WeekEvent[]; weekend: string[]; locale: SiteLocale; s: WeekStrings }) {
  // A day and a kind combine ("Sun 13" + "Walks" = Sunday's walks).
  const [day, setDay] = useState<string | null>(null)
  const [kind, setKind] = useState<Kind>('all')
  const [here, setHere] = useState<{ lat: number; lng: number } | null>(null)
  const [nearState, setNearState] = useState<'idle' | 'wait' | 'fail'>('idle')
  // An organizer's picture can fail (a host that blocks other sites, a moved
  // file). That card falls back to its activity icon instead of a blank box.
  const [badImg, setBadImg] = useState<Set<string>>(() => new Set())
  const markBad = useCallback((id: string) => setBadImg((prev) => (prev.has(id) ? prev : new Set(prev).add(id))), [])
  useEffect(() => {
    // Errors that fired before hydration never reach onError: catch them here.
    document.querySelectorAll<HTMLImageElement>('.hl-ev img[data-ev]').forEach((img) => {
      if (img.complete && img.naturalWidth === 0) markBad(img.dataset.ev!)
    })
  }, [markBad])

  const shown = useMemo(() => {
    let list = events
    if (day) list = list.filter((e) => e.date === day)
    if (kind === 'easy') list = list.filter((e) => e.level === 'easy')
    else if (kind === 'ride') list = list.filter((e) => e.kind === 'ride')
    else if (kind === 'walk') list = list.filter((e) => e.kind === 'walk')
    if (kind === 'near' && here) {
      return [...list]
        .filter((e) => e.lat != null && e.lng != null)
        .sort((a, b) => haversine(here.lat, here.lng, a.lat!, a.lng!) - haversine(here.lat, here.lng, b.lat!, b.lng!))
        .slice(0, SHOWN)
    }
    return varied([...list].sort((a, b) => b.score - a.score || a.date.localeCompare(b.date)))
  }, [events, day, kind, here])

  const askNear = useCallback(() => {
    if (here) { setKind('near'); return }
    if (!('geolocation' in navigator)) { setNearState('fail'); return }
    setNearState('wait')
    navigator.geolocation.getCurrentPosition(
      (p) => { setHere({ lat: p.coords.latitude, lng: p.coords.longitude }); setNearState('idle'); setKind('near') },
      () => { setNearState('fail'); setKind('all') },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 },
    )
  }, [here])

  // The first screen's "near me" button asks for the same thing.
  useEffect(() => {
    const on = () => askNear()
    window.addEventListener('hl-near', on)
    return () => window.removeEventListener('hl-near', on)
  }, [askNear])

  const pick = (k: Kind) => { setKind(kind === k ? 'all' : k); setNearState('idle') }
  const chip = (pressed: boolean, label: string, onClick: () => void, key: string) => (
    <button key={key} type="button" aria-pressed={pressed} onClick={onClick}>{label}</button>
  )

  return (
    <>
      <div className="hl-chips" role="group" aria-label={s.all}>
        {chip(kind === 'all' && !day, s.all, () => { setDay(null); setKind('all'); setNearState('idle') }, 'all')}
        {weekend.map((d) => {
          const p = dayParts(d, locale)
          return chip(day === d, `${p.wd} ${p.n}`, () => setDay(day === d ? null : d), d)
        })}
        <span className="hl-chip-gap" aria-hidden="true" />
        {chip(kind === 'near', nearState === 'wait' ? s.nearWait : s.near, () => (kind === 'near' ? setKind('all') : askNear()), 'near')}
        {chip(kind === 'easy', s.easy, () => pick('easy'), 'easy')}
        {chip(kind === 'ride', s.rides, () => pick('ride'), 'ride')}
        {chip(kind === 'walk', s.walks, () => pick('walk'), 'walk')}
      </div>
      {nearState === 'fail' && <p className="hl-note" role="status">{s.nearFail}</p>}

      {shown.length === 0 ? (
        <p className="hl-empty">{s.empty}</p>
      ) : (
        <div className="hl-evrow" style={{ '--n': shown.length } as CSSProperties}>
          {shown.map((e, i) => {
            const dd = dayParts(e.date, locale)
            const Icon = KIND_ICON[e.kind]
            const time = timeLabel(e.time, locale)
            const tags: Array<{ t: string; waits?: boolean }> = []
            if (kind === 'near' && here && e.lat != null && e.lng != null) {
              const mi = haversine(here.lat, here.lng, e.lat, e.lng)
              tags.push({ t: s.away.replace('{n}', mi < 10 ? mi.toFixed(1) : String(Math.round(mi))) })
            }
            if (e.waits) tags.push({ t: s.waits, waits: true })
            if (e.level) tags.push({ t: s[`lvl_${e.level}`] })
            if (e.length) tags.push({ t: locale === 'en' ? e.length : e.length.replace(/\b(miles?|mi)\b/gi, s.miles).replace(/\s*ride\b|\s*round trip\b/gi, '') })
            if (!e.level && !e.waits && e.kind !== 'other') tags.push({ t: s[`k_${e.kind}`] })
            return (
              <TrackedLink key={e.id} placement="home_week" audience="individual" className="hl-ev" href={withLang(e.href, locale)}>
                <div className={`hl-ph${e.logo ? ' logo' : ''}`}>
                  {e.image && !badImg.has(String(e.id)) ? (
                    // Organizers' pictures live on any website, so a plain <img>
                    // (next/image only serves hosts it is told about). Photos,
                    // flyers and posters alike show whole over a soft copy of
                    // themselves; a host logo shows small on the tint.
                    e.logo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img className="hl-fill" src={e.image} alt="" data-ev={String(e.id)} onError={() => markBad(String(e.id))} loading={i === 0 ? 'eager' : 'lazy'} />
                    ) : (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img className="hl-fill hl-blur" src={e.image} alt="" aria-hidden="true" loading="lazy" />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img className="hl-fill hl-whole" src={e.image} alt="" data-ev={String(e.id)} onError={() => markBad(String(e.id))} loading={i === 0 ? 'eager' : 'lazy'} />
                      </>
                    )
                  ) : (
                    <span className="hl-kind" aria-hidden="true"><Icon size={56} strokeWidth={1.6} /></span>
                  )}
                  <span className="hl-dt"><b>{dd.wd}</b><i>{dd.n}</i>{time && <em>{time}</em>}</span>
                  {e.image && !badImg.has(String(e.id)) && !e.logo && e.host && <span className="hl-cr">{s.photo.replace('{who}', e.host)}</span>}
                </div>
                <div>
                  <h3>{e.title}</h3>
                  {e.host && <p className="hl-meta host">{e.host}</p>}
                  <p className="hl-meta">{e.place}</p>
                </div>
                {tags.length > 0 && (
                  <div className="hl-tags">
                    {tags.map((t) => <span key={t.t} className={`hl-tag${t.waits ? ' waits' : ''}`}>{t.t}</span>)}
                  </div>
                )}
              </TrackedLink>
            )
          })}
        </div>
      )}
    </>
  )
}
