/**
 * The Commercial Break share kit's judges, links and pictures. Its words, in
 * four languages, are in src/lib/site-strings/share-kit.ts.
 */
import type { T } from '@/lib/site-i18n'
import type { KitKey } from '@/lib/site-strings/share-kit'

export const KIT_SLUG = 'commercial-break'
const PAGE = 'https://www.gogreenstreets.org/challenges/commercial-break'
const IMG = '/challenges/commercial-break/kit'

export type Judge = { key: string; first: string; name: string; org: string; card: string }

/** One row per named judge. The card files are drawn by scripts/commercial-break-cards/render.mjs. */
const JUDGES: Judge[] = [
  { key: 'walkmass', first: 'Emma', name: 'Emma Itri', org: 'WalkMass', card: 'judge-walkmass' },
  { key: 'smc', first: 'Pablo', name: 'Pablo Torroella', org: 'Somerville Media Center', card: 'judge-smc' },
  { key: 'transitmatters', first: 'Chris', name: 'Chris Friend', org: 'TransitMatters', card: 'judge-transitmatters' },
  { key: 'adclub', first: 'Courtney', name: 'Courtney Doyle', org: 'The Ad Club', card: 'judge-adclub' },
  { key: 'janie', first: 'Janie', name: 'Janie Katz-Christy', org: 'Green Streets Initiative', card: 'judge-janie' },
  { key: 'sophie', first: 'Sophie', name: 'Sophie Schmitt', org: 'Green Streets Initiative', card: 'judge-sophie' },
  { key: 'bcu', first: 'Tiffany', name: 'Tiffany Cogell', org: 'Boston Cyclists Union', card: 'judge-bcu' },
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

export type Card = { id: string; label: string; square: string; story: string; alt: string }

/** The cards' words are drawn in each language: English at the top of kit/, the others in kit/<locale>/. */
export function cardsFor(judge: Judge | null, t: T<KitKey>, locale = 'en'): Card[] {
  const dir = locale === 'en' ? IMG : `${IMG}/${locale}`
  const contest: Card = {
    id: 'Contest card',
    label: t('card.contest'),
    square: `${dir}/contest-square.jpg`,
    story: `${dir}/contest-story.jpg`,
    alt: t('card.contest_alt'),
  }
  if (!judge) return [contest]
  return [
    {
      id: 'Your judge card',
      label: t('card.judge'),
      square: `${dir}/${judge.card}-square.jpg`,
      story: `${dir}/${judge.card}-story.jpg`,
      alt: t('card.judge_alt', { name: judge.name, org: judge.org }),
    },
    contest,
  ]
}

/** id stays English so the share taps count the same in every language. */
export type Post = { id: string; label: string; text: string }

export function postsFor(judge: Judge | null, full: string, t: T<KitKey>): Post[] {
  const link = shown(full)
  const short: Post = { id: 'Short post', label: t('post.short_label'), text: t('post.short', { link }) }
  const end = judge ? t('post.news_end_judge', { name: judge.name, org: judge.org, link }) : t('post.news_end', { link })
  const newsletter: Post = { id: 'Newsletter paragraph', label: t('post.news_label'), text: `${t('post.news')} ${end}` }
  if (!judge) return [short, newsletter]
  return [
    { id: 'For your own account', label: t('post.own_label'), text: t('post.own', { link }) },
    { id: "For your organization's account", label: t('post.org_label'), text: t('post.org', { name: judge.name, link }) },
    short,
    newsletter,
  ]
}

/** The facts for anyone writing their own post. From the rules and the challenge row. */
const FACT_KEYS = ['make', 'wins', 'who', 'how', 'prizes', 'run', 'dates'] as const
export const factsFor = (t: T<KitKey>) =>
  FACT_KEYS.map((k) => ({ k: t(`facts.${k}_k` as KitKey), v: t(`facts.${k}_v` as KitKey) }))
