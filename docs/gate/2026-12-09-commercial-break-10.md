# Gate: Commercial Break contest (page in 4 languages, entry form for video and image ads, each ad's page, gallery, rules, share kit and the Ad Club kit, parent's OK page and emails, public vote) · gsi-website · 2026-12-09
Verdict: FAIL
Reviewed: I reused the dev server already running at http://localhost:53877. mem-check said BUSY (23 MB/s), so I started no dev server and no simulator. I opened one tab of my own in the browser pane, then reset its viewport and closed it at the end. While I made the video entry I ran a tiny local file server (port 53999) for about two minutes so the page could load a test video, and stopped it after.
- Phone: on a 375 × 812 phone I read the contest page top to bottom in 22 screens. I checked the prize list at 360 and 390 px, and 200% text on a 390 phone.
- Languages: I switched language with the page's own links (?lang=es, pt-BR, zh-Hans). I read the first screen, the steps and the whole page text in each, and the voting copy in each.
- Desktop: at 1440 I read the first screen and the prize table.
- Other pages: I read /rules (and checked its es and zh titles), the share kit (/share and ?j=adclub), the share image, the 404 and the favicon.
- Tasks, on the test copies only: I signed in fresh as gatetest16a, entered an adult image ad, entered a video ad by uploading a 35-second MP4 (double-pressing Enter your ad), entered a teen image ad (double-pressed) and gave the parent's OK as gateparent16. I also cast a signed-in vote and tapped Copy link on the Ad Club kit. I read the code, "You're in", "Almost in" and parent emails in Gmail.
- Blind readers: one fresh agent judged the board blind (Keith's three bar_refs and ours, unlabelled, with ours in place C), the blurred page and the logo. Another read the page as a 26-year-old Springfield graphic designer who makes posters in Canva and Procreate and rides the PVTA.
- The page changed while I reviewed it: src/lib/site-strings/commercial-break.ts and its translations were saved at 13:05 and 13:07, while I was on the page. I judged what the browser showed.
Previous: docs/gate/2026-12-09-commercial-break-9.md

| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | yes | gate.py check says the identity in use counts for GSI. Keith picked the bar_refs on 2026-12-08. The logo and favicon are in site.md. |
| 2 Tasks get done | yes | Every task finished. Adult image ad: the form read "1,080 × 1,350 pixels · 42 KB", then "Checking your image…" with the button greyed, then "Your ad is in." (r16g-35, 39, 40). Video: "0:35 · 652 KB", "Checking your video…", "Your ad is in.", and its page plays the video (45 to 47). Teen: "One more step: your parent's OK." (50). Parent: OK page, Say OK, then "Thanks. TEST gate16 teen walk is in." (52, 53). Vote: "You voted for TEST Walk to work. Thanks!" (56). Ad Club: Copy link changed to "Copied" (60). |
| 3 Did the work | yes | The second and third entries kept the last name and town ("Tester", "Worcester"), and the credit box was filled with "Gate T." The form read the image's size and the video's length by itself. The teen form said "If it wins, the $125 gift card goes to them." (49). |
| 4 First screen | yes | On a 375 × 812 phone the first screen shows the name, the photo, the paragraph, both format rows, "Enter your ad" and the date (r16g-01). Desktop shows the same with the three steps (24). |
| 5 Shape | yes | A sticky section bar (Prizes, What to advertise, Dates, Judges…) stays reachable all the way down (05 to 20). The prize list is stacked on phones and fits at 360, 375 and 390 px, in all four languages (06, 26, 29 to 32). Body text is 17 px. Only photo credits and the NFL line are 12 px, which system.md allows for legal fine print. |
| 6 Looks made for this | yes | Blind board (61): 1 Sony, 2 EditFest, 3 ours, 4 Project Yellow Light (cheapest). Ours is runner-up for cheapest again, for "the SaaS-template recipe". Blurred (62): "the generic skeleton", except "the bright colour-bar rectangle". This is already on the build plan for Fri Dec 11 (look work in direction A). The logo is in site.md. |
| 7 Words | yes | The reader said: "a contest where you make an ad that gets people in Massachusetts to walk, bike or take the bus". They said it is for them, and they'd enter at about 40%. The lines that lost them are under Next 1. Nothing sits above the headline, there's no "we never" list and no small counts. |
| 8 True | yes | In the browser, the voting copy now drops the entry steps in all four languages (03, and the es, pt-BR and zh-Hans page text). These all say the same: page, prize list, rules sections 4, 6 and 7, the FAQ, the share kit, the share image ("$500 for the best video") and the emails ("up to 10 finalists", "three years from February 9"). The voting copy's title says $1,125. The HTML the server sends still has the old steps; that is must-fix 1 under gate 9. |
| 9 It runs | **no** | Every load of /challenges/commercial-break and /challenges/test-vote-commercial-break throws "Hydration failed because the server rendered text didn't match the client". The Next.js badge shows "1 Issue" (01, 05 to 20). The server sends "Pick what it's about: …" and, on the voting copy, "Make it on your phone or computer and upload it here." Neither line is in the source any more. The browser then redraws the page with the new text. I rechecked at 13:07 and 13:18 and it hadn't cleared. The /enter, /e/, /ok, /rules and /share pages loaded with no error. The typecheck (docs/gate/2026-12-09-typecheck-r16.txt) has the same 5 errors as review 15, none in a contest file. A double press made one entry each time: 3 entries, 3 "creative_entry_submitted" events, one parent email. |
| 10 Finished edges | yes | The share image (54) is the same as the live one and says "$500 for the best video". The 404 (57) has Home, Challenges and About the Shift app. /icon.svg returns 200, and /favicon.ico 404 is already in site.md. At 200% text the paragraph, steps, prize list and FAQ all double and fit (27, 28). Button labels stay at 16 px (Next 4). The parent's OK page is blank for about a second while it loads (51, Next 3). |
| 11 Nothing real left | yes | Every Next item from review 15 is either marked DONE on docs/os/build-plan.md or has a day. I checked the DONE items on screen: the format is on its own line on gallery cards (43) and a chip on each ad's page (41); "Each ad can win one prize" is under the prize list; the youth program team line is fixed; step 1 reads "Make it about walking, biking, or a bus or train."; the FAQ asks the topic "for a video"; text grows at 200%; the voting copy's title says $1,125. These are still open, each with a day: "Your vote" (Thu Dec 10, still shown, 56), "Founder Emeritus" (Thu Dec 10), the CapCut link (Thu Dec 10), lang="en" before load (Thu Dec 10, still so), and the look (Fri Dec 11). |
| 12 Measured | yes | Pane console: "creative_entry_submitted" at 13:11:41, 13:13:38 and 13:14:31; "creative_vote_cast" at 13:15:20; "creative_share_tap" at 13:15:58. |

## Earlier must-fix (from 2026-12-09-commercial-break-9.md)
1. During the public vote the page showed the three entry steps ("…upload it here") · fixed on screen · the voting copy shows "Vote for People's Choice", "Vote by Tue, Dec 29", the eligibility note, then "Pick your favorite". There are no steps, in English, Spanish, Portuguese and Chinese (r16g-02, 03, and page text). The HTML the server sends still holds the old steps; see must-fix 1.
2. Paperwork: review 14's still-open Next items were missing from docs/os/build-plan.md · fixed · they're there now under "From gate reviews 14 and 15", each DONE or with a day (lines 35 to 42).

## Must fix (most important first)
1. Every load of the contest page and the voting page throws a hydration error, and the Next.js badge shows "1 Issue". The server sends older text than the browser shows: "Pick what it's about: …" on the contest page, and the three entry steps ending "upload it here" on the voting copy. Neither line is in the source any more. A visitor sees the new page only after React redraws it. Anyone who reads the server's HTML (link previews, search engines, a slow phone before scripts run) gets the old one, including "upload it here" during the vote. It hadn't cleared 11 minutes after the last edit, so this is most likely the dev server holding an old build of the page. → Restart the dev server, or run a production build, and load both pages with a clean console. Show that `curl` of each page returns "Make it about walking, biking, or a bus or train." and no "upload it here" on the voting copy (gate 9, r16g-01, page fetch 13:07 and 13:18).

## Next (not blocking; the builder puts each on the build plan with a day)
1. The designer reader stumbled on several lines:
   - "Best walking ad · Judges' pick · 30 to 60 sec": "It took me a second to see that the walking, biking and transit prizes are videos only. It reads like image people got added later."
   - "The top-scoring image ad always gets in": "gets into what?"
   - "A quick automatic check": "is that AI?"
   - "three years of my design for a $125 gift card … stings."
   - They looked for an example of a good image ad (every name under "Where can I get ideas?" makes videos), whether a carousel counts, and who writes the post text above their image.
   → Through the copy skill and a reader test:
   - Label rows 2 to 4 "video" (e.g. "Best walking video").
   - Say "is always a finalist".
   - Say what the automatic check looks for.
   - Add one or two image-ad makers to the ideas list.
   - Say an image ad is one picture, not a carousel, and that we write the post text with their name (gate 7, reader).
2. During the vote, the first paragraph still opens "Make a video or image ad…", and the next note is the entry eligibility ("Free for anyone 13 or older…"). A visitor on January 30 reads two invitations to make something above a Vote button. → In the voting phase, lead with what the vote is ("The judges picked these finalists. Pick your favorite by …") (gate 7, r16g-02, 03).
3. The parent's OK page is blank (only the header) for about a second before the ad loads. → Show the card's shape while it loads (gate 10, r16g-51).
4. At 200% text the button labels ("Enter your ad", "Copy link", "Save for a post") and the sticky bar's "By Sun, Jan 17" stay at 15 to 16 px while everything else doubles. → Size them in rem too (gate 10, r16g-27).
5. The "Your entries" card shows a dot-separated strip, "In the gallery · Image ad". → Put the format on its own line, as the gallery cards now do (gate 6, r16g-42).
6. On the third entry the form didn't remember "18 or older" from the first two. After the third ad (the limit), the confirmation still offers "Enter another ad". I didn't press it. → Preselect the last age answer, and after the third ad say "That's your 3 ads" instead of the link (gate 3, r16g-44, 50).

## Site-wide (in site.md, not failed here)
- The logo is the name typed in a font. Today's judge: "Someone typed the name in a font … At 16 px … nothing to recognise."
- The favicon double chevron doesn't match the wordmark.
- The footer's "Shift app" and "Shift towns" don't say what Shift is.
- The shared header crowds its links. Today's judge: "An 11-item nav in tiny grey type."
- /favicon.ico returns 404 locally.
- The footer and newsletter text is under the floor on a phone.
(The round "N" badge in the lower-left corner is Next.js's development tool. It doesn't ship. Its "1 Issue" is must-fix 1.)

## Tasks
- Adult maker, image ad (fresh sign-in as keith+gatetest16a, test copy):
  - Steps: Not you?, then the email and Send me a code. The code email ("822979 is your code…") arrived within seconds. Then code, first name, Confirm. I picked An image ad and chose a 1,080 × 1,350 JPEG, set through the page because the pane has no file picker. Then title, one line, AI No, 18 or older, last name, town, the 3 boxes, and Enter your ad.
  - About 14 taps plus typing. "Checking your image…" became "Your ad is in." in about 8 s.
  - See its page showed the picture with an "Image ad" chip. The "You're in" email arrived. Finished, no stumbles.
- Adult maker, video ad (same account): the form kept the last name and town. I chose a 35-second MP4 and it showed "0:35 · 652 KB". Then title, one line, Transit, No, 18 or older and the 3 boxes, and I double-pressed Enter your ad. "Checking your video…" became "Your ad is in." in about 10 s, with one entry and one email. Its page plays the video with a "Transit" chip. Finished. Stumble: it didn't remember "18 or older" (Next 6).
- Teen maker, image ad (same account, 13 to 17): the parent email field appeared, and "Credit it as" went away. I double-pressed Enter your ad. It ended on "One more step: your parent's OK." with Wednesday, December 16. Exactly one "Almost in" email and one parent email went out. Finished.
- Parent (keith+gateparent16): the email "Gate needs your OK to enter Commercial Break (test)" explains "video and image ads", the three-year paid-ads line and who gets the gift card. I opened its link on the local server. The page was blank for a second, then showed the ad. Say OK, 1 tap: "Thanks. TEST gate16 teen walk is in." and "See it on the page". Finished.
- Voter, signed in (voting test copy): Vote, 1 tap, then "You voted for TEST Walk to work. Thanks!" and "Your vote" on the card. Finished.
- Gallery visitor (test copy): "Entries so far · 20 ads". The cards show the picture, the title, the name and the format on its own line. Navy boxes show while the pictures load. Finished.
- Judge (The Ad Club): the kit greets "Courtney, thanks for judging". Copy link changed to "Copied" and fired the share event. Finished.
- Visitors in Spanish, Portuguese and Chinese: the language links switch the page and the voting copy. No English is left except names. Nothing is cut off at 390 px.
- Keith or admin: not part of this brief.

## Blind readers
- Board (Keith's three references and ours, unlabelled, ours placed C): 1 Sony ("It looks expensive because it is calm"), 2 EditFest ("clearly a designed brand"), 3 ours ("Clean, with a real local photo … but it's text-heavy, uses small type, and the layout is stock"), 4 Project Yellow Light, named cheapest. Ours was runner-up for cheapest, for "the SaaS-template recipe":
  - "bold two-line headline on the left, a rounded-corner shadowed picture on the right"
  - "one dark pill button"
  - "little icons in boxes"
  - the numbered list and fine print
  - the tiny nav
  - "the pale mint background"
  - the colour-bar phone "looks staged"
- Blur: "the generic skeleton … the only thing of its own is the bright colour-bar rectangle."
- Logo: "Someone typed the name in a font … no symbol … nothing to use as a favicon or avatar."
- Real reader (26, Springfield graphic designer, Canva and Procreate, rides the PVTA): "a contest where you make an ad that gets people in Massachusetts to walk, bike or take the bus." It is for them ("they clearly thought about people like me"), and they'd enter at about 40%: "a real paid ad with my name on it for my portfolio … matters more to me than $125."
  - Lost them: the video-only category rows, the dense first paragraph, "always gets in", "automatic check", and the three-year line.
  - Trusted less: never heard of us, entries public before judging, gift cards not cash.
  - Trusted more: the five named judges, no account, keeping the copyright, exact file specs, "a nonprofit in Somerville", and the Springfield mentions.
  - Looked for and didn't find: an image-ad example, whether a carousel counts, who writes the post text, how many have entered, and more about Green Streets.

## Screenshots
All are in /Users/keithanderson/gsi-website/docs/gate/shots/, prefixed 2026-12-09-commercial-break-r16g-:
01-375-first · 02-vote-375-first · 03-vote-375-no-steps · 04 to 20-375-scroll (the page top to bottom) · 24-desk-first · 25-desk-prizes · 26-360-prizes · 27-390-200pct-hero · 28-390-200pct-prizes · 29-es-390-first · 30-es-390-steps · 31-pt-390-first · 32-zh-390-first · 33-enter-signed-in-old · 34-code-sent · 35-image-picked · 36-form-mid · 37-form-credit · 38-form-boxes · 39-checking · 40-entered · 41-entry-page · 42-your-entries · 43-gallery-cards · 44-video-form · 45-checking-video · 46-video-entered · 47-video-page · 48-teen-form · 49-teen-parent-line · 50-teen-entered · 51-ok-page-blank-while-loading · 52-ok-page · 53-ok-done · 54-share-image-local · 55-vote-list · 56-voted · 57-404 · 58-rules-phone · 59-adclub-kit · 60-adclub-copied · 61-board-blind · 62-ours-blur · 63-logo-large-and-16px.
The board uses the bar_refs captures r8-40-ref-{sony,pyl,editfest}-desk.

Test records left:
- On test-commercial-break, all by gatetest16a:
  - "TEST gate16 bus book" (adult image ad, id 9d714e7d-f97b-4b42-b907-6c71f7279aaa)
  - "TEST gate16 commuter rail video" (adult video upload, id 250e0663-76c8-4439-a14c-dba12115b1e5)
  - "TEST gate16 teen walk" (teen image ad, id e42d230d-4394-42b3-8960-1e1daf54d762, OK'd by gateparent16)
  - Their files are in storage.
- On test-vote-commercial-break: a vote by gatetest16a for TEST Walk to work.

Nothing was entered or voted on the real contest. The browser pane stays signed in as gatetest16a on the contest pages.
