# Gate: the learner's release page from their email link (/bike-lessons/release/[token]) · gsi-website · 2026-12-10
Verdict: FAIL
Reviewed: the dev server already running at http://localhost:53877 (reused; nothing started). Headless Chrome at 1280 and 390 wide: /bike-lessons/release/c1967…c1 (test learner Dana, test instructor Jordan) in English, ?lang=es, ?lang=pt-BR and ?lang=zh; agreed for real as Dana on a phone (empty press, tick, double press, done, reopened); a broken token; a wrong address (404); 200% text and dark scheme on a phone. The learner's emails rendered with deno from Shift supabase/functions/_shared/lesson-match-email.ts (saved 19:13) and opened at phone width: matchedEmail() (Jordan said yes, no time yet) and its booked form (bookedLearnerEmail(), lesson set for Sat Dec 19 10 AM at Davis Sq). The brief names learnerEmail(); no function by that name exists, the "instructor said yes" email is matchedEmail(). Site typecheck and deno check run (memory check OK).
Previous: docs/gate/2026-12-09-lesson-release-6.md (and -5, -4, -3, -2 and the first record 2026-12-09-lesson-release.md)

| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | yes | Site type and colours (r7-en-desk-first); wordmark, favicon, header, footer are in site.md. |
| 2 Tasks get done | yes | Dana from the email button: tick, Agree, "Thanks, that's done." in 2 taps (r7-agree-phone-done); the empty press puts "Please read the release and tick the box to agree." under the box with focus on it (r7-agree-phone-untick-error); a double press sent one release_agree; reopening shows the done note (r7-agree-phone-reopen); a broken link says to reply for a new one (r7-en-desk-bad-token-first). |
| 3 We did the work | yes | Name, instructor and the release come from the link; one tick, one button. |
| 4 First screen | yes | Phone and desktop open on "Jordan is teaching your lesson" and what to do (r7-en-phone-first, r7-en-desk-first). Agree sits after the release, which is the order the task needs. |
| 5 Shape | yes | No text in main under 15px at 1280 or 390 in any language (measured). The release runs about 2.6 phone screens before Agree; it is the legal text itself. |
| 6 Looks made for us | yes (repeat-review rule) | Blind board (r7-board-blind): ours ranked last and named cheapest, mainly for "no mark, no colour block and no photo" (logo in site.md; instructor photo on this page already on the plan for Mon Dec 14). Blur (r7-ours-phone-blur): heading over a text card, a document page, not the hero-and-cards skeleton. Logo reader: "Nobody drew this" (site.md). |
| 7 Words | yes | Reader as Dana: "This is a waiver I have to sign before my free bike lesson… Yes, I'd actually agree." Lines that slowed the reader are under Next or are Keith's approved release wording. |
| 8 True | **no** | The new line "After you agree, Jordan will get in touch in the next few days about when and where you'll meet." and the done note "will get in touch about when and where you'll meet" show for every learner. The booked email that carries the same release button says "booked for Saturday, December 19, at 10 AM, at Davis Sq T" (r7-email-booked-phone). Reader: "So is Saturday not real? Did it get cancelled? Do I wait to hear from Jordan or just show up?" The page's API answer for the token carries no lesson time, so the page can't tell. |
| 9 It runs | yes | No page error during any task; agree answered 200 with signed:true. Site typecheck: 5 errors, all in other pages (town-challenge, shift/towns, trip strings), the same 5 as 2026-12-09-lesson-release-tsc-6.txt; none in bike-lessons (2026-12-10-lesson-release-tsc-7.txt). deno check of lesson-match-email.ts clean (2026-12-10-lesson-release-deno-7.txt). |
| 10 Finished edges | yes | 404 inside the site header and footer with a way on (r7-404-phone-first); /icon.svg loads (favicon items in site.md); 200% text on a phone cuts nothing and nothing scrolls sideways (r7-phone-200text-agree); dark scheme renders the light page whole. Share image does not apply: the token page is a personal noindex, nofollow link; the public /bike-lessons/release has its og:image. |
| 11 Nothing real left behind | yes | Review 6 had no must-fix; its Next items are on docs/os/build-plan.md with a day (Thu Dec 10) or done; the Spanish, Portuguese and Chinese pages still show the English release with a summary, on the plan for Mon Dec 14. |
| 12 Measured | yes | Agreeing sent "lesson_release_agreed" (console "send", 20:26:31) and PostHog answered 200 to /e/ and /i/v0/e/. |

## Earlier must-fix (repeat review only)
None in review 6 (PASS WITH NOTES).

## Must fix (most important first)
1. A learner whose lesson is already booked (the booked email, and the "pick a time" email, both carry this page's button) reads on this page and again after agreeing that Jordan "will get in touch… about when and where you'll meet", which tells them the Saturday 10 AM booking in their email may not be real. → Have release_get return the lesson time and place when one is set (and whether times were suggested). Booked: "Your lesson with Jordan is Saturday, December 19, at 10 AM, at Davis Sq T." Times suggested: "Pick one of Jordan's times in the email." Only when nothing is set: "Jordan will get in touch about when and where." Same for the done note, in all four languages. (gate 8, r7-email-booked-phone, r7-en-phone-mid, r7-agree-phone-done)

## Next (not blocking; the builder puts each on the build plan with a day)
1. "Questions about it? Just reply to our email." The booked and pick-a-time emails say replies go "straight to Jordan", so a question about the release goes to the instructor, not Green Streets. Reader: "would my waiver questions go to Jordan, or to the organisation?" → Name where release questions go (for example "Questions about it? Email info@gogreenstreets.org."), all four languages. (gate 7, r7-en-phone-first, r7-email-booked-phone)
2. The done note doesn't say whether Dana gets a copy of what she agreed to. Reader: "The done page doesn't say whether I'll get a copy by email." → Email a copy on agree, or add "You can read it again any time at gogreenstreets.org/bike-lessons/release." to the done note. (gate 3, r7-agree-phone-done)
3. The email's headline "Jordan said yes": reader, "Said yes to what? Who is Jordan?… made it sound like I'd asked Jordan out." Its two black buttons look equal: "I wasn't sure which one mattered more or whether I needed both." → Headline "Jordan will teach your free lesson"; make the release button the one primary button and "Help plan your lesson" a text link. (gate 7, r7-email-matched-phone)
4. The site typecheck has 5 errors in other pages (src/app/programs/town-challenge/page.tsx, src/app/shift/towns/page.tsx, src/lib/trip/strings.ts), unchanged since yesterday. → Fix them before the site goes out. (gate 9, 2026-12-10-lesson-release-tsc-7.txt)

Already on the plan, not counted again: each instructor's photo and one line on this page (Mon Dec 14, the board's "no photo"); the release translated by a person for es, pt-BR and zh (Mon Dec 14); one line on this page that the League's waiver comes too (Thu Dec 10, not on the page yet).

