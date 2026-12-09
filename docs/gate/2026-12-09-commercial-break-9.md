# Gate: Commercial Break contest (page in 4 languages, entry form for image ads, each ad's page, gallery, rules, share kit and the Ad Club kit, parent's OK page and emails, public vote) · gsi-website · 2026-12-09
Verdict: FAIL
Reviewed: I reused the dev server already running at http://localhost:53877. mem-check said BUSY (23 MB/s), so I started no server and no headless browser. I opened one tab of my own in the browser pane, then reset its viewport and closed it at the end. On a 375 × 812 phone I read the page top to bottom in about 20 screens. I checked the prize list at 360, 375 and 390 px, and at 200% text on a 390 phone. I switched language with the footer link (Español) and read the first screen and the prize list in es, pt-BR and zh-Hans at 390. At 1440 desktop I read the first screen and the prize table. I read /rules, /share in all four languages (page fetch), and ?j=adclub. I opened the share image, the 404 and the favicon. On the test copies only, I did these tasks by hand: signed in fresh as gatetest15a, entered an adult image ad, entered a teen image ad (pressing Enter twice), gave the parent's OK as gateparent15, cast a signed-in vote, and tapped Copy link on the Ad Club kit. I read the code, "You're in" and parent emails in Gmail. One fresh agent judged the board blind: Keith's three bar_refs and ours, unlabelled, with ours in place B. It also judged the blurred page and the logo. Another fresh agent read the page as a 17-year-old Worcester high school student who edits videos in CapCut. Note: the page changed while I reviewed it (Fast Refresh rebuilt twice). My first 375 screenshot (r15g-01) says "Videos can win up to $500"; the page now says "The best video wins $500" (r15g-01b). I judged the current page.
Previous: docs/gate/2026-12-09-commercial-break-8.md

| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | yes | gate.py check says the identity in use counts for GSI. Keith picked the bar_refs on 2026-12-08. The logo and favicon are in site.md. |
| 2 Tasks get done | yes | Every task finished. Adult image ad: "Checking your image…" with the button greyed, then "Your ad is in." (r15g-32, 33). Its page shows "By Gate T. · [picture icon] Image ad" (34). Teen: two presses on Enter made one entry and one parent email; the page said "One more step: your parent's OK." (38). Parent: email, OK page, Say OK, then "Thanks. TEST gate15 teen walk image is in." (39, 40). Signed-in vote: "You voted for TEST Walk to work. Thanks!" (42). Ad Club kit: Copy link changed to "Copied" (46). |
| 3 Did the work | yes | On the second entry the form kept the last name and town from the first, and filled the credit "Gate T." It said the teen's $125 goes to the parent (37). |
| 4 First screen | yes | On a 375 × 812 phone, "Enter your ad" is back on the first screen (01b). Desktop shows the name, the paragraph, both format rows, "Enter your ad" and the date (48). |
| 5 Shape | yes | The prize list is now a stacked list on phones and fits its card at 360, 375 and 390 px, in all four languages (r15g-03, 17, 21, 23, 25). At 200% text the amounts fit too (19). Body text is 17 px; the length and format line is 14 px, which is the secondary floor in system.md. |
| 6 Looks made for this | yes | Blind board (r15g-49): 1 Sony, 2 EditFest, 3 ours, 4 Project Yellow Light (cheapest). Ours is runner-up for cheapest again, for "the stock split: two-line headline left, rounded-corner photo right, one dark pill button", the small text and the typed wordmark. The blurred page (50) is "the generic skeleton". This is carried in Next 4. The logo and favicon are in site.md. |
| 7 Words | yes | The reader knew what it is and who it's for ("It even names the WRTA"), and would enter at about 45%. The lines that lost them are under Next 2. Nothing sits above the headline, there's no "we never" list and no small counts. |
| 8 True | **no** | On the voting copy (test-vote-commercial-break), the main button is "Vote for People's Choice" and the date line is "Vote by Tue, Dec 29". The three steps underneath still say "Make it on your phone or computer and upload it here." (r15g-41). From January 27 to February 7 the real page will tell visitors they can upload an ad when entries are closed. Everything else matches across page, form, rules, emails, share kit and share image. The share blurb now says "$500 for the best video ad" in all four languages. The "You're in" email says "up to 10 finalists". |
| 9 It runs | yes | The only console error was a 404 from my own fetch of a wrong address. The typecheck (docs/gate/2026-12-09-typecheck-r15.txt) has the same 5 errors as review 14, none in a contest file. A loading state was seen: "Checking your image…" with the button greyed. A double press on Enter made one entry. |
| 10 Finished edges | yes | The share image says "Send a video or an image. Six ads win gift cards, $500 for the best video" (43). The 404 has Home, Challenges and About the Shift app (44). /icon.svg returns 200. /favicon.ico still returns 404, which is already in site.md. At 200% text the steps and format rows now grow (34 px), but other text stays fixed (Next 1). |
| 11 Nothing real left | **no** | Review 14's Next list is not on docs/os/build-plan.md. The plan has no line from review 14 (commercial-break-8.md). Most of those items are fixed on screen, but four are still open and have no day: the "Your vote" label, the "Teams can enter" line, the image-ad topic wording, and the page's common skeleton and stock icon tiles. |
| 12 Measured | yes | Pane console: "creative_entry_submitted" at 12:47:19, "creative_vote_cast" at 12:49:21, "creative_share_tap" at 12:49:39. |

