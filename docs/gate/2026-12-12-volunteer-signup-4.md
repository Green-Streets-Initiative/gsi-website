# Gate: volunteer sign-up (/get-involved) and the tools page (/get-involved/tools) · gsi-website · 2026-12-12 (round 4)
Verdict: FAIL
Reviewed: I used the running dev server at http://localhost:3296 in the Browser pane. That server runs from .claude/worktrees/vol-signup. I checked at 1280 wide and at 390 wide (phone, full length). I did two sign-ups from the front door with `/api/volunteer` stubbed, so no row was written and no email was sent. I also pressed "I'd like to table" (stubbed), "See what to send" and then Back. I opened a wrong address, /icon.svg and /favicon.ico, and read the share tags. The memory check said BUSY twice: 88 MB/s, then 262 MB/s. I waited for it with an until-loop, but it never printed OK, so the typecheck was not re-run.
Previous: docs/gate/2026-12-12-volunteer-signup-3.md (also -2.md and 2026-12-11-volunteer-signup.md)

| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | yes | The GSI identity in use: wordmark, Overpass headings, forest green (shots r4-01, r4-06). The logo and favicon are in site.md. The board uses three outside sites I picked, not Keith |
| 2 Tasks get done | yes | Both sign-ups finished (shots r4-03, r4-08). Back from the tools page keeps the results. Tabling shows "Thanks. Keith will email you to plan your first outing." /together, /get-involved/tools and /walk-audits all return 200 |
| 3 Did the work for them | yes | English is preselected. The school leads to the Roberts route walk, the work town to a team challenge, and a no-kids "once" answer to the first-trip step (shots r4-03, r4-08) |
| 4 First screen | yes | Desktop shows the headline, one line, the first question and a large route map side by side (r4-01). On phone the map comes before the question, and the first box sits at the bottom edge (r4-06; see Next). Each step opens at its top at once |
| 5 Shape | yes | One question per screen. Measured: nothing under 14px on the page outside the footer. Chips and the map caption are 14px |
| 6 Looks made for this product | yes | Round 3 asked for one large real picture, and it is there. The route map is 446×334, sticky beside the questions on desktop and full width on phone, with the credit under it. Blurred, the page is now two columns, form left and map right, with no empty sides (r4-31). The blind reader still ranked ours last (D, A, B, C). Its reasons were no people, a typed logo, eleven tiny nav links, a form first and little colour. People photos are excluded by Keith's standing decision, and the logo and nav are in site.md. The rest is under Next |
| 7 Words | yes | The parent reader knew what it is and who it's for, and would sign up for the school walk. "Team challenge" is on the build plan for Dec 15 |
| 8 True everywhere | yes | Results match the answers given. The map caption says "a school route a volunteer could walk", so it reads as an example, not a promise |
| 9 It runs | no | Not checked. VolunteerSignup.tsx (11:12) and tools/page.tsx (11:11) changed after the round-3 clean-copy typecheck (docs/gate/2026-12-12-volunteer-signup-3-tsc.txt, 11:03). The memory check stayed BUSY, so no fresh typecheck was possible. The pages render with no compile error, and the only console errors are the PostHog recorder loads the pane blocks, but the dev server does not check types |
| 10 Finished edges | yes | Both pages have og:image and summary_large_image. Their own share cards are on the build plan for Dec 14. The favicon and the 404 (r4-10) are in site.md |
| 11 Nothing left behind | yes | Round-2 Next 8 and 9 and round-3 Next 2 and 4 are on docs/os/build-plan.md with days (Dec 14 and 15). Round-3 Next 1, 3, 5 and 6 are done (see below) |
| 12 Measured | yes | Seen in the console PostHog log: volunteer_step, volunteer_signed_up, volunteer_tabling_asked, volunteer_step_opened |

## Earlier must-fix
1. The first screen looks like the cheapest, most template-made of four; make one picture the visual (gate 6) · fixed as asked · one large route map now sits beside the questions on desktop (sticky) and full width on phone, with the credit under it. The thumbnails are gone (r4-01, r4-06, r4-31). The parent reader called the map "the best thing on the page. It told me straight away that this is local and real." The blind board reader still put ours last, for reasons Keith's decisions and site.md exclude (people photos, logo, nav). The remaining own-look points are under Next 1
2. Paperwork: round-2 Next 8 and 9 on the build plan · fixed · docs/os/build-plan.md "Volunteer sign-up", Mon Dec 14 rows

