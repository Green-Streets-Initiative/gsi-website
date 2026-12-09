# Gate: free bike lesson release flow and the instructor's League posting step (lesson form, read page, email agree page, instructor lesson page, League email, evening-before email, app panel) · gsi-website · 2026-12-09
Verdict: PASS WITH NOTES
Reviewed: the dev server already running at http://localhost:53877 (reused; nothing started; memory check said BUSY all through, so no typecheck was run). In the built-in browser at 1280 and 375 wide: /bike-lessons/offer/c1962…c4?league=1 (lesson set to Sat Dec 12 10 AM at "Davis Sq T, Holland St side", League step read row by row, a 15-character League link pasted, "Email it to Dana" double-clicked, "Change" opened and kept, "Change link" opened and kept on a phone), the same page on a phone; /bike-lessons?terms=draft&test=1 at desktop (Somerville, Thu evening and Sat morning, Mark offered, "Ask Mark" unticked, release opened, ticked, sent in test mode); /bike-lessons/release/c1955…c1?terms=draft on a phone (ticked, agreed); /bike-lessons/release?terms=draft on a phone and its head tags; a wrong address (404) on a phone. leagueEmail() and eveEmails() rendered with deno from Shift supabase/functions/_shared/lesson-match-email.ts (file saved 13:07) and the League email shown at phone width. A real free League class page (event a3djz0000002Urd) opened on a phone: page tabs 1–4, three "Next Page" buttons and "Sign Waiver". App panel not re-judged: Shift app/(details)/bike-confidence.tsx last saved 12:04, before review 5, and no simulator.
Previous: docs/gate/2026-12-09-lesson-release-5.md (and -4.md, -3.md, -2.md, the first record 2026-12-09-lesson-release.md)

| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | yes | Site type and colours on every page (r6-01, r6-16); email in the GSI wordmark and green header (r6-12). Wordmark, favicon, header and footer are in site.md. |
| 2 Tasks get done | yes | Instructor: time saved ("Saving…", r6-02), League step, link emailed, second press ignored (one lesson_league_posted event for a double-click), done state (r6-07). Learner: request sent in test mode (r6-19); email-page agree done (r6-22). Reader as Dana: "I'd tap the button and probably finish." |
| 3 We did the work | yes | Title, date, time, place, cost, class size and description prefilled with Copy (r6-04); League email goes out on paste and is repeated in the evening-before reminder. Remaining gaps are on the plan or under Next. |
| 4 First screen | yes | Instructor page opens on "Thanks, Jordan. Here's how to reach Dana." at desktop and phone (r6-01, r6-09); form first screen unchanged (r6-16). |
| 5 Shape | yes | Measured on the instructor page at 1280: no text in main under 15px. Form and email pages unchanged since r4/r5's measurements. |
| 6 Looks made for us | yes (repeat-review rule) | Look unchanged since the r3 board; blurred (r6-25) the instructor page is still a thin column of cards on an empty field: on the plan for Fri Dec 11. |
| 7 Words | yes | Reader as Dana: "Before Saturday I have to fill in a second waiver on another group's website… That much is clear." Lines that slowed the reader are under Next. |
| 8 True | yes | The email's account of the League page matches it: "four short pages… tap Next Page, then sign the waiver on the last one" against page tabs 1–4, three "Next Page" buttons and "Sign Waiver" (r6-13, r6-14, r6-15). The listing now says "fill in the form below" (r6-04). Reader: "four short pages", "Next Page" and "free" all matched. |
| 9 It runs | yes | No console error during any task this round (the four errors listed are marked "from an earlier page load"); dev server compiled the 13:07 OfferAnswer.tsx and showed its new text; lesson-match-email.ts (13:07) ran under deno and rendered both emails. Typecheck not re-run on the 13:07 edits (machine swapping 49–507 MB/s): under Next. |
| 10 Finished edges | yes | 404 opened on a phone (r6-24); /bike-lessons/release has og:image and summary_large_image; icon.svg linked (favicon items in site.md). |
| 11 Nothing real left behind | yes | Every r5 Next item is on docs/os/build-plan.md with a day or marked done; the done ones seen on screen: Where note asks for the town (r6-04), "Open the League site" on one line on a phone (r6-11). |
| 12 Measured | yes | Seen in the console: "send lesson_time_set" (13:08:12) and "send lesson_league_posted" (13:08:42). |

## Earlier must-fix (repeat review only)
1. The learner was told to tap a "Register" button the League page does not have · fixed · the email now says "Tap the button below. The League's page has four short pages: fill each in and tap Next Page, then sign the waiver on the last one." (r6-12) and the listing says "this is your lesson: fill in the form below." (r6-04); the real League page has tabs 1–4, "Next Page" and "Sign Waiver" (r6-14, r6-15).

## Must fix (most important first)
None.

## Next (not blocking; the builder puts each on the build plan with a day)
1. The League's first page has "Yes, I want to receive updates from the League" already ticked, its label squeezed into a column one or two letters wide on a phone; the email doesn't mention it. Dana: "I'd untick it, if I even notice it." → In leagueEmail(): "The first page has a box for the League's newsletter, already ticked. Untick it if you don't want their emails." (gate 3, r6-15, reader)
2. The League page's heading is "REGISTER FOR A SMART CYCLING CLASS"; Dana: "For a second I'd think I'm in the wrong place." → One line in the email: "The page is headed 'Register for a Smart Cycling Class'. That's the League's name for every lesson, private ones too." (gate 7, r6-14, reader)
3. The preview line says "Sign up and sign the waiver"; Dana: "'Sign up' sounds like making an account, and the body says I don't need one." → "Fill in the League's form and sign its waiver before Saturday…" (gate 7, r6-12)
4. The League page's header shows "JOIN US!", "RENEW YOUR MEMBERSHIP", "DONATE" and "GIVE BY DEC 31st" next to our "If anything on the form asks you to pay, stop". → "The League's site asks for donations at the top; you can skip that. If the form itself asks you to pay, stop and reply." (gate 7, r6-14, reader)
5. Typecheck and deno check were not re-run on the 13:07 edits to OfferAnswer.tsx and lesson-match-email.ts (memory check BUSY). → Run both once the check says OK and save the output beside this record. (gate 9)