## Earlier must-fix (from 2026-12-09-commercial-break-8.md)
1. Prize table cut off on a phone at 375 and 390 px, and at 200% text · fixed · the table is now a stacked list on phones. It fits at 360, 375 and 390 px, at 200% text, and in es, pt-BR and zh-Hans (r15g-03, 17, 19, 21, 23, 25). The desktop table is unchanged (27).
2. Share kit newsletter blurb said "$500 for the best ad" · fixed · /share and ?j=adclub now say "$500 for the best video ad". The es, pt-BR and zh-Hans versions say the same: "al mejor anuncio en video", "para o melhor anúncio em vídeo", "最佳视频广告 500 美元" (page fetch, r15g-45).

Review 14's Next items, checked on screen:
1. "Enter your ad" below the first screen at 375 · fixed (01b).
2. No video icon on video cards · fixed · "Gate T. · [video icon] Transit" (36).
3. Stock tiles and the red dot · the dot is gone (01b). The tiles still read as stock to the blind judge ("little icon tiles"). Still open, see Next 4.
4. Reader stumbles · "phone or computer" is fixed (02), and so is "Well made, whatever you made it with" (10). "For a video ad, you choose one on the entry form" was added. Step 1 still says "Pick what it's about" for both kinds, and the FAQ says the form asks it, but the image form doesn't. Still open, see Next 3.
5. The copy-a-post text named only the video prize · fixed · it says "best image ad $125" (15).
6. "10 finalists" in the email and confirmation · fixed · the email says "Judges then pick up to 10 finalists", and the confirmation says "If it's picked as a finalist" (Gmail, 33).
7. Steps and format rows stuck at 17 px at 200% text · fixed · they're 34 px. Other text is still fixed, see Next 1.
8. Carried: "Your vote" label · still open (42). "Teams can enter" line with no program case · still open (12). The common hero skeleton · still open (50).

## Must fix (most important first)
1. During the public vote, the page still shows the three entry steps, ending "Make it on your phone or computer and upload it here." It shows them under "Vote for People's Choice" and "Vote by…", when entries are closed. A maker who finds the page on January 30 is told they can still upload. → Once entries close, hide the three steps or swap them for three voting steps (watch the finalists, pick one, confirm your email). Check it on test-vote-commercial-break in all four languages (gate 8, r15g-41).
2. Paperwork: review 14's still-open Next items are not on docs/os/build-plan.md. → Add each with a day: the "Your vote" label, the "Teams can enter" line, the image-ad topic wording, and the page skeleton and stock tiles. Add this review's Next list the same way (gate 11).

