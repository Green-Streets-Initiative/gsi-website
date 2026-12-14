# Gate: volunteer sign-up (/get-involved), the person check change · gsi-website · 2026-12-12 (round 6)
Verdict: FAIL
Reviewed: Commit 9d1e55db on branch vol-docs, running on the local test server http://localhost:3296/get-involved in the Browser pane. That server uses Cloudflare's always-ask test key, so the "Verify you are human" box showed every time. I used it at 390x844 (phone) and 1280x800 (desktop). `/api/volunteer` was stubbed in the console before every press and checked after every reload; I counted the bodies each stub caught. I did three sign-ups from the front door: Everett, then Medford with a school, then Start over and Everett again. I used the tabling button with an OK stub, with a refused stub (400 with the server's "We couldn't confirm you're a person…" message), and while the box was still unticked. To check that the shared hook doesn't break forms whose box stays in one place, I also sent the /contact form (stubbed). The memory check said OK. I started nothing. As the brief asked, I ran no typecheck or build.
Previous: docs/gate/2026-12-12-volunteer-signup-5.md

| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | yes | No change to the identity. The logo, favicon and nav are in site.md (r6-01, r6-13) |
| 2 Tasks get done | yes | All three sign-ups and both tabling asks finished. An unticked box sends nothing (0 bodies caught) and shows "Tick the box…" (r6-05, r6-10). Ticking and pressing again sends one body with the token (r6-06, r6-07). Ticking during "Sending…" goes straight through (r6-14, r6-15). The refused reply shows the server's own words (r6-11) |
| 3 Did the work for them | yes | Unchanged: the school answer puts the Roberts walk first (r6-15) |
| 4 First screen | yes | Unchanged (r6-01, r6-13) |
| 5 Shape | no | Phone, tabling card: the Cloudflare box is 300px wide (measured) inside a column about 258px wide. It pushes the page to 412px on a 390px screen. The card's right edge, the box's "Help" link and the menu icon are cut off, and the page slides sideways (r6-09, r6-10, r6-21). The blind reader saw the same thing unprompted |
| 6 Looks made for this product | yes | The only change to the look is the box, now right under each button. Repeat-review rule: the overflow is judged under gate 5. The round-5 board still stands (r5-30), and the look work is on the plan for Dec 16 |
| 7 Words | yes | The reader understood "Tick the box, then press again" and would get through. Their word stumbles are under Next. The work-town hint now reads "Leave it blank if you work from home" (r6-02) |
| 8 True everywhere | yes | The messages say what happened. Nothing is sent while the box waits. The 400 message is the server's own (r6-11) |
| 9 It runs | no | Two separate points. (1) The phone layout breaks when the box shows on the tabling card (gate 5 evidence): a visible break this change introduced. (2) Build and typecheck are covered by ship.sh, which runs `tsc --noEmit` and `next build` under `set -e` before it pushes. The shared hook works: the box is drawn again in its new place after Start over (r6-18), and the /contact form draws one widget, sends its token and shows "Message sent" (r6-19, r6-20; 1 widget counted). The only console errors are from the PostHog recorder in dev |
| 10 Finished edges | yes | Unchanged since round 5 (share card on the plan for Dec 14; 404 and favicon.ico in site.md) |
| 11 Nothing left behind | yes | Round-5 Next 2 and 4 are on docs/os/build-plan.md for Dec 15 and 16. Next 1 and 3 are done in this commit, but build-plan lines 164 and 165 still say "Mon Dec 14" (see Next 4) |
| 12 Measured | yes | Unchanged since round 5. Events were seen there; no event code changed in this commit |

## Earlier must-fix
None in round 5 (it passed with notes). Round-5 Next 1: the box now sits under the button (r6-03, r6-14, r6-16), nothing is sent without a token (r6-05: 0 sent), the server's message passes through on tabling (r6-11), and no box is left on the results after sign-up (r6-08) or after tabling (r6-12, r6-17) · fixed, apart from the phone overflow below. Round-5 Next 3 (work-town hint) · fixed (r6-02).

## Must fix (most important first)
1. On a phone, when Cloudflare asks for a click on "I'd like to table", the page becomes wider than the screen. The card's right edge, the box's "Help" link and the menu icon are cut off, and the page slides sideways. Cloudflare's box is at least 300px wide, and the card's column is about 258px at 390. The blind reader: "Screen 2 is too wide for my phone… It looks like the page slides sideways." Fix it so the box always fits, for example: put the tabling box below the card at full list width; use Turnstile's `size: 'compact'` when the column is under 300px; or let the card's column take the full width on phones. Check at 360 and 390 that the page width equals the screen width while the box shows (gate 5 / 9; r6-10, r6-21)

