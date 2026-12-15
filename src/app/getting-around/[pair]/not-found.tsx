import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import { CONTAINER, GSI_FONT, SignHero } from '@/app/move-in/sign'

/** A town pair we have no page for: send them to the list of pairs. */
export default function PairNotFound() {
  return (
    <div className="street min-h-screen bg-cream text-navy" style={{ fontFamily: GSI_FONT }}>
      <Nav variant="light" street />
      <SignHero
        title={<span className="block text-balance">We don&apos;t have that trip yet</span>}
        lede={
          <>
            <p>Pick your two towns from the trips we do have, or plan any trip from your own address.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a href="/getting-around" className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-white px-7 text-[16px] font-bold text-navy transition-opacity hover:opacity-90">
                See all town-to-town trips
              </a>
              <a href="/trip" className="inline-flex min-h-[48px] items-center justify-center rounded-full border-2 border-white px-7 text-[16px] font-bold text-white transition-opacity hover:opacity-90">
                Plan any trip
              </a>
            </div>
          </>
        }
      />
      <div className={`${CONTAINER} pb-12`} />
      <Footer variant="light" />
    </div>
  )
}
