'use client'

import { ArrowRight } from 'lucide-react'
import posthog from 'posthog-js'
import { gaEvent } from '@/lib/ga'
import { HOME_CTA_EVENT } from '@/components/home/tracking'
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import EventCard from '@/components/events/EventCard'
import '@/components/events/events-tone.css'
import { EventsToneProvider, toneClass } from '@/components/events/EventsTone'
import type { WeekEvent } from '@/lib/home/load'
import { haversine, DEFAULT_LOCATION } from '@/lib/events'
import type { SiteLocale } from '@/lib/site-i18n'

type Kind = 'all' | 'easy' | 'ride' | 'walk' | 'near'

export interface WeekStrings {
  all: string; easy: string; rides: string; walks: string; near: string; away: string; miles: string
  nearWait: string; nearFail: string; empty: string; waits: string
  reset: string; more: string; moreHref: string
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

/**
 * This week's rides and walks as photo cards, with filters that work in
 * place: the weekend's days, easy pace, rides, walks, and nearest first.
 */
// Hosts sometimes type the date into the title ("Hikes-12/20/26 Yearly Hike");
// the card already shows the date, so leave it out here.
function plainTitle(title: string): string {
  return title.replace(/\s*[-–—:|]?\s*\b\d{1,2}\/\d{1,2}(\/\d{2,4})?\b\s*[-–—:|]?\s*/g, ' ').replace(/\s+/g, ' ').trim() || title
}

export default function ThisWeek({
  events, weekend, locale, s, aside,
}: { events: WeekEvent[]; weekend: string[]; locale: SiteLocale; s: WeekStrings; aside?: ReactNode }) {
  // A day and a kind combine ("Sun 13" + "Walks" = Sunday's walks).
  const [day, setDay] = useState<string | null>(null)
  const [kind, setKind] = useState<Kind>('all')
  const [here, setHere] = useState<{ lat: number; lng: number } | null>(null)
  const [nearState, setNearState] = useState<'idle' | 'wait' | 'fail'>('idle')
  // Leave out what has already started today (the list is cached on the server).
  const [nowKey, setNowKey] = useState<string | null>(null)
  useEffect(() => {
    const f = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    const p = Object.fromEntries(f.formatToParts(new Date()).map((x) => [x.type, x.value]))
    setNowKey(`${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}`)
  }, [])
  const shown = useMemo(() => {
    let list = nowKey ? events.filter((e) => !e.ev.event_time || `${e.date} ${e.ev.event_time.slice(0, 5)}` > nowKey) : events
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
    // Before anyone shares a location, lead with the Boston area, where most
    // visitors are, unless that leaves too few to fill the row.
    const close = list.filter((e) => e.lat != null && e.lng != null && haversine(DEFAULT_LOCATION.lat, DEFAULT_LOCATION.lng, e.lat, e.lng) <= 25)
    if (close.length >= SHOWN) list = close
    // The best picks, then shown soonest first so the dates read in order.
    return varied([...list].sort((a, b) => b.score - a.score || a.date.localeCompare(b.date)))
      .sort((a, b) => a.date.localeCompare(b.date) || (a.ev.event_time ?? '').localeCompare(b.ev.event_time ?? ''))
  }, [events, day, kind, here, nowKey])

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

      <div className={`hl-wg${aside ? ' has-aside' : ''}`}>
        {shown.length === 0 ? (
          <div className="hl-empty">
            <p>{s.empty}</p>
            <button type="button" className="hl-btn line" onClick={() => { setDay(null); setKind('all'); setNearState('idle') }}>{s.reset}</button>
          </div>
        ) : (
          // The Events Calendar's own cards: its type icons and colors, ride level
          // meter, nearest T stop and labels, with the host's flyer faded in.
          <EventsToneProvider tone="light" locale={locale}>
            <div className={`hl-evgrid ${toneClass('light')}`}>
              {shown.map((e, i) => (
                <EventCard
                  key={`${e.id}-${e.date}-${i}`}
                  event={{ ...e.ev, title: plainTitle(e.ev.title) }}
                  userLat={here?.lat ?? DEFAULT_LOCATION.lat}
                  userLng={here?.lng ?? DEFAULT_LOCATION.lng}
                  showAway={kind === 'near' && !!here}
                  showDate
                  stacked
                  fade
                  onOpen={() => {
                    const props = { placement: 'home_week', destination: `/events/${e.id}`, audience: 'individual' }
                    posthog.capture(HOME_CTA_EVENT, props)
                    gaEvent(HOME_CTA_EVENT, props)
                  }}
                />
              ))}
            </div>
          </EventsToneProvider>
        )}
        {aside}
      </div>
      {/* The way on to the whole calendar, where the cards end. */}
      <a className="hl-btn line hl-weekmore" href={s.moreHref}>{s.more} <ArrowRight size={18} className="hl-arrow" aria-hidden="true" /></a>
    </>
  )
}