## Site-wide (in site.md, not failed here)
- Typed wordmark (board reader: "Nobody drew this… At 16px it's just tiny grey-green text"), favicon, crowded header, footer "move better" newsletter block (reader on the done screen: "I just signed a waiver; don't ask me for a newsletter"), /favicon.ico 404, footer type under the floor on a phone. None seen fixed.

## Tasks
- Dana, matched learner (phone, from the "Jordan said yes" email): tap "Read and agree to the release" (page ready in 1.7 s), press Agree unticked (error under the box, focus on it), tick, Agree (pressed twice; one request; 1.8 s, button dims) · 3 taps · finished: "Thanks, that's done. Jordan can see that you've agreed, and will get in touch about when and where you'll meet." · stumbles: none on the task; the reader hesitated at "except in the two cases at the end", "harm caused by their carelessness" and "doesn't pay medical bills" (Keith's approved release wording).
- Dana, booked learner (booked email, then the same page): finishes, but the page and done note contradict the booking in the email (must-fix 1).
- Dana reopens the link later: sees the done note, no second form.
- Dana with a broken link: "This link isn't working. Reply to any email about your lesson and we'll send a new one."
- Spanish, Portuguese and Chinese learners: heading, lede, tick box, next-step line and button in their language; the release in English with a one-paragraph summary in theirs (on the plan, Mon Dec 14).
- Keith/admin: no admin view on this page.

## Blind readers
- Board (my picks plus Keith's home reference, phone first screens: A Rails to Trails (Keith's bar ref), B the League's real class sign-up and waiver page, C ours, D Bike New York): most trustworthy A, then D, B, C. Cheapest: C (ours), "no mark, no colour block and no photo, and the page is wall-to-wall body text in a white card… It reads like a default CMS or form template." Least comfortable signing on: C, "its copy is the clearest of the four… The League name in the body lends borrowed credibility. The page itself lends none."
- Logo: "Nobody drew this. Someone typed the name in a stock humanist sans… At 16px… It doesn't read as a brand."
- Reader as Dana: "This is a waiver I have to sign before my free bike lesson… Yes, I'd actually agree." Trust up: "You start on a quiet street. You never ride in busier traffic until you say you're ready. That's exactly my fear." Booked version: "the page contradicts this email… So is Saturday not real? Did it get cancelled?" (The round "N" button the reader saw is the dev server's indicator, not on the live site; not counted.)

## Screenshots
docs/gate/shots/2026-12-10-lesson-release-r7-en-desk-first.jpg
docs/gate/shots/2026-12-10-lesson-release-r7-en-desk-full.jpg
docs/gate/shots/2026-12-10-lesson-release-r7-en-phone-first.jpg
docs/gate/shots/2026-12-10-lesson-release-r7-en-phone-full.jpg
docs/gate/shots/2026-12-10-lesson-release-r7-en-phone-mid.jpg
docs/gate/shots/2026-12-10-lesson-release-r7-es-phone-full.jpg
docs/gate/shots/2026-12-10-lesson-release-r7-pt-phone-full.jpg
docs/gate/shots/2026-12-10-lesson-release-r7-zh-phone-full.jpg
docs/gate/shots/2026-12-10-lesson-release-r7-email-matched-phone.jpg
docs/gate/shots/2026-12-10-lesson-release-r7-email-booked-phone.jpg
docs/gate/shots/2026-12-10-lesson-release-r7-agree-phone-untick-error.jpg
docs/gate/shots/2026-12-10-lesson-release-r7-agree-phone-ticked.jpg
docs/gate/shots/2026-12-10-lesson-release-r7-agree-phone-sending.jpg
docs/gate/shots/2026-12-10-lesson-release-r7-agree-phone-done.jpg
docs/gate/shots/2026-12-10-lesson-release-r7-agree-phone-reopen.jpg
docs/gate/shots/2026-12-10-lesson-release-r7-en-desk-bad-token-first.jpg
docs/gate/shots/2026-12-10-lesson-release-r7-404-phone-first.jpg
docs/gate/shots/2026-12-10-lesson-release-r7-phone-200text-agree.jpg
docs/gate/shots/2026-12-10-lesson-release-r7-phone-dark-agree.jpg
docs/gate/shots/2026-12-10-lesson-release-r7-board-blind.jpg
docs/gate/shots/2026-12-10-lesson-release-r7-board-labelled.jpg
docs/gate/shots/2026-12-10-lesson-release-r7-ours-phone-first-nobadge.jpg
docs/gate/shots/2026-12-10-lesson-release-r7-ours-phone-blur.jpg
docs/gate/shots/2026-12-10-lesson-release-r7-logo-large-16px.jpg
