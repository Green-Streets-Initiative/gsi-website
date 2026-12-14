import type { Metadata } from 'next'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import { CONTAINER } from '../move-in/sign'
import DataPortal from './DataPortal'

export const metadata: Metadata = {
  title: 'Walk audit data for partners | Green Streets Initiative',
  description: 'What neighbors found on walk audits, stop by stop, plus the repairs sent to each town. Free for town committees and walking and biking groups.',
  openGraph: {
    title: 'Walk audit data | Green Streets Initiative',
    description: 'What neighbors found on walk audits, stop by stop. Free for town committees and walking and biking groups.',
    images: [{ url: '/images/walk-audits/stop-questions-phone.jpg', width: 914, height: 1564 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Walk audit data | Green Streets Initiative',
    description: 'What neighbors found on walk audits, stop by stop. Free for town committees and walking and biking groups.',
    images: ['/images/walk-audits/stop-questions-phone.jpg'],
  },
  robots: { index: false, follow: false },
}

export default function DataPage() {
  return (
    <>
      <Nav variant="light" />
      <main className="min-h-screen bg-cream pt-[60px]">
        <div className={CONTAINER}>
          <DataPortal />
        </div>
      </main>
      <Footer />
    </>
  )
}
