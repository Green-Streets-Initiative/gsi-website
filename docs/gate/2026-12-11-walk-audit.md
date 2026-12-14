# Gate: Walk audit (walker flow, organizer results, /walk-audits) · gsi-website · 2026-12-11
Verdict: FAIL
Reviewed: The dev server already running at http://localhost:3000 (production database), in the built-in browser pane at 375x812 and 1280x800. mem-check said BUSY at the start and at the end (swapping 28 to 239 MB/s), so I started no server, no simulator and no typecheck. As a first-time walker (storage cleared) I opened /walk-audit/926979…38d0, pressed Join, pressed I agree empty, signed as "Gate Tester" with a child, double-pressed I agree, went through the three guide cards, reloaded mid-way, answered 3 questions at stop 1 and saved, saved one photo-less observation, and sent a wrap-up. As the organizer I opened /walk-audit/results/7a1f…3c68 at both widths and pressed three of the four download buttons (contents captured in the page, no file saved). I opened /walk-audits at both widths, two dead walk links, a wrong address and /get-involved. I did not send the host form (told not to; it emails Keith), so its sent and error states are not checked. The red "3 Issues" pill in some screenshots is the dev server's own overlay (three PostHog recorder messages caused by the browser pane), not the product.
Previous: none (first review)

| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | no | The identity in use counts and the logo is in site.md, but `docs/os/bar-refs.md` is missing from this copy of the repo (it exists in the main checkout), so `gate.py check` prints "outside references (bar_refs): NO". |
| 2 The tasks get done | no | Walker flow finished end to end (shots 01 to 16). On /walk-audits a volunteer cannot join a walk (only a host form, shot 30), no page on the site links to /walk-audits, the listed-walks state and the host form's sent state were not seen. |
| 3 We did the work for them | no | Name is carried from the waiver to the wrap-up (shot 15). But the meeting point is only a label on the map: no directions link, no calendar entry, no end point (shot 01). |
| 4 First screen | no | Walker first screen answers when, where, how long, one button (shots 01, 02). /walk-audits' headline invites you to walk, and the only action is to host (shots 30, 31). |
| 5 Shape | no | Note boxes and inputs on the walk screens are 14px; unselected choice chips are 14px grey at 4.8:1 (house floor 5.5:1) and read as disabled (shots 13, 15). Results page is mostly 13 to 14px and runs 5.5 phone screens with no menu that stays in reach (shot 25). |
| 6 Looks made for this product | no | Board: ours ranked 3rd of 4 at desktop and on the phone, never named cheapest. /walk-audits blurred is the shared skeleton: headline, grey form card, one blue button, one photo (shot 55-blur-30); the photo is Boston Common, not a walk audit. Results page has dot-separated caption strips (shots 20, 23). |
| 7 Words | no | Reader could say what the walk is, but not where exactly, whether they are registered, or what the host form sets off. "WHAT THE WALK FOUND" sits above the results headline (shot 20). |
| 8 True | no | Waiver: "My name stays off those reports." The results page and the data download put walkers' names beside their notes (shots 21, 23; CSV column "who"). /walk-audits' description says "Join a walk audit near you" with none to join. First screen says 56 min, walk screen says "about 55 minutes" (shots 01, 10). |
| 9 It runs | no | No product console error seen; empty-name and no-choice errors show; a reload keeps the waiver. Typecheck not checked: another session's typecheck was running and the machine was swapping. The photo sheet's error stays on after you pick an answer (shot 14). |
| 10 Finished edges | no | The walk link, results link and /walk-audits all share as "Green Streets Initiative" with the home address and no picture; the walk's tab title is the site's generic one. Dead links get a 404 with a way home (shot 40). Map shows blank green with pins for 8 to 16 seconds with no loading motion (shot 02b; machine was loaded). |
| 11 Nothing real left behind | yes | No earlier record for this flow; nothing about walk audits open in docs/os/build-plan.md. |
| 12 Measured | no | Product is live. No walk-audit entry in the measurement plan, and I saw no event for joining, signing, or asking to host (only page views). |

