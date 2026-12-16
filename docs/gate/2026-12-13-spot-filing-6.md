# Gate: Report a spot sheet + bike note sheet, email field and sent screen (town filing, Shift 01988) · gsi-website · 2026-12-13 (sixth review)
Verdict: FAIL
Reviewed: The dev server already running at http://localhost:3000 (pid 8684, this worktree) at HEAD 7c045c61, unchanged from start to end. I started and stopped no server; mem-check said OK. One tab of my own in the built-in browser, viewport reset and tab closed at the end. Phone 375x812 and desktop 1280x800: /nearby?lat=42.41849&lng=-71.10622&spot=1&filing_test=1&notes=1 and the same with filing_test=pending → Report a spot; and Go somewhere → "Davis Square" → Add a note. This copy's work is on screen: a parked car now shows "Save, then tell Medford" and "Next: you send it to Medford.", the after screen says "It's on our map. Now tell Medford.", and the bike note sheet asks "Which side of the street?". Sends, all dry runs as the test member that the builder can delete, 00:13 to 00:20 UTC: spot reports d07a88f9 (snow, sent), f300ceda (parked car), dff405ef (crosswalk, sent), 282a461b (snow, pending switch, added to d07a88f9), 2204d398 (snow, not sent), one more crosswalk (not sent); bike notes 8d11d8a5 and 0509e053 (parked car), b55a1b33 (snow, sent), b8ec7dbc (bins, added to b55a1b33). Four rows stamped 00:17:48 at the default pin are not mine. Console: only the PostHog "could not load recorder" lines (the pane blocks outside scripts); the dev badge's "3 Issues" are those same three lines.
Previous: docs/gate/2026-12-13-spot-filing-5.md (fifth review, FAIL, 3 must-fix, 9 next)

| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | yes | carried. Logo and favicon are in site.md. |
| 2 Tasks get done | yes | Every task ended on a screen that says what happened and what to do: sent (04, 11, 23), sending (12, 28), hand-off with the town's page (08, 18, 26). The parked-car bike note that was refused last round now saves (18, 26). |
| 3 We did the work | yes | carried; picks that file are sent for the person (04, 11, 23), the rest get the town's page and copied words (08, 18). |
| 4 First screen | yes | carried. |
| 5 Shape | yes | carried. Type measured again: hints 14px, "Next:" line 15px, email input 16px, ink #4A4D68 on white (21). The broken row on the bike note sheet is answered at gate 9. |
| 6 Looks made for it | yes | carried (board and blur from the first review; rivals were the reviewer's picks). Words and button labels changed, no new layout except the row at gate 9. |
| 7 Words | yes | New blind reader said who tells the town correctly on every pick and would type the email ("Green Streets will email you only about this report", "Medford won't see your email."). Lost words go under Next. |
| 8 True | no | After five reports sent in a day the sheet still says "Next: we'll send it to Medford for you." with a "Send to Medford" button, and the next screen says "We couldn't send this one to Medford for you" (29 → 30, 31 → 32). Medford's limit is 5 per person per 24 hours (spot_filing_towns.daily_cap); my sixth and seventh were refused with no try and no error saved. |
| 9 It runs | no | Bike note sheet at 375 wide: "This stretch" is printed on top of "Which side of the street?", "Both sides" runs past the right edge (its right side is at 388 of 375), and the sheet slides sideways with a grey scroll bar above the button (13, 14, 20, 21). Typecheck clean at 7c045c61: exit 0 (docs/gate/2026-12-13-spot-filing-6-tsc-reviewer.txt, my own run, low priority). No console error beyond the recorder lines. Tests carried. |
| 10 Finished edges | yes | carried. |
| 11 Nothing left behind | yes | The three earlier must-fixes and nine earlier Next items are each answered below. |
| 12 Measured | yes | carried from review 4 (note_added and spot_reported seen arriving). Not looked at again this round. |

## Earlier must-fix (repeat review only)
1. "Snow or ice not cleared" promised "Send to Medford" and then said "We couldn't send this one" · fixed for snow as a pick: sent at phone ("Green Streets sent it to Medford.", 02 → 04) and again under the pending switch ("Green Streets is sending it to Medford.", 12). The third snow send, at desktop, was refused, and so was a crosswalk after it: that is the daily limit, a new finding, Must fix 1 below (29 → 30, 31 → 32).
2. The line under the title said "we'll send it to the town for you" on picks the person must send · fixed · walking sheet, parked car: top "Tell us where, and we'll help you send it to the town.", bottom "Next: you send it to Medford. We'll open their page with your words copied.", button "Save, then tell Medford" (06, 33). Bike note, parked car: top line drops the promise, bottom "Then you send it to the town; we'll open their page.", button "Add note" (16, 25). The reader named "me" for both.
3. A parked-car bike note was refused ("Notes aren't open on this page yet") and its after screen had not been seen · fixed · it saves and shows "Thanks. Your note is on the map. … Medford can fix this once they hear about it. Open Medford's report page" at phone and desktop; the button goes to medfordma.org/for-residents/see in a new tab (18, 26). The note card reads "This stretch, one side" (19).

## Must fix (most important first)
1. A person who has already had five reports sent to Medford that day reads "Next: we'll send it to Medford for you.", presses "Send to Medford", and gets "It's on our map. Now tell Medford. We couldn't send this one to Medford for you, so here's their report page." It happened on my sixth and seventh sends in seven minutes (snow, then crosswalk), and the saved row shows nothing was tried. The reader: "It did not match and gave no reason. Annoyed. Did I do something wrong?" and "The same green 'Send to Medford' button sometimes doesn't send." Anyone reporting a walk's worth of problems, and every reviewer and tester sharing the test member, hits this. → The check the sheet already makes before Send (the one that returns the town's picks) should also say when the person is at the day's limit; then show the hand-off version the parked car gets ("Next: you send it to Medford…", "Save, then tell Medford"), and on the after screen give the reason ("We send up to five a day for each person, so this one is yours to send."). For the dry run, don't count the test member's dry-run rows toward the limit, or the test flips after five sends. Then send six in a row and show the sixth sheet and its after screen. (gate 8; 29, 30, 31, 32)
2. On a phone the bike note sheet's side row is broken: "This stretch" sits on top of "Which side of the street?", "Both sides" is cut off at the right edge, and the whole sheet slides sideways. The reader: "the letters are tangled and I had to squint", "'Both sides' is cut off at the right edge." It came in with the longer question this round; at desktop the row fits (24). → Put the street name on its own line, and the question with its two choices on the line below, wrapping at 375 and 320 wide; nothing in the sheet wider than the sheet. Screenshot at both widths. (gate 9; 13, 14, 20, 21)

