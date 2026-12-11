import type { Metadata } from 'next'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import { GSI_FONT } from '@/app/move-in/sign'
import OfferAnswer from './OfferAnswer'

/**
 * An instructor's Yes / Can't for one free lesson request (Shift 01750),
 * reached only from the ask email; after Yes, the instructor's "We had the
 * lesson" (01870, ?a=after puts it first). Never indexed.
 */
export const metadata: Metadata = {
  title: 'A free lesson request',
  robots: { index: false, follow: false },
}

type Props = {
  params: Promise<{ token: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function Page({ params, searchParams }: Props) {
  const { token } = await params
  const a = (await searchParams).a
  const from = a === 'yes' || a === 'no' || a === 'after' ? a : null
  // ?league=1: the League step while its switch is off (Shift 01960), for the gate reviewer.
  const league = (await searchParams).league === '1'
  // ?days=1: picking the day while its switch is off (Shift 01969), for the gate reviewer.
  const daysPreview = (await searchParams).days === '1'
  // The learner's pages' street-sign type, so the whole lesson flow reads in one face (gate 2026-12-11, gate 1).
  return (
    <div className="street min-h-screen bg-cream text-navy" style={{ fontFamily: GSI_FONT }}>
      <Nav variant="light" street />
      <main className="bg-cream px-4 pb-16" style={{ paddingTop: '84px' }}>
        <div className="mx-auto w-full max-w-[520px]">
          <OfferAnswer token={token} from={from} league={league} daysPreview={daysPreview} />
        </div>
      </main>
      <Footer variant="light" />
    </div>
  )
}
