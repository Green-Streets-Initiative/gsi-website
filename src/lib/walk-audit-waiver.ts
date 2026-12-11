// The walk audit waiver (Keith approved the wording 2026-12-11). Every walker
// agrees before the walk screen opens. Each signature keeps the exact text
// below with the version, the name and the time (Shift 01976,
// sign_walk_audit_waiver), the same way the employer agreement keeps its text.
//
// Changing the words? Bump WAIVER_VERSION: everyone signs the new version the
// next time they open the link.

export const WAIVER_VERSION = '2026-12-11'

export const WAIVER_TITLE = 'Walk audit waiver'

export const WAIVER_PARAGRAPHS = [
  'I am choosing to join this walk audit. Walking on public streets has risks. Traffic, uneven sidewalks, ice and weather could hurt me.',
  'I will follow traffic laws, stay on sidewalks and paths, and cross at crossings. I will not step into the street to take a photo. I will stop if I feel unsafe.',
  "I am responsible for my own safety. I give up any claim against Green Streets Initiative, the walk's organizer, and their volunteers and staff for injury, loss or damage from taking part. This does not cover gross negligence or harm done on purpose.",
  'Green Streets Initiative may share my photos and notes from this walk with the city and in reports about the walk. My name stays off those reports.',
  'I am 18 or older. If I sign for my child, I agree to all of this for them too.',
]

/** The exact words saved with each signature. */
export function waiverText(): string {
  return [WAIVER_TITLE, ...WAIVER_PARAGRAPHS].join('\n\n')
}

export const waiverKey = (token: string) => `shift-walk-audit-waiver:${token}`