## Next (not blocking; the builder fixes each now)
1. After "Green Streets is sending it to Medford. It can take a few minutes to reach the town. If it doesn't go through, we'll try again." the reader with no email asked "How do I find out whether it actually got there? … Should I report it to Medford myself to be safe?" → Say where they will see it ("Your pin on this map will say 'Sent to Medford' once it has gone") and make that true; with an email, "we'll email you if it doesn't go through". (gate 7; 12, 28; carried, the retry line was added)
2. "If it doesn't go through, we'll try again" is a promise nobody has seen kept: every send here is a dry run that answers at once. → On the first sandbox filing, cut one off and show the retry landing. (gate 8; 12, 28)
3. Still no link or number for the town's report after "Green Streets sent it to Medford." → On the first real or sandbox filing, screenshot the link on the sent screen and open it. (gate 3; 04, 11, 23; carried)
4. Bike note sheet, "Bike lane often blocked" picked and "Which one?" not yet answered: the top says "We'll send street problems to Medford for you." and the bottom already says "Then you send it to the town; we'll open their page." The walking sheet holds its "Next:" line until the pick is complete (05). → Do the same on the bike note sheet. (gate 8; 15)
5. The bike note's after screen still says "We'll copy what you picked and the spot so you can paste them in."; the walking one now says "We copy your words and the address when you open the page. Paste them into Medford's form." → Use the walking wording on both. (gate 7; 18, 26)
6. "Want to say more?" keeps the example "For example: double-parked cars most mornings." when Snow or ice or Trash bins is picked. The reader noticed. → Match the example to the pick, or use one that fits all ("For example: most mornings, by the school"). (gate 7; 21, 27)
7. "If you have the Shift app, it tells you when Medford fixes it." The reader: "What is Shift? It reads like a plug." → "Green Streets' free app, Shift, tells you when Medford fixes it", or drop the line for people who gave an email. (gate 7; 04, 12)
8. "My side" is picked before the person knows which side that is ("I'm not sure which side is 'my side'"), and "This stretch" has no street name on a path. → "The side I rode on" / "Both sides"; on a path with no name say "This part of the path". (gate 7; 13; carried in part)
9. Parked car: "nothing says why a car is different from snow"; "'Add note' sounds finished and then there's homework." → One clause on the hand-off line ("Medford takes parked cars only on its own form") and name the bike button as the walking one is ("Add note, then tell Medford"). (gate 7; 06, 16)
10. "our bike maps show that stretch as less comfortable" still reads as machine talk to the reader. → "our bike routes steer around that stretch". (gate 7; 18, 23; carried, reworded once)
11. "Our map is wrong here" in the list of street problems ("Whose map?") and two names for one job ("Report a spot" vs "Add a note"). → Test one name for both with the next reader. (gate 7; 01, 13; carried)
12. My trash-bins bike note was saved as added to my snow note from the same pin (row b8ec7dbc points at b55a1b33). Two different problems would reach the town as one report with a comment. → Join reports only when the pick and the "which one" both match. (gate 8; rows only, the screen said "is sending", 28)

## Site-wide (in site.md, not failed here)
Typed logo, favicon, missing /favicon.ico, footer Shift line, crowded header, footer type: all still open, nothing new added.

## Tasks
- Walker, signed out, phone: Report a spot → Snow or ice not cleared → Send to Medford → "Sending…" → "Green Streets sent it to Medford." 3 taps; finished. (01 to 04)
- Walker, phone: Sidewalk blocked (no "Next:" line yet, button "Pick one above") → A parked car or truck → Save, then tell Medford → "It's on our map. Now tell Medford. … Open Medford's report page". 4 taps; finished as the sheet described. (05 to 08)
- Walker, phone: Crosswalk faded → half an email ("Check your email, or leave it blank.", hint still in view) → full email → Send to Medford → "Green Streets sent it to Medford. We'll email you when Medford writes back or marks it done." Finished. (09, 10, 11)
- Walker, phone, filing_test=pending: Snow or ice → Send to Medford → "Green Streets is sending it to Medford. … If it doesn't go through, we'll try again." Finished. (12)
- Bike rider, signed out, phone: Go somewhere → Davis Square → Add a note (side row broken) → Bike lane often blocked → A parked car or truck → Add note → "Thanks. Your note is on the map." with the town's page. Finished; stumble at the side row. (13 to 19)
- Bike rider, phone: same path, Snow or ice → email → Send to Medford → spinner → "Green Streets sent it to Medford." Finished; the sheet had slid sideways. (20 to 23)
- Bike rider, desktop, filing_test=pending: parked car → Add note → "Your note is on the map." Finished. Then Trash bins → email → Send to Medford → "Green Streets is sending it to Medford." Finished. (24 to 28)
- Walker, desktop: Snow or ice → Send to Medford → "We couldn't send this one". Not sent as promised (sixth of the day). Crosswalk faded → the same (seventh). (29 to 32)
- Walker, desktop: Sidewalk blocked → A parked car or truck: top, bottom and button all say the person sends it. Not sent again. (33)
- Spanish, Portuguese, Chinese: carried from reviews 1 to 3; not reopened.
- Town staff (receiver): not opened; every row is a dry run.

