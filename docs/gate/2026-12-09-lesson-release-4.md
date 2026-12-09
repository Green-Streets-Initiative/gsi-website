# Gate: free bike lesson release flow and the instructor's League posting step (lesson form, read page, email agree page, instructor lesson page, League email, evening-before email, app panel) · gsi-website · 2026-12-09
Verdict: FAIL
Reviewed: the dev server already running at http://localhost:53877 (reused; nothing started). In the built-in browser at 1280 and 375 wide: /bike-lessons?terms=draft&test=1 (typed "Somerville", tapped Thursday evening and Saturday morning, Mark offered, empty-tick error, opened the release, sent; test mode); the full-length phone page; /bike-lessons/release/c1955…c1?terms=draft on a phone (tick error, agreed, lesson_releases row arrived 17:49:22 UTC, signer self); /bike-lessons/offer/c1962…c4?league=1 at desktop and phone (set Sat Dec 12 10 AM at "Davis Sq T, Holland St side", League step appeared, Copy, a non-League link, a short event id, a full League link, "Email it to Dana", reopened, "Change link"); the League email and the evening-before email rendered from leagueEmail() and eveEmails() in Shift supabase/functions/_shared/lesson-match-email.ts and shown at phone width; bikeleague.org/class-registration with a test event id and the League instructor FAQ the step links to (read, not signed into); a wrong address (404); /bike-lessons/release head tags. Read-only SQL: the test offer, teacher and learner rows (all test inboxes), free_lesson_codes.league_event_url/league_sent_at (17:46:47 UTC), lesson_releases, lesson_terms. App panel judged from Shift app/(details)/bike-confidence.tsx and locales/en.json (no simulator). Memory check said BUSY both times (32 and 200 MB/s), so no typecheck was run by me.
Previous: docs/gate/2026-12-09-lesson-release-3.md (and -2.md, the first record 2026-12-09-lesson-release.md)

| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | yes | Lesson page and instructor page in the site's type and colours (r4-01, r4-07); emails use the GSI wordmark and green header (r4-16, r4-17). Typed wordmark, favicon, header and footer are in site.md. |
| 2 Tasks get done | no | Learner request, email-page agree and the instructor's time and League link all finished (r4-06, r4-23, r4-14). The learner's last step, signing the League's waiver, is set up to stall: the League page Dana opens carries the description we told the instructor to paste, "Private: please don't register.", and the form asks far more than the email says. The blind reader as Dana: "Isn't that the opposite of what the email told me to do?… I wouldn't finish that night." |
| 3 We did the work | yes | Title, date, time, town, cost and description prefilled with a Copy button each (r4-10); the League email goes out by itself when the link is pasted and is repeated in the reminder (r4-14, r4-17). What the step leaves out is under Next. |
| 4 First screen | yes | Desktop form: headline, offer, ZIP and "Find an instructor" (r4-01). Phone: the button now shows on the first screen (r4-18). Instructor page opens on "Here's how to reach Dana" with name and email (r4-07). |
| 5 Shape | yes | Measured: nothing in the /bike-lessons main content under 15px at 1280 or 375 except the photo and map credits; instructor page nothing under 15px (r4-19, r4-24). Footer sizes are site-wide (added to site.md). The app's release text is 15pt, the app floor in docs/programs/design/system.md. |
| 6 Looks made for us | yes (repeat-review rule) | The form page's look is unchanged since the r3 board (ranked last, reasons all in site.md or already on the build plan). The instructor page blurred (r4-26) is a narrow column of white label-and-value cards in a wide empty field: under Next. |
| 7 Words | yes | The reader as Dana said in one sentence what the email wants ("sign a second waiver on the bike league's website, because the league insures Jordan"); as Jordan: "Yes, I could do it with my LCI login without asking anyone." The lines that misled them are under gate 8 and Must fix; "Haven't signed the League's waiver yet?" is under Next. |
| 8 True | no | (a) "Private: please don't register." is pasted onto the very page the learner is told to register on. (b) "Where: Cambridge" is the learner's home town; the lesson meets at Davis Sq T (Somerville), so the League's public map and the record the insurance rests on name the wrong place, and the learner's town is published. (c) The email says "a short form… your name, how to reach you and someone to call in an emergency"; the League page (opened with a test event id) asks for a mailing address, riding questions, gender, age, pronouns and ethnicity, has card and discount fields, and says the waiver is e-signed on the next page and confirmed by replying to an email. "Your name doesn't show on the League's site" is stated with nothing on the League page saying so. |
| 9 It runs | yes | No console errors in any task except the two 400s that are the wrong-link answers (r4-11, r4-13). Typecheck docs/gate/2026-12-09-lesson-release-tsc-3.txt (12:34) postdates the last edits to the lesson form (12:04), agree page (12:04), offer page (11:31) and strings; no bike-lessons file in it (five errors remain in towns, town-challenge and trip pages, other work). The edge function ran: time and link saved and the row shows league_sent_at. Silent Copy failure is under Next. |
| 10 Finished edges | yes | 404 opened on a phone (r4-15). /bike-lessons/release now has og:image (1400×934) and summary_large_image. Favicon in site.md (icon.svg loads). |
| 11 Nothing real left behind | yes | Every open Next item from reviews 2 and 3 is on docs/os/build-plan.md with a day or marked done. |
| 12 Measured | yes | Test-mode send logged "would count free_lesson_code_requested {state: sent}" and "lesson_release_agreed {source: form, signer: self}"; the empty press sent free_lesson_form_error; the agree page wrote its lesson_releases row. The League step fires no event: under Next. |

