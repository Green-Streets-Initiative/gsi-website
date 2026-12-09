# Gate: free bike lesson release flow and the instructor's League posting step (lesson form, read page, email agree page, instructor lesson page, League email, evening-before email, app panel) · gsi-website · 2026-12-09
Verdict: FAIL
Reviewed: the dev server already running at http://localhost:53877 (reused; nothing started). In the built-in browser at 1280 and 375 wide: /bike-lessons/offer/c1962…c4?league=1 (set Sat Dec 12 10 AM at "Davis Sq T, Holland St side", League step, Copy with the clipboard blocked, a short event id, a League link in the real 15-character format, "Email it to Dana" pressed twice, "Change" with the place cleared, "Change link"), the same page full length on a phone; /bike-lessons?terms=draft&test=1 at desktop (Somerville, Thu evening and Sat morning, Mark offered, unticked error, release opened, sent in test mode); /bike-lessons/release/c1955…c1?terms=draft on a phone (agreed); /bike-lessons/release?terms=draft on a phone and its head tags; a wrong address (404) on a phone. A real free League class on bikeleague.org (event a3djz0000002Urd, found from the League's own map: real event ids are 15 characters) read on a phone, all four form pages and which payment fields show. leagueEmail() and eveEmails() rendered with deno from Shift supabase/functions/_shared/lesson-match-email.ts and the League email shown at phone width. Typecheck of the site and deno check of the two edge files run by me (memory check said OK at 13:04). App panel not re-judged: Shift app/(details)/bike-confidence.tsx is unchanged in this round's scope.
Previous: docs/gate/2026-12-09-lesson-release-4.md (and -3.md, -2.md, the first record 2026-12-09-lesson-release.md)

| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | yes | Site type and colours on every page (r5-01, r5-13); email in the GSI wordmark and green header (r5-09). Wordmark, favicon, header and footer are in site.md. |
| 2 Tasks get done | yes | Instructor: time saved ("Saving…", r5-02), League step, link emailed, second press ignored (button disabled), done state (r5-10). Learner: request sent in test mode (r5-16); email-page agree done (r5-18). Blind reader as Dana would finish the League form "in one sitting". |
| 3 We did the work | yes | Title, date, time, place, cost, class size and description prefilled with Copy (r5-04); "Where" is the meeting spot typed a moment earlier; League email goes out on paste and is repeated in the reminder. What is still left to the instructor is under Next and on the plan. |
| 4 First screen | yes | Instructor page opens on "Thanks, Jordan. Here's how to reach Dana." with name and email at desktop and phone (r5-01, r5-11); form first screen unchanged (r5-13). |
| 5 Shape | yes | Measured on the instructor page at 1280: nothing in main under 15px; helper lines 15px navy at 80% on white. Form page unchanged since r4's measurement. |
| 6 Looks made for us | yes (repeat-review rule) | Look unchanged since r4; blurred (r5-21) the instructor page is still a thin column of cards on an empty field: already on the plan for Fri Dec 11. |
| 7 Words | yes | Dana: "Before Saturday, I have to sign a second waiver, this time on the League's site, because the League insures Jordan's lessons." Jordan: "Nothing sounded like an ad." The line that misled is under gate 8. |
| 8 True | no | Our copy names a button the League page does not have: the email says "then Register on the League's page" and the listing description we hand the instructor says "tap Register"; the real League page has the words "Register below", four pages of "Next Page", then "Sign Waiver" (r5-08, r5-09). Reader as Dana: "I'd look for a Register button… the page only has the words 'Register below' and a 'Next Page' button." The email's "You sign the waiver on the next page" comes after four pages. |
| 9 It runs | yes | No console errors except the 400 that is the short-id answer (r5-07). Site typecheck docs/gate/2026-12-09-lesson-release-tsc-5.txt (13:05) postdates OfferAnswer.tsx (12:56): no bike-lessons file in it (the five errors are towns, town-challenge and trip strings, other work). deno check of lesson-match-email.ts and free-lessons/index.ts after their 12:57 edits: exit 0 (docs/gate/2026-12-09-lesson-release-deno-5.txt). |
| 10 Finished edges | yes | 404 opened on a phone (r5-19); /bike-lessons/release has og:image 1400×934 and summary_large_image; /icon.svg 200 (favicon items in site.md). |
| 11 Nothing real left behind | yes | Every r4 Next item is on docs/os/build-plan.md with a day or marked done. |
| 12 Measured | yes | Seen in the console: "send lesson_time_set" (12:59:12 and 13:02:10) and "send lesson_league_posted" (13:01:53). |