Already on the plan, not counted again: "Open that email and do what it asks" is vague (Thu Dec 10); nothing before the League email says a second waiver is coming (Thu Dec 10); changing the time after posting says nothing about the League listing (Thu Dec 10, seen still open in r6-08); the thin column look (Fri Dec 11); the sent screen and jump bar (Thu Dec 10).

## Site-wide (in site.md, not failed here)
- Typed wordmark, favicon, crowded header, footer "move better" line, /favicon.ico, footer type under the floor on a phone (all existing; none seen fixed).

## Tasks
- Instructor Jordan (desktop): open lesson page, set day, time and place, Save ("Saving…" then "Saturday, December 12, at 10 AM… reminder on Friday evening"), read the League step, paste a 15-character League link, "Email it to Dana" double-clicked (one send) · 4 taps plus typing · finished: "Done. We emailed Dana the link to sign the League's waiver, and it's in Dana's reminder the evening before." · stumbles: "Change" after posting still says nothing about the League listing (on the plan).
- Instructor (phone): "Change link", read rows, "Keep the link you sent" · finished; "Open the League site" on one line.
- First-timer (desktop, test mode): "Somerville", Find an instructor, Thu evening and Sat morning, Mark offered, name and email, "Ask Mark" unticked ("Please read the release and tick the box to agree."), open release, tick, send · 7 taps plus typing · finished: "Thanks, Gate. Your request is in. We asked Mark." · stumble: form instructions stay above the thanks (on the plan).
- Matched learner (phone, email link): tick, Agree · 2 taps · finished: "Thanks, that's done. Mark will see that you've agreed…"
- Learner Dana from the League email (blind reader, real League page pictures): would finish; hesitated at the "Register for a Smart Cycling Class" heading, the donate banner, the pre-ticked newsletter box and "do what it asks".
- Keith/admin: no admin view in this brief.

## Blind readers
- Board: not re-run; look unchanged since docs/gate/2026-12-09-lesson-release-3.md. Blur r6-25.
- Reader as Dana: "I'd tap the button and probably finish"; "The page header says 'REGISTER FOR A SMART CYCLING CLASS'… For a second I'd think I'm in the wrong place"; "'Open that email and do what it asks.' Too vague"; "What kept me going: Jordan's name, my exact lesson time, 'The lesson is free', and replies going to Jordan." Matches named: "four short pages", "Next Page", "free".

## Screenshots
docs/gate/shots/2026-12-09-lesson-release-r6-01-offer-desk-first.jpg
docs/gate/shots/2026-12-09-lesson-release-r6-02-offer-desk-saving.jpg
docs/gate/shots/2026-12-09-lesson-release-r6-03-offer-desk-league-top.jpg
docs/gate/shots/2026-12-09-lesson-release-r6-04-offer-desk-league-fields.jpg
docs/gate/shots/2026-12-09-lesson-release-r6-05-offer-desk-league-link.jpg
docs/gate/shots/2026-12-09-lesson-release-r6-06-offer-league-sending.jpg
docs/gate/shots/2026-12-09-lesson-release-r6-07-offer-league-done.jpg
docs/gate/shots/2026-12-09-lesson-release-r6-08-offer-desk-change-time.jpg
docs/gate/shots/2026-12-09-lesson-release-r6-09-offer-phone-first.jpg
docs/gate/shots/2026-12-09-lesson-release-r6-10-offer-phone-bottom.jpg
docs/gate/shots/2026-12-09-lesson-release-r6-11-offer-phone-league-button.jpg
docs/gate/shots/2026-12-09-lesson-release-r6-12-league-email-phone-top.jpg
docs/gate/shots/2026-12-09-lesson-release-r6-13-league-email-phone-bottom.jpg
docs/gate/shots/2026-12-09-lesson-release-r6-14-real-league-page-phone-top.jpg
docs/gate/shots/2026-12-09-lesson-release-r6-15-real-league-page-phone-next.jpg
docs/gate/shots/2026-12-09-lesson-release-r6-16-form-desk-first.jpg
docs/gate/shots/2026-12-09-lesson-release-r6-17-form-desk-tick-error.jpg
docs/gate/shots/2026-12-09-lesson-release-r6-18-form-desk-release-open.jpg
docs/gate/shots/2026-12-09-lesson-release-r6-19-form-desk-sent.jpg
docs/gate/shots/2026-12-09-lesson-release-r6-20-agree-phone-top.jpg
docs/gate/shots/2026-12-09-lesson-release-r6-21-agree-phone-ticked.jpg
docs/gate/shots/2026-12-09-lesson-release-r6-22-agree-phone-done.jpg
docs/gate/shots/2026-12-09-lesson-release-r6-23-readpage-phone.jpg
docs/gate/shots/2026-12-09-lesson-release-r6-24-404-phone.jpg
docs/gate/shots/2026-12-09-lesson-release-r6-25-offer-desk-blur.jpg