## Next (not blocking; the builder puts each on the build plan with a day)
1. The red "Tick the box…" line stays after the box shows "Success!", until the next press (r6-06). The reader also found it odd that the red line sits above the buttons while the box sits below them ("I read the message first and then have to look for the box"). Clear the message once the box is ticked, and on the last step put the message under the box (gate 2; r6-05, r6-06)
2. After a press, "Sending…" stays for about 8 seconds while the box waits, and only then does the "Tick the box" line appear (r6-04). Show the line as soon as the box asks for a click, or shorten the wait when the box is visible (gate 2; r6-04)
3. Words, through the copy skill and a reader test: the reader doesn't use "Tick" ("I say 'check' or 'mark'") and didn't understand "I'd like to table" ("'Staff our table' is clearer"). They also asked why the check came back on the tabling button; one short line can say why it asks again (gate 7; r6-05, r6-10)
4. docs/os/build-plan.md lines 164 and 165 (round-5 Next 1 and 3) still read "Mon Dec 14". Mark them done Dec 12 (gate 11)

## Site-wide (in site.md, not failed here)
- Logo typed in a font; favicon; /favicon.ico 404
- Crowded shared header; footer type under the floor; "Helping people move better" footer line
- The 404 is the lone white card
(The round black "N" button the reader called cheap is Next.js's dev-only overlay; it is not on the live site.)

## Tasks
- Neighbor, Everett, no kids, "an hour or two, once", talking and walking or riding (phone 390): 11 taps plus typing · finished · first press with the box unticked: "Sending…" for about 8 s, then "Tick the box…", nothing sent · tick and press again: 1 body with the token, results shown, no box left over
- Same neighbor: I'd like to table · box unticked: about 8 s, then "Tick the box…", nothing sent, and **the page overflows sideways** · ticked, stubbed 400: the server's own "We couldn't confirm you're a person. Please try again, or email us at info@gogreenstreets.org." · ticked, stubbed OK: "Thanks. Keith will email you…", box gone (1 body)
- Parent, Medford, works in Cambridge, kids at Roberts, a few minutes, talking (desktop 1280): 9 clicks plus typing · ticked during "Sending…" and it went straight through · Roberts walk first · tabling ticked during the wait · "Thanks…", box gone
- Same person: Start over, then sign up again · the box is drawn again under the button on the last step, and the token is sent (3rd body)
- Another form that shares the hook (/contact, desktop): one widget drawn on focus, ticked, "Message sent", token in the body
- Keith: the payload carries every answer and the token (seen in the stub)

## Blind readers
- Reader (Everett neighbor, Spanish first, phone; saw only r6-05 and r6-10): would get through both. "Screen 2 is too wide for my phone. The menu icon at top right is cut off. The card's right edge is gone." The red text "makes me feel I did something wrong". "Tick" is not their word, and "I'd like to table" was unclear. Trust went down because of the cut-off page and seeing the check twice; it went up because of Keith named, the real email address and "2–4 hours a month".
- Board: not rebuilt. This commit's only change to the look is the box, whose overflow is judged above. The round-5 board stands (r5-30: ours ranked last; look work on the plan for Dec 16).

## Screenshots
docs/gate/shots/2026-12-12-volunteer-r6-01-phone-step1-top.jpg, r6-02-phone-work-hint.jpg, r6-03-phone-box-under-button.jpg, r6-04-phone-sending-waiting.jpg, r6-05-phone-tick-first-message.jpg, r6-06-phone-ticked.jpg, r6-07-phone-results-top.jpg, r6-08-phone-results-no-leftover-box.jpg, r6-09-phone-tabling-sending-overflow.jpg, r6-10-phone-tabling-tick-first-overflow.jpg, r6-11-tabling-server-message-400.jpg, r6-12-tabling-done-box-gone.jpg, r6-13-desktop-step1.jpg, r6-14-desktop-sending-box-under-button.jpg, r6-15-desktop-results.jpg, r6-16-desktop-tabling-box.jpg, r6-17-desktop-tabling-done.jpg, r6-18-desktop-start-over-box-redrawn.jpg, r6-19-contact-form-box.jpg, r6-20-contact-form-sent.jpg, r6-21-phone-tabling-card-cut-off.jpg
