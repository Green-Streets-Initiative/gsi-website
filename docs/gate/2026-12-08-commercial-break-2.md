# Gate: Commercial Break contest page and entry form · gogreenstreets.org · 2026-12-08 (second run)
Verdict: FAIL
Reviewed: `/challenges/commercial-break` and `/challenges/commercial-break/enter` on the dev server already running at `http://localhost:53877`, in the built-in browser pane at 1440x900 and 375x812, plus full-length captures of the page at both widths. English first, then `?lang=es`, `?lang=pt-BR`, `?lang=zh-Hans`. The form was opened with the layout-preview key in localStorage (removed at the end, with the draft key). Also opened: the Challenges hub, the Official rules page, a wrong address (404), the favicon, the share image and the two share-kit pictures.

Not done, by the limits set for this run: no sign-in code was sent, no video was uploaded, the form was never sent with a full set of answers, no vote, no newsletter sign-up. No typecheck, test run or build was started (memory check read BUSY, swapping about 240 MB/s). This run did not read the earlier record of the same day.

State of the live contest while reviewing: the contest service answers that Commercial Break is switched on and in phase `open` (entries close 2027-01-18 04:59 UTC). The live site already serves a page at this address; the page reviewed here is the local build.

| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | No | Type and colour on screen match the brand record (Overpass headlines, Trebuchet body, forest sign, pale green ground, navy text; shots 03, 04). The product has no `bar_refs`: `gate.py check` prints "outside references (bar_refs): NO". |
| 2 The tasks get done | No | "Enter your ad" pressed from the jump bar or the bottom band opens the entry page scrolled to its bottom: heading and email box are out of sight (3 of 3 tries, shot 06). Sending the code, uploading, sending the entry and the confirmation were not checked (limits). |
| 3 We did the work for them | No | The form shows one missing answer per press (shots 11, 15). A pasted video link gets no check and no preview (shot 12). Last name is asked of every entrant "for a prize" that five people get. Seen working: "Credit it as" suggests the first name, the draft survives a reload (shot 14). |
| 4 First screen | Yes | Desktop (shot 03) and phone (shot 04, and the full-length phone capture 02 read top to bottom): what it is, the prize, the deadline, one button "Enter your ad", and the top of the facts strip showing there is more. |
| 5 Shape | Yes | Six sections on a page about 9 desktop screens and 17 phone screens long, with a jump bar that stays on screen and, on phone, a fixed "Enter your ad" bar (shots 05, 16). Prizes are a grid, dates a timeline. Body text is 16 to 17px; one 12px label ("Sponsored" in the drawn feed). |
| 6 Looks made for this product | No | Board (shot 30 labelled, 31 blind; the three references are the reviewer's picks, not Keith's): the blind reader ranked ours third of four and named another page as cheapest. The logo line fails: shown the wordmark alone (shots 32, 33), the reader said it "looks like someone typed the name in an ordinary font" and at 16px is "just a line of small text". |
| 7 Words | No | The first-time reader could say what it is, who it is for and what to do, but quoted 17 lines that lost them or sounded like an ad (list below). The page says "Super Bowl week" in three places and in the share post; the personas record and the launch plan both say never "Super Bowl". On phone a photo credit sits directly above the headline (shot 04). |
| 8 True, and sold only when it exists | No | Checked and true: prizes add to $1,000; every weekday matches the 2027 calendar; the three judges are on record as having said yes; the service says entries are open. Contradiction: the form's rules box says Green Streets "may share and run my ad" for every entrant, while the page and the rules say only the five winners run as paid ads (shot 10). Not checked (limits): an ad showing on the page "within a few minutes", the gift-card list, the parent email. |
| 9 It runs | No | No console error in the browser pane during any task (the only one was my own wrong address). Typecheck and tests were not seen clean (none could be started; the asking session's typecheck was queued). Wrong-code, failed-upload and offline states were not reachable without sending a code. The capture tool's copy of the page showed the dev badge reading "1 Issue" (shot 01, bottom left); I could not open it. |
| 10 Finished edges | Yes | Favicon opened (shot 34: the Shift chevrons, the same icon the whole site uses). Share image opened (shot 35, in the street-sign look). 404 opened (shot 28, in the identity, three ways forward). Dark setting changes nothing and cuts nothing (shot 38). At 200% zoom nothing is cut off (shots 36, 37), but see must-fix 9. `/favicon.ico` and an Apple touch icon both return 404. |
| 11 Nothing real left behind | No | Everything in the must-fix list is open, and the product has no build plan to put a day on any of it (`build_plan` is null in os.json). |
| 12 Measured | Yes | Pressing "Copy link" sent `creative_share_tap`, and it arrived in PostHog at 20:43:18 UTC with `kit: link, from: challenge_page`. `creative_entry_submitted` last arrived on Dec 2 from a local test; it was not fired again in this run (limits). Gap: nothing is recorded between opening the page and a finished entry, so the readout cannot say whether people stop at the email code or at the form. |

## Must fix (most important first)

Defects seen on screen:

1. A person who reads down the page and presses "Enter your ad" (jump bar or the green band at the bottom) lands on the entry page scrolled to its bottom. They see a "Send me a code" button and the site footer, with the heading, the one line of explanation and the email box above the screen. → The entry page must open at its top from every button. (The browser console names the cause each time: smooth scrolling on the page's root element.) (gate 2, shot 06)
2. The page says "Super Bowl week" in the opening paragraph, in "Where the winning ads run", in the copy-ready post, and in all three translations, with "Not affiliated with the NFL or any league." under the last button. Keith's rule, in the personas file and the launch plan's log (2026-11-04), is never "Super Bowl". The first-time reader also took it for TV for a moment. → Say the dates (February 9 to 14) and what happens, the way the plan words it ("the big game"), or get Keith's say-so in writing that the rule has changed. (gates 7, 8, shots 03, 04, 26)
3. The prize reads as less than it is. The reader's first objection: "It's a gift card, not cash, and I can't see which cards." "top prize gift card" and "you choose the card you want from a list" name nothing. → Name two or three cards that really are on the list, on the facts strip or under the prize grid. (gate 7, shots 02, 04)
4. The rules box on the form says Green Streets "may share and run my ad, with credit" for everyone who enters. The page and the rules say only the five winning ads run as paid ads. The reader stopped on this box: "'Run' for every entry, or only winners?" → Make the box say the same thing as the page. (gates 7, 8, shot 10)
5. Winners cannot take an ad down and "we may run them as ads again after February" has no end. The reader listed this first under "trust less", with "no dollar figure or view count for 'we pay to run them'". → Say until when, and say roughly what the paid run is (a spend or a reach figure that is true). The wording is Keith's to decide. (gate 7, shot 02)
6. Pressing "Enter your ad" on the form with several answers missing shows one message, scrolls to it, and hides the rest until the next press: video first, then the AI note, and so on. Someone who skipped age, last name, town and the three boxes presses six times. → Mark every missing answer on the first press and scroll to the first. (gate 3, shots 11, 15)
7. Pasting a video link gives nothing back: no thumbnail, no "we can play this", no warning if the address is wrong, until the whole form is sent. → Check the link when it is pasted and show the video's still. (gate 3, shot 12)
8. The email step tells a person nothing about what comes next, and the form asks for a last name from everyone "for a prize". The reader: "It makes me confirm my email with a code before I can even see the form" and "Ask me if I win." → List what the form will ask on the email step; ask for the last name when a prize is sent, or say why it is needed now. (gate 3, shots 17, 19)
9. At 200% zoom on a laptop (the same as a 720px-wide window) the first screen is the photo and its credit only; the headline, the paragraph and the button are below it. → Cap the photo's height at that width. (gate 4 at large text, shot 36)
10. On the Spanish, Portuguese and Chinese pages the copy-ready post stays in English, and the photo credits keep "Photo by ... on" in English. → Translate the post, or say on those pages that the post is in English. (gate 7, shots 23 to 25)
11. Smaller things on screen: on phone the photo credit is the line right above the headline (shot 04); the phone jump bar shows four of six links with nothing to show it scrolls sideways (shot 16); "Not you?" wipes a half-written draft in one press without asking (shot 09); the questions section says the last name stays private while the form says "Only the initial shows" (shots 02, 19); the copy-ready post says "the T" on a page that tells people outside Boston the contest is for them, and ends "Free, MA, 13+" (shot 26); the link title that shows when the page is shared is only "Commercial Break"; "Sponsored" in the drawn feed is 12px, and the answers, rules list and dates are 16px where the house rule for web body text is 17px.
12. The local Challenges page ("Challenges" in the top menu) lists no Commercial Break row (shot 27), although the contest service says the contest is open. The live site's Challenges page does name it (its HTML was fetched, not clicked through). → Confirm the row on the build that goes live.

Could not be checked in this run, each one counted against its gate:

13. Sending the code, the wrong-code and expired-code messages, upload progress, a failed upload, sending the entry, the confirmation page, the parent's email and OK page, and a second press on a slow button. → Someone who is allowed a test entry does these once on the phone and on a laptop, with screenshots. (gates 2, 8, 9)
14. Typecheck and tests clean, and the "1 Issue" the dev badge showed in the capture tool. → Attach the typecheck result and open the badge. (gate 9, shot 01)

Records:

15. The wordmark is a line of Trebuchet; the blind reader called it typed and unrecognisable at 16px. It is the wordmark in the brand record, so this is Keith's decision, not a change to this page. (gate 6, shots 32, 33)
16. The product has no `bar_refs`. Keith picks three outside references; until then gate 1 fails on every screen. (gate 1)
17. No build plan slot, so nothing from a gate can be given a day. (gate 11)
18. No event between opening the page and a finished entry (code sent, email confirmed, form started). (gate 12, a gap, not a fail)

## Tasks

Creator, a local maker who got the link (persona `creator`):
- Learn what it is, the prize and the deadline · 0 clicks · finished · all on the first screen at both widths.
- Check who owns the ad, whether AI is allowed and what is allowed · 1 click each on the jump bar (What's allowed, Questions) · finished · on phone only four of the six links show.
- Start an entry · 1 click · finished from the top button; from the jump bar and the bottom band the entry page opens scrolled past its own form (3 of 3 tries).
- Confirm the email · not done (limit). Pressing "Send me a code" with the box empty shows the browser's own "Please fill out this field." (shot 08).
- Fill in the form · opened with the preview key · typed a link, title and one line, chose Biking, answered Yes to AI (a follow-up box appears, shot 13), reloaded: all kept (shot 14). Pressed "Enter your ad" with answers missing twice: one message each time (shots 11, 15). No request left the browser. Upload, the full send and the confirmation: not done (limit).

Teen, 13 to 17:
- Choose "13 to 17" · 1 click · a parent's email box appears with what the parent will get and where the gift card goes (shot 21). The parent's email and OK page: not opened (limit).

Returning entrant on the same browser:
- Come back to a half-written entry · 0 clicks · "Entering as Sam" and the draft are there. "Not you?" · 1 click · signs out and deletes the draft with no question.

Someone who passes it on (online creator, `car-light-regular`):
- Copy the link · 1 click · button turns to "Copied" (shot 26), event arrived. The two pictures exist at 1080x1080 and 1080x1920; not downloaded. "Share" not pressed (it opens the system share sheet).

Reader in Spanish, Portuguese or Chinese:
- Read the page and the form in their language · page and form are translated, links keep the language · the copy-ready post and the credit words stay English (shots 22 to 25).

Visitor from the site's own menu:
- Challenges, then find the contest · 1 click · dead end on the local server (no row, shot 27).

Keith or a judge: the admin page and the judge page are outside the two screens gated here; not opened.

## Blind readers

Board (shot 31; A Project Yellow Light, B Filmsupply Edit Fest, C ours, D Sony Future Filmmaker Awards; the reader was not told which was ours). Ranking for "best funded and most trustworthy": B, D, C, A. Cheapest or most template-made: A; "C is the closest to it", separated by "a deliberate typographic hierarchy, a real location photo with a credit, viewfinder corner marks on the picture, and a stat row with hard numbers". On ours: "looks like a small organisation with a careful designer, not a big budget: lots of empty off-white space, a text-only wordmark, small body copy, no sponsors or partner logos." What looks cheap on ours: "The header. The logo is plain typed text and the nav is tiny and crowded (about ten small items), so the top of the page looks like an unstyled default", an Unsplash credit read as "no budget for their own photography", and "a lot of dead off-white space with small body text" in the desktop hero. Five-second test: ours was the only clear yes of the four; "The title 'Commercial Break' alone tells you nothing; the paragraph and stat row do the work."

Logo: "It looks like someone typed the name in an ordinary font... There is no symbol, no custom letterforms, no distinctive spacing or shape." At 16px: "just a line of small text, indistinguishable from a nav link or a caption."

First-time reader (a 22-year-old Massachusetts film student, phone screenshots only):
- What it is, texted back: "It's a video contest from some Somerville nonprofit. You make a 30-60 sec ad for walking, biking or taking the T, not for them. Five win gift cards, $500 top, and they pay to run the winners on FB/IG the week of the Super Bowl. Phone is fine. Due Jan 17."
- For them? "technically me. It doesn't feel aimed at film students in particular. It feels aimed at anyone with a phone, including people who generate the whole thing with AI."
- Next step: "I'd screenshot it and close the tab. I wouldn't enter today." Would stop them: gift card not cash and no list of cards; "$1,000 total for five ads they can keep running after February with no end date"; "I'm not spending a weekend shooting to lose to a prompt"; the entry is public within minutes, so "I'd wait until Jan 16 to submit"; a public-vote prize "is always a who-has-more-friends contest".
- Lines that lost them or sounded like an ad: "Commercial Break" with "during Super Bowl week" ("for a second I thought TV"); "top prize gift card"; "When it arrives, you choose the card you want from a list."; "It isn't an ad for Green Streets, so leave our name, our logo and our app out of it." ("So what is the ad selling and what's the ask at the end?"); "One ad can win one prize. If you enter two ads, each of them can win one."; "If the best ad overall is also the best biking ad, the biking prize goes to the next best biking ad."; "whether or not it used AI:"; "Well made, whatever you shot it on"; "An ad made entirely with AI, as long as you say so on the form"; "and shorten, caption, subtitle or translate it." ("So they can recut my edit?"); "and we may run them as ads again after February."; "it's off our website and out of any new post or ad." ("do non-winners get run as ads too?"); the rules box on the form; "Public or unlisted, and kept up until the winners are announced. 30 to 60 seconds."; "For a prize. Only the initial shows."; and, from the site footer, "Get our newsletter for stories, impact updates, and new ways to move better." and "Helping people move better in Massachusetts since 2006."
- Trusted more: "Who owns my ad? You do", being told to keep the logo and app out, three named judges with a judge sitting out ads from their own school, exact dates, the unchecked optional newsletter box, photo credits, free entry, the drawn feed showing where their name goes.
- Missing before deciding: which gift cards; how much is spent on the ads or how many people will see one; how long winners' ads keep running and whether the maker has a say in a recut; whether the credit can be an @handle that links; an example of an ad they would love; which shape works best in the feed.
- Length: "The page felt long, but the first screen told me almost everything." Read through the prizes, skimmed to the AI box, jumped to the two ownership questions, stopped at the second "Enter by" box; scrolled past the share section, newsletter and footer unread.

## Screenshots

All in `/Users/keithanderson/gsi-website/docs/gate/shots/`, each name starting `2026-12-08-commercial-break-r2-`:

- `01-page-desktop-full.jpg`, `02-page-phone-full.jpg` (capture tool; the red badge at bottom left is the dev server's, and on the phone capture the fixed "Enter your ad" bar is drawn once across the facts strip, which a real phone does not do)
- `03-desktop-first-screen.jpg` (dev badge painted out for the board), `04-phone-first-screen.jpg`
- `05-desktop-jump-nav-whats-allowed.jpg`
- `06-enter-page-lands-scrolled-past-the-form.jpg`
- `07-email-step-desktop.jpg`, `08-email-step-empty-press.jpg`
- `09-form-top-desktop.jpg`, `10-form-bottom-desktop.jpg`, `11-form-press-with-nothing-filled.jpg`, `12-form-paste-a-link.jpg`, `13-form-ai-yes-follow-up.jpg`, `14-form-draft-kept-after-reload.jpg`, `15-form-one-error-at-a-time.jpg`
- `16-phone-sticky-nav-and-enter-bar.jpg`, `17-phone-email-step.jpg`, `18-phone-form-1.jpg`, `19-phone-form-2.jpg`, `20-phone-form-3.jpg`, `21-phone-form-teen-13-17.jpg`
- `22-phone-form-spanish.jpg`, `23-phone-page-spanish.jpg`, `24-phone-page-chinese.jpg`, `25-phone-page-portuguese.jpg`
- `26-share-section-link-copied.jpg`, `27-challenges-hub-no-commercial-break-row.jpg`, `28-404.jpg`, `29-rules-page.jpg`
- `30-board-labelled.jpg`, `31-board-blind.jpg`, `32-logo-large.jpg`, `33-logo-16px.png`, `34-favicon-large-and-16px.jpg`, `35-share-image.jpg`
- `36-zoom-200-first-screen-photo-only.jpg`, `37-zoom-200-judges.jpg`, `38-dark-mode-setting-stays-light.jpg`
