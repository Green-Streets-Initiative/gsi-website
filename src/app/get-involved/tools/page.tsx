import type { Metadata } from 'next'
import Link from 'next/link'
import { pageMetadata } from '@/lib/seo'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import { CONTAINER } from '../../move-in/sign'
import CopyToolLink from './CopyToolLink'
import Image from 'next/image'
import PhotoCredit from '@/components/PhotoCredit'
import { PHOTOS } from '@/components/together/photos'

export const metadata: Metadata = pageMetadata({
  title: 'Help a friend who’s moving or starting a new job | Green Streets Initiative',
  description:
    'When a friend moves or starts a new job, show them every way to get there. Free maps, route planners and bike lessons to send them.',
  path: '/get-involved/tools',
  ogImage: '/images/together/together-share.jpg',
})

const HEAD = '[font-family:var(--font-overpass),Trebuchet_MS,sans-serif] font-extrabold text-navy'

/**
 * Volunteer step "Help someone starting something new" (Keith 2026-12-11):
 * people try a new way to get around at moments of change, so volunteers
 * send the free tool that fits. Promotes the tools and the approach, never
 * the app or a campaign.
 */
const MOMENTS: { moment: string; tool: string; line: string; href: string }[] = [
  { moment: 'Moving to a new home', tool: 'A map of the new neighborhood', line: 'T stops, buses, bike share and bike paths around any address.', href: '/nearby' },
  { moment: 'Starting a new job or school', tool: 'A route planner', line: 'Walking, biking, transit and driving there, side by side, with weekly costs.', href: '/trip' },
  { moment: 'Down to one car at home', tool: 'A drive-time calculator', line: 'How long each car trip would take on foot, by bike or on transit, and what each costs.', href: '/commute-advisor' },
  { moment: 'Wants to start biking', tool: 'A free bike lesson', line: 'One on one with a local instructor, on the streets they’ll ride.', href: '/bike-lessons' },
  { moment: 'Nervous about the first trip', tool: 'Someone to go along', line: 'We introduce them to a neighbor who makes the first trip with them.', href: '/together' },
]

const APPROACH = [
  { n: 1, title: 'Ask', line: 'How will you get to the new place?' },
  { n: 2, title: 'Show', line: 'Send the tool that fits, and look at it together.' },
  { n: 3, title: 'Go along', line: 'If you like, make the first trip with them.' },
]

export default function VolunteerToolsPage() {
  return (
    <>
      <Nav variant="light" />
      <main className="min-h-screen bg-white pt-[60px]">
        <div className={CONTAINER}>
          <div className="mx-auto max-w-[860px] py-10 md:py-14">
            <h1 className={`${HEAD} text-[34px] leading-[1.1] md:text-[44px]`}>Help a friend who&apos;s moving or starting a new job</h1>
            <p className="mt-3 max-w-[620px] text-[18px] leading-snug text-navy/85">
              When a friend moves or starts a new job, they&apos;re working out how to get there. You can help them see every option.
            </p>

            <figure className="m-0 mt-7 grid gap-1.5">
              <div className="relative h-[220px] overflow-hidden rounded-[20px] md:h-[320px]">
                <Image
                  src={PHOTOS.concord.src}
                  alt="Two people with bikes stepping onto a commuter train at Concord station"
                  fill
                  priority
                  sizes="(min-width: 900px) 860px, 100vw"
                  className="object-cover"
                />
              </div>
              <figcaption className="text-[14px] text-navy/80">
                Concord station · <PhotoCredit text={`Photo: ${PHOTOS.concord.credit}`} url={PHOTOS.concord.url} />
              </figcaption>
            </figure>

            <ol className="mt-8 grid list-none gap-3 p-0 sm:grid-cols-3" aria-label="How to help">
              {APPROACH.map((s) => (
                <li key={s.n} className="flex gap-3 rounded-[16px] bg-[#F4F1EA] p-5">
                  <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#2D6A4F] text-[17px] font-bold text-white">{s.n}</span>
                  <span className="grid gap-1">
                    <span className={`${HEAD} text-[20px] leading-tight`}>{s.title}</span>
                    <span className="text-[16px] leading-snug text-navy/85">{s.line}</span>
                  </span>
                </li>
              ))}
            </ol>

            <h2 className={`${HEAD} mt-12 text-[26px] leading-tight`}>What to send</h2>
            <p className="mt-2 text-[17px] text-navy/85">All free from Green Streets.</p>
            <ul className="mt-5 grid list-none gap-3 p-0 sm:grid-cols-2">
              {MOMENTS.map((m) => (
                <li key={m.href} className="grid content-start gap-2 rounded-[16px] border-[1.5px] border-navy/12 p-5">
                  <p className="text-[15px] font-bold text-[#2D6A4F]">{m.moment}</p>
                  <p className={`${HEAD} text-[21px] leading-tight`}>{m.tool}</p>
                  <p className="text-[16px] leading-snug text-navy/85">{m.line}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-4">
                    <CopyToolLink href={m.href} tool={m.tool} moment={m.moment} />
                    <Link href={m.href} className="text-[16px] font-semibold text-[#2D6A4F] underline underline-offset-2">See it</Link>
                  </div>
                </li>
              ))}
            </ul>

            <p className="mt-10 text-[15px] text-navy/80">
              Questions? Email <a className="underline" href="mailto:info@gogreenstreets.org">info@gogreenstreets.org</a>.
            </p>
          </div>
        </div>
      </main>
      <Footer variant="light" />
    </>
  )
}
