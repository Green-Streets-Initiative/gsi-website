import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import QRCode from 'qrcode'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { lessonReaches } from '@/lib/server/kit-lesson'
import { kitLink, lessonLink, zipOf } from '@/lib/towns/kit'
import ShiftWordmark from '@/components/brand/ShiftWordmark'
import PrintButton from '@/app/nearby/print/PrintButton'

/**
 * The card in a getting-around kit (PLG L-31): one letter page that goes in
 * the envelope with the Nearby sheet for the same home. The free bike lesson
 * (when an instructor rides there) and Shift, each with its own QR code.
 * Rebuilt 2026-11-30 to the house rules after Keith's review (no polish pass
 * the first time): Overpass and Trebuchet, no spaced-caps label, a street
 * photo and a real app screen with no member's name, the lesson code opening
 * the form with the home's ZIP, the Shift code landing on the app page. The
 * Shift code's QR carries the order's kit code, so a scan and a sign-up can be
 * counted against the order. Opened from GSI's order email; the link carries
 * the order's print token, so the id alone shows nothing.
 */

export const metadata: Metadata = { title: 'Getting-around kit card', robots: { index: false, follow: false } }
export const dynamic = 'force-dynamic'

const SITE = 'https://www.gogreenstreets.org'
const HEAD = "[font-family:var(--font-overpass),'Trebuchet_MS',sans-serif] text-[1.875rem] font-extrabold leading-[1.08]"

export default async function KitCardPage({ params, searchParams }: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ t?: string }>
}) {
  const { id } = await params
  const { t } = await searchParams
  if (!/^[0-9a-f-]{36}$/i.test(id) || !t) notFound()
  const { data: order } = await createServerSupabaseClient()
    .from('town_kit_orders')
    .select('id, town_slug, address, street, lat, lng, code, print_token')
    .eq('id', id)
    .maybeSingle()
  // A test or removed order: say so, rather than the site's general "couldn't
  // find that page" (Keith 2026-11-30 opened a test order's link after the
  // test rows were deleted).
  if (!order) {
    return (
      <main className="mx-auto max-w-[36rem] px-6 py-16 text-[#191A2E]">
        <h1 className="font-serif text-[2rem] leading-[1.1]">This kit order has been removed</h1>
        <p className="mt-3 text-[1.0625rem] leading-relaxed">
          It was a test or was taken off the list, so there is nothing to print. Each new order sends its own email to info@gogreenstreets.org with working links.
        </p>
      </main>
    )
  }
  if (order.print_token !== t) notFound()

  const label = order.street ?? order.address.split(',')[0]
  const sheet = `/nearby/print?lat=${order.lat.toFixed(5)}&lng=${order.lng.toFixed(5)}&label=${encodeURIComponent(label)}`
  const qr = (url: string) => QRCode.toString(url, { type: 'svg', margin: 0, color: { dark: '#191A2E', light: '#ffffff' } })
  const [lesson, shiftQr] = await Promise.all([lessonReaches(order.lat, order.lng), qr(kitLink(order.town_slug, order.code))])
  const lessonQr = lesson ? await qr(lessonLink(zipOf(order.address))) : null
  const home = order.address.split(',').slice(0, 2).join(',')

  return (
    <>
      <style>{`
        @page { size: letter; margin: 0.5in; }
        @media print { .no-print { display: none !important; } body { background: #fff !important; } }
        .qr svg { width: 100%; height: 100%; display: block; }
      `}</style>
      <div className="no-print sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 bg-[#191A2E] px-6 py-3 text-white">
        <p className="text-[0.9375rem]">Card for {order.address} · kit {order.code}</p>
        <div className="flex items-center gap-4">
          <a href={sheet} className="text-[0.9375rem] font-semibold text-white underline underline-offset-4">Neighborhood sheet</a>
          <PrintButton />
        </div>
      </div>
      {/* House look (docs/programs/design/system.md): Overpass headlines, Trebuchet
          body, the GSI wordmark as text, real photos and a real app screen. */}
      <main className="mx-auto max-w-[7.5in] bg-white px-2 py-8 font-[Trebuchet_MS,'Lucida_Grande',sans-serif] text-[#191A2E] print:py-0">
        <header className="flex items-end justify-between gap-6 border-b-2 border-[#191A2E] pb-3">
          <p className="text-[1.375rem] leading-none">
            <span className="font-bold text-[#2D6A4F]">Green Streets</span> Initiative
          </p>
          <p className="text-right text-[1rem] font-bold">For {home}</p>
        </header>

        {lessonQr && (
          <section className="mt-6 grid grid-cols-[2.5in_1fr_1.65in] items-center gap-6 rounded-[16px] bg-[#F4F8EE] p-6">
            <figure className="m-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/bike-lessons/washington-st-boston.jpg" alt="A Boston street with a green bike lane, a bus and a car" width={1400} height={934} className="h-[2.1in] w-full rounded-[10px] object-cover" style={{ objectPosition: '55% 35%' }} />
              <figcaption className="mt-1 text-[0.75rem] text-[#4A4D68]">Photo: Aaron Doucett / Unsplash</figcaption>
            </figure>
            <div>
              <h2 className={HEAD}>A free bike lesson on your own streets</h2>
              <p className="mt-3 text-[1.1875rem] leading-snug">
                An instructor rides with you near home, at a time that suits you. For anyone who can ride but feels nervous in traffic.
              </p>
            </div>
            <div className="text-center">
              <div className="qr mx-auto aspect-square w-[1.45in]" dangerouslySetInnerHTML={{ __html: lessonQr }} />
              <p className="mt-2 whitespace-nowrap text-[1rem] font-bold leading-tight">Scan to ask for one</p>
            </div>
          </section>
        )}

        <section className="mt-6 grid grid-cols-[1.75in_1fr_1.65in] items-center gap-6 rounded-[16px] border-2 border-[#191A2E]/10 p-6">
          {/* A real Around You screen: the T lines, bike lanes and next departures. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/shift-app/around-you.png" alt="Shift's map of nearby stops and bike lanes, with the next buses" width={640} height={1387} className="w-[1.75in] rounded-[14px] border border-[#191A2E]/15" />
          <div>
            <ShiftWordmark tone="dark" height={26} />
            <h2 className={`mt-3 ${HEAD}`}>The next bus and train from your door</h2>
            <p className="mt-3 text-[1.1875rem] leading-snug">
              Shift shows the stops nearest {order.street ?? 'home'} with when each bus and train leaves, and the bike lanes and Bluebikes docks on the map. The app is free.
            </p>
          </div>
          <div className="text-center">
            <div className="qr mx-auto aspect-square w-[1.45in]" dangerouslySetInnerHTML={{ __html: shiftQr }} />
            <p className="mt-2 whitespace-nowrap text-[1rem] font-bold leading-tight">Scan to get the app</p>
          </div>
        </section>

        <footer className="mt-6 border-t border-[#191A2E]/20 pt-3 text-[0.8125rem] leading-relaxed text-[#4A4D68]">
          Green Streets Initiative helps more people walk, bike and take transit. 501(c)(3) nonprofit · 519 Somerville Ave, Ste 2, Box 103, Somerville, MA 02143 · info@gogreenstreets.org · {SITE.replace('https://www.', '')}
        </footer>
      </main>
    </>
  )
}
