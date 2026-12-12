import type { Metadata } from 'next'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import { CONTAINER } from '../move-in/sign'
import DataPortal from './DataPortal'

export const metadata: Metadata = {
  title: 'Walk audit data for partners | Green Streets Initiative',
  description: 'Walk audits, sidewalk reports and path conditions for the groups we share them with.',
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
