'use client'

import { useMemo, useState, type FormEvent } from 'react'
import Image from 'next/image'
import posthog from 'posthog-js'
import StaticMapSvg from '@/components/nearby/StaticMapSvg'
import PhotoCredit from '@/components/PhotoCredit'
import { TrainIcon, BusIcon, FerryIcon, ShuttleIcon } from '@/components/wayfinding/WayfindingIcons'
import type { ReachStep } from '@/components/nearby/types'
import { decodePolyline } from '@/lib/geo/polyline'
import type { PrintLine } from '@/lib/nearby/static-map'
import { gaEvent } from '@/lib/ga'
import { busPhoto, type LoganPhoto } from '@/lib/logan-campus-photos'
import { changeAt, dollars, easternToIso, isFreeFromLogan, lineName, startsAtEveryTerminal, stopName, LOGAN_FROM, type LastTrips, type LoganRoute } from '@/lib/logan-campus'
import { siteDate, siteTime, translator, withLang, type SiteLocale } from '@/lib/site-i18n'
import { loganCampusStrings } from '@/lib/site-strings/logan-campus'

/*
 * The answer on /logan/<school>: the numbers, the steps and the map, the
 * "When do you land?" re-plan, and the shared-ride card (which leads once the
 * T has stopped for the night). The first plan comes from the server (a
 * weekday morning), so the page reads complete with no JavaScript.
 */

const ZONE = 'America/New_York'
const WALK_GRAY = '#5F5E5A'
const BUTTON =
  'inline-flex min-h-[48px] items-center justify-center rounded-full bg-navy px-7 text-[16px] font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60'
const GHOST =
  'inline-flex min-h-[44px] items-center justify-center rounded-full border-2 border-navy/20 bg-white px-5 text-[0.9375rem] font-bold text-navy transition-colors hover:border-forest'
const H2 = '[font-family:var(--font-overpass),Trebuchet_MS,sans-serif] text-[clamp(1.625rem,3.4vw,2.25rem)] font-extrabold leading-[1.08] text-navy'
const INPUT = 'min-h-[48px] w-full min-w-0 appearance-none rounded-[12px] border-2 border-navy/20 bg-white px-3 text-[16px] text-navy focus:border-forest focus:outline-none'

export type SharePhoto = { src: string; width: number; height: number; credit: string; url: string }

/** Today in Boston, YYYY-MM-DD. */
const todayEastern = () => new Date().toLocaleDateString('en-CA', { timeZone: ZONE })

function LineIcon({ step }: { step: ReachStep }) {
  if (step.routeType == null) return null
  const Icon = step.shuttle ? ShuttleIcon : step.routeType === 3 ? BusIcon : step.routeType === 4 ? FerryIcon : TrainIcon
  return <span className="text-navy" aria-hidden="true"><Icon size={18} /></span>
}

