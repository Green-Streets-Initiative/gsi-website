import type { Metadata } from 'next'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import { CONTAINER } from '../../move-in/sign'
import AmbassadorMe from './AmbassadorMe'

export const metadata: Metadata = {
  title: 'Your ambassador page | Shift by Green Streets',
  description: 'Your Shift Ambassador handout with your own QR code, and the people who joined with your code.',
  robots: { index: false, follow: false },
}

export default function AmbassadorMePage() {
  return (
    <>
      <style>{`@media print {
        @page { size: letter; margin: 0.5in; }
        body { background: #fff !important; }
        body * { visibility: hidden; }
        .handout, .handout * { visibility: visible; }
        .handout { position: absolute; left: 0; top: 0; width: 100%; }
      }`}</style>
      <div className="print:hidden"><Nav variant="light" /></div>
      <main className="min-h-screen bg-cream pt-[60px] print:bg-white print:pt-0">
        <div className={CONTAINER}>
          <AmbassadorMe />
        </div>
      </main>
      <div className="print:hidden"><Footer /></div>
    </>
  )
}