## Next (not blocking; the builder puts each on the build plan with a day)
1. At 200% text, some text stays at its normal size while the rest doubles: the prize names and their "Judges' pick" and length lines (16 and 14 px), the "Free for anyone 13 or older…" note, the feed caption, and the four score names. → Size them in rem like the paragraph (gate 10, r15g-19).
2. The 17-year-old reader stumbled on several lines:
   - "Best video ad" and "Best walking/biking/transit ad" ("Is my bus video up for both?"). The "One ad can win one prize" answer sits far below.
   - "Founder Emeritus" ("No idea what that means").
   - The three-year line ("Sounds like company fine print").
   - The reader wanted a link to CapCut's commercial-use music.
   → Through the copy skill and a reader test: say next to the prize list that each ad can win one prize, and the best video is picked from all of them. Give Janie a plain title. Link CapCut's commercial music (gate 7, reader).
3. Image ads are never asked their topic. Step 1 still says "Pick what it's about" for both kinds, and the FAQ "What do I need to enter?" says the form asks "whether it's about walking, biking or transit". → Say step 1 is about the subject, and in the FAQ say the topic question is for videos. Or ask image ads too (gate 7, r15g-02, r15g-30).
4. The look: the blind judge again ranked ours runner-up for cheapest, for the stock split hero, the small text and the "little icon tiles". The blurred page is "the generic skeleton". → Carry on the look work in Keith's direction A: draw the two format marks for this page and give the first screen a shape of its own (gate 6, r15g-49, r15g-50).
5. The bylines on gallery cards and each ad's page are dot-separated strips: "Gate T. · [icon] Image ad". → Put the format as a chip or on its own line (gate 6, r15g-34, r15g-36).
6. Carried, still open: the "Your vote" label on the voted card (r15g-42). The "Teams can enter" line in "What's allowed" still doesn't say a youth-program team's card goes to the program; only "Who can enter?" says so (r15g-12).
7. Two checks before voting opens:
   - The voting test copy's tab title says "an ad contest with $1,000 in prizes" (the real page says $1,125). Make sure the real contest's title and share text in the voting phase read $1,125, and update the test copy's prizes so the vote test matches.
   - Translated pages are served with lang="en" in the HTML, and the browser corrects it only after load. Send the right lang from the server (gate 8 and gate 10, page fetch).

## Site-wide (in site.md, not failed here)
- The logo is the name typed in a font, with no drawn mark. Today's judge: "No studio drew this … at 16 px it is a grey smudge."
- The favicon double chevron doesn't match the wordmark. Today's judge: it "has no visible link to the wordmark".
- The footer's "Shift app" and "Shift towns" don't say what Shift is.
- The shared header crowds its links. Today's judge: "about ten items that have nothing to do with the contest."
- /favicon.ico returns 404 locally.
(The round "N" in the lower-left corner that the reader noticed covering "Enter by" is Next.js's development badge. It doesn't ship to the live site.)

## Tasks
- Adult maker, image ad (fresh sign-in as keith+gatetest15a, test copy): I tapped Not you?, typed the email and tapped Send me a code. The code email arrived within seconds ("359745 is your code…"). I typed the code and first name, then Confirm. I picked An image ad and chose a 1,080 × 1,350 JPEG, set through the page because the pane has no file picker. Then title, one line, AI No, 18 or older, last name, town, the 3 boxes, and Enter your ad. That's about 14 taps plus typing. "Checking your image…" became "Your ad is in." in about 8 s. See its page showed the picture and "[icon] Image ad", and it's first in the gallery. The "You're in" email arrived the same minute. Finished, no stumbles.
- Teen maker, image ad (same account, 13 to 17): last name and town were already filled. The form said "If it wins, the $125 gift card goes to them." I pressed Enter twice. It ended on "One more step: your parent's OK." with Wednesday, December 16, and sent exactly one "Almost in" email and one parent email. Finished.
- Parent (keith+gateparent15): the email "Gate needs your OK to enter Commercial Break (test)" explains "video and image ads" and the three-year paid-ads limit. On the OK page I tapped Say OK: 1 tap, then "Thanks. TEST gate15 teen walk image is in." and "See it on the page". Finished.
- Voter, signed in (voting test copy): Vote, 1 tap, then "You voted for TEST Walk to work. Thanks!" and "Your vote" on the card. Finished. The entry steps that are still shown are must-fix 1.
- Judge (The Ad Club): the kit greets "Courtney, thanks for judging". Copy link changed to "Copied" and fired the share event. Finished.
- Visitor on a phone at 360, 375 or 390 px looking at the prizes: every name and amount can be read, in all four languages. Finished.
- Spanish, Portuguese and Chinese visitors: the language link switches the page. The first screen, the format rows, the prize list and the image prize in the first paragraph are translated (r15g-20 to 25).
- Keith or admin: not part of this brief.

