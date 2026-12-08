/**
 * The Commercial Break share kit's content. The posts were written through
 * the copy skills and three blind reader rounds (Shift repo:
 * docs/programs/marketing/creative-challenges-outreach/reader-test-outreach-2026-12-02.md,
 * Round 17; page lines revised in Round 18). Change them the same way, never by hand.
 */

export const KIT_SLUG = 'commercial-break'
const PAGE = 'https://www.gogreenstreets.org/challenges/commercial-break'
const IMG = '/challenges/commercial-break/kit'

export type Judge = { key: string; first: string; name: string; org: string; card: string }

/** One row per named judge. The card files are rendered from the Shift repo's share-kit folder. */
const JUDGES: Judge[] = [
  { key: 'walkmass', first: 'Emma', name: 'Emma Itri', org: 'WalkMass', card: 'judge-walkmass' },
  { key: 'smc', first: 'Pablo', name: 'Pablo Torroella', org: 'Somerville Media Center', card: 'judge-smc' },
  { key: 'transitmatters', first: 'Chris', name: 'Chris Friend', org: 'TransitMatters', card: 'judge-transitmatters' },
]

export const judgeFor = (key: string) => JUDGES.find((j) => j.key === key) ?? null

/**
 * The link people paste. A short ?from=<org> tag reads well inside a post;
 * PostHog's $pageview keeps the full URL, so visits count by judge or group.
 */
export function linkFor(content: string) {
  return content ? `${PAGE}?from=${content}` : PAGE
}

/** The same link as it reads inside a post: no https://www. */
export const shown = (link: string) => link.replace('https://www.', '')

export type Card = { label: string; square: string; story: string; alt: string }

export function cardsFor(judge: Judge | null): Card[] {
  const contest: Card = {
    label: 'Contest card',
    square: `${IMG}/contest-square.jpg`,
    story: `${IMG}/contest-story.jpg`,
    alt: 'A phone recording a cyclist in a green bike lane beside an MBTA bus on Washington Street, Boston, with the words "Make a short ad for walking, biking or transit".',
  }
  if (!judge) return [contest]
  return [
    {
      label: 'Your judge card',
      square: `${IMG}/${judge.card}-square.jpg`,
      story: `${IMG}/${judge.card}-story.jpg`,
      alt: `A card reading "I'm judging a video ad contest, ${judge.name}, ${judge.org}", with the ${judge.org} logo.`,
    },
    contest,
  ]
}

export type Post = { label: string; text: string }

export function postsFor(judge: Judge | null, full: string): Post[] {
  const link = shown(full)
  const short: Post = {
    label: 'Short post (Bluesky, X, Threads)',
    text: `Green Streets' video contest: make a 30-60 second ad for walking, biking or the T. Five prizes, $500 for the best, and Green Streets pays to run the winners on Facebook and Instagram during Super Bowl week. Free, MA, 13+. By Jan 17: ${link}`,
  }
  const judgeLine = judge ? ` ${judge.name} from ${judge.org} is one of the judges, and entries close January 17: ${link}` : ` Entries close January 17: ${link}`
  const newsletter: Post = {
    label: 'Newsletter paragraph',
    text: `Green Streets Initiative, a Somerville nonprofit that helps people walk, bike and take transit, is running Commercial Break, a contest for 30 to 60 second video ads that get people walking, biking or riding the T or a bus. It's free for anyone 13 or older who lives or goes to college in Massachusetts, and 13 to 17 need a parent's OK. To enter, you upload your video or paste a YouTube, Vimeo or TikTok link on the contest page, with no account needed. Five ads win prizes: $500 for the best ad, $125 each for the best walking, biking and transit ads, and $125 for People's Choice. Green Streets pays to run all five on Facebook and Instagram across Massachusetts during Super Bowl week with the maker's name on them, and the video stays the maker's.${judgeLine}`,
  }
  if (!judge) return [short, newsletter]
  return [
    {
      label: 'For your own account',
      text: `I'm judging a video contest, and I'd love to see what you make. Commercial Break is looking for 30 to 60 second ads that get people walking, biking or riding the T or a bus. Shooting on a phone is fine, and it's free for anyone 13 or older who lives or goes to college in Massachusetts. Five ads win prizes, $500 for the best one, and Green Streets Initiative pays to run all five on Facebook and Instagram during Super Bowl week with your name on them. The video stays yours. Enter by January 17: ${link}`,
    },
    {
      label: "For your organization's account",
      text: `Our own ${judge.name} is judging Commercial Break, a video contest from Green Streets Initiative, a Massachusetts nonprofit that helps people walk, bike and take transit. They're looking for 30 to 60 second ads that get people walking, biking or riding the T or a bus. A phone works fine, and it's free for anyone 13 or older in Massachusetts. Five ads win prizes, $500 for the best one, and Green Streets pays to run all five on Facebook and Instagram during Super Bowl week with the maker's name. You keep the rights to your video. Enter by January 17: ${link}`,
    },
    short,
    newsletter,
  ]
}

/** The facts for anyone writing their own post. From the rules and the challenge row. */
export const FACTS: { k: string; v: string }[] = [
  { k: 'What to make', v: 'A 30 to 60 second video ad that gets people walking, biking or riding the T or a bus in Massachusetts. A phone is fine.' },
  { k: 'What wins', v: 'Funny, moving, or it just makes people want to go. Show something true about the trip, the place or the people, and keep it kind to everyone, drivers included.' },
  { k: 'Who can enter', v: "Anyone 13 or older who lives in Massachusetts or goes to college here. 13 to 17 need a parent's OK by email. Free, up to 3 entries each." },
  { k: 'How to enter', v: 'Upload the video or paste a YouTube, Vimeo or TikTok link on the contest page. No account needed.' },
  { k: 'Prizes', v: "$500 for the best ad. $125 each for the best walking, biking and transit ads. $125 People's Choice, from a public vote." },
  { k: 'The ad run', v: "Green Streets pays to run the five winning ads on Facebook and Instagram across Massachusetts during Super Bowl week, with the maker's name. Makers keep the rights to their video." },
  { k: 'Dates', v: 'Entries close January 17. Ten finalists go to a public vote January 27 to February 7. Winners named February 9.' },
]
