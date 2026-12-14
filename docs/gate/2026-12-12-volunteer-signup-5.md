# Gate: volunteer sign-up (/get-involved) and the tools page (/get-involved/tools) · gsi-website · 2026-12-12 (round 5, live site)
Verdict: PASS WITH NOTES
Reviewed: The live site at https://www.gogreenstreets.org after commit 6a49c3b5 shipped, signed out, in the Browser pane at 390x844 (phone, full length, stitched from scrolled shots) and 1280x800 (desktop). I did two sign-ups from the front door with `/api/volunteer` stubbed in the console. The stub was checked in place before each final press, and the network list shows no real POST, so no row was written and no email went out. I also pressed "I'd like to table" (stubbed OK, then stubbed to fail) and "Send the link" (share stubbed), opened every "See it" link, used Back from the tools page, and opened the live 404, /icon.svg, /favicon.ico and the share image. The memory check said BUSY. I started nothing on the machine and ran no typecheck or build, as the brief asked.
Previous: docs/gate/2026-12-12-volunteer-signup-4.md (also -3.md, -2.md and 2026-12-11-volunteer-signup.md; those records sit in .claude/worktrees/hungry-shannon-89e5d0/docs/gate/)

| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | yes | The GSI identity in use: wordmark, Overpass headings, forest green (r5-keith-desktop-step1, r5-keith-phone-step1). The logo, favicon and nav are in site.md. bar_refs exist; the board uses three outside sites I picked, as in round 4 |
| 2 Tasks get done | yes | Both sign-ups finished on the live site (r5-keith-phone-results, r5-keith-desktop-results). A second press while "Sending…" showed sent nothing more (one payload). Tabling shows "Thanks. Keith will email you…". Back from the tools page keeps the results. All five "See it" links return 200 |
| 3 Did the work for them | yes | English is preselected. School "Roberts" puts the Roberts route walk first with "You named a school…". Everett, no kids, "once" puts the first-trip step first |
| 4 First screen | yes | Phone: the map is now shorter, and the question and the first box are on the first screen (r5-01, box at about 730 of 844). Desktop: headline, one line, the question and the map side by side |
| 5 Shape | yes | One question per screen. Measured on the results: nothing under 14px in main (the time chips are 14px) |
| 6 Looks made for this product | yes | Repeat-review rule: nothing blocks or misleads. The blind board still ranks ours last (C RtT, A TA, D LivableStreets, B ours; r5-30). Its reasons were the typed logo and cramped nav (both in site.md), white space, a bare form and a "stock-looking green button"; the map is "the one distinctive element". The look work is already on the build plan for Dec 16 (round-4 Next 1, 4). Blurred, it is two columns, form and map (r5-31) |
| 7 Words | yes | The Everett reader knew what it is and who it's for, and would pick "Help a friend". Their stumbles are under Next. "Team challenge" and the Spanish answer are on the build plan for Dec 15 |
| 8 True everywhere | yes | Results match the answers given (the payload carried every answer). The map caption says it is an example route. Nothing claims a feature that isn't there |
| 9 It runs | yes | Round-4 must-fix is closed. ship.sh (`set -euo pipefail`) runs `npx tsc --noEmit` and then `npx next build` before `git push`. It pushed 6a49c3b5 (docs/gate/2026-12-12-volunteer-signup-4-ship-checks.txt), and the build lists /get-involved and /get-involved/tools. No console errors on either page during the tasks. The failure path shows a message with a way forward (r5-06) |
| 10 Finished edges | yes | Both pages have og:image and summary_large_image. The image is still the Shift Together train photo; their own cards are on the plan for Dec 14. /icon.svg is 200 and /favicon.ico is 404 (site.md). The live 404 is the lone white card (r5-07), which is already open in site.md |
| 11 Nothing left behind | yes | Round-4 Next 1 and 4 are on docs/os/build-plan.md for Wed Dec 16, and Next 2 and 3 are done (seen: the shorter phone map in r5-01, no map on results in r5-keith-desktop-results). Earlier items are on Dec 14 and 15 |
| 12 Measured | yes | On the live site, PostHog event requests (us.i.posthog.com/i/v0/e/) went out after Start over and after Next. The bodies are compressed, so this round I saw the requests arrive, not the event names; round 4 saw the names volunteer_step, volunteer_signed_up and volunteer_tabling_asked |

## Earlier must-fix
1. The code changed after the last clean typecheck → fixed · ship.sh runs tsc and then next build under `set -e` and pushes only if both pass. It pushed b362e2f3..6a49c3b5, and the build lists both routes (docs/gate/2026-12-12-volunteer-signup-4-ship-checks.txt). The pages run clean on the live site (r5-keith-*)

