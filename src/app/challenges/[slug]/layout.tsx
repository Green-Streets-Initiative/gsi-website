/**
 * Every contest page: a word that can't fit on one line breaks rather than
 * pushing the page wider than the phone. It only matters when someone sets
 * very large text (a long word like "Massachusetts" at four times the size is
 * wider than a phone); at normal sizes nothing changes. break-word (and
 * not anywhere) so short words like "$500" never split inside a narrow
 * card (review 8).
 */
export default function ChallengeLayout({ children }: { children: React.ReactNode }) {
  return <div className="[overflow-wrap:break-word]">{children}</div>
}
