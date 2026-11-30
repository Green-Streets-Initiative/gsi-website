import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import QRCode from 'qrcode'
import { Bike } from 'lucide-react'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { lessonReaches } from '@/lib/server/kit-lesson'
import { LESSON_LINK, kitLink } from '@/lib/towns/kit'
import PrintButton from '@/app/nearby/print/PrintButton'

/**
 * The card in a getting-around kit (PLG L-31): one letter page that goes in
 * the envelope with the Nearby sheet for the same home. The free bike lesson
 * (when an instructor rides there) and Shift, each with its own QR code. The
 * Shift code's QR carries the order's kit code, so a scan and a sign-up can be
 * counted against the order. Opened from GSI's order email; the link carries
 * the order's print token, so the id alone shows nothing.
 */

export const metadata: Metadata = { title: 'Getting-around kit card', robots: { index: false, follow: false } }
export const dynamic = 'force-dynamic'

const SITE = 'https://www.gogreenstreets.org'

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
  const lessonQr = lesson ? await qr(LESSON_LINK) : null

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
      <main className="mx-auto max-w-[7.5in] bg-white px-2 py-8 text-[#191A2E] print:py-0">
        <header className="flex items-end justify-between border-b-2 border-[#191A2E] pb-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/gsi-wordmark.png" alt="Green Streets Initiative" width={220} height={32} className="h-8 w-auto" />
          <p className="text-[1rem] font-semibold">Getting around from {label}</p>
        </header>

        {lessonQr && (
          <section className="mt-8 grid grid-cols-[1fr_1.6in] items-center gap-8 rounded-[16px] bg-[#F4F8EE] p-7">
            <div>
              <p className="flex items-center gap-2 text-[0.9375rem] font-bold uppercase tracking-[0.08em] text-[#2D6A4F]">
                <Bike size={18} aria-hidden /> Free
              </p>
              <h2 className="mt-1 font-serif text-[2rem] leading-[1.1]">A bike lesson near home</h2>
              <p className="mt-3 text-[1.0625rem] leading-relaxed">
                A Green Streets instructor rides with you on your own streets, at a time that suits you. For anyone who can ride a bike but feels nervous in traffic.
              </p>
              <p className="mt-3 text-[1rem] font-semibold">Scan, or go to gogreenstreets.org/bike-lessons</p>
            </div>
            <div className="qr aspect-square w-[1.6in]" dangerouslySetInnerHTML={{ __html: lessonQr }} />
          </section>
        )}

        <section className="mt-6 grid grid-cols-[1.25in_1fr_1.6in] items-center gap-6 rounded-[16px] border-2 border-[#191A2E]/10 p-7">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/shift-app/around-you-home.png" alt="Shift showing the next trains and buses near home" width={240} height={520} className="w-[1.25in] rounded-[12px] border border-[#191A2E]/10" />
          <div>
            <h2 className="font-serif text-[2rem] leading-[1.1]">Plan trips from home on your phone</h2>
            <p className="mt-3 text-[1.0625rem] leading-relaxed">
              Shift shows your walk, bike and T options from {label}, with the next trains and buses, and adds up each trip you make. Free, from Green Streets.
            </p>
            <p className="mt-3 text-[1rem] font-semibold">Scan to get Shift</p>
          </div>
          <div className="qr aspect-square w-[1.6in]" dangerouslySetInnerHTML={{ __html: shiftQr }} />
        </section>

        <footer className="mt-8 border-t border-[#191A2E]/20 pt-3 text-[0.8125rem] leading-relaxed text-[#4A4D68]">
          Green Streets Initiative helps more people walk, bike and take transit. 501(c)(3) nonprofit · 519 Somerville Ave, Ste 2, Box 103, Somerville, MA 02143 · info@gogreenstreets.org · {SITE.replace('https://www.', '')}
        </footer>
      </main>
    </>
  )
}
