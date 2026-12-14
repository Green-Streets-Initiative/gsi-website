# Gate: Report a spot sheet + bike note sheet, email field and sent screen (town filing, Shift 01988) · gsi-website · 2026-12-13 (fifth review)
Verdict: FAIL
Reviewed: The dev server already running at http://localhost:3000 (pid 8684, this worktree). I started and stopped no server; mem-check said OK. One tab of my own in the built-in browser, viewport reset and tab closed at the end. Phone 375x812 and desktop 1280x800: /nearby?lat=42.41849&lng=-71.10622&spot=1&filing_test=1&notes=1 and the same with filing_test=pending → Report a spot; and Go somewhere → "Davis Square" → Add a note. This copy's work is on screen: a parked car now shows "Send" / "Add note" instead of "Send to Medford", the email hint ends "Medford won't see your email.", and filing_test=pending shows "Green Streets is sending it to Medford." The product changed while I reviewed: HEAD was 47f677bc at the start and 73efb8a6 ("Which side?" on the bike note sheet) at the end; "Which side?" was on screen in every bike note shot. Sends, all dry runs the builder can delete, with keith+demo@gogreenstreets.org or no email, 23:59 to 00:07 UTC: spot reports dbd644d8 (parked car), 248b4cee and 4e3e839c (crosswalk), 4e96a8f2 and 2fc7ff0f (snow or ice), one sidewalk broken; bike notes ba61fd33 (bins), 7b93e0a8 (snow). Console: only the PostHog "could not load recorder" lines (the pane blocks outside scripts) and one 502, the refused parked-car bike note below.
Previous: docs/gate/2026-12-13-spot-filing-4.md (fourth review, FAIL, 1 must-fix, 8 next)

| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | yes | carried. Logo and favicon are in site.md. |
| 2 Tasks get done | no | The bike rider's parked-car note cannot be sent on this server: "Notes aren't open on this page yet, so this one wasn't sent." and Send goes grey (16). Its after-send screen was not opened by anyone this round. The other tasks finished (09, 12, 20, 23, 27). |
| 3 We did the work | yes | Parked car on the walking sheet is now a stated hand-off with the town's page linked and the words copied (03, 06); the picks that file are sent for the person (09, 20, 27). |
| 4 First screen | yes | carried. |
| 5 Shape | yes | carried. Measured again on the new screens: titles 17px, body 15 and 16px, hints 14px, ink #191A2E and #4A4D68 on white (07, 10, 12). |
| 6 Looks made for it | yes | carried (board 30, blur 31 from the first review). Words and one button label changed, no layout. |
| 7 Words | yes | New blind reader would type the email because of "Green Streets will email you only about this report … Medford won't see your email." Lost words go under Next. |
| 8 True | no | "Snow or ice not cleared": the sheet says "Next: we'll send it to Medford for you." and the button says "Send to Medford" (28, 24); both times the next screen said "We couldn't send this one to Medford for you" (10, 25). And the line under the title still says "we'll send it to the town for you" / "We'll send street problems to Medford for you" on picks where the line above the button says the person does it (03, 15). |
| 9 It runs | yes | Typecheck clean at 73efb8a6: exit 0 (docs/gate/2026-12-13-spot-filing-5-tsc-reviewer.txt, my own run, low priority). No console error during the tasks beyond the recorder lines and the 502 named above. Bad email caught before Send on both sheets, hint still in view (11, 18); Send shows "Sending…" or a spinner (08, 19). Tests carried. |
| 10 Finished edges | yes | carried. |
| 11 Nothing left behind | yes | The earlier must-fix and the eight earlier Next items are each answered below. |
| 12 Measured | yes | carried from review 4 (note_added and spot_reported seen arriving with has_email and filed). Not looked at again this round. |

## Earlier must-fix (repeat review only)
1. A parked car or truck was promised "Send to Medford" three times and then handed back · not fixed, in three parts:
   - Parked car, walking sheet · fixed · the button says "Send", the line above it says "Next: send it to Medford. We'll open their report page with your words copied.", no email is asked, and the next screen says "Saved. Now tell Medford." (02, 03, 05, 06)
   - Parked car, bike note sheet · the promise above the button is gone ("Add note", "Then you can send it to the town", 15), but the note is refused on this server and its after-send screen could not be opened (16) · not checked
   - "If a filing is tried and fails, say so" · fixed · "We couldn't send this one to Medford for you, so here's their report page." (10, 25)
   - "Stop promising for a pick that will not be filed" · not fixed for "Snow or ice not cleared" on the walking sheet (28 → 10, 24 → 25), and the line under the title still promises on every pick (03, 15)