## Earlier must-fix (repeat review only)
1. Description told the learner "Private: please don't register." · fixed · it now reads "A private one-on-one lesson booked through Green Streets Initiative. If Green Streets emailed you this link, this is your lesson: tap Register." (r5-04); its "tap Register" is the new item below.
2. "Where" was the learner's home town · fixed · "Where" is the meeting spot typed on the page (r5-04); with no spot it says "Type where you'll meet, at a public spot" and shows no town (r5-12).
3. The League email undersold the form · fixed in substance · it now names the contact details, mailing address, emergency contact, riding questions, optional questions about you, the confirm email, and "If anything on the form asks you to pay, stop and reply"; "your name doesn't show" is gone (r5-09). Checked on a real free League class: the card fields are hidden and the page says "No payment is required." What remains wrong is the button name and the waiver's place, below.

## Must fix (most important first)
1. The learner is told to tap a button that isn't there: "then Register on the League's page" (email) and "tap Register" (the listing we tell the instructor to paste); the League page has "Register below", then "Next Page" four times and "Sign Waiver", and the only button visible near the bottom is the League newsletter's "Sign Up". → Email: "Tap the button below. The League's page has four short pages: fill each in and tap Next Page, then sign the waiver on the last one." Listing: "…this is your lesson: fill in the form below." (gate 8; r5-08, r5-09, reader)

