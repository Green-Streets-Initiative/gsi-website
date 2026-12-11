# Gate: the learner's release page from their email link (/bike-lessons/release/[token]) and the emails that link to it · gsi-website · 2026-12-10
Verdict: PASS WITH NOTES
Reviewed: I reused the dev server already running at http://localhost:53877 and started nothing else. I used headless Chrome at 1280 and 390 wide on /bike-lessons/release/c1967…c1 (test learner Dana, test instructor Jordan). The deployed free-lessons function is older than the code and returns no at/place/suggested fields, so I added those fields in the browser to both release_get and release_agree answers. That gave four states: booked with a place (Sat Dec 19, 10 AM, Davis Sq T, Holland St side), booked with no place, times suggested, and nothing set (the real answer). I checked each state in English, and the booked and suggested states in ?lang=es, ?lang=pt-BR and ?lang=zh. As Dana I tapped the release button in each of the four emails, then: an empty press, the tick, a double press, the done note, and reopening the link (booked state; this recorded the test row). I also opened a broken token, a wrong address (404), and 200% text in dark mode, and opened every site link in the emails. I watched PostHog with a normal browser user agent. I rendered the emails with deno from Shift supabase/functions/_shared/lesson-match-email.ts (saved 20:32): matchedEmail() (no time yet), matchedEmail() booked (bookedLearnerEmail, with a place and without one), and suggestedEmail() (pick a time). I ran the site typecheck and a deno check of lesson-match-email.ts and free-lessons/index.ts after the memory check said OK.
Previous: docs/gate/2026-12-10-lesson-release-7.md (and 2026-12-09-lesson-release-6, -5, -4, -3, -2 and the first record 2026-12-09-lesson-release.md)

| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | yes | Site type and colours (r8-booked-desk-first). The wordmark, favicon, header and footer are in site.md. |
| 2 Tasks get done | yes | From each of the four emails Dana finished in 3 taps. The empty press put the error under the box with focus on it (r8-task-booked-untick). After the tick, Agree dims on press (r8-task-booked-sending), a double press sent one release_agree, and the done note came 1.7 s later (r8-task-booked-done). Reopening shows the done note (r8-task-booked-reopen). The broken token says to reply for a new link (r8-bad-token-phone-first). |
| 3 We did the work | yes | Name, instructor, lesson time and place come from the link. One tick, one button. |
| 4 First screen | yes | Phone and desktop open on "Jordan is teaching your lesson", what to do, and where questions go (r8-booked-phone-first, r8-booked-desk-first). Agree comes after the release, the order the task needs. |
| 5 Shape | yes | No text in main under 15px at 1280 or 390, in any language or state (measured). The release runs about 2.6 phone screens before Agree; it is the legal text itself. |
| 6 Looks made for us | yes (repeat-review rule) | Same finding as review 7, not new. Blind board (r8-board-blind): ours ranked last and named cheapest, "no logo mark, no picture… reads as a form, not an organisation". The logo is in site.md; the instructor photo is on the plan for Mon Dec 14. Blur (r8-ours-phone-blur): a heading over a long text card, a document page, not the hero-and-cards skeleton. Logo reader: "Someone typed the name in a font" (site.md). |
| 7 Words | yes | Reader as Dana: "Yes, I'd actually agree." The lines that slowed the reader are Keith's approved release wording, or they are listed under Next. |
| 8 True | yes | The page and the done note now match each email: booked, "Your lesson with Jordan is Saturday, December 19 at 10:00 AM, at Davis Sq T, Holland St side." (r8-task-booked-ticked, -done); suggested, "pick one of the times Jordan sent you by email" (r8-task-suggested-done); nothing set, "will get in touch about when and where" (r8-task-matched-done). Reader: "Nothing on the page disagrees with the email." This holds once the free-lessons function with these fields is deployed. The booked and suggested emails come from that same deploy. |
| 9 It runs | yes | No page error in any task. release_agree answered 200, signed:true. Site typecheck: 5 errors, all in other pages (town-challenge, shift/towns, lib/trip/strings), the same 5 as review 7 and on the plan for Thu Dec 10; none in bike-lessons (2026-12-10-lesson-release-tsc-8.txt). deno check of both Shift files is clean (2026-12-10-lesson-release-deno-8.txt). |
| 10 Finished edges | yes | The 404 sits inside the site header and footer and offers ways on (r8-404-phone-first). At 200% text in dark mode the release, the tick and the booking line cut nothing (r8-phone-200text-dark-agree). The page is 15px wider than the screen, from the shared header, which is in site.md. Share image does not apply: the token page is a personal noindex link. |
| 11 Nothing real left behind | yes | Review 7's must-fix is fixed (below). Its Next items 1–3 are fixed on screen, and item 4 (typecheck) is on docs/os/build-plan.md for Thu Dec 10. The translated release is on the plan for Mon Dec 14. |
| 12 Measured | yes | Agreeing sent "lesson_release_agreed" (console "send" 20:37:33), and PostHog answered 200 to /i/v0/e/. |