## Must fix (most important first)
1. A person who reports "Snow or ice not cleared" on the walking sheet reads "Next: we'll send it to Medford for you.", presses "Send to Medford", and gets "Saved. Now tell Medford. We couldn't send this one to Medford for you". It happened both times I sent it (phone 00:01 UTC, desktop 00:05 UTC), while crosswalk faded and sidewalk broken sent from the same pin went through. The saved rows for both snow reports show no filing was tried (no request, no error). The reader: "you promised twice, now I do it myself … No reason why." → Either file snow or ice like the others, or take it off the list of picks that say "Send to Medford" (the dev list /api/dev/file-kinds still names snow_ice). Then send it twice and show both screens. (gate 8; 28, 10, 24, 25)
2. On a pick the person must send themselves, the line under the title still says the opposite. Walking sheet, parked car: top "Tell us where, and we'll send it to the town for you.", bottom "Next: send it to Medford. We'll open their report page with your words copied.", button "Send". Bike note, parked car: top "We'll send street problems to Medford for you.", bottom "Then you can send it to the town.", button "Add note". The reader: "Those disagree … The top says them, the bottom says me. I'd guess me, but not confidently", and of the button: "just says 'Send', which sounds like it sends." → When the pick won't be filed, change the top line with it (or make the top line true for every pick, e.g. "Tell us where. We send most problems to the town for you."), write the bottom line with "you" in it ("Next: you send it to Medford. We'll open their page with your words copied."), and name the button for what it does ("Save and open Medford's page"). (gate 8; 03, 15)
3. A bike rider who picks "A parked car or truck" and presses "Add note" on this server reads "Notes aren't open on this page yet, so this one wasn't sent." and the button goes grey; picking another choice does not bring it back. The screen shown after a note that isn't filed ("Your note is on the map", the town's page button) was not seen by any reviewer this round. → Under ?filing_test send every bike note as the test member, not only the picks that file, then screenshot that screen at phone and desktop. (gate 2; 16)

## Next (not blocking; the builder fixes each now)
1. After "Green Streets is sending it to Medford. It can take a few minutes to reach the town." the reader was "left wondering if it ever got there; it only promises an email 'when Medford writes back', not when it arrives." With no email given the screen offers nothing to check later. → Say what happens if it doesn't arrive ("If it doesn't go through, we'll email you" when there is an email), or show it as sent on the map pin once it has gone. (gate 7; 12, 23)
2. Still no link or number for the town's report after "Green Streets sent it to Medford." (dry run returns none). → On the first real or sandbox filing, screenshot the link on the sent screen and open it. (gate 3; 09, 27; carried)
3. "Saved. Now tell Medford." The reader twice: "Saved where?" → "It's on our map. Now tell Medford." (gate 7; 06, 10)
4. "Your words and the spot are copied. Paste them in." The reader: "Paste the spot? How?" It is also shown before the button is pressed. → "We copy your words and the address when you open the page. Paste them into Medford's form." (gate 7; 06)
5. "When two people say the same thing, we rate that stretch lower for biking in that direction." The reader: "Machine talk. Rate what, for whom?" → "When two people report the same thing, our bike routes steer around that stretch." (gate 7; 20, 23)
6. "Your photo goes to Medford too, where anyone can see the report" sits right above the email field; the reader: "is my whole report public? Is my email really not in it?" (The dry-run request I read carries no email and asks the town to hide the reporter, so the hint is true.) → Move the reassurance next to the worry: "Medford's site shows reports to everyone. Your email is never in it." (gate 7; 07, 17)
7. "This stretch" / "Which side?" / "My side": the reader asked "Side of what?" The note card on the route list still says "heading southeast". → "Which side of the street?" with "The side I rode on" / "Both sides"; on the card use the next cross street. (gate 7; 13, 21; carried in part)
8. "Our map is wrong here" in the list of street problems ("Not my problem, why is it in my list?") and two names for one job ("Report a spot" vs "Add a note"). → Test one name for both with the next reader. (gate 7; 01, 13; carried)
9. On the walking sheet, "Sidewalk blocked" shows the hand-off line before the person has said what blocks it, and the first screen says "Next: we'll send it to Medford for you." before anything is picked. → Hold the "Next:" line until the pick is complete. (gate 8; 01, 02)

## Site-wide (in site.md, not failed here)
Typed logo, favicon, missing /favicon.ico, footer Shift line, crowded header, footer type: all still open, nothing new added.