Round-3 Next items:
1. "Drive on foot" wording · fixed · it now reads "How long each car trip would take on foot, by bike or on transit, and what each costs." (r4-09)
2. Team challenge explained · not done · on the build plan, Tue Dec 15. The reader still asked "Challenge in what? With what app?"
3. "The next ones take minutes" · fixed (r4-03)
4. Languages answer unused · not done · on the build plan, Tue Dec 15
5. Phone scroll settling · fixed · steps open at their top at once, and every tap on the language step landed
6. "What to send" heading · fixed (r4-09)

## Must fix (most important first)
1. The code changed after the last clean typecheck, and this round could not re-check it (the memory check stayed BUSY) → once mem-check prints OK, run `nice -n 10 npx tsc --noEmit` in .claude/worktrees/vol-signup and save the output beside this record. 0 errors closes this item (gate 9)

## Next (not blocking; the builder puts each on the build plan with a day)
1. The board still ranks the page last. Apart from the excluded reasons, it called the page pale, "no color", opening on empty form boxes, and said the map "looks like a widget, not a photo" → give the map more presence (richer map colour in the brand green, or a real photo of the Roberts route walked), and add one strong colour block or brand colour to the page (gate 6; r4-30)
2. On phone the map pushes the first question down. The "Town you live in" box starts at 795px of 844, at the bottom edge of the first screen (r4-06) → make the map shorter on phone (for example 16:9), or put it after the first question (gate 4)
3. On desktop the results keep the Medford school-route map for everyone, including a no-kids Everett sign-up whose results have no school walk. On phone the results show no picture (r4-11, r4-08) → on results, show the picture of the first matched way to help, or hide it (gate 3)
4. The route line runs through the "MEDFORD" map label, so it reads "MEI ORD" (r4-01, r4-06) → move the label or the line's z-order in the map image (gate 6)

## Site-wide (in site.md, not failed here)
- Logo typed in a font (this board's reader: "someone typed it"); favicon; /favicon.ico 404
- Crowded shared header (the reader counted eleven tiny links; "Download Shift" is unexplained)
- Footer type under the floor
- 404 is the lone white card with no header or footer on the local server (r4-10); already reopened 2026-12-12

## Tasks
- Parent, Medford, works in Cambridge, kids yes (Roberts Elementary), a few minutes, talking, English (desktop): 9 clicks plus typing · finished · matched: Roberts route walk (Saturday, CORI), team challenge, help a friend, then tabling · the payload carried every answer · stumbles: none
- Same parent: I'd like to table · 1 click (stubbed) · thanks line · finished
- Same parent: See what to send, then Back · 2 clicks · results kept · finished
- Neighbor, Everett, no kids, once, organizing + walking/riding, Español only (phone): finished · matched: go along on a first trip (Shift Together explained), help a friend, tabling · stumbles: none; every tap landed
- Keith: the payload carries name, email, towns, school, time, enjoy, languages and the newsletter choice (seen in the stub)

## Blind readers
- Board (A Transportation Alternatives, B LivableStreets, C ours, D Rails to Trails; my picks, not Keith's): ranked D, A, B, C. On C: "reads as a SaaS signup wizard, not a cause with members"; the map "looks like a widget, not a photo". It named no people, a typed wordmark, tiny nav, the form first and no colour as reasons. Logo: "someone typed it."
- Reader (Medford parent, phone): "A Massachusetts nonprofit that wants people to walk, bike and take the T more". It felt local because it opens on Medford Square and Roberts. They would do the school walk. Lost on "Start a team challenge at work" and on "Download Shift" in the nav. Trust went up from the named CORI check, the director's name and a real email address. They also mentioned the dev "3 Issues" bubble, which appears only on the dev server and is not counted

## Screenshots
docs/gate/shots/2026-12-12-volunteer-r4-01-desktop-step1.jpg, r4-02-desktop-reach.jpg, r4-03-desktop-results-top.jpg, r4-04-desktop-results-bottom-sticky.jpg, r4-05-tools-desktop-top.jpg
docs/gate/shots/2026-12-12-volunteer-r4-06-phone-first-screen.jpg, r4-07-phone-step1-full.jpg, r4-08-phone-results-everett-full.jpg, r4-09-tools-phone-full.jpg, r4-10-404-phone.jpg, r4-11-desktop-results-nokids-map.jpg
docs/gate/shots/2026-12-12-volunteer-r4-30-board-blind.jpg, r4-31-blur-step1.jpg; logo crop reused: 2026-12-11-volunteer-33-logo.jpg
