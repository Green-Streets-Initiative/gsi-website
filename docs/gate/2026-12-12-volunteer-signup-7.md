# Gate: volunteer sign-up (/get-involved), person check fit on phones · gsi-website · 2026-12-12 (round 7)
Verdict: PASS WITH NOTES
Reviewed: Commit c05c0e08 on branch vol-docs, on the local test server http://localhost:3296 in the Browser pane (tab-1, already running; I started nothing; the memory check said BUSY, so I only reused what was running). The server uses Cloudflare's always-ask test key, so the "Verify you are human" box showed every time. `/api/volunteer` was stubbed before every press and after every reload, and I counted the bodies it caught. Sizes: 360x780, 390x844, 1280x800. Sign-up from the last step at 360. Tabling at 360 (OK stub), at 390 (OK stub, then a 400 stub with the server's own message, then OK), and at 1280. Then /contact at 1280, sent with the box unticked and then ticked, with a stub that refuses an empty token the way the live server does. As the brief asked, I ran no typecheck or build.
Previous: docs/gate/2026-12-12-volunteer-signup-6.md

| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | yes | No change. Logo, favicon and nav are in site.md |
| 2 Tasks get done | yes | Sign-up: the unticked press answers at once with the line under the box, nothing sent (r7-01). Ticking clears the line (r7-02), and the next press sends 1 body with the token. Tabling at 360, 390 and 1280: unticked press sends nothing; ticked press sends 1 body with the token; "Thanks. Keith will email you…" (r7-06, r7-09, r7-13). A refused send shows the server's own words, the box is drawn again, and ticking clears the old line (r7-10, r7-11) |
| 3 Did the work for them | yes | Unchanged |
| 4 First screen | yes | Unchanged (r7-00) |
| 5 Shape | yes | While the box shows on the tabling card, `scrollWidth` equals the screen: 360 at 360, 390 at 390, 1265 at 1280 (scrollbar). No element runs past the right edge. The card column is 268px at 360 and 298px at 390, so the box draws compact (about 150px). At 1280 the column is 508px and the box is full size (r7-03, r7-07, r7-12) |
| 6 Looks made for this product | yes | The only change to the look is the compact box. The round-5 board stands; the look work is on the plan for Dec 16 |
| 7 Words | yes | "Check" replaces "Tick". The reader understood every screen and would finish. Their stumbles are under Next |
| 8 True everywhere | yes | The volunteer messages say what happened. The /contact message on an unticked press is generic; see Next 1 |
| 9 It runs | yes | No overflow. The shared hook still works on /contact: the box is drawn, a ticked send carries the token, "Message sent" (r7-14, r7-17). Console: PostHog recorder errors (dev only) and one "Uncaught SyntaxError" logged from an earlier page load that I could not tie to this page. Build and typecheck are run by ship.sh before it pushes |
| 10 Finished edges | yes | Unchanged since round 5 (share card on the plan for Dec 14; 404 and favicon.ico in site.md) |
| 11 Nothing left behind | yes | Round-6 Next 1 and 2 are done (r7-01, r7-02). Next 3 is on docs/os/build-plan.md for Tue Dec 15. Next 4: the round-5 lines now say "Done Dec 12" |
| 12 Measured | yes | No event code changed. Next 1 touches the `form_blocked` count |

## Earlier must-fix
1. On a phone, the Cloudflare box on the tabling card made the page wider than the screen · fixed · 360: scrollWidth 360 (r7-03, r7-04); 390: scrollWidth 390 (r7-07, r7-08, r7-10); 1280: 1265 with the full-size box (r7-12)

## Must fix (most important first)
None.