## Tasks
- Walker, signed out, phone: Report a spot → Sidewalk blocked → A parked car or truck → Send → "Sending…" → "Saved. Now tell Medford. … Open Medford's report page" (opens medfordma.org/for-residents/see in a new tab). 4 taps; finished as the hand-off the sheet described. Focus lands on the message. (01 to 06)
- Walker, phone: Crosswalk faded → email → Send to Medford → "Sending…" for about 8 s → "Green Streets sent it to Medford. We'll email you when Medford writes back or marks it done." Finished. (07, 08, 09)
- Walker, phone, filing_test=pending: Snow or ice not cleared → Send to Medford → "We couldn't send this one to Medford for you". Not sent as promised. (28, 10)
- Walker, phone, filing_test=pending: Crosswalk faded → half an email ("Check your email, or leave it blank.", hint still in view) → full email → Send to Medford → "Green Streets is sending it to Medford. It can take a few minutes to reach the town." Finished. (11, 12)
- Walker, desktop: Snow or ice not cleared → Send to Medford → "We couldn't send this one". Not sent as promised, second time. (24, 25)
- Walker, desktop: Sidewalk broken or uneven → email → Send to Medford → "Green Streets sent it to Medford." Finished. (26, 27)
- Bike rider, signed out, phone: Go somewhere → Davis Square → Add a note → Bike lane often blocked → A parked car or truck → Add note → "Notes aren't open on this page yet, so this one wasn't sent." Not finished. (13 to 16)
- Bike rider, phone: same path, Trash bins or other things → half an email (error, hint in view) → full email → Send to Medford → spinner → "Green Streets sent it to Medford." Finished. (17 to 20)
- Bike rider, desktop, filing_test=pending: Snow or ice → email → Send to Medford → "Green Streets is sending it to Medford." Finished. (21, 22, 23)
- Spanish, Portuguese, Chinese: carried from reviews 1 to 3; not reopened.
- Town staff (receiver): not opened; every row is a dry run.

## Blind readers
- Board: carried from the first review (ours ranked most trustworthy of three; references were the reviewer's picks).
- Walker and bike reader (fresh agent, shots 01, 28, 10, 02, 03, 06, 07, 09, 12, 13, 15, 17, 20 only): "You tell them about a sidewalk or bike lane problem and they pass it to the city." Ice: "Did not match. Annoyed: you promised twice, now I do it myself … At least it admitted it." Parked car: "Matched, mostly. But the button just says 'Send', which sounds like it sends." Crosswalk and bins: "Matched, good." Who tells the town: "muddled … The top says them, the bottom says me." Email: "Probably yes … That's clear and it's optional." Trust less: "A's broken promise with no reason", "Top line promising 'for you' on screens where I end up doing it", "where anyone can see the report", "Not knowing who Green Streets is."

## Screenshots
docs/gate/shots/2026-12-13-spot-filing-5-01-spot-open.jpg
docs/gate/shots/2026-12-13-spot-filing-5-02-spot-blocked-which.jpg
docs/gate/shots/2026-12-13-spot-filing-5-03-spot-car-picked.jpg
docs/gate/shots/2026-12-13-spot-filing-5-04-spot-car-lower.jpg
docs/gate/shots/2026-12-13-spot-filing-5-05-spot-car-sending.jpg
docs/gate/shots/2026-12-13-spot-filing-5-06-spot-car-handoff.jpg
docs/gate/shots/2026-12-13-spot-filing-5-07-spot-email.jpg
docs/gate/shots/2026-12-13-spot-filing-5-08-spot-sending.jpg
docs/gate/shots/2026-12-13-spot-filing-5-09-spot-sent.jpg
docs/gate/shots/2026-12-13-spot-filing-5-10-spot-pending-switch-couldnt-send.jpg
docs/gate/shots/2026-12-13-spot-filing-5-11-spot-email-error.jpg
docs/gate/shots/2026-12-13-spot-filing-5-12-spot-pending.jpg
docs/gate/shots/2026-12-13-spot-filing-5-13-note-open.jpg
docs/gate/shots/2026-12-13-spot-filing-5-14-note-blocked-which.jpg
docs/gate/shots/2026-12-13-spot-filing-5-15-note-car-picked.jpg
docs/gate/shots/2026-12-13-spot-filing-5-16-note-car-not-sent-notes-off.jpg
docs/gate/shots/2026-12-13-spot-filing-5-17-note-email.jpg
docs/gate/shots/2026-12-13-spot-filing-5-18-note-email-error.jpg
docs/gate/shots/2026-12-13-spot-filing-5-19-note-sending.jpg
docs/gate/shots/2026-12-13-spot-filing-5-20-note-sent.jpg
docs/gate/shots/2026-12-13-spot-filing-5-21-desktop-note-open.jpg
docs/gate/shots/2026-12-13-spot-filing-5-22-desktop-note-email.jpg
docs/gate/shots/2026-12-13-spot-filing-5-23-desktop-note-pending.jpg
docs/gate/shots/2026-12-13-spot-filing-5-24-desktop-spot-snow-promise.jpg
docs/gate/shots/2026-12-13-spot-filing-5-25-desktop-spot-snow-couldnt-send.jpg
docs/gate/shots/2026-12-13-spot-filing-5-26-desktop-spot-email.jpg
docs/gate/shots/2026-12-13-spot-filing-5-27-desktop-spot-sent.jpg
docs/gate/shots/2026-12-13-spot-filing-5-28-spot-snow-promise-phone.jpg