## Earlier must-fix (repeat review only)
1. Text under the 15px floor in the class-alert box and the group-ride cards on /bike-lessons · fixed · measured at 1280 and 375 wide: nothing in the page's main content under 15px except the photo credit and map credit (r4-19).
2. No typecheck covered the last edits to the lesson form, page, strings and release pages · fixed · docs/gate/2026-12-09-lesson-release-tsc-3.txt (12:34) postdates every lesson-file edit and lists no lesson file.
3. Open Next items from review 2 not on the build plan · fixed · docs/os/build-plan.md "Free bike lessons release" lists each with a day or as done.

## Must fix (most important first)
1. The learner is told to sign up on a page that tells them not to: the description the instructor pastes, "Private: please don't register.", shows on the League page the email's "Sign the League's waiver" button opens. → Change the description to something written to Dana and to strangers at once, e.g. "A private lesson for one learner, set up by Green Streets Initiative. If you got a link from us, sign up here." and tell the instructor to set the class to one place, if the League's form allows it (gate 8, gate 2; r4-10, reader).
2. The League listing's "Where" is the learner's home town, not where the lesson happens: "Cambridge" for a lesson at Davis Sq T. → Fill "Where" from the meeting place the instructor just typed (its town), and leave the learner's own town off the public map (gate 8; r4-09, r4-10, r4-14).
3. The League email undersells the form, so the learner quits partway: "a short form… your name, how to reach you and someone to call in an emergency", when the page also asks for a mailing address, riding questions and optional demographics, shows card fields, signs the waiver on the next page and needs a reply to a confirmation email. → Say what it asks, that it's free so skip any card fields (check first what a free class shows), that the waiver is on the second page, and to confirm the League's email; drop "your name doesn't show on the League's site" unless the League confirms it (gate 8, gate 2; r4-16, reader).

## Next (not blocking; the builder puts each on the build plan with a day)
1. The reminder's "Haven't signed the League's waiver yet? Please do it before the lesson" reads as optional ("makes signing sound optional"). → "If you haven't yet, sign the League's waiver before the lesson; Jordan needs it to teach you." (gate 7, r4-17)
2. The instructor step skips what the League's class form will ask that we already know: the course type, an end time or length, a venue, and a one-place limit. Reader as Jordan: "None of these is hard, but this screen doesn't mention them." → Add those rows (length from the instructor's usual, venue from the meeting place). (gate 3, r4-10)
3. After "Email it to Dana" nothing tells the instructor whether Dana signed. → One line on where to see the sign-up on the League's instructor site. (gate 3, r4-14)
4. Copy fails silently when the browser blocks the clipboard (here: no "Copied", two rage clicks logged). → On failure, select the text and say "Press Ctrl-C / ⌘-C". (gate 9, r4-10)
5. The League step and the lesson time fire no named event, and features.json has no entry for them; "web-lesson-release" still says "for yourself or as a parent". → Add lesson_league_posted / lesson_time_set and fix that job line. (gate 12)
6. No test covers leagueEmail() or the reminder's League line, and no deno check record exists for today's free-lessons and lesson-match-email edits. → Add the tests and run deno check once the machine allows. (gate 9)
7. On a phone "Open the League's instructor site" wraps to two lines, left-aligned inside its outlined button. → Shorten to "Open the League site" or centre it. (gate 10, r4-25)
8. Blurred, the instructor page is a thin column of label-and-value cards on a wide empty field at desktop (r4-26). → Widen to two columns at desktop (lesson and League step beside the learner card) or give the step a look of its own. (gate 6)
9. On the sent screen the jump bar marks "Group rides" while the form is in view (r4-06). → Mark "Street lesson". (gate 2)
10. A short League event id ("?event=99999") is refused with "That isn't a League sign-up link." If real ids can be shorter than 10 characters, the instructor is stuck. → Check a real League class link and loosen the pattern if needed. (gate 2, r4-13)
11. gates.md puts the app body floor at 17pt; system.md keeps 15 for app screens, and the app's release text is 15pt. → Keith or the steward settles which rule holds. (gate 5)
12. Test data: the gate-test instructor's greeting field is "Hi", so the page reads "Thanks, Hi." → Set it to "Jordan". (r4-07; fixture, not product)

## Site-wide (in site.md, not failed here)
- Typed wordmark, favicon, crowded header, footer "move better" line, /favicon.ico (existing).
- New: footer and newsletter type at 12–14px on a phone (added today).

