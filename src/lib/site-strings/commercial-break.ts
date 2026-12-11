/**
 * The Commercial Break contest page (/challenges/commercial-break), its
 * on-page share box and the entry form's AI question, in four languages.
 *
 * The English was written through the copy skills and three blind reader
 * rounds (Shift repo: docs/programs/launches/commercial-break/
 * reader-test-page-2026-12-08.md). Change it the same way, never by hand.
 * The other languages are in commercial-break.translations.ts.
 */
import { defineStrings } from '@/lib/site-i18n'
import { breakEs, breakPtBR, breakZhHans } from './commercial-break.translations'

export const breakEn = {
  'meta.description':
    'Make a 30 to 60 second video ad or an image ad that gets people in Massachusetts to walk, bike, or take a bus or train. $1,125 in gift card prizes. Enter by January 17.',

  // First screen
  'hero.lede': 'Make a video or image ad that gets people in Massachusetts to walk, bike, or take a bus or train. The best video wins $500. The best walking, biking and transit videos win $125 each, and so do the best image ad and People’s Choice, picked by public vote. The six winning ads run on Facebook and Instagram during Super Bowl week.',
  'hero.lede_short': 'Make a video or image ad that gets people in Massachusetts to walk, bike, or take a bus or train. The six winning ads run on Facebook and Instagram during Super Bowl week.',
  'card.total': 'in gift cards',
  'card.top': '{amount} for the best video',
  'hero.lede_judging': 'Entries are closed, and the judges are scoring every ad. Next, the public votes on the finalists for People’s Choice. The six winning ads run on Facebook and Instagram during Super Bowl week.',
  'hero.lede_vote': 'The judges picked the finalists. Now you pick People’s Choice: watch the finalists below and vote for the ad you like best. The six winning ads run on Facebook and Instagram during Super Bowl week.',
  'hero.lede_results': 'The winners are in. Here are the six ads that run on Facebook and Instagram during Super Bowl week, and the people who made them.',
  'hero.photo_alt':
    'A hand holds up a phone showing TV color bars on the Medford/Tufts Green Line platform. A green trolley waits beside the platform on snowy tracks.',
  // The picture shown when the page link is pasted in a post or message.
  'og.alt':
    'A hand holds up a phone showing TV color bars on the Medford/Tufts Green Line platform, with the words "Make an ad that gets people walking, biking or taking transit. Send a video or an image. Six ads win gift cards, $500 for the best video, and all six run on Instagram and Facebook with the maker’s name. Enter by January 17."',
  'hero.photo_place': 'Medford/Tufts station, Medford',
  'hero.rec': 'REC',
  'facts.top': 'top prize gift card',
  'facts.prizes_n': '{n} prizes',
  'facts.total': '{total} in all',
  'facts.length': '{min} to {max} sec',
  'facts.shape': 'vertical, square or wide',
  'facts.last': 'last day to enter',
  // The prize log: six rows, one per winning ad (direction A, Keith 2026-12-09)
  'log.title': 'The six winning ads run Super Bowl week',
  'log.where': 'On Facebook and Instagram across Massachusetts, {range}',
  'log.col_prize': 'Prize',
  'log.col_who': 'Picked by',
  'log.col_length': 'Length',
  'log.col_card': 'Gift card',
  'log.who_grand': 'Judges’ pick',
  'log.who_judges': 'Judges’ pick',
  'log.who_vote': 'Public vote, {range}',
  'log.len_video': '{min} to {max} sec',
  'log.len_still': 'One image',
  'log.len_any': 'Video or image',
  'log.vote_tile': 'Public vote',
  'log.foot': 'Each ad can win one prize. It runs with its maker’s first name and last initial, or, if you’re 18 or older, a different name you pick when you enter. We announce the winners {date}.',
  'log.total': '{total} in all',
  // Under the Enter button: the first thing a maker asks (blind reader, 2026-12-09).
  // Keith's words, 2026-12-09.
  'hero.enter_by': 'Enter by {date}',
  'hero.open_to': 'Open to those 13 and older:',
  'hero.rules_link': 'see official rules',
  'hero.keep': 'Anyone 13 or older who lives or goes to college in Massachusetts can enter. No cost to enter. Prizes are gift cards for local shops, Amazon or Visa. You keep the copyright and can post your ad anywhere.',
  'hero.brief_1': 'Make it about walking, biking, or a bus or train.',
  'hero.brief_2': 'Make people want to try it. Funny or serious both work.',
  'hero.brief_3': 'Make it on your phone or computer and upload it here. No account needed.',
  // Keith 2026-12-11: the old line read like computerspeak; rewritten through the copy skill and three blind reader rounds (a mission clause read as boilerplate, naming the app read as "free ad for their app", "pays" read as paying the winners). flyer.who sits under the wordmark on the printed flyer.
  'hero.runby': 'Green Streets Initiative, a Somerville nonprofit, pays Facebook and Instagram to run the six winning ads.',
  'flyer.who': 'We’re a Somerville nonprofit, and we pay Facebook and Instagram to run the six winning ads.',

  // Links down the page
  'nav.aria': 'On this page',
  'nav.for': 'What to advertise',
  'nav.prizes': 'Prizes',
  'nav.dates': 'Dates',
  'nav.judges': 'Judges',
  'nav.allowed': 'What’s allowed',
  'nav.faq': 'Questions',

  // What your ad is for
  'for.title': 'What your ad should advertise',
  'for.p1':
    'Your ad is for one of three things: walking, biking, or riding a bus or train in Massachusetts. For a video ad, you choose one on the entry form. If it shows more than one, pick the one it’s mostly about. It can be funny or serious, and it can end however you like.',
  'for.p2': 'Make the ad about walking, biking or riding, and leave Green Streets’ name and logo out of it. Our name goes in the post around your ad. For a winning video, we also add one line after it ends: “Brought to you by Green Streets Initiative.” That line doesn’t count toward your 60 seconds.',
  'for.still': 'You can also enter an image ad: one picture, like an ad you’d see in your Facebook or Instagram feed. A carousel of several pictures doesn’t count. Photos, drawings, design and collage all count. Image ads have their own prize, Best image ad ({still}), picked by the judges, and they can be finalists in the public vote for People’s Choice too.',
  'for.credit_still': 'For an image ad, we write the post text above your image: your name and that line. Nothing is added to the image itself.',
  'card.walking': 'Walking',
  'card.biking': 'Biking',
  'card.transit': 'Bus or train',
  'card.prize': '{label}: {amount}',
  'card.walking_place': 'Derby Square, Salem',
  'card.biking_place': 'Norwottuck Rail Trail, Northampton',
  'card.transit_place': 'A PVTA bus on Main Street, Springfield',
  'card.walking_alt': 'People walking across a brick square in front of the Old Town Hall in Salem.',
  'card.biking_alt': 'Two people riding bikes across the Norwottuck Rail Trail bridge in Northampton.',
  'card.transit_alt': 'A red, white and blue PVTA bus on Main Street in Springfield.',

  // Prizes
  'prizes.title': 'Prizes',
  // The prize names as the challenge row has them, so they can be shown in each language.
  'prize.grand': 'Best video ad',
  'prize.walking': 'Best walking video',
  'prize.biking': 'Best biking video',
  'prize.transit': 'Best transit video',
  'prize.peoples_choice': 'People’s Choice',
  'prize.still': 'Best image ad',
  'group.video': 'Video ads',
  'group.still': 'Image ads',
  'group.all': 'Every ad',
  'prizes.note': 'Each prize is a digital gift card sent to your email. You pick the card: Amazon or Visa, which work anywhere, or one of over 120 local shops across Massachusetts. You can enter more than one ad, and each one can win.',
  'prizes.shops_title': 'A few of the shops you can pick',
  'prizes.shop_where': '{kind} in {town}',
  'prizes.kind_bike': 'Bike shop',
  'prizes.kind_bakery': 'Bakery and cafe',
  'prizes.kind_cafe': 'Cafe',
  'prizes.kind_restaurant': 'Restaurant',
  'prizes.kind_books': 'Bookstore',

  // Where the winning ads run
  'run.title': 'Where the winning ads run',
  'run.p': 'We buy ad space to run the six winning ads on Facebook and Instagram across Massachusetts from {range}, Super Bowl week. They run from our account, each with the name its maker entered it under. We may also use the winning ads in our own ads for up to three years after February 9, anywhere we post, with the same name on them. Other Massachusetts nonprofits that promote walking, biking or transit can do the same, for the same three years.',
  'run.caption': 'How a winning ad looks in a feed, posted from our account',
  'feed.sponsored': 'Sponsored',
  'feed.adby': 'Ad by',
  'feed.yourname': 'your name',
  'feed.endcard': 'Brought to you by Green Streets Initiative',
  'feed.photo_place': 'Worcester Union Station, Worcester',
  'feed.alt': 'A purple MBTA commuter rail train at the platform at Worcester Union Station.',

  // Dates
  'range': '{start} to {end}',
  'dates.title': 'Dates',
  'dates.enter': 'Enter your ad',
  'dates.enter_d': 'By {date} at 11:59 PM.',
  'dates.judges': 'Judges pick finalists',
  'dates.judges_d': 'The judges score every ad and name up to {n} finalists on {date}.',
  'dates.vote': 'The public votes',
  'dates.vote_d': '{range}. Anyone can vote once for People’s Choice by confirming an email address.',
  'dates.winners': 'Winners announced',
  'dates.winners_d': '{date}. We email everyone who entered, and the winning ads run {range}.',

  // Judges
  'judges.title': 'The judges',
  'judge.itri': 'Development and Communications Manager',
  'judge.torroella': 'Media Assistant',
  'judge.friend': 'Interim Executive Director',
  'judge.katzchristy': 'Founder Emeritus',
  'judge.doyle': 'Director of Brand & Channel Marketing',
  'judge.schmitt': 'Board member',
  'judge.cogell': 'Interim Executive Director',
  'judges.score': 'Each judge scores every ad from 1 to 5 on the same four things:',
  'score.1': 'Gets its point across',
  'score.2': 'A fresh idea',
  'score.3': 'Makes you want to walk, bike or ride',
  'score.4': 'Well made, whatever you made it with',
  'judges.note':
    'Judges don’t score how much an ad cost to make. A judge skips any ad from their own school, program or employer.',

  // What's allowed
  'allowed.title': 'What’s allowed',
  'allowed.1': '{min} to {max} seconds long.',
  'allowed.2': 'Vertical, square or widescreen.',
  'allowed.3': 'Upload an MP4, MOV or WebM file up to 100 MB, or paste a YouTube, Vimeo or TikTok link.',
  'allowed.4': 'Music you made, or music you have a license to use in an ad.',
  'allowed.5':
    'Anyone who can be recognized in your ad agreed to be in it, and anyone under 18 also has a parent’s OK. People in the background who can’t be picked out don’t need to be asked.',
  'allowed.6': 'Jokes about traffic or parking are fine. Ads that put down drivers or any group of people can’t win.',
  'allowed.7': 'Ads that show unsafe or illegal walking, biking or driving can’t win, like biking through a red light or holding a phone while driving.',
  'allowed.8': 'Up to {n} different ads per person.',
  'allowed.still': 'An image ad is a single picture: JPEG, PNG, WebP or HEIC, up to 40 MB, at least 1,080 pixels on its long side. A full-size export from your phone, Procreate or Canva works. Square or a little taller than wide (like 1,080 × 1,350 pixels) shows best in Facebook and Instagram feeds, and other shapes are accepted. Words on the image are fine.',
  'allowed.9': 'Teams can enter. One person enters for the team and receives the gift card, and the team decides how to share it. For a school or youth program team, a staff member enters and the gift card goes to the program.',

  // AI: disclosure only, judges judge (Keith 2026-12-08: no lists of allowed and banned uses).
  'ai.title': 'Did you use AI?',
  'ai.p':
    'If you used AI tools to make your ad, choose Yes on the entry form and say what you used them for. Not sure whether something counts? Say what you used. Judges see your answer, and so does anyone who opens your ad’s page.',

  // Questions
  'faq.title': 'Questions',
  'faq.who_q': 'Who runs this?',
  'faq.who_a':
    'Green Streets Initiative, a nonprofit in Somerville. We make Shift, a free app for planning trips on foot, by bike, by bus and by train.',
  'faq.own_q': 'Who owns my ad?',
  'faq.own_a':
    'You do, and you can use it however you like. Entering lets Green Streets show and share it on our website and social media with your name, and shorten, caption, subtitle or translate it. If your ad is one of the ten finalists, other Massachusetts nonprofits that promote walking, biking or transit, like WalkMass and MassBike, and community TV stations can show and share it too, with your name on it. If it wins, the walking, biking and transit groups can also run it as an ad for up to three years.',
  'faq.down_q': 'Can I take my ad down later?',
  'faq.down_a':
    'Yes, even if it won a prize. Email info@gogreenstreets.org. Within a week of your email, it’s off our website, any paid ad with it stops, and it won’t go in anything new.\n\nIf it’s a finalist, the other nonprofits that can share it stop their paid ads with it and leave it out of anything new too. If it won, you keep your prize.',
  'faq.enter_q': 'Who can enter?',
  'faq.enter_a': 'Anyone 13 or older who lives in Massachusetts or goes to college here. No cost to enter. That includes students whose home is in Massachusetts and whose school is in another state. If you’re 13 to 17, a parent or guardian OKs it by email first. Staff can enter for a school or youth program team, and the gift card is made out to the program.',
  'faq.where_q': 'I’m not near Boston. Is this for me?',
  'faq.where_a':
    'Yes. The contest is for all of Massachusetts. A bus or train means any public one: the WRTA in Worcester, the PVTA in the Pioneer Valley, commuter rail, the T.',
  'faq.need_q': 'What do I need to enter?',
  'faq.need_a':
    'Your video or image and an email address. We send a code to confirm your email, then you fill in one short form: a title, one line on what your ad says, for a video, whether it’s about walking, biking or transit, your name and town, and whether you used AI. You don’t need an account.\n\nYour email, town and full last name stay private. We use them to check you can enter and to send a prize.\n\nYour ad is credited to your first name and last initial, like Sam R. If you’re 18 or older, you can change that in the “Credit it as” box to any name, such as your full name, a team name or your Instagram handle.',
  'faq.gear_q': 'Do I need a camera or editing skills?',
  'faq.gear_a': 'No. A phone is enough to make it, and the judges score it on being “well made, whatever you made it with.”',
  'faq.music_q': 'Can I use a trending sound or CapCut music?',
  'faq.music_a': 'Only music that’s licensed for ads. Trending sounds on Instagram and TikTok aren’t. A TikTok link is fine when the music in it is licensed for ads. In CapCut, use tracks marked for commercial use. Free tracks on Pixabay Music work, and so does music you made.',
  'faq.examples_q': 'Where can I get ideas?',
  // Each {slot} becomes a link to that creator's Instagram or YouTube page (Keith 2026-12-08).
  'faq.examples_a': 'Watch people who already make videos for walking, biking and transit, such as {sam}, {utc}, {rovelo}, {pd}, {njb} and {otu}. They aren’t part of the contest.',
  'faq.win_q': 'How are winners picked?',
  'faq.win_a': 'The judges score every ad and pick up to {n} finalists for the public vote, videos and image ads. The top-scoring image ad is always a finalist, and other image ads can be too. The best-scoring video wins {grand}, the best walking, biking and transit videos win {category} each, and the image ad with the best judges’ score wins {still}. People’s Choice, also {category}, goes to the finalist with the most public votes, video or image.',
  'faq.vote_q': 'How does the vote work?',
  'faq.vote_a':
    'From {range}, anyone can vote for one finalist on this page. You confirm an email address, with no account, and you can change your vote until voting closes.',
  'faq.change_q': 'Can I change my ad after I enter?',
  'faq.change_a':
    'You can’t edit an ad once it’s in. To send a new version, email info@gogreenstreets.org and we’ll take the old one down, then enter the new one by {date} at 11:59 PM. An ad you took down doesn’t count toward your limit of {n} ads.',
  'faq.seen_q': 'Will people see my ad before the deadline?',
  'faq.seen_a': 'Yes. A quick automatic check looks for nudity or sexual content, gore or violence, and hateful content. Then your ad shows on this page with the other entries, usually within a few minutes. If you’re 13 to 17, it shows once your parent or guardian says OK.',
  'faq.hear_q': 'How will I hear the results?',
  'faq.hear_a': 'We email everyone who entered on the evening of {date}, when we announce the winners.',

  // Closing
  'closing.nfl': 'The ads run during Super Bowl week, but the contest isn’t connected to the NFL or any league.',
  'closing.email': 'info@gogreenstreets.org',

  // Pass it on
  'share.title': 'Know someone who makes videos, photos or designs?',
  'share.lede': 'Send them this page.',
  'share.email': 'Email',
  'share.flyer': 'Print a flyer',
  'share.copy_link': 'Copy link',
  'share.save_square': 'Save for a post',
  'share.save_story': 'Save for a story',
  'share.copy_post': 'Copy post',
  'share.copied': 'Copied',

  // The bar that stays at the foot of a phone screen
  'bar.by': 'By {date}',

  // The entry form's AI question, and the line on an ad's page
  // The email step says what comes next, so nobody confirms an email without knowing what the form asks.
  'enter.intro':
    'First, your email. We’ll send a code to confirm it, and we’ll email you the results when they’re in. Then you add your video or image and fill in one short form: a title, one line on what your ad says, whether you used AI, and your name and town.',
  'form.ai_q': 'Did you use AI tools to make this ad?',
  'form.ai_no': 'No',
  'form.ai_yes': 'Yes',
  'form.ai_what': 'What did you use AI for?',
  'form.ai_what_hint': 'A few words is enough: the app and what it did.',
  'form.ai_err': 'Tell us whether you used AI tools.',
  'form.ai_what_err': 'Say what you used AI for.',
  'form.confirm_err': 'Check the first three boxes to enter.',
  'entry.ai_made': 'AI used for: {what}',
  'entry.still': 'Image ad',

  // The entry form's video-or-still choice (Keith 2026-12-08: a still-ad category with its own prize)
  'form.kind_q': 'What are you entering?',
  'form.kind_video': 'A video ad, {min} to {max} seconds',
  'form.kind_still': 'An image ad, one picture',
  'form.still_label': 'Your image',
  'form.still_choose': 'Choose your image',
  // After a reload: the browser drops a chosen file, the rest of the form is kept.
  // The submit button while a still image entry is sent and checked (the video one is form.checking in challenges.ts).
  'form.checking_still': 'Checking your image…',
  'form.file_again': 'Your answers are saved, but the file you chose ({name}) isn’t, because the page reloaded. Please choose it again.',
  'form.still_hint': 'A full-size export from your phone, Procreate or Canva works: JPEG, PNG, WebP or HEIC, up to 40 MB, at least 1,080 pixels on the long side. Square or a little taller than wide (like 1,080 × 1,350) shows best in the feed. Words on the image are fine.',
  'form.still_small': 'This image is {px} pixels on its long side. Image ads need at least {min}. Choose a larger file.',
  'done.send_still': 'Send it around now. If it’s picked as a finalist, the people who’ve seen it are the ones who’ll vote. The judges also pick the best image ad, and we’ll email you when the results are in.',
  'mine.full': 'That’s your {n} ads, the most one person can enter.',
} as const

export type BreakKey = keyof typeof breakEn

export const breakStrings = defineStrings(breakEn as Record<BreakKey, string>, {
  es: breakEs,
  'pt-BR': breakPtBR,
  'zh-Hans': breakZhHans,
})
