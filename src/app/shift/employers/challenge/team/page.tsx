import { redirect } from 'next/navigation'

// The link in the note a Shift member sends their own HR from the app's
// "Bring your workplace" card (Shift lib/workplace-champion.ts, employer item
// 37). A clean address in the note (readers took ?from= for a tracking code);
// it lands on the challenge page with from=shift-member, which the sign-up
// form passes on so the team is tagged emp-champion.
export default function ChallengeFromTeammate() {
  redirect('/shift/employers/challenge?from=shift-member')
}
