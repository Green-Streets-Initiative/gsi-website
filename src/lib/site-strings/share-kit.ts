/**
 * The Commercial Break share kit (/challenges/commercial-break/share), in four
 * languages. The English posts were written through the copy skills and blind
 * reader rounds (Shift repo:
 * docs/programs/marketing/creative-challenges-outreach/reader-test-outreach-2026-12-02.md,
 * Round 17; page lines revised in Round 18; still ads added 2026-12-08).
 * Change them the same way, never by hand. The other languages are in
 * share-kit.translations.ts.
 *
 * Slots: {link} is the tagged link as it reads in a post, {name}/{org}/{first}
 * the judge. The picture cards themselves are English, so the alt text quotes
 * their English words.
 */
import { defineStrings } from '@/lib/site-i18n'
import { kitEs, kitPtBR, kitZhHans } from './share-kit.translations'

export const kitEn = {
  'hero.title_judge': '{first}, thanks for judging',
  'hero.title': 'Help spread the word',
  'hero.lede': 'If you’d like to post about the contest, it’s all here, ready to copy or change.',

  'link.title': 'Your link',
  'link.lede_tagged': 'Use this link in your post. Green Streets sees one number from it: how many people visited the contest page from your post.',
  'link.lede': 'Use this link in your post.',
  'link.copy': 'Copy link',
  'copy': 'Copy',
  'copied': 'Copied',

  'pics.title': 'Pictures',
  'pics.lede': 'Square for feeds, tall for stories.',
  'pics.save_square': 'Save for a post',
  'pics.save_story': 'Save for a story',
  'card.contest': 'Contest card',
  'card.contest_alt':
    'A hand holds up a phone showing TV color bars on the Medford/Tufts Green Line platform, with the words "Make an ad that gets people walking, biking or taking transit. Send a video or an image. Six ads win gift cards, $500 for the best video, and all six run on Instagram and Facebook with the maker’s name. Enter by January 17."',
  'card.judge': 'Your judge card',
  'card.judge_alt': 'A card reading "I’m judging an ad contest, {name}, {org}", with the {org} logo, and "Make a video or image ad for walking, biking or transit. The best video wins a $500 gift card. Enter by January 17."',

  'words.title': 'Words to post',
  'words.lede': 'Copy one and change anything you like. Your link is already in it.',
  'post.short_label': 'Short post (Bluesky, X, Threads)',
  'post.short':
    'Make a 30‑60 second video or an image ad that gets people walking, biking or taking transit in Massachusetts. Best video wins a $500 gift card, best image ad $125, and the winners run as ads on Instagram and Facebook in Super Bowl week. By Jan 17: {link}',
  'post.news_label': 'Newsletter paragraph',
  'post.news':
    'Green Streets Initiative, a Somerville nonprofit that helps people walk, bike and take transit, is running Commercial Break, a contest for ads that get people walking, biking or taking a bus or train in Massachusetts. You can make a 30 to 60 second video, or an image ad: one picture, like a post in your feed. It’s free for anyone 13 or older who lives or goes to college in Massachusetts, and 13 to 17 need a parent’s OK. You enter on the contest page, with no account needed. Six ads win prizes: $500 for the best video ad, $125 each for the best walking, biking and transit videos, $125 for People’s Choice and $125 for the best image ad. Green Streets pays to run all six on Facebook and Instagram across Massachusetts during Super Bowl week with the maker’s name on them, and makers keep the copyright.',
  'post.news_end_judge': '{name} from {org} is one of the judges, and entries close January 17: {link}',
  'post.news_end': 'Entries close January 17: {link}',
  'post.own_label': 'For your own account',
  'post.own':
    'I’m judging an ad contest, and I’d love to see what you make. Commercial Break wants 30 to 60 second videos, or image ads, that get people walking, biking or taking a bus or train. A phone is fine, and it’s free for anyone 13 or older who lives or goes to college in Massachusetts. Six ads win prizes, $500 for the best video and $125 for the best image ad, and Green Streets Initiative pays to run all six on Facebook and Instagram during Super Bowl week with your name on them. Your ad stays yours. Enter by January 17: {link}',
  'post.org_label': 'For your organization’s account',
  'post.org':
    'Know someone who makes videos or graphics? Our own {name} is one of the judges for Commercial Break, an ad contest from Green Streets Initiative, a Massachusetts nonprofit. Make a 30 to 60 second video or an image ad that gets people walking, biking or taking a bus or train. Your phone is enough. The best video wins a $500 gift card, five more ads win $125 each, and all six run on Facebook and Instagram in Super Bowl week with your name on them. You keep the rights to your ad. It’s free for anyone 13 or older in Massachusetts. Enter by January 17: {link}',

  'facts.title': 'Writing your own?',
  'facts.lede': 'These are the facts to get right.',
  'facts.make_k': 'What to make',
  'facts.make_v': 'A 30 to 60 second video ad, or an image ad (one picture), that gets people walking, biking or taking a bus or train in Massachusetts. A phone is fine.',
  'facts.wins_k': 'What wins',
  'facts.wins_v': 'Funny, moving, or it just makes people want to go. Show something true about the trip, the place or the people, and keep it kind to everyone, drivers included.',
  'facts.who_k': 'Who can enter',
  'facts.who_v': 'Anyone 13 or older who lives in Massachusetts or goes to college here. 13 to 17 need a parent’s OK by email. Free, up to 3 entries each.',
  'facts.how_k': 'How to enter',
  'facts.how_v': 'Upload the video or image, or paste a YouTube, Vimeo or TikTok link, on the contest page. No account needed.',
  'facts.prizes_k': 'Prizes',
  'facts.prizes_v': '$500 for the best video ad. $125 each for the best walking, biking and transit videos. $125 People’s Choice, from a public vote. $125 for the best image ad, picked by the judges.',
  'facts.run_k': 'The ad run',
  'facts.run_v': 'Green Streets pays to run the six winning ads on Facebook and Instagram across Massachusetts during Super Bowl week, with the maker’s name. Makers keep the rights to their ad.',
  'facts.dates_k': 'Dates',
  'facts.dates_v': 'Entries close January 17. The judges pick up to 10 finalists, videos and image ads, for a public vote from January 27 to February 7. Winners are named February 9.',

  'end.rules': 'Read the full rules',
  'end.questions': 'Questions? Email {email}.',
} as const

export type KitKey = keyof typeof kitEn

export const kitStrings = defineStrings(kitEn as Record<KitKey, string>, {
  es: kitEs,
  'pt-BR': kitPtBR,
  'zh-Hans': kitZhHans,
})
