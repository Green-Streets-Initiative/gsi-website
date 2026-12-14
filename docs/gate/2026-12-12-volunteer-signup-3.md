# Gate: volunteer sign-up (/get-involved) and the tools page (/get-involved/tools) · gsi-website · 2026-12-12 (round 3)
Verdict: FAIL
Reviewed: I used the running dev server at http://localhost:3296 in the Browser pane, at 1280 wide and at 390 wide (phone, full length). I did two sign-ups from the front door with different answers. `/api/volunteer` was stubbed in the page, so no row was written and no email was sent. I also pressed "I'd like to table" (stubbed), "See what to send" and then Back, and "Start over". I tried the empty-town and empty-name errors, opened every result link (all 200) and a wrong address, and opened the share image and favicon. The memory check said BUSY, so I did not re-run the typecheck. Instead I read the saved clean-copy output and checked that no volunteer file in the worktree is newer than it. I also checked that the served files match the worktree.
Previous: docs/gate/2026-12-12-volunteer-signup-2.md (and 2026-12-11-volunteer-signup.md)

| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | yes | The GSI identity in use: wordmark, Overpass headings, forest green (shots 01, 13). The logo and favicon are in site.md. There is no Keith-picked volunteer reference, so the board uses three sites I picked |
| 2 Tasks get done | yes | Both sign-ups finished (shots 07, 16). Back from the tools page keeps the results (shot 11). Tabling shows the thanks line (shot 09). /together, /get-involved/tools and /walk-audits all return 200 |
| 3 Did the work for them | yes | English is preselected, the work town leads to the team challenge, and the school leads to a named route walk (shot 07) |
| 4 First screen | yes | Desktop and phone open on the headline, one line, three pictured kinds of help, then the first question (shots 01, 13). After each Next the new step opens with its heading in view (shot 05) |
| 5 Shape | yes | One question per screen. Results are about 1.6 phone screens (shot 16). Measured sizes: body 16 to 18px, chips 14px, map credit 13px |
| 6 Looks made for this product | no | The blind board reader ranked ours (B) last of four and "most template-made". It said the first thing you see is a form that "reads like a signup wizard or a SaaS onboarding screen". It called the three pictures "small grey thumbnails" and said the credit line "makes it look built from free parts" (shot 30). Blurred, the page is a narrow pale column: headline, three small tiles, form, with empty white either side at 1280 (shot 31). The reader also asked for people photos; I did not count that (Keith's standing decision) |
| 7 Words | yes | The reader got what it is and who it's for, and would finish. New wording gaps are under Next |
| 8 True everywhere | yes | Every step shown matches the answers given (school, work town, time). The intro says "five quick questions and leave your email", and the last step is labelled "Last step" |
| 9 It runs | yes | The clean-copy typecheck shows 0 errors (docs/gate/2026-12-12-volunteer-signup-3-tsc.txt, main b362e2f3 + volunteer files). No volunteer file in the worktree changed after it, and the served files match the worktree. Not re-run because the memory check said BUSY. The only console errors were the 3 PostHog recorder loads the pane blocks. The town error clears when typing starts (shot 04). Results survive a reload |
| 10 Finished edges | yes | Both pages have og:image and summary_large_image. The shared share image is under Next. The favicon (/favicon.ico 404) and the lone-card 404 (shot 19) are in site.md |
| 11 Nothing left behind | no | Round-2 Next 8 (own share card) and Next 9 (who the guides are) are not done, and neither is on docs/os/build-plan.md. Earlier must-fix 1 is also not done |
| 12 Measured | yes | Seen in the console's PostHog log while doing the tasks: volunteer_step, volunteer_signed_up, volunteer_tabling_asked, volunteer_step_opened |

## Earlier must-fix
1. The page looks like the cheapest, most template-made of four volunteer pages (gate 6) · not fixed · The Boston Common photo is gone, and the three tiles are now our own route map, walk-audit phone and printed guide (shots 01, 02). But at 191×143 on desktop and about 110 wide on phone, the phone screen and guide can't be read. The blind reader again ranked ours last and most template-made (shot 30). The parent reader thought the middle tile "looked like an app ad", and said the tiles were "too small to tell me much beyond 'maps and paperwork'". Without the big photo, the desktop first screen is now a narrow column with white margins (shot 31)
2. The code this ships from fails the typecheck (gate 9) · fixed · docs/gate/2026-12-12-volunteer-signup-3-tsc.txt, 0 errors in the clean copy

Round-2 Next items:
1. Wrong "The second takes a few minutes" line · fixed · it now reads "You named a school, so the school walk comes first. The others take minutes." (shot 07). Putting the matched step first is Keith's standing decision
2. "Shift Together" unexplained · fixed · it now reads "Go along on someone's first trip … through Shift Together, our free buddy program" (shot 16)
3. "Five quick questions", then a sixth screen · fixed · the intro now says "and leave your email" (shot 01)
4. "Ways to help you pick" · fixed · it now reads "We'll email you only about these ways to help." (shot 06)
5. Tiles blank on a slow load · fixed as far as I could see · the tiles load eagerly and were filled on every load I saw
6. Old scroll position after Next · fixed · shot 05
7. Town error stays after typing · fixed · shots 03, 04
8. Both pages share the Shift Together share image · not fixed · og:image is still /images/together/together-share.jpg (the Concord train photo) on both pages. Not on the build plan
9. Who the "neighbor" guides are · not fixed · the tools card still reads "We introduce them to a neighbor who makes the first trip with them." (shot 17). Not on the build plan

## Must fix (most important first)
1. The first screen still looks like the cheapest, most template-made of the four (shot 30). The new pictures are the right subjects but too small to read, and the page is a form in a narrow column → make one of them the visual instead of three thumbnails. For example, show the real Medford route map large beside the questions at desktop (it uses the empty side space), with the walk-audit phone and printed guide large enough that their words can be read, or shown one at a time. Move the map credit off the strip and under the map. Use places and objects only, no new people photos (gate 6; shots 01, 02, 30, 31)
2. Paperwork: two round-2 Next items are neither done nor on the build plan → do them, or add each to docs/os/build-plan.md with a day: (a) give /get-involved and /get-involved/tools their own share card; (b) add one line on who the go-along guides are (gate 11)

## Next (not blocking; the builder puts each on the build plan with a day)
1. The tools card "A drive-time calculator: How long each drive takes on foot, by bike or on transit" confused the reader ("A drive on foot? That makes no sense") → "How long each car trip would take on foot, by bike or on transit, and what each costs" (gate 7; shot 17)
2. The reader didn't know what "Start a team challenge at work" means or who approves it → add a few words, for example "a few weeks where coworkers log walks, rides and T trips; you can start it, no sign-off needed" (only if true), through the copy skill (gate 7; shot 07)
3. "The others take minutes" sits above a tabling card marked "2–4 hours a month" → "The next two take minutes." (gate 7; shot 07)
4. The languages answer has no visible effect: a Spanish-only sign-up gets the same English results with nothing about language (shot 16) → if it matters, say so on results, for example "We'll write to you in Español" or "Spanish speakers are especially welcome at our tables" (gate 3; shot 16)
5. On phone, a step keeps settling its scroll for a moment after Next, so a quick tap can land on the wrong chip (my first taps on the language step missed; shot 14) → jump to the step's top at once, without a smooth scroll (gate 4; shot 14)
6. "The tool for each moment" read to the reader as marketing → "What to send" (gate 7; shot 17)

## Site-wide (in site.md, not failed here)
- The logo is the name typed in a font. This board's reader: "Someone typed it … There is no symbol, no custom letter shapes … At small size it becomes a tiny green text line"
- The favicon, and /favicon.ico returning 404
- The shared footer's type under the floor, and "move better" copy
- The 404: a wrong address on the local server still shows the lone white card with no header or footer (shot 19); already logged as reopened 2026-12-12

## Tasks
- Parent, Medford, works in Cambridge, kids yes (Roberts Elementary), a few minutes, talking, English (desktop): town (tried empty first: error shown, cleared on typing), work town, Yes + school, time, enjoy, language (English already on), name + email, submit · 9 clicks plus typing · finished · matched: Roberts route walk (Saturday, CORI), team challenge at work, help a friend moving, then tabling under "do more" · stumbles: none blocking
- Same parent: I'd like to table · 1 click (stubbed) · "Thanks. Keith will email you to plan your first outing." · finished
- Same parent: See what to send, then Back · 2 clicks · results and tabling thanks kept (shot 11) · finished
- Neighbor, Everett, no kids, once, organizing + walking/riding, Español only (phone): finished · matched "Go along on someone's first trip" (Shift Together explained), help a friend, tabling · stumbles: the first taps on the language step missed while the page settled; an empty name gave "Enter your name." and nothing was sent
- Start over: the form returns blank at 1 of 5 · finished
- Keith: acting on a sign-up was checked in round 2 from the email builder. The payload seen this round carries every answer (town, work town, school, time, enjoy, languages, newsletter)

## Blind readers
- Board (A Rails to Trails, B ours, C Transportation Alternatives, D LivableStreets; the three outside sites are my picks, captured 2026-12-11, not Keith's): ranked A, C, D, B. Ours was cheapest and most template-made: the form first "reads like a signup wizard or a SaaS onboarding screen"; "small grey thumbnails"; the credit "makes it look built from free parts"; the pictures "look made by a developer, not a photographer". The reader also asked for people photos; I did not count that (Keith's standing decision). Logo: "Someone typed it."
- Reader (Medford parent, phone, from a town Facebook group) said what it is: "a Massachusetts nonprofit … looking for volunteers to help people walk, bike and take the T". They would sign up, and would really do "send a friend the neighborhood map". Lost on "team challenge", "drive-time calculator … drive on foot" and "The tool for each moment". They felt the Saturday walk "ignored how much time I said I had", which is Keith's matched-first decision and not counted. They noticed the languages were unused. The named executive director and the CORI check raised trust. On the tiles: "too small to tell me much beyond 'maps and paperwork'"

## Screenshots
docs/gate/shots/2026-12-12-volunteer-r3-01-desktop-step1.jpg, 02-desktop-strip-zoom.png, 03-desktop-empty-town-error.jpg, 04-desktop-error-cleared.jpg, 05-desktop-step2-top.jpg, 06-desktop-reach.jpg, 07-desktop-results-top.jpg, 08-desktop-results-bottom.jpg, 09-desktop-tabling-thanks.jpg, 10-tools-desktop-top.jpg, 11-back-from-tools-kept.jpg
docs/gate/shots/2026-12-12-volunteer-r3-12-phone-step1-full.jpg, 13-phone-first-screen.jpg, 14-phone-languages-scroll-settling.jpg, 15-phone-reach-name-error.jpg, 16-phone-results-everett-full.jpg, 17-tools-phone-full.jpg, 18-desktop-first-screen-1280x810.jpg, 19-404-phone.jpg
docs/gate/shots/2026-12-12-volunteer-r3-30-board-blind.jpg, 31-blur-step1.jpg; logo crop reused: 2026-12-11-volunteer-33-logo.jpg
Typecheck: docs/gate/2026-12-12-volunteer-signup-3-tsc.txt