Round-4 Next: 2 (shorter phone map) is fixed (r5-01) and 3 (no map on results) is fixed (r5-keith-desktop-results, r5-keith-phone-results). 1 and 4 are on the plan for Dec 16.

## Must fix (most important first)
None.

## Next (not blocking; the builder puts each on the build plan with a day)
1. When Cloudflare is unsure, the "Verify you are human" box appears at the bottom, far below the button, while the button says "Sending…". The form waits 8 seconds and then sends with no token, which the live server refuses. On the tabling button the person then sees only "That didn't go through. Try again…", not why (r5-06). The unticked box also stays on the results after sign-up (r5-03, r5-05). The Everett reader: a "'Verify you are human' box sits at the bottom with no explanation" → put the box right under the button, and when it shows, say "Tick the box, then press again". Pass the server's own message through on the tabling button. Remove the widget once the sign-up has gone through (gate 2; r5-02, r5-03, r5-05, r5-06)
2. "Send the link" next to "See it" on the tools page: the reader "couldn't tell the difference" → for example "Send to a friend" / "Open it" (copy skill and a reader test) (gate 7; r5-keith-phone-tools)
3. "Skip it if you work from home" has no skip button; the box is simply optional → "Leave it blank if you work from home" (gate 7; r5-keith-phone-step1)
4. On desktop the results now fill only the left column, and the right half is empty white (r5-keith-desktop-results) → fold into the Dec 16 look work: a picture for the first matched step, or centre the column (gate 6)

## Site-wide (in site.md, not failed here)
- Logo typed in a font (this board's reader: "Someone typed it in a font"); favicon; /favicon.ico 404 on live
- Crowded shared header; footer type under the floor; "Helping people move better" footer line
- The live 404 is still the lone white card with no header or footer (r5-07), already open in site.md

## Tasks
- Neighbor, Everett, no kids, "an hour or two, once", organizing and walking or riding, Español only (phone, live): 11 taps plus typing · finished · matched: go along on a first trip (Shift Together), help a friend, tabling · payload carried every answer · stumbles: the Cloudflare box showed below "Sending…" (my browser is automated; it went through after about 6 seconds, stubbed)
- Same neighbor: I'd like to table · 1 tap (stubbed) · "Thanks. Keith will email you…" · finished; it took about 8 seconds, with "Sending…" shown the whole time
- Same neighbor: See what to send → Send the link (route planner) → shared "A route planner … gogreenstreets.org/trip" · finished; Back keeps the results
- Parent, Medford, works in Cambridge, kids at Roberts, a few minutes, talking, English (desktop, live): 9 clicks plus typing · finished · matched: Roberts route walk (Saturday, CORI) first, team challenge, help a friend, tabling · a second press while sending was ignored
- Tabling when the server refuses (stubbed 400): the generic "That didn't go through. Try again, or email info@gogreenstreets.org." with the button back · a way forward, but not the reason (Next 1)
- Keith: the payload carries name, email, towns, school, time, enjoy, languages and the newsletter choice (seen in the stub)

## Blind readers
- Board (A Transportation Alternatives, B ours, C Rails to Trails, D LivableStreets; my picks, not Keith's): ranked C, A, D, B. On ours: "plain default-looking text" logo, "small and cramped" nav, "mostly white space with a bare form and a stock-looking green button. The map is the one distinctive element." Logo: "Someone typed it in a font."
- Reader (Everett neighbor, Spanish first, phone): "A small Massachusetts nonprofit looking for volunteers… to try walking, biking and the T." They would tap "Help a friend who's moving". Lost on "Shift Together", "walk audits", "drive-time calculator", and "Send the link" next to "See it". Trust went down from the unexplained "Verify you are human" box and "all in English" (on the plan for Dec 15). Trust went up from the real map, the train photo, Keith named and the email address. ("Gate" in the greeting is my test name, not a finding.)

## Screenshots
For Keith: docs/gate/shots/2026-12-12-volunteer-r5-keith-phone-step1.jpg, r5-keith-phone-results.jpg, r5-keith-phone-tools.jpg, r5-keith-desktop-step1.jpg, r5-keith-desktop-results.jpg, r5-keith-desktop-tools.jpg
Evidence: docs/gate/shots/2026-12-12-volunteer-r5-01-phone-first-screen.jpg, r5-02-phone-sending-turnstile.jpg, r5-03-phone-results-checkbox-left.jpg, r5-04-desktop-sending.jpg, r5-05-desktop-results-checkbox.jpg, r5-06-desktop-tabling-error-stubbed.jpg, r5-07-404-phone-live.jpg, r5-30-board-blind.jpg, r5-31-blur-step1.jpg; logo crop reused: 2026-12-11-volunteer-33-logo.jpg