## Must fix (most important first)
1. A volunteer sent to /walk-audits to join a walk can't: the headline says "Walk a street with neighbors", the only thing on the page is "Host a walk audit on your street". Reader: "I signed up to help, not to run an event and recruit my neighbors… probably leave." → With no walk listed, say so and give a way to hear about the next one, or make the page honestly about hosting; list a test walk so the join path can be checked. (gates 2, 4, 8; shots 30, 31)
2. Nobody can find /walk-audits: no link from Get Involved, the menu or the footer; it is only in the sitemap. → Link it where volunteers land. (gate 2)
3. The waiver promises "My name stays off those reports", then the organizer's results page and "Download the data (CSV)" show each walker's name beside their notes and photos. → A names-off view and download for sharing with the city, or change what the waiver promises (Keith approved the wording, so this is his call). (gate 8; shots 21, 23)
4. After "I agree", nine days before the walk, the walker lands in "You'll stop at 3 places… Start walking". Nothing says "you're in, see you Sunday Dec 20, 10 AM at Union Square plaza", no calendar entry, and we took no email or phone, so a cancellation can't reach them. Reader: "Am I registered? … You never took my email or phone number." → A confirmation screen before the day (date, place, add to calendar, optional contact); the walk tool on the day. (gates 2, 3; shots 06, 07)
5. The first screen doesn't say where to stand or how to get there: "Meet here: Union Square plaza" is a label on the map, with no directions link, no end point, nothing on what to bring or bad weather. "56 min / about" reads backwards and the next screen says 55. → Directions link, where it ends, "about 55 min" the same everywhere. (gates 3, 8; shots 01, 10)
6. /walk-audits looks like a form template and shows nothing of a walk audit: grey form box, blue button, a photo of a crowd on Boston Common. Blind reader: "a tidy SaaS template with no brand"; reader: "looks like a stock photo". The form doesn't say what happens after Send, who replies or how much work hosting is. → Show the thing (a phone with a stop's questions, a real results map), and one line on what happens next. (gates 6, 7; shots 30, 55-blur-30)
7. Texting the walk link shows "Green Streets Initiative" with no picture and the home page address; the browser tab says the same. → Title, address and share picture for the walk (its name, date, map) and for /walk-audits. (gate 10)
8. Small and faint text: note boxes and name fields on the walk screens are 14px (iPhones zoom the page on focus under 16px); unselected chips ("Crossing", "Great", "Poor") are 14px grey and look switched off; the results page is mostly 13 to 14px with 11px pin numbers. → 16px inputs, navy chip text, 15px body on results. (gate 5; shots 13, 15, 20)
9. Results page: "WHAT THE WALK FOUND" in capitals above the headline; dot-separated strips ("Somerville Ave from Union Sq to Porter · Somerville · GSI (test)", "Crossings · severity 4/5 · Walker Two"); "2 signed the waiver / 2 signed for a child" reads as four people; on a phone it is 5.5 screens with jump chips that scroll away. → Drop the eyebrow, lay facts out as labelled chips, "2 adults, 2 children", keep the jump chips in reach. (gates 5, 6, 7; shots 20, 23, 25)
10. Walk guide card 1 on a phone: the map credit wraps to two lines and covers stop 3 and the end of the route. (gate 6; shot 07)
11. Photo sheet: "Is this a problem, or something that works well? One tap." stays on screen after you tap Works well. (gate 9; shot 14)
12. Words: "quick questions… (about 5 minutes)" is 29 yes/no questions per stop; "Together the group flagged 4 spots today" counts spots from other days and ones that work well; "verdicts"; dashes used as punctuation ("That's a wrap — thank you!", "A photo makes it fixable — but you can skip it", "Where — tap the map if the pin is off"). (gates 7, 8; shots 11, 13, 16)
13. The map sits blank green with pins for 8 to 16 seconds with nothing moving (seen on a loaded machine). → A loading state shaped like the map. (gate 10; shot 02b)
14. Not checked, so not passed: the host form's sent and error states (reviewer told not to send), the listed-walks state of /walk-audits (none listed), and typecheck (machine busy, another typecheck running). → Builder attaches a clean typecheck and gives the reviewer a safe way to see both states. (gates 2, 9)
15. Nothing records joins, signed waivers or host requests, and walk audits are not in the measurement plan. (gate 12)
16. Paperwork: `docs/os/bar-refs.md` is not in this copy of the repo, so the check reports no references. → Commit it. (gate 1)

## Next (not blocking; the builder puts each on the build plan with a day)
None listed: first review, so every finding is above.

