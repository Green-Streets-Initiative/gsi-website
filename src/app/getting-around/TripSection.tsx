import Image from 'next/image'
import StaticMapSvg from '@/components/nearby/StaticMapSvg'
import PhotoCredit from '@/components/PhotoCredit'
import { TrainIcon, BusIcon, FerryIcon } from '@/components/wayfinding/WayfindingIcons'
import { comfortColor } from '@/lib/comfort-colors'
import { placePhoto } from '@/lib/getting-around/photos'
import { tripAnchor } from '@/lib/getting-around/places'
import type { PlannedTrip, TStep } from '@/lib/server/getting-around'
import type { PrintLine, PrintMarker } from '@/lib/nearby/static-map'
import PRICES from '@/lib/facts/prices.json'
import CtaLink from './CtaLink'

/** Towns where every square on these pages has a Bluebikes dock. */
const BLUEBIKES_TOWNS = new Set(['Boston', 'Cambridge', 'Somerville', 'Brookline'])

/*
 * One trip on a /getting-around page: the three ways side by side (one row
 * each, the same columns: minutes as a bar, what it costs, what it's like),
 * the bike route drawn on our map in its comfort colors, the place it ends
 * at, and one button that opens the trip planner with both ends filled in.
 * Server-rendered: complete with no JavaScript.
 */

export const H2 = '[font-family:var(--font-overpass),Trebuchet_MS,sans-serif] text-[clamp(1.625rem,3.4vw,2.25rem)] font-extrabold leading-[1.08] text-navy'
const BUTTON =
  'inline-flex min-h-[48px] items-center justify-center rounded-full bg-navy px-7 text-[16px] font-bold text-white transition-opacity hover:opacity-90'

export function dollars(n: number): string {
  return n === 0 ? '$0' : `$${n.toFixed(2)}`
}

/** "Red Line", "Green Line D", "Bus 87": the name on the sign. */
export function lineName(s: Pick<TStep, 'line' | 'routeType'>): string {
  const l = s.line.trim()
  if (/^(Red|Orange|Blue|Mattapan)$/.test(l)) return `${l} Line`
  if (/^Green(-| )?([BCDE])?$/.test(l)) return l.replace(/^Green(-| )?/, 'Green Line ').trim()
  if (/^SL\d$/.test(l)) return `Silver Line ${l}`
  // Kendall's EZRide shuttle has been free to everyone since 2025.
  if (/^EZ ?Ride$/i.test(l)) return 'the free EZRide shuttle'
  if (s.routeType === 3 && /^\d/.test(l)) return `Bus ${l}`
  return l
}

/** "Red Line from Davis to Kendall/MIT, then Green Line D to Kenmore". */
export function tRoute(steps: TStep[]): string {
  return steps
    .map((s, i) => {
      const name = lineName(s)
      if (i === 0) return s.board && s.alight ? `${name} from ${s.board} to ${s.alight}` : name
      return s.alight ? `then ${name} to ${s.alight}` : `then ${name}`
    })
    .join(', ')
}

/** 4 → "4.0", so "4.0 of 4.4 miles" lines up. */
function mi(n: number): string {
  return n.toFixed(1)
}

function pathName(name: string): string {
  return name.replace(/^the /i, '')
}

/** The named path that carries most of the ride, if one does. */
export function mainPath(b: NonNullable<PlannedTrip['bike']>): string | null {
  const p = b.paths[0]
  return p && b.miles > 0 && p.miles >= b.miles / 2 ? pathName(p.name) : null
}

/** "4.0 of 4.4 miles on bike paths or protected bike lanes, 2.8 of them on the Somerville Community Path". */
export function bikeLine(b: NonNullable<PlannedTrip['bike']>): string {
  const p = b.paths[0]
  if (b.separatedMiles >= 0.3) {
    const on = `${mi(b.separatedMiles)} of ${mi(b.miles)} miles on bike paths or protected bike lanes`
    return p && p.miles >= 1 ? `${on}, ${mi(p.miles)} of them on the ${pathName(p.name)}` : on
  }
  return `${mi(b.miles)} miles, mostly on streets with painted bike lanes or none`
}

/** "Bus" when every leg is a bus, else "T" (the subway, a trolley or a mix). */
export function tName(steps: TStep[]): string {
  return steps.length > 0 && steps.every((s) => s.routeType === 3) ? 'Bus' : 'T'
}

function TIcon({ steps }: { steps: TStep[] }) {
  const t = steps.find((s) => s.routeType !== 3) ?? steps[0]
  const Icon = t?.routeType === 3 ? BusIcon : t?.routeType === 4 ? FerryIcon : TrainIcon
  return <Icon size={20} />
}

