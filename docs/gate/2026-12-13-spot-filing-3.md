# Gate: Report a spot sheet + bike note sheet, email field and sent screen (town filing, Shift 01988) · gsi-website · 2026-12-13 (third review)
Verdict: FAIL
Reviewed: The dev server already running at http://localhost:3000 (pid 8684, cwd this worktree, HEAD dbc7ce7e). I started and stopped no server. mem-check said BUSY at the start and OK later; when it said OK and no other typecheck was running I ran one typecheck at low priority. I opened one tab of my own in the built-in browser, reset its viewport and closed it. Phone 375x812 and desktop 1280x800: /nearby?lat=42.41849&lng=-71.10622&filing_test=1&spot=1 → Report a spot (EN; ES to the Send button). Bike note: …&filing_test=1&notes=1 → Go somewhere → "Davis Square" → Add a note. Two spot reports sent with keith+demo@gogreenstreets.org, both dry runs: route_feedback e12633e4 (23:34:57 UTC, phone) and 87da467a (23:37:58 UTC, desktop, combined into the first). One bike note send tried at 23:36:30 UTC; the server refused it. The builder can delete both rows. This copy's work is on screen: the spot sheet's button reads "Send to Medford" and the sent screen reads "Green Streets sent it to Medford." Console: only the PostHog "could not load recorder" lines (the pane blocks outside scripts) and the one 502 below.
Previous: docs/gate/2026-12-13-spot-filing.md (second review, FAIL, 2 must-fix, 5 next)

| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | yes | carried. Logo and favicon are in site.md. |
| 2 Tasks get done | no | Spot report: finished on phone (01–05) and desktop (12–14). Bike note: filled in, pressed "Send to Medford", got "That didn't send. Please try again in a minute." (11). /api/notes/add answered 502 with {"error":"notes_off"}. The bike note's sent screen could not be reached. |
| 3 We did the work | yes | carried. The filing is done for the person; a second report on the same spot is joined to the first (14). The town's report link is still unseen (dry run returns none; see Next). |
| 4 First screen | yes | carried. "Report a spot" is on the first screen at desktop (12) and phone. |
| 5 Shape | yes | Measured: labels and the line above Send 15px, input 16px, hints 14px, error 15px, sent title 17px, sent body 15px; ink #191A2E and #4A4D68 on white. |
| 6 Looks made for it | yes | carried (board 30, blur 31 from the first review). This round changed words only. |
| 7 Words | yes | New blind reader: "Green Streets sends my report to 'Medford'", would leave an email "probably yes, reluctantly", "Nothing sounded like an advert. It reads plain". Doubts go under Next. |
| 8 True | yes | Both sheets say the same about email and photo (02 vs 08; the reader: "same words exactly"). Header, line above Send, button and sent screen agree (01, 02, 05). The rows are dry runs, so "sent it to Medford" is true only once a town is switched on; the filing version is not public today. |
| 9 It runs | yes | Typecheck clean: exit 0, no errors (docs/gate/2026-12-13-spot-filing-3-tsc.txt, my own run). Bad email is caught before Send on both sheets, focus returns to the field (03, 09). Send shows "Sending…" / a spinner (04, 10). Tests carried. |
| 10 Finished edges | yes | carried. /nearby/opengraph-image loads (17). |
| 11 Nothing left behind | yes | Earlier must-fixes answered below; the open one is listed again. |
| 12 Measured | no | I saw spot_reported arrive in PostHog (project 436603): 2026-12-13T23:34:58.688Z, has_email True, filed "filed", kind walk_signal, host localhost:3000. note_added with has_email and filed has not arrived from anyone: the last note_added is 12 Dec, before the properties existed, and a note cannot be sent (gate 2). The product is live. |

## Earlier must-fix (repeat review only)
1. Typecheck not run, no output kept · fixed · I ran it myself: exit 0, no errors, kept at docs/gate/2026-12-13-spot-filing-3-tsc.txt
2. Watch spot_reported and note_added arrive with has_email and filed · half fixed · spot_reported seen arriving from my own send (23:34:58 UTC, has_email True, filed "filed"). note_added not seen: the note send is refused (11)

## Must fix (most important first)
1. A person who fills in the bike note and presses "Send to Medford" gets "That didn't send. Please try again in a minute." Trying again will never work: the server refuses every note from a signed-out visitor because the route_notes switch is off ("notes_off"), while ?notes=1 still shows the sheet and its Send button. The bike note's sent screen has therefore never been seen by a reviewer. → Give the gate a way to finish a note send on this server (for example, let filing_test also pass the notes switch in development, as a dry run), then show the sent screen. And when the answer is notes_off, don't show "try again in a minute": say notes aren't open yet, or hide Send. (gate 2, 11)
2. note_added has not been seen arriving with has_email and filed. → After fix 1, send one test note with an email and check the event in PostHog; note the time in the record. (gate 12, earlier must-fix 2)