## Blind readers
- Board: carried from the first review (ours ranked most trustworthy of three; references were the reviewer's picks).
- Walker and bike reader (fresh agent, shots 01, 02, 04, 06, 08, 09, 11, 12, 13, 16, 18, 21, 23, 31, 32 only): "A map where I tell someone called 'Green Streets' about a bad sidewalk or bike lane, and they pass it to the city." Snow: "Them … It matched … Felt good and easy." Parked car: "Me … It matched. A bit let down … nothing says why a car is different from snow." Seventh report: "It did not match and gave no reason. Annoyed. Did I do something wrong?" Email: "Yes, probably. 'Green Streets will email you only about this report' and 'Medford won't see your email.' decided it." Bike note sheet: "'This stretch' is printed right on top of 'Which side of the street?' … 'Both sides' is cut off at the right edge." Trust less: "The same green 'Send to Medford' button sometimes doesn't send", "The jumbled text", "I don't know who Green Streets is."

## Screenshots
docs/gate/shots/2026-12-13-spot-filing-6-01-spot-open.jpg
docs/gate/shots/2026-12-13-spot-filing-6-02-spot-snow-picked.jpg
docs/gate/shots/2026-12-13-spot-filing-6-03-spot-snow-sending.jpg
docs/gate/shots/2026-12-13-spot-filing-6-04-spot-snow-sent.jpg
docs/gate/shots/2026-12-13-spot-filing-6-05-spot-blocked-which.jpg
docs/gate/shots/2026-12-13-spot-filing-6-06-spot-car-picked.jpg
docs/gate/shots/2026-12-13-spot-filing-6-07-spot-car-lower.jpg
docs/gate/shots/2026-12-13-spot-filing-6-08-spot-car-handoff.jpg
docs/gate/shots/2026-12-13-spot-filing-6-09-spot-email.jpg
docs/gate/shots/2026-12-13-spot-filing-6-10-spot-email-error.jpg
docs/gate/shots/2026-12-13-spot-filing-6-11-spot-sent-email.jpg
docs/gate/shots/2026-12-13-spot-filing-6-12-spot-pending.jpg
docs/gate/shots/2026-12-13-spot-filing-6-13-note-open-side-row-overlap.jpg
docs/gate/shots/2026-12-13-spot-filing-6-14-note-side-row-zoom.png
docs/gate/shots/2026-12-13-spot-filing-6-15-note-blocked-which.jpg
docs/gate/shots/2026-12-13-spot-filing-6-16-note-car-picked.jpg
docs/gate/shots/2026-12-13-spot-filing-6-17-note-car-lower.jpg
docs/gate/shots/2026-12-13-spot-filing-6-18-note-car-on-map.jpg
docs/gate/shots/2026-12-13-spot-filing-6-19-note-card.jpg
docs/gate/shots/2026-12-13-spot-filing-6-20-note-snow-shifted-sideways.jpg
docs/gate/shots/2026-12-13-spot-filing-6-21-note-email.jpg
docs/gate/shots/2026-12-13-spot-filing-6-22-note-sending.jpg
docs/gate/shots/2026-12-13-spot-filing-6-23-note-sent.jpg
docs/gate/shots/2026-12-13-spot-filing-6-24-desktop-note-open.jpg
docs/gate/shots/2026-12-13-spot-filing-6-25-desktop-note-car-picked.jpg
docs/gate/shots/2026-12-13-spot-filing-6-26-desktop-note-car-on-map.jpg
docs/gate/shots/2026-12-13-spot-filing-6-27-desktop-note-email.jpg
docs/gate/shots/2026-12-13-spot-filing-6-28-desktop-note-pending.jpg
docs/gate/shots/2026-12-13-spot-filing-6-29-desktop-spot-snow-promise.jpg
docs/gate/shots/2026-12-13-spot-filing-6-30-desktop-spot-snow-sixth-couldnt-send.jpg
docs/gate/shots/2026-12-13-spot-filing-6-31-desktop-spot-crosswalk-promise.jpg
docs/gate/shots/2026-12-13-spot-filing-6-32-desktop-spot-crosswalk-seventh-couldnt-send.jpg
docs/gate/shots/2026-12-13-spot-filing-6-33-desktop-spot-car-picked.jpg