function BikeIcon() {
  return (
    <svg width={20} height={20} viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
      <path d="M208,112a47.81,47.81,0,0,0-16.93,3.09L165.93,72H192a8,8,0,0,1,8,8,8,8,0,0,0,16,0,24,24,0,0,0-24-24H152a8,8,0,0,0-6.91,12l11.65,20H99.26L82.91,60A8,8,0,0,0,76,56H48a8,8,0,0,0,0,16H71.41L85.12,95.51,69.41,117.06a47.87,47.87,0,0,0-21.41-5,48,48,0,1,0,32.38,83.38,8,8,0,1,0-10.84-11.75A32,32,0,1,1,60.4,130.34L41.54,156.21a8,8,0,1,0,12.92,9.43L96.38,108h66.85l10.71,18.38A48,48,0,1,0,208,112Zm0,80a32,32,0,0,1-21.08-56.06l14.17,24.3A8,8,0,1,0,214.91,152.2l-14.17-24.3A32,32,0,1,1,208,192ZM103.36,92l4.06,4H140l-9.33-16H112Z" />
    </svg>
  )
}

function WalkIcon() {
  return (
    <svg width={20} height={20} viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
      <path d="M152,80a32,32,0,1,0-32-32A32,32,0,0,0,152,80Zm0-48a16,16,0,1,1-16,16A16,16,0,0,1,152,32Zm64,112a8,8,0,0,1-8,8c-35.31,0-52.95-17.81-67.12-32.12-2.74-2.77-5.36-5.4-8-7.84l-13.43,30.88,37.2,26.57A8,8,0,0,1,160,176v56a8,8,0,0,1-16,0V180.12l-31.07-22.2L79.34,235.19A8,8,0,0,1,72,240a7.84,7.84,0,0,1-3.19-.67,8,8,0,0,1-4.15-10.52l54.08-124.37c-9.31-1.65-20.92,1.2-34.7,8.57a163.12,163.12,0,0,0-30.57,21.77,8,8,0,0,1-10.95-11.66c2.5-2.35,61.69-57.23,97.11-12.42,3.12,3.95,6.5,7.37,10.08,11C162.88,134.89,176.69,148.8,208,136A8,8,0,0,1,216,144Z" />
    </svg>
  )
}

type Row = { key: string; icon: React.ReactNode; name: string; minutes: number; cost: string; like: string }