## Site-wide (in site.md, not failed here)
- Logo is the name typed in a font (blind reader again: "Neither looks studio-drawn"; at 16px "a thin illegible smear"). Already in site.md, open.
- Favicon, /favicon.ico, shared header and footer type and wording. Already in site.md, open. Reader repeated "new ways to move better" as ad talk.

## Tasks
- Walker (event-goer), first time, phone: open link, see when and where · 0 clicks · finished · no directions, no exact spot.
- Walker: join and sign · 2 clicks plus name · finished · empty press shows "Type your full name first."; double press saved once ("Saving…"); no "you're in".
- Walker with a child: 3 clicks plus two names · finished.
- Walker: read the guide and start · 3 clicks · finished · reload returns to guide card 1 with the waiver kept; stop 3 hidden under the map credit.
- Walker: answer a stop · Start, taps, Save my answers · finished · saved state and group prompts shown.
- Walker: add a photo observation · 4 clicks · finished without a photo (no camera in the pane; photo upload itself not checked) · stale error.
- Walker: wrap up · 6 clicks · finished · name prefilled.
- Organizer (ride-organizer, town-staff): read what the walk found · 0 clicks · finished · names shown beside notes.
- Organizer: see who signed · 0 clicks · finished · "Gate Tester and Test Child, Dec 11, 12:50 PM" appeared.
- Organizer: download data, waiver list, every answer · 1 click each · finished (contents read in the page).
- Organizer: Copy walking link · not pressed.
- New volunteer: find /walk-audits from the site · not finished (no link).
- New volunteer: join a walk from /walk-audits · not finished (nothing to join; listed state not seen).
- New volunteer / organizer: ask to host · not checked (form not sent).
- Anyone with a dead link: 404 with "Go to the home page" · finished.
- Left on the TEST audit: one waiver (Gate Tester and Test Child), stop 1 answers, one observation "Gate test: wide sidewalk here", one wrap-up.

## Blind readers
Board (Keith's references: Project Yellow Light, Filmsupply Edit Fest, Sony Future Filmmaker Awards; labels removed). Desktop, /walk-audits: Sony, Edit Fest, ours, Yellow Light. "clean and legible, the only one with a clear task on screen. But a tiny text-only name, default-looking form in a grey box, generic blue button and a Wikimedia stock-ish photo make it read as a tidy SaaS template with no brand." Phone, walk first screen: Sony, Edit Fest, ours, Yellow Light. "the most useful screen of the four… it looks like an app utility screen from nobody in particular… 'Led by Keith' in small grey text read as small and unfinished."
Logo: both "typed in a font… With no symbol, neither carries any recognition at small size."
Reader, walk link: "a free group walk along Somerville Ave on Sunday Dec 20 at 10 AM." "'Walk audit' means nothing to me; 'audit' sounds like taxes." "'Union Square plaza' is big. Which corner? How do I spot Keith?" "'Join' drops me straight into a legal waiver with no 'you're in' first." Waiver: "I'd sign. It's short and in plain English"; paused at photos of faces and house numbers going to the city.
Reader, /walk-audits: "the only thing I can do is 'Host a walk audit on your street.'" "Nothing says what follows. Who replies, and when?" "'Street or school': why school?" "reads as 'you do the hard part.'" Missing: "an option to just show up to someone else's walk", "an example of what the city actually fixed".

## Screenshots
All in docs/gate/shots/, prefix `2026-12-11-walk-audit-`:
01-first-phone, 01b-first-phone-bottom (the full length of the first screen, 844px), 02-first-desk, 02b-first-desk-map-blank-8s, 03-waiver-phone-top, 04-waiver-phone-form-empty-error, 05-waiver-child, 06-waiver-saving, 07-guide-1, 08-guide-2, 09-guide-3, 10-walk, 11-stop, 12-stop-saved, 13-photo-sheet, 14-photo-sheet-stale-error, 15-wrapup, 16-done, 20 to 24-results-desk, 25-results-phone-first, 30-walk-audits-desk, 31 to 35-walk-audits-phone (full length, top to footer), 40-404-dead-link, 50-board-desk-blind, 51-board-desk-labelled, 52-board-phone-blind, 53-board-phone-labelled, 54-logo-board, 55-blur-*.
