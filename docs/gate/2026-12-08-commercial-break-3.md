# Gate: Commercial Break contest page and entry flow · gogreenstreets.org · 2026-12-08 (third run)
Verdict: FAIL
Reviewed: `/challenges/commercial-break`, `/challenges/commercial-break/enter`, `/rules`, `/share`, `/ok`, an entry address and a wrong address, on the dev server already running at `http://localhost:53877` (no server started). Browser pane at 1440x900 and 390x844 for the tasks; headless Chrome (system Chrome through the repo's playwright-core) for full-length captures at 1440 wide and 390 wide, 200% zoom (720x450), dark setting, Spanish and Chinese. The form past the email step was opened with the layout-preview key in localStorage; the key and the draft key were removed at the end. To see the "Send me a code" and "Confirm" buttons while they wait, the page's own fetch was stubbed in the browser for those two calls only, so no code was sent to anyone. Not done, by the limits set: no real code, no upload, no full entry sent, no vote, no newsletter sign-up. Memory check read BUSY, so no typecheck, test run or build was started.

State while reviewing: the contest service says Commercial Break is in phase `open` (entries close 2027-01-18 04:59 UTC) with 0 public entries. The live site already serves this page.

| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | Yes | Overpass headlines, Trebuchet body, forest green, pale green ground and navy text match the brand record (shots 03, 04); `gate.py check`: identity in use counts for GSI, `bar_refs` yes. |
| 2 The tasks get done | No | Done: read the brief, open the entry page from the top button, the jump bar's button, the bottom band and the phone bar (lands at its top every time, shots 25, 35), email checks (26), "Sending..." with a second press ignored, one request (27), code step (28, 29), form, teen path, draft kept, share copy. Not checked: real code, upload, sending an entry, the confirmation, the parent's email and OK page, the link check, an entry's own page (none exist). The local Challenges page has no Commercial Break row (shot 11); the live one does. |
| 3 We did the work for them | Yes | Pressing "Enter your ad" with nothing filled marks all nine missing answers at once (30). "Credit it as" suggests "Sam R." from what was typed; the draft survives a reload; the email step says what the form will ask (25). |
| 4 First screen | Yes | Desktop (03) and the full phone capture read top to bottom (02, 04): what it is, the prize, the deadline, one "Enter your ad" button, and the facts strip below. At 200% zoom the headline, photo and a fixed "Enter your ad" bar show (15). |
| 5 Shape | No | The help text on the form is 14px grey (the AI note, "Public or unlisted, and kept up until the winners are announced. 30 to 60 seconds.", the age note, the parent note, why we ask the last name), under the 15px floor (shots 05, 06, 32, 33). The page runs about 17 phone screens (02); a sticky jump bar and an Enter bar stay reachable (34), but the reader stopped reading closely at "What's allowed". |
| 6 Looks made for this product | No | Blind board (21; references from `docs/os/bar-refs.md`, captured today): ours ranked third of four; cheapest was another page, ours named second most template-made: "the standard SaaS pattern... reads as a well-filled template" and "The Unsplash credit... tells me nobody shot anything for this." Logo (22, 23): "Someone typed the name in a font... That's a text layer, not a logo"; at 16px "one muddy grey line". |
| 7 Words | No | The reader could say what it is, who it is for and what to do, and would save it, but quoted lines that lost them (list below). The share-kit page signs off "Questions? Write to Keith at keith@gogreenstreets.org." (12). The email step says "if your ad makes the final" (25). |
| 8 True, and sold only when it exists | No | The share-kit page says "Use this link in your post. Green Streets sees one number from it: how many people visited the contest page from your post", and the link it gives is the plain page address with nothing to tell one person's post from another's (12). Checked true: prizes add to $1,000; the rules box on the form now says the paid run is only for prize winners, matching the page and rules. Not checked: an entry showing "within a few minutes". |
| 9 It runs | No | No page error in the console during the tasks (the 4xx lines were the stub and the preview token being refused). Typecheck and tests not seen (not run, machine BUSY). A made-up entry address shows the not-found page with status 200 (13). Upload failure, wrong-code text and offline: not reachable. |
| 10 Finished edges | No | The share image the page names (`https://www.gogreenstreets.org/challenges/commercial-break/link-preview.jpg`) returns 404 on the live site today, and the live page carries no share image; the file exists locally (shot 19) but is untracked in git, as is every photo and judge logo on the page. 404 page in the identity with three ways on (10). Favicon is the site's Shift chevrons (24); `/favicon.ico` and `/apple-touch-icon.png` return 404. Dark setting cuts nothing (16). |
| 11 Nothing real left behind | No | Everything below is open, and `build_plan` is null in os.json, so nothing can be given a day. |
| 12 Measured | No | The plan (`features.json`, `web-creative-challenges`) names `creative_entry_submitted`, `creative_vote_cast`, `creative_share_tap`. A request left for PostHog after "Copy link" was pressed, but this run had no PostHog read access and did not see the event arrive. No event between opening the page and a sent entry, so a drop at the email code can't be told from a drop at the form. |

## Must fix (most important first)

1. Shared today, the live page shows no picture: its share image address returns 404 and the live page has no share image tag. Locally every picture on the page (the hero, the three mode photos, the feed picture, the three judge logos, the share image) sits in `public/challenges/commercial-break/` as untracked files (`git status`: `??`). If the page code goes out without them, the page shows broken pictures. → Commit the pictures with the page and open the share image on the live address after the deploy. (gate 10, shot 19)
2. The page reads as a well-filled template next to the references, and the reader pointed at the Unsplash credit on the hero. → Put a picture made for this contest in the hero (a frame shot for it, or a winning-style example ad), not a stock photo. The wordmark reading as typed text is the brand record's wordmark and is Keith's call, not this page's. (gate 6, shots 21, 22, 23)
3. The form's help text is 14px grey, and it carries conditions people must meet ("kept up until the winners are announced", "30 to 60 seconds", what the parent gets). → Set it at 15px or more in the same ink as the page's body text. (gate 5, shots 05, 06, 32)
4. The reader's first doubt: "three years of my work for one gift card felt like the fine print", and they listed it under "trust less". → Say in the same answer what the maker gets each time it runs (their credit on it, and the view numbers sent to them if that is true), or shorten the term. The term itself is Keith's decision. (gate 7, shot 02)
5. "So does your last name: only its initial shows, and only if you keep the credit we suggest": the reader read it twice and still wasn't sure. → Say it plainly: we show your first name and last initial unless you change the credit. (gate 7, shot 02)
6. The AI paragraph ("Automatic captions, spell-check and everyday editing tools...") appears word for word on the page and again on the form; the reader called it "a wall" and stopped reading closely at "What's allowed". → On the form keep one line and a link to the page's AI box. (gates 5, 7, shots 01, 05)
7. The share-kit page says "Write to Keith at keith@gogreenstreets.org" where the contest page and rules say info@gogreenstreets.org, and the house rule is to speak as Green Streets. It also says Green Streets "sees one number" from "your" link, but the link is the same plain address for everyone. → Use info@, and either give each sharer a tagged link or drop the sentence. (gates 7, 8, shot 12)
8. The reader wanted an example ad, and the page says entries show "on this page with the other entries" while the page has no place for entries. → Show the entries area once the first entry passes the check, and until then show one example of the kind of ad that would score well. (gates 7, 8, shot 01)
9. The local Challenges page (top menu "Challenges") lists no Commercial Break row although the contest service says it is open and the live Challenges page does list it. → Confirm the row on the build that goes live. (gate 2, shot 11)
10. Smaller things on screen: the email step says "if your ad makes the final" (say "is a finalist"); on phone the share section shows the picture and its Save buttons above its own heading (shot 02); "Tick each box to enter" when one of the four boxes is optional (shot 30); the share pictures and the photo credits stay in English on the Spanish, Portuguese and Chinese pages (17, 18); a made-up entry address answers status 200 (13); `/favicon.ico` and `/apple-touch-icon.png` return 404; the copy-ready post breaks "30-60" across lines on phone (02).

Could not be checked in this run, each counted against its gate:

11. The real code email, the wrong-code and expired-code messages, upload progress and a failed upload, sending an entry and the confirmation, the parent's email and the OK page with a real key, an entry's own page, offline. → Someone allowed a test entry does these once on a phone and a laptop, with screenshots. (gates 2, 8, 9)
12. The link check on paste: the server refuses the preview token ("Confirm your email to enter."), so pasting `https://example.com/myvideo` showed nothing (shot 31). → See it with a real confirmed test address. (gates 2, 3)
13. Typecheck and tests clean. (gate 9)
14. `creative_share_tap` arriving in PostHog. (gate 12)

Records:

15. No `build_plan` slot, so nothing from a gate gets a day. (gate 11)
16. No event for code sent, email confirmed or form started. (gate 12)

## Tasks

Creator, 23, Worcester, got the link from a friend (persona `creator`):
- Learn what it is, the prize, the deadline · 0 clicks · finished · first screen at both widths.
- Check ownership, AI rules, who can enter · 1 click each on the jump bar · finished · page is long; the phone jump bar fades at the edge to show it scrolls.
- Start an entry · 1 click · finished from the top button, the jump bar's button, the bottom band and the phone bar; each lands on the entry page's top. In dev each navigation took about 5 seconds with only the dev "Rendering" badge as progress (dev server, not judged).
- Confirm the email · empty press shows the browser's "Please fill out this field."; "sam@gmail" shows "Check the email address."; with the call stubbed, "Sending..." shows and a second press sends nothing; the code step has a numeric one-time-code box, first name, "Send a new code", "Use another email"; Confirm shows "Checking..." and keeps the typed code after an error. Real email: not done.
- Fill the form · opened with the preview key · empty press marks all nine answers at once and scrolls to the first; Paste a link, typed a non-video address: no message (server refuses the preview token); AI Yes opens "What did you use AI for?"; last name fills the credit suggestion "Sam R."; reload keeps the draft. Upload and send: not done.
- "Not you?" · 1 click · signs out at once without asking; the draft stays in the browser (last name cleared).

Teen, 13 to 17:
- Choose "13 to 17" · 1 click · the credit box goes away, a parent's email box appears with what the parent gets and that the gift card goes to them (32). The parent's email and OK page: not done; `/ok` with no key says "This link doesn't work." with an email to write to (14).

Someone passing it on (`car-light-regular`):
- Copy the post · 1 click · "Copied" (36). Copy link · 1 click · no label change seen after 3 seconds. Share-kit page: link, two pictures, three ready posts and a fact table (12).

Reader in Spanish or Chinese:
- Page and form translated; the post is translated; the share picture and the photo credits stay English (17, 18).

Visitor from the site's menu:
- Challenges, then the contest · dead end on the local build (no row, 11); the live Challenges page lists it.

Keith or a judge: the admin and judge pages are outside these screens; not opened.

## Blind readers

Board (shot 21, unlabelled; A Sony Future Filmmaker Awards, B ours, C Project Yellow Light, D Filmsupply Edit Fest, from `docs/os/bar-refs.md`). Best funded and most trustworthy: A, D, B, C. Ours: "Clean, honest, real... reads as a credible nonprofit, but a small one." Cheapest: C; second: B, "the standard SaaS pattern: big bold headline on the left, rounded photo on the right, pill buttons, beige background"; what holds ours back: "The Unsplash credit, and a photo that isn't from the contest." Five-second test: ours "the clearest of the four". Logo: "Someone typed the name in a font... That's a text layer, not a logo." At 16px: "it reads as one muddy grey line."

First-time reader (23, Worcester, makes phone videos; phone screenshots only):
- Texted back: "a contest where you make a 30–60 sec video ad that gets people to walk, bike, or take the bus/train in MA. $500 top prize, four $125 ones, and they pay to run the winners on Insta/FB during Super Bowl week. Due Jan 17, free."
- For them: "Yeah, honestly it's for me"; the WRTA mention told them it isn't only Boston.
- Next: save it and probably enter over winter break. Would stop them: entries public "within a few minutes" before the deadline, and the three-year paid run "for $125".
- Lost them or sounded like an ad: "we may run them as paid ads for up to three years"; "So does your last name: only its initial shows, and only if you keep the credit we suggest"; "Each one shows the name you type in the entry form's 'Credit it as' box" ("very form-ish"); "If the best ad overall is also the best biking ad"; the footer's "Get our newsletter for stories, impact updates, and new ways to move better" ("pure press release") and "Helping people move better in Massachusetts since 2006." ("tagline voice"); the AI paragraph repeated on the form.
- Trusted more: named judges and organisations, named gift cards (Tatte, Cambridge Bicycle), "You do" own the ad, take-down, the NFL line, the 1-to-5 score card, CapCut named as fine. Less: unknown organisation, small prizes for many rules, the three-year run, last name and town.
- Wanted: an example ad, how many usually enter, whether they can post it on their own TikTok, anything more if it runs for three years, reach numbers on winning ads, how "Brought to you by" sits on the video.
- Length: "Yes" too long; read the top, prizes and dates closely, skimmed judges, scrolled fast through "What's allowed" and the AI box, read only the bold questions.

## Screenshots

All in `/Users/keithanderson/gsi-website/docs/gate/shots/`, names starting `2026-12-08-commercial-break-r3-` (the round "N" in a corner is the dev server's badge; full-length captures draw the fixed phone bar once mid-page):

- `01-page-desktop-full.jpg`, `02-page-phone-full.jpg`, `03-desktop-first-screen.jpg`, `04-phone-first-screen.jpg`
- `05-form-desktop-full.jpg`, `06-form-phone-full.jpg`, `07-email-step-phone.jpg`
- `08-rules-desktop-full.jpg`, `09-rules-phone-full.jpg`, `10-404.jpg`, `11-challenges-hub.jpg`, `12-share-kit-page.jpg`, `13-entry-page-wrong-id.jpg`, `14-parent-ok-no-key.jpg`
- `15-zoom-200-first-screen.jpg`, `16-dark-setting.jpg`, `17-phone-page-es-first-screen.jpg`, `18-phone-page-zh-full.jpg`, `19-share-image.jpg`
- `20-board-labelled.jpg`, `21-board-blind.jpg`, `22-logo-large.png`, `23-logo-16px-shown-5x.png`, `24-favicon-large-and-16px.png`
- `25-enter-from-bottom-band-lands-at-top.jpg`, `26-email-step-bad-address.jpg`, `27-email-step-sending.jpg`, `28-code-step.jpg`, `29-code-step-checking.jpg`
- `30-form-all-missing-answers-first-press.jpg`, `31-form-non-video-link-no-feedback.jpg`, `32-form-teen-13-17.jpg`, `33-form-ai-yes-follow-up.jpg`
- `34-phone-sticky-nav-and-enter-bar.jpg`, `35-phone-enter-from-bar-lands-at-top.jpg`, `36-share-box-post-copied.png`