/** The legend under every map: what each line color means for the rider. */
export function MapKey({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const text = tone === 'dark' ? 'text-white/85' : 'text-[#4A4D68]'
  const items: [string, string][] = [
    ['path', 'Bike path, no cars'],
    ['protected', 'Lane behind a curb or posts'],
    ['bike_lane', 'Painted lane'],
    ['shared_road', 'No bike lane'],
  ]
  return (
    <ul className={`mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[0.9375rem] leading-snug ${text}`}>
      {items.map(([rating, label]) => (
        <li key={rating} className="inline-flex items-center gap-1.5">
          <span className="inline-block h-[4px] w-5 rounded-full" style={{ background: comfortColor(rating, true) }} />
          {label}
        </li>
      ))}
    </ul>
  )
}

/** The bike route on our drawn map, framed to show all of it. */
export function TripMap({ trip, width = 460, height = 345, className = 'h-full w-full' }: {
  trip: PlannedTrip
  width?: number
  height?: number
  className?: string
}) {
  const { from, to, bike } = trip
  const lines: PrintLine[] = (bike?.pieces ?? []).map((p) => ({ coords: p.coords, color: comfortColor(p.rating, true) }))
  const markers: PrintMarker[] = [{ lat: from.lat, lng: from.lng, kind: 'home', label: from.short }]
  const fit = [{ lat: from.lat, lng: from.lng }, { lat: to.lat, lng: to.lng }, ...lines.flatMap((l) => l.coords.map(([lng, lat]) => ({ lat, lng })))]
  const lats = fit.map((p) => p.lat)
  const lngs = fit.map((p) => p.lng)
  // Centered on the whole route, never clipped: the frame zooms out as far as
  // the longest ride needs (Quincy and Melrose to Boston are 10+ miles).
  const center = { lat: (Math.min(...lats) + Math.max(...lats)) / 2, lng: (Math.min(...lngs) + Math.max(...lngs)) / 2 }
  return (
    <StaticMapSvg
      center={center}
      lines={lines}
      markers={markers}
      endPoint={{ lat: to.lat, lng: to.lng }}
      fitPoints={fit}
      width={width}
      height={height}
      maxHalf={{ lat: 1, lng: 1 }}
      minZoom={9}
      lineWidth={4.5}
      className={className}
      title={`The bike route from ${from.name} to ${to.name}`}
    />
  )
}

export default function TripSection({ trip, plannerHref, picture, note, primary = false }: {
  trip: PlannedTrip
  plannerHref: string
  /** What sits beside the ways: the route map, or (for the trip whose map
   *  is already in the page's header) the photo of where it ends. */
  picture: 'map' | 'photo'
  /** A plain line under the ways, e.g. a cheaper way the planner didn't pick. */
  note?: string
  /** The page's busiest trip gets the full button; the rest a plain link,
   *  so the page doesn't repeat one button four times. */
  primary?: boolean
}) {
  const { from, to, transit, bike, walk } = trip
  const id = tripAnchor(from.id, to.id)
  const photo = picture === 'photo' ? placePhoto(to.id) : null

  const rows: Row[] = []
  if (transit) {
    rows.push({
      key: 't',
      icon: <TIcon steps={transit.steps} />,
      name: tName(transit.steps),
      minutes: transit.minutes,
      cost: transit.rail
        ? transit.fare == null
          ? 'Commuter Rail fare by zone'
          : transit.steps.every((s) => s.routeType === 2)
            ? `${dollars(transit.fare)} Commuter Rail ticket`
            : `${dollars(transit.fare)} in all: a Commuter Rail ticket plus a T fare`
        : transit.fare != null ? `${dollars(transit.fare)}: tap your phone or bank card as you board` : 'MBTA fare',
      like: tRoute(transit.steps),
    })
  }
  if (bike) {
    // A classic Bluebike is one price for a ride up to 30 minutes (prices.json).
    const share = bike.minutes <= 30 && BLUEBIKES_TOWNS.has(from.town) && BLUEBIKES_TOWNS.has(to.town)
    const cost = share ? `Free on your own bike, or ${dollars(PRICES.bluebikes.singleRide)} a ride on a Bluebike` : 'Free on your own bike'
    rows.push({ key: 'b', icon: <BikeIcon />, name: 'Bike', minutes: bike.minutes, cost, like: bikeLine(bike) })
  }
  if (walk) rows.push({ key: 'w', icon: <WalkIcon />, name: 'Walk', minutes: walk.minutes, cost: 'Free', like: `${mi(walk.miles)} miles` })
  rows.sort((a, b) => a.minutes - b.minutes)
  const longest = Math.max(...rows.map((r) => r.minutes))

  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-[80px] border-t-2 border-navy/10 pt-8 first-of-type:border-t-0 first-of-type:pt-0 lg:pt-10 lg:first-of-type:pt-0">
      <h2 id={`${id}-title`} className={H2}>{from.name.replace(/^the /, 'The ')} to {to.name}</h2>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)] lg:items-start lg:gap-10">
        <div className="min-w-0">
          <ul className="divide-y-2 divide-navy/[0.06] rounded-[16px] bg-white">
            {rows.map((r) => (
              <li key={r.key} className="px-4 py-3 sm:px-5">
                <div className="flex items-center gap-3">
                  <p className="flex w-[4.5rem] shrink-0 items-center gap-2 text-[1.0625rem] font-bold text-navy">
                    <span className="text-forest" aria-hidden="true">{r.icon}</span>
                    {r.name}
                  </p>
                  <div className="h-2 min-w-0 flex-1 rounded-full bg-navy/[0.06]" aria-hidden="true">
                    <div className="h-2 rounded-full bg-forest" style={{ width: `${Math.max(6, Math.round((r.minutes / longest) * 100))}%` }} />
                  </div>
                  <p className="shrink-0 text-[1rem] text-navy">
                    <span className="text-[1.5rem] font-extrabold leading-none tabular-nums">{r.minutes}</span> min
                  </p>
                </div>
                <p className="mt-1.5 text-pretty text-[1rem] font-bold leading-snug text-navy">{r.cost}</p>
                <p className="text-pretty text-[1rem] leading-snug text-[#4A4D68]">{r.like}</p>
              </li>
            ))}
          </ul>
          {note && <p className="mt-3 text-pretty text-[1rem] leading-snug text-navy">{note}</p>}
          {primary ? (
            <>
              <CtaLink href={plannerHref} cta="plan" trip={id} className={`${BUTTON} mt-4`}>Plan it from your address</CtaLink>
              <p className="mt-2 text-[1rem] leading-snug text-[#4A4D68]">
                Our trip planner opens with this trip, no sign-up. Then put in your own street as the start.
              </p>
            </>
          ) : (
            <p className="mt-4 text-[1.0625rem]">
              <CtaLink href={plannerHref} cta="plan" trip={id} className="font-bold text-navy underline underline-offset-2 hover:text-forest">Plan it from your address</CtaLink>
            </p>
          )}
        </div>

        <div className="min-w-0">
          {picture === 'map' && bike && bike.pieces.length > 0 && (
            <figure className="m-0">
              <div className="aspect-[4/3] w-full overflow-hidden rounded-[16px] border-2 border-navy/10">
                <TripMap trip={trip} />
              </div>
              {/* The key is under the header map; on a phone it isn't repeated. */}
              <div className="hidden lg:block"><MapKey /></div>
              <p className="mt-1 text-[13px] text-[#5B6075]">Map © OpenStreetMap contributors</p>
            </figure>
          )}
          {photo && (
            // The header already shows this trip's map, so on a phone the
            // photo would only make the page longer.
            <figure className="m-0 hidden lg:block">
              <Image src={photo.src} width={photo.width} height={photo.height} alt={photo.alt} sizes="(min-width: 1024px) 440px, 100vw" className="h-auto w-full rounded-[16px]" />
              <figcaption className="mt-2 text-[13px] leading-snug text-[#4A4D68]">
                {photo.alt}. <PhotoCredit text={`Photo: ${photo.credit}`} url={photo.url} />
              </figcaption>
            </figure>
          )}
        </div>
      </div>
    </section>
  )
}
