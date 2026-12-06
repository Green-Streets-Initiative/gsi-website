import type { Metadata } from 'next'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import PayoutPage from './PayoutPage'

/**
 * Green Streets' page for one instructor payment (Shift 01938), from the
 * Monday "Pay instructors today" email. Who, how much, how; "I've paid" emails
 * the instructor a receipt. No login: the link is the key. Never indexed.
 */
export const metadata: Metadata = {
  title: 'Pay an instructor',
  robots: { index: false, follow: false },
}

export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  return (
    <>
      <Nav variant="light" />
      <main className="bg-cream px-4 pb-16" style={{ paddingTop: '84px' }}>
        <div className="mx-auto w-full max-w-[520px]">
          <PayoutPage token={token} />
        </div>
      </main>
      <Footer variant="light" />
    </>
  )
}