## Earlier must-fix (repeat review only)
1. A booked learner read "Jordan will get in touch… about when and where you'll meet", which contradicted the booking in their email · fixed. The booked state shows the day, time and place above Agree and in the done note (r8-task-booked-ticked, r8-task-booked-done). The no-place booking shows the time (r8-task-bookednoplace-done). The suggested state says to pick a time from the email (r8-task-suggested-done). Only the nothing-set state keeps "will get in touch" (r8-task-matched-done). All four languages are done (r8-booked-es/pt/zh-phone-full, r8-suggested-es/pt/zh-phone-full).

## Must fix (most important first)
None.

## Next (not blocking; the builder puts each on the build plan with a day)
1. The pick-a-time email puts the two time buttons first ("Tap the time that works for you, and it's booked") and the release after them. The page then says "After you agree, pick one of the times Jordan sent you by email." Reader: "So which comes first? If I tap a time first, is it really booked before I sign?" → On the page: "Pick one of Jordan's times in the email, before or after you agree." Or put the release ask above the times in suggestedEmail(). Do all four languages. (gate 7, r8-email-suggested-phone, r8-task-suggested-done)
2. The pick-a-time email has three equal black buttons (two times and the release). Its release paragraph runs straight on from "None of these work? Pick other days…" with no space between. Review 7's one-main-button fix reached the matched and booked emails but not this one. → Give the release paragraph its own gap, and make the release a text link or the times visibly the choice. (gate 7, r8-email-suggested-phone)
3. A booking with no place: the email says "Jordan will let you know where to meet." The page and done note give only the time (r8-task-bookednoplace-done). → Add "Jordan will tell you where to meet." to release_booked and release_done_booked in all four languages. (gate 3, r8-email-bookednoplace-phone)
4. "Everyone does this once." Reader: "Once ever, or once per lesson?" → "You only need to do this once." in all four languages. (gate 7, r8-booked-phone-first)
5. The email's other links could not be checked in this run. For the test learner, "Help plan your lesson" opens "This plan opens once an instructor says yes to your lesson." while the release page says Jordan is teaching. "Move your lesson", "Pick other days" and each time button open "This link isn't working", because the deployed function predates 01969. → After the free-lessons deploy, give the test learner a real yes, then open each of these links from the emails before the booked and pick-a-time emails go out. (gate 2)

Already on the plan, not counted again: the 5 typecheck errors in other pages (Thu Dec 10); each instructor's photo and one line (Mon Dec 14, the board's "no picture" and the reader's "Jordan has no last name and no photo"); the release translated by a person for es, pt-BR and zh (Mon Dec 14); the line that the League's waiver comes too (Thu Dec 10).

## Site-wide (in site.md, not failed here)
- Typed wordmark (board reader: "Someone typed the name in a font… it doesn't work as a mark"), the favicon, the crowded header and its 200% overflow, and the footer newsletter block (reader after signing: "Right after I signed a legal waiver, that's an ad. 'Move better' means nothing to me"). Also footer type under the floor on a phone, and /favicon.ico 404. None of these were seen fixed.