## Next (not blocking; the builder fixes each now)
1. After Send there is still no link or number for the town's report (dry run returns none). The reader: "a link or reference number for the report so I can see it or chase the city … 'Sent it to Medford' with no proof is a bit thin." → On the first real or sandbox filing, screenshot the link on the sent screen and open it. (gate 3, 05; carried from review 2)
2. The reader hesitated on the email: "nothing says they won't put me on a mailing list", and asked whether Medford also gets the address. → Add a few words to the hint, e.g. "Green Streets will email you when Medford writes back or fixes it. Only about this report." (gate 7, 02)
3. "closes it" read as "office-speak; I'd say 'fixes it'". → "writes back or fixes it" on the hint and the sent screen. (gate 7, 02, 05)
4. "on its public report" lost the reader: "whose report, public where?" → Say where, e.g. "Your photo goes on Medford's public 311 page too." (gate 7, 02, 08)
5. "This map is wrong" still sits with the street problems and confused the reader; "Report a spot" read as "a spot of what?". → Try "Our map is wrong here"; test "Report a problem" with the next reader. (gate 7, 01; carried)
6. The bike note never says it goes to the town until the line above Send; the reader was "surprised" a "note" about a parked truck goes to the city. → When the pick is one the town takes, say so beside the pick or in the subtitle. (gate 7, 07, 08)
7. Straight apostrophes where the rest uses ’: "We'll email you…" on the sent screen (05, 14) and "Next: we'll send it…" on the bike note (08). → Use ’. (gate 7)
8. After Send, keyboard focus drops to the page body, not the sent message or Done. → Move focus to the sent title. (gate 9, 14)
9. While the email error shows, the hint under it is cut by the Send bar until the person scrolls. → Scroll the field and hint into view with the error. (gate 5, 03, 09)
10. The share image still ends "Green Streets Initiative · gogreenstreets.org". → The name alone or the address alone. (gate 6, 17; carried)

## Site-wide (in site.md, not failed here)
Typed logo, favicon, missing /favicon.ico, footer Shift line, crowded header, footer type: all still open, nothing new added.

## Tasks
- Walker, signed out (car-light-regular), phone: map → Report a spot → Walk signal broken or too short → The walk light never comes on → email → Send to Medford → "Green Streets sent it to Medford. We'll email you when Medford writes back or closes it." → Done. 5 taps plus typing; finished. A half-typed email got "Check your email, or leave it blank." and focus went back to the field.
- Walker, desktop 1280x800: same path with "Not enough time to cross"; finished. The sent screen added "Medford already has a report about this spot. We added yours to it." (14).
- Walker in Spanish, phone: sheet, hint, line above Send and "Enviar a Medford" all translated, nothing cut (16). Not sent.
- Bike rider (bike note), phone: Go somewhere → Davis Square → Add a note → Bike lane often blocked → A parked car or truck → email → Send to Medford. Not finished: "That didn't send. Please try again in a minute." (11). Bad-email check works (09). Desktop: opened and filled to the email field (15), not sent.
- Town staff (receiver): not opened; both rows are dry runs.

## Blind readers
- Board: carried from the first review (ours ranked most trustworthy of three; references were the reviewer's picks).
- Walker reader (fresh agent, shots 01, 02, 05, 08 only): "A form to report a street problem for people on foot … Green Streets Initiative passes it on to the city." Would leave an email "probably yes, reluctantly". Wanted "a link or reference number". Lost on "Report a spot", "on its public report", "closes it", "This map is wrong". "Nothing sounded like an advert." Trust: "no word on who Green Streets is", and the same promise "said three times on one screen … feels like over-reassurance". Screens 2 and 4: "same words exactly about photo and email".

## Screenshots
docs/gate/shots/2026-12-13-spot-filing-3-01-phone-open.jpg
docs/gate/shots/2026-12-13-spot-filing-3-02-phone-email.jpg
docs/gate/shots/2026-12-13-spot-filing-3-03-phone-email-error.jpg
docs/gate/shots/2026-12-13-spot-filing-3-04-phone-sending.jpg
docs/gate/shots/2026-12-13-spot-filing-3-05-phone-sent.jpg
docs/gate/shots/2026-12-13-spot-filing-3-06-note-open.jpg
docs/gate/shots/2026-12-13-spot-filing-3-07-note-picked.jpg
docs/gate/shots/2026-12-13-spot-filing-3-08-note-email.jpg
docs/gate/shots/2026-12-13-spot-filing-3-09-note-email-error.jpg
docs/gate/shots/2026-12-13-spot-filing-3-10-note-sending.jpg
docs/gate/shots/2026-12-13-spot-filing-3-11-note-send-failed.jpg
docs/gate/shots/2026-12-13-spot-filing-3-12-desktop-first-screen.jpg
docs/gate/shots/2026-12-13-spot-filing-3-13-desktop-email.jpg
docs/gate/shots/2026-12-13-spot-filing-3-14-desktop-sent-combined.jpg
docs/gate/shots/2026-12-13-spot-filing-3-15-desktop-note-email.jpg
docs/gate/shots/2026-12-13-spot-filing-3-16-es-email.jpg
docs/gate/shots/2026-12-13-spot-filing-3-17-nearby-share-image.png