## Blind readers
- Board (Keith's three references and ours, unlabelled, ours placed B): 1 Sony ("full-bleed cinematic film still … restrained type"), 2 EditFest ("custom display type that owns the frame"), 3 ours ("tidy … but it reads as a careful nonprofit page, not a funded prize"), 4 Project Yellow Light, named cheapest. Ours is runner-up for cheapest, for the typed wordmark, "the stock split", the small icon tiles, the numbered list, the grey fine print, the crowded nav and "the pale mint background". The judge said the phone with colour bars on the platform "is the only thing that looks made for this page".
- Blur: "the generic skeleton … could be any SaaS page."
- Logo: "No studio drew this … at 16 px it is a grey smudge." The icon has "no visible link to the wordmark".
- Real reader (17, Worcester high school junior, edits in CapCut, rides the WRTA): "A contest to make a short video or a picture ad that gets people in Massachusetts to walk, bike or take the bus or train … it even names the WRTA." They'd enter at about 45%. What slowed them down was the parent's OK and the music rule. They were lost by "up to $500" against "The best video wins $500". That came from the earlier version: the page now says only "The best video wins $500". They were also lost by the video prize against the category prizes, "Founder Emeritus", and the three-year line. They trusted it more for the named judges ("I've heard of TransitMatters"), the scoring list, "No account needed", "you keep the copyright", "whatever you made it with", Worcester in the FAQ, and Tatte. They trusted it less because they'd never heard of Green Streets, entries show before judging, and three years of use "feels long". They looked for past winners or an example entry and didn't find one.

## Screenshots
All are in /Users/keithanderson/gsi-website/docs/gate/shots/, prefixed 2026-12-09-commercial-break-r15g-:
01-page-375-first (before the mid-review change) · 01b-page-375-first-current · 02-375-scroll1 · 03-375-prizes · 04-375-prize-note · 05-375-feed · 06-375-advertise · 07-375-topics · 08-375-dates · 09-375-judges · 10-375-scores · 11-375-allowed · 12-375-every-ad-teams · 13-375-who-can-enter · 14-375-end-cta · 15-375-copy-post · 16-375-share-card · 17-360-prizes · 18-390-200pct-hero · 19-390-200pct-prizes · 20-es-390-first · 21-es-390-prizes · 22-pt-390-first · 23-pt-390-prizes · 24-zh-390-first · 25-zh-390-prizes · 26-desk-first · 27-desk-prizes · 28-test-page-first · 29-code-sent · 30-image-picked · 31-form-mid · 32-checking · 33-entered · 34-entry-page · 35-gallery-image-cards · 36-gallery-video-card-icon · 37-teen-form · 38-teen-entered · 39-parent-ok-page · 40-parent-ok-done · 41-vote-phase-steps · 42-voted · 43-share-image · 44-404 · 45-adclub-kit · 46-adclub-copied.png · 47-rules-phone · 48-desk-first-nobadge · 49-board-blind · 50-ours-blur.
The board uses the bar_refs captures r8-40-ref-{pyl,sony,editfest}-desk. The logo board is 2026-12-08-commercial-break-r6-14-logo-large-and-16px.png.
Test records left:
- On test-commercial-break: "TEST gate15 bus poster" (id 37b44c15-9e46-418d-b3ec-8c4bde46b7e5, an adult image ad by gatetest15a), and "TEST gate15 teen walk image" (id 2108ffa0-7a93-4dbb-a956-3f024a2cd5e3, a teen image ad by gatetest15a, OK'd by gateparent15). Both have their images in storage.
- On test-vote-commercial-break: a vote by gatetest15a for TEST Walk to work.
Nothing was entered or voted on the real contest. The browser pane is now signed in as gatetest15a on the contest pages.
