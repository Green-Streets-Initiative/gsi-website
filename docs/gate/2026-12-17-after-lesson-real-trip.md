# Gate: After-lesson page, "Ready for a real trip?" card · gsi-website · 2026-12-17
Verdict: PASS
Reviewed: localhost:3317/bike-lessons/after/<test token> at 375px phone and desktop. Did the task once on the test account (pressed button unticked, ticked, sent, reloaded). Narrow scope (one card); the machine was BUSY on the memory check, so no board, logo crops or favicon/share-image opens were run. Reused the running server and browser pane; started nothing; viewport reset to desktop.
Previous: none (first review)
| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | could be better | Logo/favicon are in site.md (open); page uses live site identity (art-08) |
| 2 Tasks done | yes | Unticked press shows "Check the box to agree to the basics" (art-04); ticked press sends (art-05); reload shows "You've asked for a neighbor" (art-06); Terms link /terms returns 200; bad token shows "This link has expired" |
| 3 Work done for them | yes | ZIP and times prefilled from the lesson ask, no typing (art-02) |
| 4 First screen | could be better | Thanks card then feedback box first; next step is below the fold on phone (art-01); fine for an email-only page |
| 5 Shape | yes | 3-step meter, short card, no overflow at 375 (scrollWidth 375); about 2.5 phone screens |
| 6 Looks made for this | not checked | Board not built: machine BUSY, scope one card; logo already in site.md |
| 7 Words | could be better | Reader: understood it, wary of "doesn't check" vs the promise, "From your lesson ask" unclear (notes) |
| 8 True | yes | Count (6) and email follow-up matched what the card says; reload state correct. Email arrival not observed |
| 9 It runs | yes | Only console errors are the known PostHog recorder ones |
| 10 Finished edges | not checked | Favicon /icon.svg 200; share image and 404 not opened for this page |
| 11 Nothing left behind | does not apply | No earlier record for this flow |
| 12 Measured | not checked | Events not looked at |
Measured type on the card (phone): labels 14px, body 15-17px, terms 15px, button 17px; text dark on white/cream, no contrast problem. No "riders", no "already move" copy.
## Must fix
none
## Notes
1. "From your lesson ask" reads oddly → "What you told us" (gate 7, art-02).
2. Reader wants to know who the neighbors are before pressing → one line under the button, e.g. "Neighbors are Shift members who offered to go with a newcomer" (gate 7, art-03).
3. "Thanks for telling us. You said: OK." echo is flat → "Thanks, Keith. Glad it went OK." only if quick (gate 7, art-01).
## Site-wide (in site.md, not failed here)
Logo, favicon, footer type, PostHog console error, 404, header crowding. No new items.
## Tasks
First-timer on phone from email link: see the card (1 scroll), press without box (error shown), tick box, press (2 clicks plus 1 tick), confirmation with count and "check your email" shown, reload keeps "You've asked for a neighbor". Finished. Stumble: none. No-ZIP fallback to /together/start not tested (no such test lesson). Email within 5 minutes not checked.
## Blind readers
Gate 7 reader (haiku, text only, nervous first-timer): got what it is and that it leads to a trip with a neighbor; would look at group rides first; "doesn't check or supervise" next to a promise of a neighbor lowered trust (legal sentence left as instructed); "Progress bar" felt game-like. Board ranking and logo test not run.
## Screenshots
docs/gate/shots/2026-12-17-art-01-phone-top.jpg, art-02-phone-card, art-03-phone-button, art-04-phone-unticked-error, art-05-phone-sent, art-06-phone-reloaded, art-07-desktop-card, art-08-desktop-top
