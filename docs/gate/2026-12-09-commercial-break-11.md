# Gate: Commercial Break contest (page in 4 languages, entry form for video and image ads, each ad's page, gallery, rules, share kit and the Ad Club kit, parent's OK page and emails, public vote) · gsi-website · 2026-12-09
Verdict: FAIL
Reviewed: I reused the dev server already running at http://localhost:53877. mem-check said BUSY (74 MB/s), so I started no dev server and no simulator. I opened one tab of my own in the browser pane and closed it at the end, with its viewport reset. For about three minutes I ran a tiny local file server (127.0.0.1:53998) so the page could load a test video, and I stopped it after.
- Server HTML: at 13:21 I fetched both pages with `curl`. The contest page sends "Make it about walking, biking, or a bus or train." The voting copy has no "upload it here".
- Phone: on a 375 × 812 phone I read the contest page top to bottom in 24 screens. I checked the first screen and the prize list in Spanish at 360 px, Portuguese and Chinese at 390 px, and 200% text at 390 px.
- Desktop: I read the first screen and the "Where the winning ads run" section at 1440.
- Other pages: I read /rules, the share kit (/share and ?j=adclub), the share image, the 404 and the favicon.
- Tasks, on the test copies only: I signed in fresh as gatetest17a, with a double press on Send me a code. Then I entered:
  - an adult image ad (1,080 × 1,350, made in the page from the site's own photo)
  - an adult video ad (a 32-second MP4, AI Yes)
  - a teen image ad, with the parent's OK as gateparent17
  I double-pressed Enter your ad each time. Then I tried a fourth ad, cast a vote and tapped Copy link on the Ad Club kit. I read the code, "You're in" and parent emails in Gmail.
- Blind readers: one fresh agent judged the board blind (Keith's three bar_refs and ours, unlabelled, with ours in place B), the blurred page and the logo. Another read the page as a 19-year-old film student in Brockton who edits in CapCut and rides the commuter rail.
Previous: docs/gate/2026-12-09-commercial-break-10.md

| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | yes | gate.py check says the identity in use counts for GSI. Keith picked the bar_refs on 2026-12-08. The logo and favicon are in site.md. |
| 2 Tasks get done | yes | Every task finished:<br>• Image ad: "1,080 × 1,350 pixels · 223 KB", then "Checking your image…" with the button greyed, then "Your ad is in." (r17-36, 39, 40).<br>• Video: "0:32 · 3.1 MB", "Checking your video…", "Your ad is in." Its page plays the video and shows "AI used for: …" (42, 45 to 47).<br>• Teen: "One more step: your parent's OK." (50).<br>• Parent: Say OK, then "Thanks. TEST gate17 teen walk to school is in." (54, 55).<br>• Vote: "You voted for TEST Bus pals. Thanks!" (63).<br>• Ad Club: Copy link changed to "Copied" (61).<br>Double presses made one code email, one entry each and one parent email. A fourth ad is refused, but only after the whole form is filled (Next 3). |
| 3 Did the work | yes | The second and third entries kept the last name and town, and the credit box showed "Gate T.". The form read the image's size and the video's length by itself. "18 or older" still isn't kept (43), which is already on the plan for Thu Dec 10. |
| 4 First screen | yes | On a 375 phone the first screen shows the name, the photo, the paragraph, both format rows, "Enter your ad" and the date (r17-01). Desktop shows the same with the three steps (26). |
| 5 Shape | yes | The sticky section bar (Prizes, What to advertise, Dates, Judges…) stays reachable all the way down (02 to 24). The prize list fits at 360 and 390 px in es, pt-BR and zh-Hans (29, 32). Body text is 17 px. |
| 6 Looks made for this | yes | Blind board (66): 1 Sony, 2 EditFest, 3 ours, 4 Project Yellow Light (cheapest). Ours is runner-up for cheapest again, as "the default SaaS hero". Blurred (67): "the skeleton nearly every page shares", except "the saturated color-bar stripe". This is the same finding as review 16, and it is on the build plan for Fri Dec 11 (look work in direction A). The logo is in site.md. |
| 7 Words | yes | The reader said: "a contest to make an ad that gets people in Massachusetts walking, biking, or taking a bus or train", for them, about 55% likely to enter. Their stumbles are under Next 1. Nothing sits above the headline, there's no "we never" list and no small counts. |
| 8 True | **no** | The "How a winning ad looks in a feed" mock puts a round play button on a still photo. Tapping it does nothing (25). The mock also shows "Ad by your name" and a green "Brought to you by Green Streets Initiative" bar below the ad. The page itself says that for a video the line is added "after it ends", and for an image ad the name and line go "in the post text above your image" (05, 27). These agree with each other: page, rules sections 4 to 7, FAQ, share kit, share image (58, the same file as live), parent email ("for up to three years from February 9", "$125 gift card comes to you") and "You're in" email. |
| 9 It runs | yes | The earlier hydration error is gone. Every load of the contest page, the voting copy, /enter, /e/, /ok, /rules and /share showed no hydration error and no "Issue" on the Next.js badge. The pane logged one 409, from the refused fourth ad, which the form answered with "You can enter up to 3 ads." The typecheck (2026-12-09-typecheck-r17.txt) has the same 5 errors as review 16, in town-challenge, shift/towns and trip/strings, none in a contest file. |
| 10 Finished edges | yes | The share image (58) is byte-identical to the live one. The 404 (57) has Home, Challenges and About the Shift app. /icon.svg returns 200, and /favicon.ico 404 is already in site.md. At 200% the page doubles and nothing is cut off (33, 34). The parent's OK page is still blank for about a second (53), which is on the plan for Thu Dec 10. |
| 11 Nothing real left | yes | Every Next item from review 16 is on docs/os/build-plan.md, either DONE or with a day (Thu Dec 10, Fri Dec 11). I checked the DONE items on screen: "is always a finalist" in the FAQ; the Your entries card shows the format on its own line (59); the floating Enter bar grows at 200% (33). html lang is now "es" and "zh-Hans" on those pages. These are still open with a day: the video-only prize labels, the vote-phase first screen (62), the OK page loading state, remembering the age (43) and "That's your 3 ads" (51). |
| 12 Measured | yes | Pane console: creative_entry_submitted at 13:25:19, 13:26:14 and 13:27:08 (one per entry, despite double presses); creative_share_tap at 13:28:41; creative_vote_cast at 13:28:55. |

## Earlier must-fix (from 2026-12-09-commercial-break-10.md)
1. Every load threw a hydration error, and the server sent old text ("Pick what it's about", and "upload it here" on the voting copy) · fixed. At 13:21 `curl` of /challenges/commercial-break returns "Make it about walking, biking, or a bus or train." and no "Pick what it's about". The voting copy's HTML has no "upload it here". The console was clean on every page I loaded, and the Next.js badge shows no Issue (r17-01, 62).

## Must fix (most important first)
1. The "How a winning ad looks in a feed" picture has a play button on a still photo, and nothing happens when you tap it. The same picture puts "Ad by your name" and a green "Brought to you by Green Streets Initiative" bar under the ad. The text beside it says something different: for a video the line comes after it ends, and for an image ad the name and line go in the post text above the picture. A maker is shown a layout that won't be used, and a control that doesn't work.
   → Make the mock match what will run:
   - Either drop the play button (and show an image ad), or make it play a real short clip.
   - Put "Brought to you by Green Streets Initiative" and the maker's name where the page says they go: in the post text above the ad. For a video, the line goes as an end card inside the frame.
   (gate 8, r17-25, 27)

## Next (not blocking; the builder puts each on the build plan with a day)
1. The film-student reader stumbled:
   - "The best video wins $500. Image ads can win Best image ad or People's Choice, $125 each. The six winning ads…": "That's three prizes, so why six ads?" (the walking, biking and transit prizes only show in the table).
   - The shop list sentence ("BirchTree Bread in Worcester, The Student Prince in Springfield…") is "too long. Just say 'or Visa' first."
   - They looked for example ads, for their own area's bus (BAT in Brockton), and for whether a 15-second cut for TikTok is OK.
   → Through the copy skill and a reader test:
   - Name all six prizes in the first paragraph, or say "six prizes" before listing them.
   - Lead the gift card sentence with "Amazon, Visa or one of 150 local shops".
   - Add a line on shorter cuts for their own posts.
   (gate 7, reader)
2. Gallery cards crop image ads to a wide frame, so the words on the image are cut off: "TEST: walk to school" shows only its top half (r17-60). The page tells makers "Words on the image are fine." → Show image ads whole in the gallery card (contain, or the card at the image's own shape) (gate 6, r17-60).
3. After a person's third ad, "Enter another ad" opens a full form with no word about the limit. They upload, fill in every field and tick every box. Only then does it say "You can enter up to 3 ads." (r17-51, 52). The Your entries card also still says "You can enter up to 3." when they have 3. → When signed in with 3 ads, show "That's your 3 ads" on the form and the card in place of the form. This widens the plan's Thu Dec 10 item (gate 2, r17-51, 52, 59).
4. The parent's OK page and the mock card show a dot-separated caption strip: "TEST gate17 teen walk to school · Gate test 17 teen, walking…" (r17-54). → Put the title and the one-line description on their own lines (gate 6, r17-54).
5. At 200% text the "Share" button label in the share block stays at 16 px while the others double. → Size it in rem like "Copy link" (gate 10, r17-33).

## Site-wide (in site.md, not failed here)
- The logo is the name typed in a font. Today's judge: "Someone typed the name in a font … At 16 px … an unreadable gray hairline."
- The favicon double chevron doesn't match the wordmark.
- The footer's "Shift app" and "Shift towns" don't say what Shift is.
- The shared header crowds its links. Today's judge: "The menu packs about 12 tiny items into one row."
- /favicon.ico returns 404 locally.
- The footer and newsletter text is under the floor on a phone.
(The round "N" badge in the lower-left corner is Next.js's development tool and doesn't ship. Both blind readers noticed it covering "Enter by Sun, Jan 17" on a phone. It shows no Issue this time.)

## Tasks
- Adult maker, image ad (fresh sign-in as keith+gatetest17a, test copy):
  - Steps: Not you?, then the email and Send me a code (pressed twice: "Sending…", one code email, "811862 is your code…"). Then code, first name, Confirm. I picked An image ad and chose a 1,080 × 1,350 JPEG, set through the page because the pane has no file picker. Then title, one line, AI No, 18 or older, last name, town, the 3 boxes, and Enter your ad twice.
  - About 14 taps plus typing. "Checking your image…" became "Your ad is in." in about 8 s.
  - See its page showed the picture with an "Image ad" chip. One "You're in" email arrived. Finished.
- Adult maker, video ad (same account): the form kept the last name and town. I chose a 32-second MP4 and it showed "0:32 · 3.1 MB". Then title, one line, Walking, AI Yes with "what for", 18 or older again (not kept), the 3 boxes, and a double press. "Checking your video…" became "Your ad is in." in about 10 s, with one entry and one email ("Judges then pick up to 10 finalists…", "You can enter up to 3 ads."). The page plays the video and shows "AI used for: Test: captions from an app", as the FAQ and rules promise. Finished.
- Teen maker, image ad (same account, 13 to 17):
  - The parent email field appeared with "If it wins, the $125 gift card goes to them."
  - I double-pressed Enter your ad. It ended on "One more step: your parent's OK." with "by Wednesday, December 16" (the rules' 7 days).
  - Exactly one "Almost in" email and one parent email went out. Finished.
- Same maker, a fourth ad: "Enter another ad" opened the full form. After every field and box, it said "You can enter up to 3 ads." Refused correctly, but late (Next 3).
- Parent (keith+gateparent17): the email "Gate needs your OK to enter Commercial Break (test)" explains video and image ads, the three-year paid-ads line, the recognisable-people check and the gift card. I opened its link on the local server. The page was blank for about a second, then showed the ad. Say OK, 1 tap: "Thanks. TEST gate17 teen walk to school is in." with "See it on the page". Finished.
- Gallery visitor (test copy): "Entries so far · 25 ads". The newest are first, each with title, name and format. Image ads are cropped (Next 2).
- Voter, signed in (voting test copy): Vote on TEST Bus pals, 1 tap, then "You voted for TEST Bus pals. Thanks!" The others read "Vote for this one instead". Finished.
- Judge (The Ad Club, ?j=adclub): "Courtney, thanks for judging". Copy link changed to "Copied" and fired creative_share_tap. Finished.
- Visitors in Spanish, Portuguese and Chinese: the footer language links switch the page, and html lang follows (es, zh-Hans). No English is left in zh-Hans except names, places and the English ad line. Nothing is cut off at 360 or 390 px.
- Keith or admin: not part of this brief.

## Blind readers
- Board (Keith's three references and ours, unlabelled, ours placed B): 1 Sony ("a brand that has done this for years"), 2 EditFest ("made by an agency, on purpose"), 3 ours ("a careful nonprofit, not a funded one"), 4 Project Yellow Light ("a volunteer's Bootstrap site"), named cheapest. Ours was runner-up for cheapest:
  - "the default SaaS hero": headline left, rounded photo card right, a dark pill button, icon-in-a-square bullets, a numbered list and gray small print
  - the tiny 12-item nav
  - the typed name
  - "The photo is the only thing on the page with personality."
- Blur: "the skeleton nearly every page shares"; the only thing of its own is "the saturated color-bar stripe inside the photo".
- Logo: "Someone typed the name in a font … a low-res raster, not a vector … At 16 px an unreadable gray hairline."
- Real reader (19, Bridgewater State film student in Brockton, CapCut and Premiere, rides the commuter rail): "a contest to make an ad that gets people in Massachusetts walking, biking, or taking a bus or train." They'd enter at about 55%: "A real paid ad running Super Bowl week is a solid thing to put on my reel."
  - Lost them: "why six ads?" when the first paragraph names three prizes, and the long shop list.
  - Trusted less: never heard of us, gift cards not cash.
  - Trusted more: the named judges, "You keep the copyright", "No account needed", and the CapCut and trending-sounds answer.
  - Looked for and didn't find: example ads, the entry count, their local bus, and whether a 15-second cut is OK.
  - (Their note that the prize table "reads twice in every row" came from my text extract, which held the phone and desktop labels together. It isn't on screen.)

## Screenshots
All are in /Users/keithanderson/gsi-website/docs/gate/shots/, prefixed 2026-12-09-commercial-break-r17-:
01-375-first · 02 to 24-375-scroll (the page top to bottom) · 25-feed-mock-play-tapped · 26-desk-first · 27-desk-feed-mock · 28-es-360-first · 29-es-360-prizes · 30-pt-390-first · 31-zh-390-first · 32-zh-390-prizes · 33-390-200pct-first · 34-390-200pct-prizes · 35-code-sending · 36-image-picked · 37-form-mid · 38-form-boxes · 39-checking-image · 40-entered · 41-entry-page · 42-video-picked · 43-video-form-age-not-kept · 44-video-ai-yes · 45-checking-video · 46-video-entered · 47-video-page · 48-teen-form · 49-teen-parent-line · 50-teen-entered · 51-form-after-third-ad · 52-fourth-refused-at-end · 53-ok-page-blank · 54-ok-page · 55-ok-done · 57-404 · 58-share-image-local · 59-your-entries · 60-gallery-image-cropped · 61-adclub-copied · 62-vote-first · 63-voted · 64-rules-phone · 65-share-kit · 66-board-blind · 67-ours-blur · 68-logo-large-and-16px.
The board uses the bar_refs captures r8-40-ref-{pyl,sony,editfest}-desk.

Test records left:
- On test-commercial-break, all by gatetest17a:
  - "TEST gate17 train to work" (adult image ad, id a0cf05b2-8eec-4f43-9ac8-84a2a37b66e4)
  - "TEST gate17 walk video" (adult video upload, id 4bd920f8-2339-414a-9eec-180735616e33)
  - "TEST gate17 teen walk to school" (teen image ad, id e54c22c2-0d3b-433f-bd4e-627c1be5f20e, OK'd by gateparent17)
  - Their files are in storage. The fourth try was refused and left nothing.
- On test-vote-commercial-break: a vote by gatetest17a for TEST Bus pals.

Nothing was entered or voted on the real contest. The browser pane stays signed in as gatetest17a on the contest pages.