export default function CampusRoute({
  initial,
  locale,
  checked,
  sharePhoto,
  campusPhoto,
  lastTrips,
}: {
  initial: LoganRoute
  locale: SiteLocale
  /** When the fares were last read (YYYY-MM-DD). */
  checked: string
  sharePhoto: SharePhoto
  /** The campus near where the route ends; shown at the last step below wide screens (the hero has it there). */
  campusPhoto: LoganPhoto | null
  /** The last trip from the airport tonight-ish, so a late landing knows before typing a time. */
  lastTrips: LastTrips | null
}) {
  const t = translator(loganCampusStrings, locale)
  const [route, setRoute] = useState(initial)
  const [date, setDate] = useState(todayEastern())
  const [time, setTime] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const s = route.school
  const place = s.dropoff
  const everyTerminal = startsAtEveryTerminal(route.steps)
  const change = changeAt(route.steps)

  async function check(e: FormEvent) {
    e.preventDefault()
    const at = easternToIso(date, time)
    if (!at) return
    setBusy(true)
    setErr(null)
    try {
      const r = await fetch(`/api/logan-route?school=${encodeURIComponent(s.slug)}&at=${encodeURIComponent(at)}`)
      if (!r.ok) throw new Error(String(r.status))
      const { route: next } = (await r.json()) as { route: LoganRoute }
      setRoute(next)
      // The answer changes above the form; take them to it.
      requestAnimationFrame(() => document.getElementById(next.noService ? 'share' : 'route')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
      const params = { school: s.slug, no_service: next.noService, hour: Number(time.split(':')[0]) }
      posthog.capture('logan_campus_time_checked', params)
      gaEvent('logan_campus_time_checked', params)
    } catch {
      setErr(t('lc.error'))
    } finally {
      setBusy(false)
    }
  }

  const lines = useMemo<PrintLine[]>(() => {
    const coords = (enc: string): [number, number][] => decodePolyline(enc).map(([lat, lng]) => [lng, lat])
    return route.segments.filter((g) => g.polyline).map((g) => ({
      coords: coords(g.polyline),
      color: g.mode === 'walk' ? WALK_GRAY : g.color,
      dashed: g.mode === 'walk',
    }))
  }, [route.segments])
  const fitPoints = useMemo(
    () => [...lines.flatMap((l) => l.coords.map(([lng, lat]) => ({ lat, lng }))), { lat: s.lat, lng: s.lng }, LOGAN_FROM],
    [lines, s.lat, s.lng],
  )

  const last = route.segments[route.segments.length - 1]
  const lastWalk = last?.mode === 'walk' ? last : undefined
  const google = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent('Logan International Airport')}&destination=${s.lat},${s.lng}&travelmode=transit`
  const shareHref = withLang(`/logan?from=campus-${s.slug}`, locale)
  const when = route.plannedFor
    ? siteDate(locale, route.plannedFor, { timeZone: ZONE, weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
    : null
  const firstAt = route.noService && route.departsAt
    ? siteTime(locale, route.departsAt, { timeZone: ZONE, hour: 'numeric', minute: '2-digit' })
    : null
  const firstLine = route.steps[0] ? lineName(route.steps[0].label) : undefined
  const noServiceLine = firstAt && firstLine ? t('lc.no_service', { line: firstLine, time: firstAt }) : t('lc.no_service_plain')
  const bus = busPhoto(route.steps[0])
  // Keep "12:33 AM" on one line.
  const clock = (iso: string) => siteTime(locale, iso, { timeZone: ZONE, hour: 'numeric', minute: '2-digit' }).replace(/\s(?=[AaPp]\.?\s?[Mm])/, '\u00a0')
  const lastLine = lastTrips?.weeknight && lastTrips.sunday
    ? t('lc.last_both', { weeknight: clock(lastTrips.weeknight), sunday: clock(lastTrips.sunday) })
    : lastTrips?.weeknight ? t('lc.last_weeknight', { time: clock(lastTrips.weeknight) })
    : lastTrips?.sunday ? t('lc.last_sunday', { time: clock(lastTrips.sunday) })
    : null
  const shareClick = () => {
    const params = { school: s.slug, no_service: route.noService }
    posthog.capture('logan_campus_share_click', params)
    gaEvent('logan_campus_share_click', params)
  }

  const share = (
    <section id="share" aria-labelledby="share-title" className="scroll-mt-[128px] overflow-hidden rounded-[20px] border-2 border-forest bg-cream md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="p-5 sm:p-7">
        <h2 id="share-title" className={H2}>{route.noService ? t('lc.share_title_night') : t('lc.share_title')}</h2>
        {route.noService && <p className="mt-3 text-[1.0625rem] font-bold leading-snug text-navy">{noServiceLine}</p>}
        <p className="mt-3 text-[1.0625rem] leading-[1.6] text-navy">{t('lc.share_body', { school: s.shortName })}</p>
        <p className="mt-2 text-[1rem] leading-[1.55] text-navy/80">{t('lc.share_ask')}</p>
        <p className="mt-2 text-[1rem] leading-[1.55] text-navy/80">{t('lc.share_school', { school: s.shortName })}</p>
        <a href={shareHref} onClick={shareClick} className={`${BUTTON} mt-5`}>{t('lc.share_cta')}</a>
      </div>
      <figure className="m-0">
        <div className="relative h-[180px] w-full md:h-full md:min-h-[240px]">
          <Image src={sharePhoto.src} alt={t('lc.photo_alt')} fill sizes="(min-width: 768px) 560px, 100vw" className="object-cover" />
        </div>
        <figcaption className="px-5 py-2 text-[13px] leading-snug text-navy/80">
          <PhotoCredit text={t('lc.photo_by', { who: sharePhoto.credit })} url={sharePhoto.url} />
        </figcaption>
      </figure>
    </section>
  )

  return (
    <div className="grid gap-10">
      {route.noService && share}

      <section id="route" aria-labelledby="route-title" className="scroll-mt-[128px]">
        <form onSubmit={check} className="max-w-[640px] rounded-[16px] border-2 border-navy/15 bg-white p-4 sm:p-5">
              <p className="text-[1.125rem] font-bold text-navy">{t('lc.when_label')}</p>
              {lastLine && <p className="mt-1 text-[1.0625rem] font-bold leading-snug text-navy">{lastLine}</p>}
              <p className="mt-1 text-[1rem] leading-snug text-navy/80">
                {when ? t('lc.planned_for', { when }) : t('lc.weekday')}
              </p>
              <div className="mt-3 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3">
                <label className="grid min-w-0 gap-1 text-[0.9375rem] font-bold text-navy">
                  {t('lc.day')}
                  <input type="date" required min={todayEastern()} value={date} onChange={(e) => setDate(e.target.value)} className={INPUT} />
                </label>
                <label className="grid min-w-0 gap-1 text-[0.9375rem] font-bold text-navy">
                  {t('lc.time')}
                  <input type="time" required value={time} onChange={(e) => setTime(e.target.value)} className={INPUT} />
                </label>
                <button type="submit" disabled={busy} className={`${BUTTON} col-span-2`}>
                  {busy ? t('lc.checking') : t('lc.check')}
                </button>
              </div>
              {err && <p role="alert" className="mt-3 text-[1rem] font-bold text-[#A4262C]">{err}</p>}
            </form>

        {route.noService ? (
          <p role="status" className="mt-5 max-w-[680px] rounded-[16px] bg-[#FFF4D6] px-4 py-3 text-[1.0625rem] font-bold leading-snug text-navy">
            {noServiceLine}
          </p>
        ) : route.minutes != null && (
          <dl className="mt-6 grid max-w-[440px] grid-cols-2 gap-2">
            <div className="rounded-[12px] bg-white px-3 py-3 text-center">
              <dd className="text-[1.75rem] font-extrabold leading-none tabular-nums text-navy">{route.minutes}</dd>
              <dt className="mt-1.5 text-[0.9375rem] leading-snug text-navy">{t('lc.stat_min')}</dt>
            </div>
            <div className="rounded-[12px] bg-white px-3 py-3 text-center">
              <dd className="text-[1.75rem] font-extrabold leading-none tabular-nums text-navy">{dollars(route.fare.amount)}</dd>
              <dt className="mt-1.5 text-[0.9375rem] leading-snug text-navy">{route.fare.rail ? t('lc.stat_fare_rail') : route.fare.amount === 0 ? t('lc.stat_free') : t('lc.stat_fare')}</dt>
            </div>
          </dl>
        )}

        <h2 id="route-title" className={`${H2} mt-10`}>{t('lc.way')}</h2>
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10">
          <div className="min-w-0">
            {/* One card, one rail: each leg's line color runs down the left, as transit apps draw a trip. */}
            <ol className="rounded-[16px] bg-white px-4 py-2 sm:px-5">
              {route.steps.map((st, i) => {
                const free = isFreeFromLogan(st)
                return (
                  <li key={`${st.label}-${i}`} className="grid grid-cols-[14px_minmax(0,1fr)] gap-3 py-3">
                    <span aria-hidden="true" className="mt-1 w-[6px] justify-self-center rounded-full" style={{ backgroundColor: st.color }} />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <LineIcon step={st} />
                        <span className="rounded-md px-2 py-1 text-[0.9375rem] font-extrabold leading-none" style={{ backgroundColor: st.color, color: st.textColor }}>
                          {lineName(st.label)}
                        </span>
                        {st.headsign && !st.shuttle && <span className="text-[1rem] text-navy/80">{t('lc.toward', { headsign: st.headsign })}</span>}
                        {free && <span className="rounded-full bg-forest/10 px-3 py-1 text-[0.875rem] font-bold text-forest">{t('lc.free')}</span>}
                      </div>
                      <p className="mt-2 text-[1.0625rem] leading-snug text-navy">
                        {i === 0 && everyTerminal ? t('lc.board_terminal') : st.boardStop ? t('lc.board', { board: stopName(st.boardStop) }) : null}
                      </p>
                      {st.alightStop && (
                        <p className="mt-1 text-[1.0625rem] font-bold leading-snug text-navy">
                          {t('lc.get_off', { alight: stopName(st.alightStop) })}
                          {st.numStops ? <span className="font-normal text-navy/80"> · {st.numStops === 1 ? t('lc.stop_one') : t('lc.stops', { n: st.numStops })}</span> : null}
                        </p>
                      )}
                      {i === 0 && bus && (
                        <figure className="m-0 mt-3 flex items-center gap-3">
                          <div className="relative h-[84px] w-[128px] shrink-0 overflow-hidden rounded-[10px]">
                            <Image src={bus.src} alt={t('lc.bus_alt', { line: lineName(st.label) })} fill sizes="128px" className="object-cover" />
                          </div>
                          <figcaption className="min-w-0">
                            <span className="block text-[1rem] font-bold leading-snug text-navy">{t('lc.look_for')}</span>
                            <span className="mt-1 block text-[13px] leading-snug text-navy/80">
                              <PhotoCredit text={t('lc.photo_by', { who: bus.credit })} url={bus.url} />
                            </span>
                          </figcaption>
                        </figure>
                      )}
                    </div>
                  </li>
                )
              })}
              <li className="grid grid-cols-[14px_minmax(0,1fr)] gap-3 border-t border-navy/10 py-3 text-[1.0625rem] leading-snug text-navy">
                <span aria-hidden="true" className="mt-1.5 h-3 w-3 justify-self-center rounded-full border-[3px] border-navy" />
                <span>
                  <b>{t('lc.walk_to', { place })}</b>
                  {lastWalk?.minutes ? <span className="text-navy/80"> · {t('lc.walk_min', { n: lastWalk.minutes })}</span> : null}
                  {campusPhoto && (
                    <figure className="m-0 mt-3 lg:hidden">
                      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[12px]">
                        <Image src={campusPhoto.src} alt={t('lc.campus_alt', { school: s.shortName })} fill sizes="(min-width: 640px) 560px, 100vw" className="object-cover" />
                      </div>
                      <figcaption className="mt-1 text-[13px] leading-snug text-navy/80">
                        <PhotoCredit text={t('lc.photo_by', { who: campusPhoto.credit })} url={campusPhoto.url} />
                      </figcaption>
                    </figure>
                  )}
                </span>
              </li>
            </ol>
            {route.fare.amount > 0 && change && <p className="mt-4 text-[1rem] leading-[1.55] text-navy">{t('lc.pay', { fare: dollars(route.fare.amount), change })}</p>}

          </div>

          <div className="min-w-0">
            <div className="overflow-hidden rounded-[16px] bg-white">
              <StaticMapSvg
                center={{ lat: (LOGAN_FROM.lat + s.lat) / 2, lng: (LOGAN_FROM.lng + s.lng) / 2 }}
                lines={lines}
                markers={[{ kind: 'home', lat: LOGAN_FROM.lat, lng: LOGAN_FROM.lng }]}
                homeColor="#185FA5"
                endPoint={{ lat: s.lat, lng: s.lng }}
                fitPoints={fitPoints}
                width={460}
                height={420}
                maxHalf={{ lat: 1, lng: 1 }}
                minZoom={9}
                lineWidth={5}
                title={t('lc.map_title', { place })}
                className="block h-[300px] w-full sm:h-[420px]"
              />
            </div>
            <a href={google} target="_blank" rel="noopener noreferrer" className={`${GHOST} mt-3`}>{t('lc.google')}</a>
          </div>
        </div>
        <p className="mt-6 text-[0.9375rem] leading-relaxed text-navy/80">
          {t('lc.source', { date: siteDate(locale, `${checked}T12:00:00Z`, { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) })}
        </p>
      </section>

      {!route.noService && share}
    </div>
  )
}
