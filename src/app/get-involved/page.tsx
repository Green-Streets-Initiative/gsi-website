import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import VolunteerSignup from './VolunteerSignup'

/**
 * /get-involved: the volunteer sign-up (Keith 2026-12-11, option A of the
 * mockups): five questions, one per screen, then two or three next steps
 * that fit, smallest first, with tabling last as the step up. Plan: Shift
 * docs/programs/volunteers/volunteer-pathways-plan-2026-12-11.md. Matching
 * rules: lib/volunteer/steps.ts. Metadata lives in layout.tsx.
 */


export default function GetInvolvedPage() {
  return (
    <>
      <Nav variant="light" />
      <main className="min-h-screen bg-white pt-[60px]">
        <VolunteerSignup />
      </main>
      <Footer variant="light" newsletter={false} />
    </>
  )
}