## Next (not blocking; the builder puts each on the build plan with a day)
1. The shared hook now answers at once with an empty token when the box is waiting for a click, and this applies to all 7 forms that use it. Only the volunteer sign-up has a "check the box" line. On /contact, pressing Send with the box unticked now fails straight away with "Something went wrong — please try again or email us…". Before, the hook waited up to 8 s, which gave the person time to tick. Ticking and sending again does go through (r7-15, r7-16, r7-17). The red line stays even after the box shows "Success!" (r7-16). On the live server each of these empty sends is also refused and counted as `form_blocked` "no-token", so people who were slow to tick get counted as bots. Fix: for the other six forms, either don't send while the box waits and show the "Check the box, then press again" line (as the sign-up does), or keep the wait. Then check one of them with the always-ask key (gate 2 / 8 / 12; r7-15, r7-16)
2. Reader on the sign-up: the red line sits under the box, and "I almost missed it and thought the button was broken". After ticking, nothing says to press again. Consider one short line after the tick, such as "Now press the button again", or put the line beside the button (gate 2 / 7; r7-01, r7-02)
3. The compact box wraps "Verify you are human" onto two lines, and the reader said the Cloudflare logo looked cut off. In the test build the red "For testing only" strip covers the logo's lower half (r7-04), so this may be a test-key effect. Look at the compact box once on the live site, on a phone, before calling it done (gate 5; r7-03, r7-04)
4. The reader asked again why the check comes back on "I'd like to table" and stumbled on "table" as a verb. This is already on the plan for Tue Dec 15 (round-6 Next 3); no new date is needed (gate 7; r7-03)

## Site-wide (in site.md, not failed here)
- Logo typed in a font; favicon; /favicon.ico 404
- Crowded shared header; footer type under the floor; "Helping people move better" footer line
- The 404 is the lone white card

## Tasks
- Neighbor, Everett, on the last step (phone 360): first press with the box unticked: the line under the box appears at once ("Sending…" no longer waits 8 s), 0 sent · tick: the line clears · press: 1 body with the token, results shown, no box left over
- Same neighbor, I'd like to table (360): unticked press: compact box and line inside the card, page 360 wide, 0 sent · tick: line clears · press: 1 body, "Thanks. Keith will email you…"
- Same, at 390: the same, page 390 wide. With a refused send (400): the server's own "We couldn't confirm you're a person…", and the box is drawn again. Tick: the message clears. Press with the OK stub: done. Stumble: my first tick landed before the compact box had drawn its checkbox and didn't take; the second did
- Same, at 1280: full-size box, page fits, ticked press sends 1 body, done
- Contact sender (/contact, 1280, shares the hook): box shows above Send while typing · unticked Send: empty token sent at once, "Something went wrong…" · tick and Send again: token sent, "Message sent"
- Keith: the tabling payload carries name, email, answers, roles and the token (seen in the stub)

## Blind readers
- Reader (Everett neighbor, Spanish first, phone; saw r7-01, r7-02, r7-03, r7-09): would finish. On the line under the box: "I almost missed it and thought the button was broken." After ticking: "the page doesn't say 'now press the button again'." On tabling: "I already proved I'm human, so why again?" and the compact box "looks broken" because the logo seemed cut off (see Next 3). Trust went up on "Keith will email you", and down on the second check.
- Board: not rebuilt. This commit's only change to the look is the compact box. The round-5 board stands (r5-30).

## Reviewer's slip (for Keith)
While checking the shared hook on /contact at 360, I pressed the footer's newsletter "Subscribe" (NewsletterSignupForm, which does not use the hook). My stub did not cover `/api/newsletter-subscribe`, so the local server took it and answered 200 "Thanks for subscribing". That route inserts into the `contacts` table (and may log an interaction) in whichever Supabase project the local server points at, under the address test@example.com. Nothing was deleted. Whether to remove that row is Keith's call.

## Screenshots
docs/gate/shots/2026-12-12-volunteer-r7-00-phone360-last-step.jpg, r7-01-phone360-signup-check-message-under-box.jpg, r7-02-phone360-signup-ticked-message-cleared.jpg, r7-03-phone360-tabling-compact-box-fits.jpg, r7-04-phone360-compact-box-zoom.png, r7-05-phone360-tabling-ticked-message-cleared.jpg, r7-06-phone360-tabling-done.jpg, r7-07-phone390-tabling-compact-box-fits.jpg, r7-08-phone390-tabling-ticked.jpg, r7-09-phone390-tabling-done.jpg, r7-10-phone390-tabling-server-400-box-redrawn.jpg, r7-11-phone390-tabling-400-cleared-on-tick.jpg, r7-12-desktop1280-tabling-full-box.jpg, r7-13-desktop1280-tabling-done.jpg, r7-14-contact-box-before-send.jpg, r7-15-contact-unticked-send-something-went-wrong.jpg, r7-16-contact-ticked-error-still-shown.jpg, r7-17-contact-message-sent.jpg
