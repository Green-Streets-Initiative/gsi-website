import { translator, type SiteLocale } from '@/lib/site-i18n'
import { creativeStrings } from '@/lib/site-strings/challenges'

/**
 * The contest hero's picture before the first ads arrive: an example ad in
 * three shots, on real credited photos, with the timecodes a 30 to 60 second
 * ad has room for. It shows the format and the length at a glance.
 */
const FRAMES = [
  { src: '/images/whats-new/shuttle-bus-reservoir.jpg', time: '0:00', key: 'story.open' },
  { src: '/images/together/concord-bikes-on-the-train.jpg', time: '0:20', key: 'story.switch' },
  { src: '/images/whats-new/minuteman-bikeway.jpg', time: '0:45', key: 'story.payoff' },
] as const

/** Each frame's credit, in frame order, shown under the frames as the photos' own credit line. */
const CREDITS = [
  { name: '4300streetcar', url: 'https://commons.wikimedia.org/wiki/File:MBTA_D_branch_shuttle_bus_at_Reservoir_September_2026.jpg', license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/' },
  { name: '4300streetcar', url: 'https://commons.wikimedia.org/wiki/File:Bicyclists_boarding_MBTA_train_in_Concord.jpg', license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/' },
  { name: 'Daderot', url: 'https://commons.wikimedia.org/wiki/File:Minuteman_Bikeway_-_Arlington,_MA_-_01.jpg', license: 'public domain', licenseUrl: null },
] as const

export default function Storyboard({ locale = 'en' }: { locale?: SiteLocale }) {
  const t = translator(creativeStrings, locale)
  return (
    <figure className="rounded-[20px] bg-navy p-3 shadow-[0_8px_24px_rgba(25,26,46,0.12)]">
      <ol className="grid grid-cols-3 gap-2">
        {FRAMES.map((f) => (
          <li key={f.time}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={f.src} alt="" className="aspect-[9/12] w-full rounded-[10px] object-cover" />
            <p className="mt-2 px-0.5 text-[14px] font-semibold leading-snug text-white">
              <span className="block font-headline text-[13px] font-bold text-white/75">{f.time}</span>
              {t(f.key)}
            </p>
          </li>
        ))}
      </ol>
      <figcaption className="mt-3 border-t border-white/20 px-0.5 pt-2 text-[14px] text-white/80">
        {t('story.caption')}
        <span className="mt-1.5 block text-[13px] leading-snug text-white/75">
          {t('story.credits')}{' '}
          {CREDITS.map((x, i) => (
            <span key={x.url}>
              {i > 0 && '; '}
              <a href={x.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{x.name}</a>
              {' / Wikimedia Commons, '}
              {x.licenseUrl ? <a href={x.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{x.license}</a> : x.license}
            </span>
          ))}
        </span>
      </figcaption>
    </figure>
  )
}