## Tasks
- First-timer (desktop, front door): type "Somerville", "Find an instructor", tap Thu evening and Sat morning (Mark offered with League link), fill name and email, "Ask Mark" unticked (error beside the box), open release, tick, send · 6 taps plus typing · finished: "Thanks, Dana. Your request is in. We asked Mark." · stumble: the form's instructions stay above the thanks (on the plan, Thu Dec 10).
- Matched learner from the email link (phone): "Agree" unticked (error under the box), tick, "Agree" · 3 taps · finished: "Thanks, that's done. Mark will see that you've agreed…"; row arrived · no stumble.
- Instructor Jordan (desktop): open lesson page, set day, time, place, Save ("Saving…", then "Saturday, December 12, at 10 AM… reminder on Friday evening"), League step appears, Copy, paste an Eventbrite link (clear error), paste a full League link, "Email it to Dana" ("Sending…") · 5 taps plus typing · finished: "Posted on the League site. Done. We emailed Dana the link…"; DB shows league_sent_at · stumbles: Copy gave no sign it worked; "Where" is the wrong town; the description tells the learner not to register.
- Instructor on a phone: reopened, "Change link" shows the step again with the link kept · finished · stumble: wrapped button.
- Learner Dana from the League email: read the email, tap "Sign the League's waiver" · not finished (blind reader): stops at "Private: please don't register.", "Where: Cambridge", and the card fields.
- Keith/admin: no admin view in this brief.
- App (code and locales, no simulator): the panel shows the release in a scroll box at 15pt, rgba(255,255,255,0.85) on navy, an "I've read this release and agree to it. I'm 18 or older." box, the error "Please read the release and tick the box to agree.", and sends signer self with lesson_release_agreed.

## Blind readers
- Board: not re-run; the form page's look is unchanged since docs/gate/2026-12-09-lesson-release-3.md (Bikeability, Bike New York, Cycle Confident ranked above ours; ours named cheapest for the typed logo, stock photo and header, all in site.md or on the plan).
- Reader as Dana (34, Somerville, nervous of traffic): "Isn't that the opposite of what the email told me to do?"; "My lesson is at Davis Square, which is Somerville, so now I really wonder if this is my class"; at the card fields "I'd… close the tab… it feel[s] like a scam"; "That's three steps, not one."
- Reader as Jordan (LCI): could do it alone; would retype "Where" as Somerville and the description as "For Dana only"; trusts the insurance line "mostly", noting it skips current certification and posting before the class.

## Screenshots
docs/gate/shots/2026-12-09-lesson-release-r4-01-form-desk-first.jpg
docs/gate/shots/2026-12-09-lesson-release-r4-02-form-desk-mark.jpg
docs/gate/shots/2026-12-09-lesson-release-r4-03-form-desk-tick-error.jpg
docs/gate/shots/2026-12-09-lesson-release-r4-04-form-desk-release-open.jpg
docs/gate/shots/2026-12-09-lesson-release-r4-05-form-desk-sending.jpg
docs/gate/shots/2026-12-09-lesson-release-r4-06-form-desk-sent.jpg
docs/gate/shots/2026-12-09-lesson-release-r4-07-offer-desk-first.jpg
docs/gate/shots/2026-12-09-lesson-release-r4-08-offer-desk-time-filled.jpg
docs/gate/shots/2026-12-09-lesson-release-r4-09-offer-desk-league-top.jpg
docs/gate/shots/2026-12-09-lesson-release-r4-10-offer-desk-league-fields.jpg
docs/gate/shots/2026-12-09-lesson-release-r4-11-offer-league-wrong-link.jpg
docs/gate/shots/2026-12-09-lesson-release-r4-12-offer-league-sending.jpg
docs/gate/shots/2026-12-09-lesson-release-r4-13-offer-league-short-id-rejected.jpg
docs/gate/shots/2026-12-09-lesson-release-r4-14-offer-league-done.jpg
docs/gate/shots/2026-12-09-lesson-release-r4-15-404-phone.jpg
docs/gate/shots/2026-12-09-lesson-release-r4-16-league-email-phone.jpg
docs/gate/shots/2026-12-09-lesson-release-r4-17-eve-email-phone.jpg
docs/gate/shots/2026-12-09-lesson-release-r4-18-form-phone-first.jpg
docs/gate/shots/2026-12-09-lesson-release-r4-19-form-phone-full.jpg
docs/gate/shots/2026-12-09-lesson-release-r4-20-agree-phone-top.jpg
docs/gate/shots/2026-12-09-lesson-release-r4-21-agree-phone-tick-error.jpg
docs/gate/shots/2026-12-09-lesson-release-r4-22-agree-phone-sending.jpg
docs/gate/shots/2026-12-09-lesson-release-r4-23-agree-phone-done.jpg
docs/gate/shots/2026-12-09-lesson-release-r4-24-offer-phone-full-posted.jpg
docs/gate/shots/2026-12-09-lesson-release-r4-25-offer-phone-league-form.png
docs/gate/shots/2026-12-09-lesson-release-r4-26-offer-blur.jpg
