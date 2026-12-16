# Gate: Report a spot sheet + bike note sheet, email field and sent screen (town filing, Shift 01988) · gsi-website · 2026-12-13 (seventh review)
Verdict: PASS WITH NOTES
Reviewed: The dev server already running at http://localhost:3000 (pid 8684, this worktree) at HEAD 2b20c3c3, unchanged from start to end. I started and stopped no server; mem-check said BUSY, so I reused what was running. One tab of my own in the built-in browser, viewport reset and tab closed at the end. Phone 375x812, phone 320x640 and desktop 1280x800: /nearby?lat=42.41849&lng=-71.10622&spot=1&filing_test=1&notes=1 → Report a spot; and Go somewhere → "Davis Square" or "Malden Center" → Add a note. This copy's work is on screen: the bike note sheet asks "Which side of the street?" on its own line with "The side I rode on" / "Both sides", and the sixth report of the day reads "We send Medford up to 5 reports a day for each person." Sends, all dry runs as the test member that the builder can delete, 00:28 to 01:01 UTC: sent 4a2bb3b0 (snow), ddca984a (crosswalk, with email), fa53fe95 (bike note, snow), 879bc356 (sidewalk broken), f0167528 (walk signal); saved and not sent because of the daily limit 63c9d5a8 (snow) and d34d2e7b (bike note, snow). The earlier reviewers' rows were gone when I started (one row in the last three hours, mine). filing_test=pending was not opened this round. Console: the PostHog "could not load recorder" lines (the pane blocks outside scripts) and two 429 lines from the hourly limit described under Tasks.
Previous: docs/gate/2026-12-13-spot-filing-6.md (sixth review, FAIL, 2 must-fix, 12 next)

| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | yes | carried. Logo and favicon are in site.md. |
| 2 Tasks get done | yes | Every task ended on a screen that says what happened and what to do: sent (03, 04, 09, 19, 20), hand-off with the town's page and the reason (23, 27). The hourly limit refused two sends, kept what I had entered, and the same sheet sent on a second press after the hour (15, 18, 19). |
| 3 We did the work | yes | carried; picks that file are sent for the person (03, 09), the rest get the town's page and copied words (23, 27). |
| 4 First screen | yes | carried. |
| 5 Shape | yes | carried. Email input 16px measured again at 320 (14). Nothing in either sheet is wider than the sheet at 375 or 320 (measured, 05, 10, 12). |
| 6 Looks made for it | yes | carried (board and blur from the first review; rivals were the reviewer's picks). The side row is the only layout change and it sits cleanly at 320, 375 and desktop (05, 12, 17). |
| 7 Words | yes | New blind reader said who tells the town correctly in all five cases, said the promise matched each time, and would type the email. Words that lost them are under Next. |
| 8 True | yes | Five sent, then the sixth sheet says "We send Medford up to 5 reports a day for each person. Next: you send this one; we'll open their page with your words copied." with "Save, then tell Medford", and the after screen repeats the reason (22 → 23). Same on the bike note sheet (25 → 27). The two rows were saved with nothing sent, as the screen said. |
| 9 It runs | yes | Side row fixed at 375 and 320 (05, 10, 12). Typecheck clean at 2b20c3c3: exit 0 (docs/gate/2026-12-13-spot-filing-7-tsc-reviewer.txt, my own run, low priority). No console error beyond the recorder lines and the two 429s. Tests carried. |
| 10 Finished edges | yes | carried. |
| 11 Nothing left behind | yes | The two earlier must-fixes and twelve earlier Next items are each answered below. |
| 12 Measured | yes | carried from review 4 (note_added and spot_reported seen arriving). Not looked at again this round. |

## Earlier must-fix (repeat review only)
1. After five sent in a day the sheet still promised "Send to Medford" and the next screen said "We couldn't send this one" · fixed · I sent five (snow, crosswalk, bike note, sidewalk, walk signal). On the sixth the sheet's top line reads "we'll help you send it to the town", the line above the button gives the limit and says "you send this one", the button is "Save, then tell Medford", and the after screen reads "It's on our map. Now tell Medford. We send Medford up to 5 reports a day for each person, so here's their page for this one." (21, 22, 23). The bike note sheet does the same: "so you send this one; we'll open their page", "Add note, then tell Medford", then "Thanks. Your note is on the map. … so here's their page for this one." with the link to medfordma.org/for-residents/see (24, 25, 27). The reader: "I send. Matched."
2. On a phone the bike note sheet's side row was tangled, cut off and slid sideways · fixed · the street name, the question and the two choices are on three lines at 375 and 320; nothing is wider than the screen and nothing scrolls sideways (05 at 375; 10 on a path and 12 on Salem Street at 320; measured). At desktop the question and choices share one line and fit (17).

## Must fix (most important first)
None.

## Next (not blocking; the builder fixes each now)
1. The limit reads as a quota sprung on the person: "Whose rule, theirs or Medford's? 'For each person' is clumsy; I read it twice. 'so here's their page for this one' reads like a shrug." → Say whose it is and why in one clause: "So Medford's staff aren't flooded, we send five a day from each person. This one is yours to send; here's their page." (gate 7; 22, 23, 25, 27)
2. On a path the sheet says "This part of your route" and then asks "Which side of the street?". The reader: "sits there like a heading with nothing under it. I expected a street name." → On a path, name the path ("Mystic River Greenway") and drop the side question, or ask "Which side of the path?". (gate 7; 05, 10; carried in part from 8)
3. "We copy your words and the address when you open the page. Paste them into Medford's form." The reader: "Copy where? I don't know what's on my clipboard." → "When you open the page, your words and the address are copied. Press and hold in Medford's form and choose Paste." (gate 7; 23, 27)
4. "Our free app, Shift, also tells you when Medford fixes it." still reads as an advert to the reader. → Show it only to people who gave no email, and say what they get first: "Want to know when Medford fixes it? Our free app, Shift, tells you." (gate 7; 03, 19; carried from 7, reworded once)
5. "which takes this kind of report on its own page" read as machine talk. → "Medford takes parked cars only on its own form, so you send it there." (gate 7; 13, 16; carried from 9, reworded once)
6. "When two people report the same thing, we flag that stretch on our bike maps." The reader: "makes my note sound like it counts for half." → Lead with what their note does now: "People planning a bike route here will see it today. A second report like yours flags the stretch on our bike maps." (gate 7; 09, 27; carried from 10, reworded twice)
7. "It's on our map. Now tell Medford." The reader: "Bossy. I didn't come for your map." → "Saved. One more step: tell Medford." (gate 7; 23)
8. The pending screen ("Green Streets is sending it to Medford…") was not opened this round, so the reader's earlier question stands: "How do I find out whether it actually got there?" → Say where they will see it and make that true. (gate 7; carried from 1, not seen again)
9. "If it doesn't go through, we'll try again" is a promise nobody has seen kept. → On the first sandbox filing, cut one off and show the retry landing. (gate 8; carried from 2)
10. Still no link or number for the town's report after "Green Streets sent it to Medford." → On the first real or sandbox filing, screenshot the link on the sent screen and open it. (gate 3; 03, 09, 19; carried from 3)
11. "Our map is wrong here" in the list of street problems and two names for one job ("Report a spot" vs "Add a note"). → Test one name for both with the next reader. (gate 7; 21; carried from 11)
12. Two different bike notes from one pin being joined into one report: not seen again, because my second note was refused by the hourly limit. My four walking reports from one pin each went as their own report (rows). → Send two different bike notes from one pin and check the rows. (gate 8; carried from 12)
13. Everyone using filing_test shares one test member, and that member's 20 saves an hour were used up by the earlier rounds, so my fourth send was refused for 26 minutes ("That's a lot of reports in one hour. Please try again later."). A real person is unlikely to reach 20. → Give the dry run its own hourly allowance, or the next reviewer waits again. (gate 9; 15, 18)

## Site-wide (in site.md, not failed here)
Typed logo, favicon, missing /favicon.ico, footer Shift line, crowded header, footer type: all still open, nothing new added.

## Tasks
- Walker, signed out, phone 375: Report a spot → Snow or ice not cleared → Send to Medford → "Green Streets sent it to Medford." 3 taps; finished. (01, 02, 03)
- Walker, phone 375: Crosswalk faded → email → Send to Medford → "Green Streets sent it to Medford. We'll email you when Medford writes back or marks it done." Finished. (04)
- Bike rider, phone 375: Go somewhere → Davis Square → Add a note → Bike lane often blocked (the line above the button holds its promise until the pick is complete) → Snow or ice (the example changes to "the plow pushed snow into the lane") → Send to Medford → "Green Streets sent it to Medford." Finished. (05 to 09)
- Bike rider, phone 320: Malden Center → Add a note on Salem Street → parked car: "Medford takes this kind of report on its own page, so you send it there; we'll open it.", button "Add note, then tell Medford" (not saved). Then Trash bins → email → Send to Medford → refused by the hourly limit; the sheet kept the pick and the email. Not finished this hour; stumble. (12 to 15)
- Walker, desktop: Sidewalk blocked → A parked car or truck: top line, bottom line and button all say the person sends it (not saved). (16)
- Walker, desktop: Sidewalk broken or uneven → Send to Medford → refused by the hourly limit → pressed again after the hour → "Green Streets sent it to Medford." Finished on the second press. (18, 19)
- Walker, desktop: Walk signal broken → The button doesn't work → Send to Medford → sent (the fifth). (20)
- Walker, desktop, sixth of the day: Snow or ice → the sheet gives the limit and says "you send this one" → Save, then tell Medford → "It's on our map. Now tell Medford. … Open Medford's report page". Finished as the sheet described. (21, 22, 23)
- Bike rider, phone 375, after the limit: Add a note → Bike lane often blocked → Snow or ice → Add note, then tell Medford → "Thanks. Your note is on the map." with the reason and the town's page. Finished as the sheet described. (24 to 27)
- filing_test=pending, Spanish, Portuguese, Chinese: carried from earlier reviews; not reopened.
- Town staff (receiver): not opened; every row is a dry run.

## Blind readers
- Board: carried from the first review (ours ranked most trustworthy of three; references were the reviewer's picks).
- Walker and bike reader (fresh agent, shots 01, 02, 03, 16, 22, 23, 05, 13, 08, 09, 25, 27 only): "A map from some group called Green Streets Initiative where you flag a problem on a sidewalk or bike route. They pass it to the city, sometimes." Snow first time: "they send. Promise matched … Fine, easy." Parked car: "I send … Mild letdown." Snow later: "I send. Matched. Irritated: same report, same day, now it's my job." The limit: "I get it, roughly … Feels arbitrary and a bit annoying. Whose rule, theirs or Medford's? … Not confusing, just a quota I wasn't told about until I hit it." Email: "Yes, probably. 'Green Streets will email you only about this report' and 'Medford won't see your email' decided it." Side row: nothing tangled; "'The side I rode on' is clear if I already rode it." Trust less: "The header promise changing between 'for you' and 'help you'", "The daily cap", and the red "3 issues" badge, which is the dev server's own and not on the live site. Next step after the sixth: "Tap 'Open Medford's report page' once … half the time I'd just hit Done."

## Screenshots
docs/gate/shots/2026-12-13-spot-filing-7-01-spot-snow-picked.jpg
docs/gate/shots/2026-12-13-spot-filing-7-02-spot-email.jpg
docs/gate/shots/2026-12-13-spot-filing-7-03-spot-snow-sent.jpg
docs/gate/shots/2026-12-13-spot-filing-7-04-spot-crosswalk-sent-email.jpg
docs/gate/shots/2026-12-13-spot-filing-7-05-note-open-375-side-row.jpg
docs/gate/shots/2026-12-13-spot-filing-7-06-note-blocked-which-375.jpg
docs/gate/shots/2026-12-13-spot-filing-7-07-note-snow-picked-375.jpg
docs/gate/shots/2026-12-13-spot-filing-7-08-note-snow-email-375.jpg
docs/gate/shots/2026-12-13-spot-filing-7-09-note-snow-sent-375.jpg
docs/gate/shots/2026-12-13-spot-filing-7-10-note-open-320-path.jpg
docs/gate/shots/2026-12-13-spot-filing-7-11-note-off-route-320.jpg
docs/gate/shots/2026-12-13-spot-filing-7-12-note-open-320-salem-street.jpg
docs/gate/shots/2026-12-13-spot-filing-7-13-note-car-picked-320.jpg
docs/gate/shots/2026-12-13-spot-filing-7-14-note-bins-email-320.jpg
docs/gate/shots/2026-12-13-spot-filing-7-15-note-bins-too-many-in-an-hour-320.jpg
docs/gate/shots/2026-12-13-spot-filing-7-16-desktop-spot-car-picked.jpg
docs/gate/shots/2026-12-13-spot-filing-7-17-desktop-note-open.jpg
docs/gate/shots/2026-12-13-spot-filing-7-18-desktop-spot-too-many-in-an-hour.jpg
docs/gate/shots/2026-12-13-spot-filing-7-19-desktop-spot-sidewalk-sent-after-retry.jpg
docs/gate/shots/2026-12-13-spot-filing-7-20-desktop-spot-walk-signal-sent-fifth.jpg
docs/gate/shots/2026-12-13-spot-filing-7-21-desktop-spot-open-at-limit.jpg
docs/gate/shots/2026-12-13-spot-filing-7-22-desktop-spot-snow-sixth-sheet.jpg
docs/gate/shots/2026-12-13-spot-filing-7-23-desktop-spot-snow-sixth-after.jpg
docs/gate/shots/2026-12-13-spot-filing-7-24-note-open-at-limit-375.jpg
docs/gate/shots/2026-12-13-spot-filing-7-25-note-snow-at-limit-375.jpg
docs/gate/shots/2026-12-13-spot-filing-7-26-note-snow-at-limit-lower-375.jpg
docs/gate/shots/2026-12-13-spot-filing-7-27-note-snow-at-limit-after-375.jpg