## Next (not blocking; the builder puts each on the build plan with a day)
1. Nothing before the League email tells the learner a second waiver is coming: the form's "How it works" and the email page ("Everyone does this once") don't mention it, and Dana asked "nobody tells me what this one says or what I give up". → One line in step 3 of How it works and on the email page: "Your instructor will also send you the League's waiver to sign online; the League insures the lesson." (gate 3, r5-15, r5-17)
2. "Where" copies "Davis Sq T, Holland St side" with no town; Jordan: "no city or ZIP, so the League's map may not place it." → Add the town to the Where row (from the instructor's area or a town field), or say "add the town". (gate 3, r5-04)
3. Changing the lesson time after posting says nothing about the League listing, which then shows the old date. → After a time change with a League link saved, show "Change the date on the League's site too" and re-send Dana the date. (gate 3, reader as Jordan)
4. The League email's "Open that email and do what it asks" is vague. → Say what the League's confirm email asks once an instructor has seen one (fold into the Thu Dec 10 plan item). (gate 7, reader)
5. "Open the League's instructor site" still wraps to two lines on a phone (now centred). → "Open the League site". (gate 10, r5-11)
6. The short-id refusal says "Copy the link that starts with bikeleague.org/class-registration" to a link that does start with it. → "That link's event number looks too short. Copy the whole link from the League's page." Real event ids are 15 characters, so the 10–24 rule can stay and the Thu Dec 10 plan item can close. (gate 7, r5-07)

## Site-wide (in site.md, not failed here)
- Typed wordmark, favicon, crowded header, footer "move better" line, /favicon.ico, footer type under the floor on a phone (all existing; none seen fixed).

## Tasks
- Instructor Jordan (desktop): open lesson page, set day, time and place, Save ("Saving…" then "Saturday, December 12, at 10 AM… reminder on Friday evening"), League step, Copy (clipboard blocked: text selected, "Selected. Press ⌘-C to copy."), paste a 5-digit id (refused), paste a 15-character League link, "Email it to Dana" (second press ignored) · 5 taps plus typing · finished: "Done. We emailed Dana the link to sign the League's waiver, and it's in Dana's reminder the evening before." · stumbles: course type, length and town still to work out (on the plan or Next).
- Instructor: "Change", clear the place, Save, "Change link" · finished; Where shows "Type where you'll meet, at a public spot"; link kept.
- First-timer (desktop, test mode): "Somerville", Find an instructor, Thu evening and Sat morning, Mark offered, name and email, "Ask Mark" unticked (error beside the box), open release, tick, send · 7 taps plus typing · finished: "Thanks, Dana. Your request is in. We asked Mark." · stumble: form instructions stay above the thanks (on the plan, Thu Dec 10).
- Matched learner (phone, email link): tick, Agree · 2 taps · finished: "Thanks, that's done. Mark will see that you've agreed…"
- Learner Dana from the League email (blind reader, real League page): would finish; hesitated at the missing Register button, at "REGISTER FOR A SMART CYCLING CLASS" for a private lesson, and at page 4's "Payment Amount" heading.
- Keith/admin: no admin view in this brief.

## Blind readers
- Board: not re-run; look unchanged since docs/gate/2026-12-09-lesson-release-3.md.
- Reader as Dana: "I'd do it, probably in one sitting"; "The email says 'tap... Register', but the page has 'Register below' (just text) and 'Next Page'"; "'it insures Jordan's lessons' makes it sound like it protects Jordan, not me."
- Reader as Jordan: "Post Dana's lesson on the League site so the League's insurance covers me, then paste its sign-up link"; still to work out: class type, length, a full address; "If I tap 'Change' to move the time, nothing says to update the League post too."

## Screenshots
docs/gate/shots/2026-12-09-lesson-release-r5-01-offer-desk-first.jpg
docs/gate/shots/2026-12-09-lesson-release-r5-02-offer-desk-saving.jpg
docs/gate/shots/2026-12-09-lesson-release-r5-03-offer-desk-league-top.jpg
docs/gate/shots/2026-12-09-lesson-release-r5-04-offer-desk-league-fields-copy.jpg
docs/gate/shots/2026-12-09-lesson-release-r5-04b-copy-blocked-selected.png
docs/gate/shots/2026-12-09-lesson-release-r5-05-offer-desk-league-link.jpg
docs/gate/shots/2026-12-09-lesson-release-r5-06-offer-league-sending-short-id.jpg
docs/gate/shots/2026-12-09-lesson-release-r5-07-offer-league-short-id-rejected.jpg
docs/gate/shots/2026-12-09-lesson-release-r5-08-real-league-class-page-phone.jpg
docs/gate/shots/2026-12-09-lesson-release-r5-09-league-email-phone.jpg
docs/gate/shots/2026-12-09-lesson-release-r5-10-offer-league-done.jpg
docs/gate/shots/2026-12-09-lesson-release-r5-11-offer-phone-first.jpg
docs/gate/shots/2026-12-09-lesson-release-r5-12-offer-phone-full-no-place.jpg
docs/gate/shots/2026-12-09-lesson-release-r5-13-form-desk-first.jpg
docs/gate/shots/2026-12-09-lesson-release-r5-14-form-desk-tick-error.jpg
docs/gate/shots/2026-12-09-lesson-release-r5-15-form-desk-release-open.jpg
docs/gate/shots/2026-12-09-lesson-release-r5-16-form-desk-sent.jpg
docs/gate/shots/2026-12-09-lesson-release-r5-17-agree-phone-top.jpg
docs/gate/shots/2026-12-09-lesson-release-r5-18-agree-phone-done.jpg
docs/gate/shots/2026-12-09-lesson-release-r5-19-404-phone.jpg
docs/gate/shots/2026-12-09-lesson-release-r5-20-readpage-phone.jpg
docs/gate/shots/2026-12-09-lesson-release-r5-21-offer-desk-blur.jpg
