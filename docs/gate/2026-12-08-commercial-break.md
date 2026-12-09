# Gate: Commercial Break contest page and entry flow · gsi-website · 2026-12-08
Verdict: FAIL
Reviewed: `/challenges/commercial-break` and `/challenges/commercial-break/enter` on the dev server already running at http://localhost:53877 (not started by the reviewer), at 1440 wide and 375 wide, in the built-in browser and with full-page captures. Also opened: `/challenges/commercial-break/rules`, the site's `/challenges` page, a wrong address, the favicon, the share image and the share-kit square. The entry form's fields were opened with the layout-preview key and filled in; nothing was submitted, no sign-in code was sent, no vote was cast. Memory check said BUSY, so nothing heavy was started. The website typecheck was queued by another session and its result was not available.

Limits that left parts unchecked (each is counted against its gate, as the rules require): the sign-in code email, the submit, the file upload, the parent's OK email and the page after entering could not be run because this server writes to live data.

| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | No | Type (Overpass + Trebuchet), forest, navy and cream on screen match the brand record and GSI's identity in use counts. `os.json` has no `bar_refs` (gate.py: "outside references (bar_refs): NO"). |
| 2 The tasks get done | No | The site's Challenges page on this build has no row for the contest (shot 18; the live site has one). "Enter my ad" is grey with no reason given (shots 08, 15). Button is called three things on the way in. Sign-in code, submit, upload and parent's OK not checked. |
| 3 We did the work for them | No (part not checked) | Seen: email and first name carried into the form, "Credit it as" defaults to the first name, the share section hands over the link, two pictures and a written post. Not reachable without submitting: any moment in entering where the product does the work (the file check, the confirmation). Last name is asked of every entrant "for a prize" that five people get. |
| 4 First screen | Yes | Desktop and phone first screens (shots 01, 10; phone full-length shot 02 read top to bottom): name, one sentence saying what to make and what is won, one "Enter your ad" button, the deadline, then prize, count, length, date and a jump menu. |
| 5 Shape | Yes | Page is 9 desktop screens and 17 phone screens, but the jump menu sticks under the header and "Enter your ad" stays on screen at both widths (shots 03, 11). Prizes are a grid, dates a timeline, body type 16 to 17px, photo credits 13px. Phone: the hero photo's credit sits a full screen below its photo (shot 11). |
| 6 Looks made for this product | No | Board (shot 20, references are the reviewer's picks): the blind reader ranked ours third of five and named another site cheapest, so the board test is met. The logo test is not: "Typed name... Anyone could reproduce it in a word processor in under a minute", "the weakest logo of the five", and the tab icon "look[s] like two different organisations" (shots 22 to 24). No real video anywhere on a video contest page. |
| 7 Words | No | Blind reader could say what it is, who it is for and what to do, then quoted 14 lines that lost them, including a contradiction about what is public and an AI rule they had to guess at (see Blind readers). "Super Bowl week" appears three times; `personas.md` and `plan.md` both record "never Super Bowl". |
| 8 True, and sold only when it exists | No | The page contradicts itself and the rules on what is shown publicly; "the gallery on this page" is not on the page; "10 finalists" against the rules' "up to 10"; "up to 100 MB" could not be checked and the launch plan records a 50 MB storage cap. |
| 9 It runs | No | Console error on every page load (PostHog session recorder, shot 06). Reloading the form wipes every answer. Grey submit button has no message. Sign-in and submit error states not checked. Typecheck result not available. |
| 10 Finished edges | No | 404 is in the retired DM Sans look with no site header, footer or way back to Challenges (shot 17). Share image is a bare street photo with no name or prize (shot 25). Tab icon is lime and blue chevrons; `/favicon.ico` returns 404. At 200% text the header wordmark is cut (shot 19). Dark mode: page stays light, nothing cut off. |
| 11 Nothing real left behind | No | Everything in Must fix is open, and the product has no build plan (`build_plan: null`) for any of it to sit on with a day. |
| 12 Measured | No | Seen sent in the console: `$pageview` on both pages and `creative_share_tap` on Copy link and Copy post. Not seen: arrival in PostHog (no access), and `creative_entry_submitted` (cannot submit). `features.json` has no entry for creative challenges. Product is live, so the gap counts. |

## Must fix (most important first)

1. A person who misses one answer is left with a dead grey "Enter my ad" button and no word about what is missing. The form has about ten required answers and three boxes to tick. → Keep the button pressable; on press, name the first missing answer and scroll to it. (gates 2, 9; shots 08, 15)
2. Reloading the page, or closing the tab and coming back, wipes the whole form: title, one line, subject, the AI answer and age were all gone after a reload, while the sign-in was kept. → Save the answers on the device as they are typed and put them back. (gate 9; task C4)
3. On this build the site's Challenges page no longer lists the contest, so the "Challenges" link in the header leads to a page with no way to it. The working copy of `src/app/challenges/page.tsx` has the contest row removed (uncommitted); the live site still shows it. → Put the row back before anything is deployed from this checkout, and compare the checkout with origin/main first. (gate 2; shot 18)
4. The page says two different things about what the public sees. "Using AI" says the answer "is shown to the judges and on your ad's page"; Questions says "Only the title, the video and the name you choose to be credited by are shown publicly"; the rules say the answer shows on the ad's page only "if you used AI". Dates says judges "name 10 finalists"; the rules say "up to 10". → One statement of each, the same in all three places. (gates 7, 8; shot 01)
5. "Then it shows in the gallery on this page": there is no gallery on the page, and the reader looked for it. → Show the gallery with a first-entry state, or reword the answer until there is one. (gates 8, 9)
6. The AI rule leaves a maker guessing. "as long as you're the one who made the ad" sits beside "An ad made entirely with AI", and nothing says whether auto-captions or audio clean-up count. The reader: "I'd over-declare everything just to be safe." → Say "you, not someone else", and add one line on what counts as AI. (gate 7)
7. "$500 top prize" is a gift card, said five sections later. The reader: "It isn't cash. I felt slightly had", and "What list?" → Say "gift card" where $500 first appears and name three or four of the cards. (gate 7)
8. A video contest page with no video. The hero is a stock photo with a "REC" dot and a "0:42 / 1:00" timer the reader called fake; the earlier reader round (2026-12-08 reader-test file) already asked for the timecodes to go. → Take the fake recording marks off, or put one real example ad on the page. The example ad is Keith's call. (gates 6, 7; shots 01, 10)
9. Two newsletter asks crowd the entry. The site's "Stay in touch" email form sits right under the email step and right under the submit button, and the form already has its own newsletter tick. → Leave the footer newsletter block off `/enter`. (gate 2; shots 12, 15)
10. The same action has three names in three clicks: "Enter your ad" (button), "Send your ad" (page heading and tab title), "Enter my ad" (submit). → One name. (gate 2; shots 04, 08)
11. A wrong address lands on a page from a different site: DM Sans, a different green, no header or footer, the organisation's name set above the headline, and buttons to the home page and the Shift app only. → Rebuild the 404 inside the site layout with a link to Challenges. (gate 10; shot 17)
12. A link pasted into a chat shows a bare street photo. The share image carries no contest name, prize or Green Streets. → Use the green-sign card from the share kit at 1200×630. (gate 10; shots 25, 26)
13. On a phone the hero photo's credit is a screen below the photo, under the "Run by Green Streets" line, and the one-line field's example text is cut off. → Credit directly under the photo; shorter example. (gates 5, 10; shots 11, 13)
14. A red console error on every page: "[PostHog.js] [SessionRecording] could not load recorder". External scripts are turned off in `PostHogProvider.tsx` while session recording is left on, so this ships to the live site too. → Turn session recording off in the same config. (gate 9; shot 06)
15. "MP4, MOV or WebM file up to 100 MB" is on the page, the form and the rules; the launch plan records a 50 MB storage cap as an open gap. Not checkable here. → Upload one file between 60 and 100 MB through the form and attach the result, or change the number. (gate 8)
16. "Super Bowl week" is in the hero, in "Where the winning ads run" and in the ready-to-copy post, with "Not affiliated with the NFL or any league" at the foot. `personas.md` (creator, Words) says never "Super Bowl", and `plan.md` records Keith's instruction to say "the big game". The outreach notes also use "Super Bowl week", so the records disagree. → Keith decides once: change the page and post, or change the two records. (gate 7)
17. Not run on this machine: the sign-in code email, submitting, upload progress, the error states, the parent's OK email and the page after entering. → The session that owns the server runs one adult entry by upload and one 13-to-17 entry by link against a test row, with screenshots, and the flow is gated again. (gates 2, 3, 9)
18. The header logo is the name typed in the body typeface, and the tab icon (lime and blue chevrons) reads as another organisation. This is GSI's identity in use across the whole site, so it is Keith's decision and not a change for this page's builder. (gate 6; shots 22 to 24)
19. Paperwork: add `bar_refs` to `os.json` (gate 1); add creative challenges and its three events to `features.json`, and confirm `creative_share_tap` and `creative_entry_submitted` arrive in PostHog (gate 12); attach the typecheck result (gate 9); the outreach plan says one judge was "volunteered" by a colleague, so confirm he agreed to be named (gate 8); give the product a build plan so open items can carry a day (gate 11).

## Tasks

Creator, local maker (film student, 18 or older)
- C1 Learn what the contest is, the prize and the deadline · 0 clicks · finished · none on desktop; on the phone the four facts start at the foot of the first screen.
- C2 Find out whether AI is allowed · 1 click ("What's allowed" in the jump menu) · finished · heading lands clear of the sticky bars; the wording stumbles are in must-fix 4 and 6.
- C3 See who judges and how · 1 click · finished · none.
- C4 Enter an ad · 1 click to the email step, then not finished (cannot send a code or submit here). With the preview key: filled title, one line, Biking, AI "Yes" (a "What did you use AI for?" field appears with "Judges and viewers see this"), age. Stumbles: grey submit with no reason; a reload wiped every answer; two newsletter asks; the button's three names.
- C5 Read the official rules · 1 click from the page foot, or from the form (opens a new tab, so the form is kept) · finished · rules disagree with the page on two points (must-fix 4).

Creator aged 13 to 17
- T1 Find out if I can enter · 1 click (Questions) · finished · none.
- T2 Enter with a parent's OK · choosing "13 to 17" swaps "Credit it as" for the parent's email and says what the parent will get and that the gift card goes to them · not finished (cannot submit; the parent's email and OK page not seen).

Online creator or member who shares it
- S1 Copy the link · scroll to the foot, 1 click · finished · button turned to "Copied"; `creative_share_tap` seen sent.
- S2 Copy the ready post · 1 click · finished · the post says "Super Bowl week".
- S3 Save the square picture · link present; picture opened and looked at (shot 26) · finished · none.
- S4 Paste the link somewhere and see its preview · share image opened (shot 25) · finished · bare photo, no name.

Anyone arriving from the site
- F1 Header "Challenges" → find Commercial Break · 1 click · not finished on this build: no row (shot 18).
- F2 Mistyped address · 1 load · dead end for the contest: 404 offers the home page and the Shift app only (shot 17).

Admin or Keith: the judge panel and the admin page are outside the flow given for this gate; not opened.

## Blind readers

Board (shot 20; blind copy shot 21). References are the reviewer's picks, not Keith's: Sony Future Filmmaker Awards, Filmsupply Edit Fest, Project Yellow Light, World of 8 Billion. Fresh reader's ranking, best funded and most trustworthy first: Edit Fest, Sony, ours, World of 8 Billion, Project Yellow Light. Cheapest or most template-made: Project Yellow Light, then World of 8 Billion. On ours: "tidy, modern and clear ... but it reads as a careful small organisation"; "the current default 'clean startup landing page'"; "A visible Unsplash credit says 'free stock photo'"; made-for-this: "the camera-viewfinder overlay ... ties the picture to the contest idea". Logo: "Typed name ... a font that ships with every computer"; at 16px "It survives as a caption, not as a logo"; tab icon "looks like a fast-forward or 'skip' button".

Reader as a 21-year-old film student on a phone:
- What it is: "A nonprofit I've never heard of wants people to make a 30 to 60 second ad for walking, biking or taking the T. Five win gift cards."
- For them: "I'm allowed in, but it wasn't built with me in mind." "None of the three judges makes films or ads."
- Next: screenshot it, send to one person, "about a 1 in 3 chance I enter"; would open the rules first "because of the rights stuff".
- Lost them: "$500 top prize" then "digital gift card"; "you choose the card you want from a list. What list?"; "What your ad is for" (read twice); "Well made for what it set out to do"; "we pay to run them. How much?"; "Then it shows in the gallery on this page. I didn't see a gallery."; "Only the title, the video and the name ... are shown publicly" against the AI answer shown "on your ad's page": "One of those is wrong."; "as long as you're the one who made the ad".
- Sounded like an ad: "Get our newsletter for stories, impact updates, and new ways to move better."; "Helping people move better in Massachusetts since 2006." (both in the site footer).
- Trusted less: "a video contest with zero video on the page", "a fake REC frame and a fake '0:42 / 1:00' timer", gift cards, "we may run them as ads again after February. No end date."
- Trusted more: named judges with logos; "leave our name, our logo and our app out of it"; "Who owns my ad? You do"; exact dates; "You don't need an account or our app."
- Looked for and did not find: an example ad or the gallery, how many people see a winning ad, which gift cards, whether the credit is a tag, whether a new cut can replace an upload.

## Screenshots

All in `docs/gate/shots/`, prefix `2026-12-08-commercial-break-`:
01-page-desktop-full.jpg · 02-page-phone-full.jpg (full-length phone; the bar and red badge mid-page are capture artifacts) · 03-desktop-jump-nav-whats-allowed.jpg · 04-enter-email-step-desktop.jpg · 05-form-top-desktop.jpg · 06-console-error-posthog-recorder.jpg · 07-form-ai-question-yes.jpg · 08-form-teen-and-grey-button.jpg · 09-form-adult-lower.jpg · 10-phone-first-screen.jpg · 11-phone-stats-and-displaced-credit.jpg · 12-phone-email-step.jpg · 13-phone-form-1.jpg · 14-phone-form-2.jpg · 15-phone-form-3-grey-button-newsletter.jpg · 16-share-copied.jpg · 17-404.jpg · 18-challenges-hub-no-row.jpg · 19-text-200-percent.jpg · 20-board-labelled.jpg · 21-board-blind.jpg · 22-logo-large.jpg · 23-logo-16px.jpg · 24-favicon-large-and-16.jpg · 25-share-image.jpg · 26-kit-square.jpg
