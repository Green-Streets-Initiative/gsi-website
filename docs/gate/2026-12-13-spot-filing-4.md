# Gate: Report a spot sheet + bike note sheet, email field and sent screen (town filing, Shift 01988) · gsi-website · 2026-12-13 (fourth review)
Verdict: FAIL
Reviewed: The dev server already running at http://localhost:3000 (pid 8684, cwd this worktree). I started and stopped no server. mem-check said BUSY at the start and OK later. I opened one tab of my own in the built-in browser, reset its viewport and closed it. Phone 375x812 and desktop 1280x800: /nearby?lat=42.41849&lng=-71.10622&spot=1&filing_test=1&notes=1 → Report a spot; and Go somewhere → "Davis Square" → Add a note. The product changed while I was reviewing: HEAD was a81697b4 when I started, and commit ab4a7db4 ("is sending it to <town>", 15 s wait) landed at 23:49 UTC, between my sends. I redid the failing send on ab4a7db4 and it failed the same way; every must-fix below was seen on ab4a7db4. This copy's work is on screen: "Our map is wrong here", the bike note subtitle naming Medford, and the new email hint. Sends, all with keith+demo@gogreenstreets.org or no email, all dry runs the builder can delete: notes ecf41036 (23:46 UTC), 031061e3 (23:48), ec0f6945 (23:50); spot reports c875b828 (23:47), 86c4edec (23:51) and one more at 23:53 (snow or ice, desktop). Console: only the PostHog "could not load recorder" lines (the pane blocks outside scripts; the dev badge's "3 Issues" are those) and the one 502 I caused on purpose (notes_off check).
Previous: docs/gate/2026-12-13-spot-filing-3.md (third review, FAIL, 2 must-fix, 10 next)

| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | yes | carried. Logo and favicon are in site.md. |
| 2 Tasks get done | yes | Bike note now sends on phone and desktop (04, 14, 15); spot report sends on phone and desktop (11, 21). The parked-car case ends in a hand-off, answered at gates 3 and 8. |
| 3 We did the work | no | Pick "A parked car or truck" on either sheet, press "Send to Medford", and the next screen asks the person to open Medford's page and paste the report in themselves (15, 17). |
| 4 First screen | yes | carried. |
| 5 Shape | yes | Measured on the sent screens: title 17px, body 16px and 15px, hint 14px, error 15px; ink #191A2E and #4A4D68 on white. The email error and the hint under it are both in view (03, 09). |
| 6 Looks made for it | yes | carried (board 30, blur 31 from the first review). This round changed words only. |
| 7 Words | yes | New blind reader: "I'd skip finding Medford's own form. That's the whole appeal"; would type an email "only because of 'Green Streets will email you only about this report.'" Doubts go under Next. |
| 8 True | no | The sheet says "We'll send street problems to Medford for you", "Next: we'll send it to Medford for you" and the button says "Send to Medford". For a parked car or truck the answer comes back not filed and the screen says "Medford can fix this once they hear about it" (bike note, 05 and 15) or "Saved. Now tell Medford." (spot, 17). Seen three times, on both commits. The reader: "That's a broken promise with no explanation or apology. And I gave my email for nothing." |
| 9 It runs | yes | Typecheck clean at ab4a7db4: exit 0, no errors (docs/gate/2026-12-13-spot-filing-4-tsc-reviewer.txt, my own run). No console error during the tasks beyond the recorder lines. Bad email caught before Send on both sheets (03, 09); Send shows a spinner or "Sending…" (04, 10). Tests carried. |
| 10 Finished edges | yes | carried. /nearby/opengraph-image loads and ends with the name alone (19). |
| 11 Nothing left behind | yes | Both earlier must-fixes answered below; the ten earlier Next items answered under Next or seen fixed. |
| 12 Measured | yes | Seen arriving in PostHog from my own sends, host localhost:3000: note_added 23:48:37 UTC has_email True filed "filed"; note_added 23:46:46 and 23:50:44 has_email True filed "no"; spot_reported 23:47:34 has_email True filed "filed"; spot_reported 23:51:17 has_email False filed "no". |