## Tasks
- Dana, booked learner (phone, booked email): tap "Read and agree to the release" (page ready in 1.5 s) → Agree with no tick (error, focus on the box) → tick → Agree (pressed twice; one request; button dims; 1.7 s) · 3 taps · finished: "Thanks, that's done. Jordan can see that you've agreed. Your lesson is Saturday, December 19 at 10:00 AM, at Davis Sq T, Holland St side. Read the release again any time at gogreenstreets.org/bike-lessons/release" · stumbles: none on the task. The reader paused at "except in the two cases at the end" and at releasing the League (Keith's approved wording).
- Dana, booked with no place: finishes. The done note gives the time but not that Jordan will say where (Next 3).
- Dana, pick-a-time email: finishes. She is unsure whether to tap a time or agree first (Next 1).
- Dana, matched email (no time yet): finishes. "will get in touch about when and where you'll meet" matches the email's "Jordan will email you in the next few days to pick a time."
- Dana reopens the link: the done note with the booking, no second form.
- Dana with a broken link: "This link isn't working. Reply to any email about your lesson and we'll send a new one."
- Spanish, Portuguese and Chinese learners: heading, lede, questions line, tick box, booking or next-step line and button are in their language. The release is in English with a summary in theirs (on the plan, Mon Dec 14).
- Keith/admin: no admin view on this page.

## Blind readers
- Board (my picks plus Keith's home reference, phone first screens: A Smartwaiver, B ours, C Rails to Trails (Keith's bar ref), D Bike New York): most trustworthy C, D, A, B. Cheapest: B (ours), "no logo mark, no picture, a single text card on mint green… the first screen is a wall of text." Least comfortable signing on: B, "The text itself is the most honest of the four… a bare typed header with no picture makes me ask who is really behind it."
- Logo: "Someone typed the name in a font… At 16px it's still readable, but it's a long thin line of text with no shape to recognise."
- Reader as Dana: "Yes, I'd actually agree." Trust up: "You never ride in busier traffic until you say you're ready." On the booking: "Nothing on the page disagrees with the email. The date, time and place all match." On the pick-a-time email: "So which comes first?" (The black "N" circle the reader saw is the dev server's indicator, not on the live site, so I did not count it.)

## Screenshots
docs/gate/shots/2026-12-10-lesson-release-r8-none-desk-first.jpg
docs/gate/shots/2026-12-10-lesson-release-r8-none-desk-full.jpg
docs/gate/shots/2026-12-10-lesson-release-r8-none-phone-first.jpg
docs/gate/shots/2026-12-10-lesson-release-r8-none-phone-full.jpg
docs/gate/shots/2026-12-10-lesson-release-r8-booked-desk-first.jpg
docs/gate/shots/2026-12-10-lesson-release-r8-booked-desk-full.jpg
docs/gate/shots/2026-12-10-lesson-release-r8-booked-desk-done.jpg
docs/gate/shots/2026-12-10-lesson-release-r8-booked-phone-first.jpg
docs/gate/shots/2026-12-10-lesson-release-r8-booked-phone-full.jpg
docs/gate/shots/2026-12-10-lesson-release-r8-bookednoplace-phone-full.jpg
docs/gate/shots/2026-12-10-lesson-release-r8-suggested-phone-full.jpg
docs/gate/shots/2026-12-10-lesson-release-r8-booked-es-phone-full.jpg
docs/gate/shots/2026-12-10-lesson-release-r8-booked-pt-phone-full.jpg
docs/gate/shots/2026-12-10-lesson-release-r8-booked-zh-phone-full.jpg
docs/gate/shots/2026-12-10-lesson-release-r8-suggested-es-phone-full.jpg
docs/gate/shots/2026-12-10-lesson-release-r8-suggested-pt-phone-full.jpg
docs/gate/shots/2026-12-10-lesson-release-r8-suggested-zh-phone-full.jpg
docs/gate/shots/2026-12-10-lesson-release-r8-email-booked-phone.jpg
docs/gate/shots/2026-12-10-lesson-release-r8-email-bookednoplace-phone.jpg
docs/gate/shots/2026-12-10-lesson-release-r8-email-suggested-phone.jpg
docs/gate/shots/2026-12-10-lesson-release-r8-email-matched-phone.jpg
docs/gate/shots/2026-12-10-lesson-release-r8-task-booked-untick.jpg
docs/gate/shots/2026-12-10-lesson-release-r8-task-booked-ticked.jpg
docs/gate/shots/2026-12-10-lesson-release-r8-task-booked-sending.jpg
docs/gate/shots/2026-12-10-lesson-release-r8-task-booked-done.jpg
docs/gate/shots/2026-12-10-lesson-release-r8-task-booked-reopen.jpg
docs/gate/shots/2026-12-10-lesson-release-r8-task-bookednoplace-done.jpg
docs/gate/shots/2026-12-10-lesson-release-r8-task-suggested-done.jpg
docs/gate/shots/2026-12-10-lesson-release-r8-task-matched-done.jpg
docs/gate/shots/2026-12-10-lesson-release-r8-bad-token-phone-first.jpg
docs/gate/shots/2026-12-10-lesson-release-r8-404-phone-first.jpg
docs/gate/shots/2026-12-10-lesson-release-r8-phone-200text-dark-agree.jpg
docs/gate/shots/2026-12-10-lesson-release-r8-board-blind.jpg
docs/gate/shots/2026-12-10-lesson-release-r8-board-labelled.jpg
docs/gate/shots/2026-12-10-lesson-release-r8-ours-phone-blur.jpg
docs/gate/shots/2026-12-10-lesson-release-r8-logo-large-16px.jpg