## Earlier must-fix (repeat review only)
1. Bike note "Send to Medford" answered "That didn't send. Please try again in a minute." and its sent screen could not be reached · fixed · the note sends on this server (04 → 14, "Green Streets sent it to Medford."); without filing_test the refused send now says "Notes aren't open on this page yet, so this one wasn't sent." and Send is switched off (18)
2. note_added not seen arriving with has_email and filed · fixed · seen 23:48:37 UTC, has_email True, filed "filed"

## Must fix (most important first)
1. A person who reports a parked car or truck (bike note: Bike lane often blocked → A parked car or truck; spot: Sidewalk blocked → A parked car or truck) is told three times it will be sent to Medford, presses "Send to Medford", and then reads "Medford can fix this once they hear about it" / "Saved. Now tell Medford." with a button to open Medford's page and paste the report in. Nothing says it was not sent or why. A person who left an email gets no word about it either. The other picks I sent (trash bins, crosswalk faded, snow or ice) did go. The check call still lists "lane_blocked:car" and "sidewalk_blocked:car" as things the town takes, while the send comes back with filed and pending both empty. → Either file these like the others, or stop promising: for a pick that will not be filed, the line above Send and the button must not say "Send to Medford" (use the non-filing words, as the sheet does without filing_test). If a filing is tried and fails, say so in plain words on the next screen ("We couldn't send this one to Medford") before offering the town's page. (gates 8 and 3; 05, 15, 17)

## Next (not blocking; the builder fixes each now)
1. The new "Green Streets is sending it to Medford. It can take a few minutes to reach the town." screen (commit ab4a7db4, landed mid-review) never appeared in any of my six sends, so no reviewer has seen it. → Show it once on this server (a way to force the pending answer in development) and screenshot it at phone and desktop. (gate 8, not checked)
2. After Send there is still no link or number for the town's report (dry run returns none). The reader again: "no reference number, no copy of what was sent, no hint how long Medford takes." → On the first real or sandbox filing, screenshot the link on the sent screen and open it. (gate 3, 11, 21; carried)
3. The photo line now says "where anyone can see the report", and the reader asked "Is my email public too? It doesn't say." → Add a few words to the email hint, e.g. "Medford doesn't see your email." if that is true. (gate 7, 02, 08)
4. On the bike note's sent screen: "Shift rates that stretch lower in that direction." The reader: "Who is Shift? Rates what?" and counted "Three names: Green Streets Initiative, Green Streets, Shift." → Say it without Shift, e.g. "When two people say the same thing, we mark that stretch as harder to bike." (gate 7, 14, 15)
5. "Thanks. Your note is up." read as "Up where?" → "Thanks. Your note is on the map." (gate 7, 15)
6. Straight apostrophes remain on the bike note's not-filed sent screen ("Open Medford's report page", "We'll copy what you picked…") and on the non-filing photo line ("what's in it"). → Use ’. (gate 7, 15, 18)
7. "This stretch · heading southeast" lost the reader ("I don't know compass directions on a bike") and uses a middle dot as a separator. → "This stretch, toward Davis Square" or the next cross street. (gate 7, 01)
8. "Our map is wrong here" still read as out of place among street problems to this reader, and "Add a note" beside "Report a spot" read as "why two different things?" → Test "Report a problem" for both with the next reader. (gate 7, 06; carried)

## Site-wide (in site.md, not failed here)
Typed logo, favicon, missing /favicon.ico, footer Shift line, crowded header, footer type: all still open, nothing new added.

## Tasks
- Bike rider, signed out, phone: Go somewhere → Davis Square → Add a note → Bike lane often blocked → A parked car or truck → half an email ("Check your email, or leave it blank.", focus back on the field, hint still in view, 03) → full email → Send to Medford → spinner (04) → "Thanks. Your note is up. … Medford can fix this once they hear about it. Open Medford's report page" (05 on a81697b4; again 15 on ab4a7db4). Finished as a saved note, not sent to the town as promised. Focus lands on the sent title.
- Bike rider, desktop: same path with "Trash bins or other things" → Send to Medford → "Green Streets sent it to Medford. … We'll email you when Medford writes back or marks it done." → Done (12, 13, 14). Finished.
- Walker, signed out, phone: Report a spot → Crosswalk faded → half an email (error and hint in view, 09) → full email → Send to Medford → "Sending…" (10) → "Green Streets sent it to Medford." (11). 4 taps plus typing; finished. Focus lands on the sent message.
- Walker, phone, no email: Report a spot → Sidewalk blocked → A parked car or truck → Send to Medford → "Saved. Now tell Medford." with a paste hand-off (16, 17). Not sent as promised.
- Walker, desktop: Report a spot → Snow or ice not cleared → email → Send to Medford → "Green Streets sent it to Medford." (20, 21). Finished.
- Signed-out visitor without the test switch, phone: Add a note → Rough pavement → Add note → "Notes aren't open on this page yet, so this one wasn't sent."; Send switched off (18).
- Spanish, Portuguese, Chinese: carried from reviews 1 to 3; not reopened.
- Town staff (receiver): not opened; every row is a dry run.

## Blind readers
- Board: carried from the first review (ours ranked most trustworthy of three; references were the reviewer's picks).
- Walker and bike reader (fresh agent, shots 06, 08, 11, 01, 02, 15 only): "A map page from some group called 'Green Streets Initiative' where I can flag a bad spot and they pass it to the city." After the spot report: "I believe my faded crosswalk report is now with the city." After the parked-car note: "My report did not go to Medford … Screen 5 told me the opposite, three times … That's a broken promise … Now I doubt sequence A really sent anything either." Lost on "Shift rates that stretch lower", "heading southeast", "Your note is up", "Our map is wrong here". Trust: "no proof of sending", "Three names", "'where anyone can see the report' with no word on my email". (Shot 02 shows the email field before the pick, with a grey button; the reader was told the button then read "Send to Medford", which 03 and 04 show.)

## Screenshots
docs/gate/shots/2026-12-13-spot-filing-4-01-note-open.jpg
docs/gate/shots/2026-12-13-spot-filing-4-02-note-email.jpg
docs/gate/shots/2026-12-13-spot-filing-4-03-note-email-error.jpg
docs/gate/shots/2026-12-13-spot-filing-4-04-note-sending.jpg
docs/gate/shots/2026-12-13-spot-filing-4-05-note-car-not-sent-a81697b4.jpg
docs/gate/shots/2026-12-13-spot-filing-4-06-spot-open.jpg
docs/gate/shots/2026-12-13-spot-filing-4-07-spot-picked.jpg
docs/gate/shots/2026-12-13-spot-filing-4-08-spot-email.jpg
docs/gate/shots/2026-12-13-spot-filing-4-09-spot-email-error.jpg
docs/gate/shots/2026-12-13-spot-filing-4-10-spot-sending.jpg
docs/gate/shots/2026-12-13-spot-filing-4-11-spot-sent.jpg
docs/gate/shots/2026-12-13-spot-filing-4-12-desktop-note-open.jpg
docs/gate/shots/2026-12-13-spot-filing-4-13-desktop-note-email.png
docs/gate/shots/2026-12-13-spot-filing-4-14-desktop-note-sent.jpg
docs/gate/shots/2026-12-13-spot-filing-4-15-note-car-not-sent.jpg
docs/gate/shots/2026-12-13-spot-filing-4-16-spot-blocked-which.jpg
docs/gate/shots/2026-12-13-spot-filing-4-17-spot-car-not-sent.jpg
docs/gate/shots/2026-12-13-spot-filing-4-18-note-notes-off.jpg
docs/gate/shots/2026-12-13-spot-filing-4-19-nearby-share-image.jpg
docs/gate/shots/2026-12-13-spot-filing-4-20-desktop-spot-email.jpg
docs/gate/shots/2026-12-13-spot-filing-4-21-desktop-spot-sent.jpg
