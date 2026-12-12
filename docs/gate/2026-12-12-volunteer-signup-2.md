# Gate: volunteer sign-up (/get-involved) and the tools page (/get-involved/tools) · gsi-website · 2026-12-12 (round 2)
Verdict: FAIL
Reviewed: the running dev server at http://localhost:3296 in the Browser pane, at 1280 wide and at 390 wide (phone, full length). I did the five questions, the contact step and the results three times with different answers. `/api/volunteer` was stubbed in the page, so no row was written and no email was sent. I also pressed "I'd like to table" (stubbed), "See what to send" and then Back, "Send the link" with the clipboard blocked, every "See it" link, "Start over", the empty-name and bad-email errors, and a wrong address. I read the share tags and opened the share image. Keith's email was checked by reading `buildEmailHtml` and `followUpFor`/`STEP_TITLE` (code was read for that item only). The typecheck was run once, after the memory check said OK.
Previous: docs/gate/2026-12-11-volunteer-signup.md

| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | yes | GSI identity in use: wordmark, Overpass headings, forest green (shots 01b, 12). The logo and favicon are in site.md. No Keith-picked volunteer reference exists, so the board uses three sites I picked |
| 2 Tasks get done | yes | All three sign-ups finished (shots 07, 18, 19). Back from the tools page keeps the results (shot 22). Tabling shows "Sending…" and then the thanks line (shot 11). Every "See it" and step link returns 200. The admin email now lists what the person saw and what Keith owes them |
| 3 Did the work for them | yes | English is preselected (shot 05). The work town now leads to "Start a team challenge at work" (shot 07). There is no newsletter block after results (shots 08, 18) |
| 4 First screen | yes | Desktop and phone open on the headline, one line, three pictured kinds of help, then the question and a solid green Next (shots 01b, 12) |
| 5 Shape | yes | One question per screen. Results are about 1.3 phone screens (shots 18, 19). The tools page is about 2.4 phone screens of main content (shot 20). Main text is 15px or more; chips and credits are 14px |
| 6 Looks made for this product | no | The blind board reader ranked ours (C) last, "most template-made": "Every picture is a Wikimedia Commons photo… The photos show no volunteers, only stations, trains and a park. The quiz form ('1 of 5') reads like a SaaS onboarding screen" (shot 30). Blurred, it is still a text column with a rounded stock photo on the right (shot 31). The strip pictures don't show the help they name: "Walk a school route" is a T station with bike racks |
| 7 Words | yes | The reader got what it is and who it's for, and would finish "because of" the school route. New gaps are under Next: "Shift Together" is still unexplained on a result card, and "five quick questions" is followed by a sixth screen |
| 8 True everywhere | yes | The school step appears for "A few minutes" (shot 07). The team challenge appears when a work town is given. The tools page has its own share title and description, and "a new baby" is gone. One wrong intro line ("The second takes a few minutes") is under Next |
| 9 It runs | no | The typecheck fails with 5 errors (docs/gate/2026-12-12-volunteer-signup-2-tsc.txt): src/app/shift/towns/page.tsx ×3, src/lib/trip/strings.ts, src/app/programs/town-challenge/page.tsx. None is in the volunteer files, but the tree this ships from won't build clean. The flow itself shows no console error (only the pane-blocked PostHog recorder). The copy fallback works (shot 10). A mid-form reload keeps the answers |
| 10 Finished edges | yes | Both pages have og:image (together-share.jpg, opened: a Concord bike-on-train photo), and twitter:card is summary_large_image. The favicon is in site.md. The 404 has regressed on the local server (shot 21); it is site-wide and logged in site.md, so it is not failed here |
| 11 Nothing left behind | no | Earlier must-fix 1 is not done (see below). Next items from this record go on the build plan |
| 12 Measured | yes | Seen sent in the PostHog log: volunteer_step ×5, volunteer_signed_up, volunteer_step_opened, volunteer_tabling_asked. ambassador_signed_up no longer fires on tabling. All four volunteer events are in features.json |

## Earlier must-fix
1. The first screen looks like an empty survey, the cheapest of four · not fixed · Partly done: the headline comes first, a three-picture strip shows on desktop and phone, and Next is solid (shots 01b, 12). But the blind reader still ranked it last and most template-made (shot 30), and the blurred page is the same skeleton (shot 31). The strip uses general transit photos (a T station, a train, a river path) instead of pictures of the help itself (a route map, the table kit, a street being rated)
2. Back from the tools page loses the results · fixed · shot 22
3. "A few minutes" plus a named school gave no route step · fixed · shot 07
4. The work town led nowhere · fixed · shot 07 ("Start a team challenge at work"; "Set it up" opens /shift/employers/challenge)
5. Card 2 read as "promote our products", and product names were on the tools page · fixed · shots 07, 20 (plain tool names: "A map of the new neighborhood", "A route planner"…)
6. "Copy link" failed silently · fixed · shot 10 (with the clipboard blocked it shows "Copy this link:" with the link selected)
7. No share image, and the tools page borrowed the sign-up's tags · fixed · both pages have og:image; the tools page has its own title and description, with no "new baby"
8. The org paragraph sat above the headline · fixed · shots 01b, 12
9. English wasn't preselected · fixed · shot 05
10. The newsletter block showed under the results · fixed · shots 08, 18
11. Keith's email showed internal role names and no next action · fixed (code read, as the brief allows): the email now has "What they saw, and what you owe them", e.g. "Walk and check a school route: Email them to pick a Saturday for the walk to <school>, and send the CORI form."
12. Paperwork: events in features.json, ambassador_signed_up firing on tabling, typecheck output · fixed for the events and for ambassador_signed_up. The typecheck was run and saved, but it fails on other pages (see must-fix 2)

## Must fix (most important first)
1. The page still looks like the cheapest, most template-made of four volunteer pages (shot 30). The strip pictures are general transit shots that don't show the help they label, and the layout under the blur is still a text column plus a stock park photo (shot 31) → make each strip tile a picture of that help, made for us: a drawn map of a school route for "Walk a school route", the mailed table kit for tabling, a phone rating a sidewalk for walk audits (place and object pictures, not new photos of people). Then drop or replace the Boston Common crowd photo, which repeats on every step, so the first screen has one designed visual instead of two unrelated photos (gate 6; shots 01b, 30, 31)
2. The code this ships from fails the typecheck: 5 errors in src/app/shift/towns/page.tsx, src/lib/trip/strings.ts and src/app/programs/town-challenge/page.tsx. None is in the volunteer files, but a build of this tree will fail → ship the volunteer change from a clean build, without the other sessions' half-done files, and keep that passing output beside this record (gate 9; docs/gate/2026-12-12-volunteer-signup-2-tsc.txt)

## Next (not blocking; the builder puts each on the build plan with a day)
1. On the results, "Start with the first. The second takes a few minutes" is wrong when there are three steps: in shot 07 the second is the 15-minute team challenge, and the 5-minute one is third. Someone who picked "A few minutes" is first shown "One Saturday morning", and the reader felt "it ignored my answer" → write the line from the matched steps (for example "Start with whichever fits: the Saturday walk, or one of the quick ones"), or put the shortest step first for "A few minutes" (gate 7; shot 07)
2. A result card says "Guide someone on Shift Together" / "Open Shift Together" with no word on what Shift is. The reader: "what is Shift? … Now it feels like an app pitch" → name what they do ("Go along on a neighbor's first walk, bike or T trip"), and keep "Shift Together" as a small second line at most (gate 7; shot 18)
3. "Answer five quick questions", then a sixth screen asks for name and email, and the bar shows five full segments with "Last step" → say "five quick questions, then where to send them", or count it as step 6 (gate 7; shots 06, 17)
4. "We'll email you only about the ways to help you pick" sits right above the newsletter box, and the page picks the ways, not the person → "We'll email you only about these ways to help." (gate 7; shot 17)
5. On a slow load the strip tiles stay blank (no colour or outline) for about 3 seconds on desktop and phone, so the first screen shows a gap → give the tiles a tinted placeholder or load them eagerly; they sit above the fold (gate 10; shot 12 first load)
6. After Next, the following step keeps the old scroll position on desktop, so the new question's heading opens cut off at the top → scroll to the step's top on each Next (gate 4; seen on step 2 at 1280×900)
7. The "Enter the town you live in." error stays on screen after the town is typed, until Next is pressed again → clear it on input (gate 9; step 1)
8. Both pages share the Shift Together share image (a Concord train photo with nothing about volunteering) → give /get-involved its own share card (gate 10)
9. The tools card "Someone to go along: We introduce them to a neighbor…" left the reader asking "Who are these neighbors? Are they checked?" → add one line on who the guides are (gate 7; shot 20)

## Site-wide (in site.md, not failed here)
- The logo is the name typed in a font. This board's reader: "Someone typed the name in a font. No design studio made this … At 16px it looks exactly like the nav links next to it"
- The favicon (lime and blue chevron), and /favicon.ico returning 404
- The shared footer's type under the floor, and "move better" copy
- The 404: reopened today. On the local server every wrong address shows the lone white card again, with no header or footer (shot 21). Added to the existing site.md line

## Tasks
- Parent, Medford, works in Cambridge, kids yes (Roberts Elementary), a few minutes, talking, English (desktop): town, work town, Yes + school, time, enjoy, language (English already on), name + email, submit · 9 clicks plus typing · finished · matched: school route walk (Saturday, background check, "We'll email you to pick a Saturday"), team challenge at work, help a friend moving · stumbles: the intro line is wrong about which step is quick
- Same parent: See what to send, then Back · 2 clicks · results kept (shot 22) · finished
- Same parent: I'd like to table · 1 click (stubbed) · "Sending…" for about 5 seconds while the human check runs, then "Thanks. Keith will email you to plan your first outing." · finished
- Neighbor, Everett, no kids, once, walking + organizing, Español only, newsletter ticked (phone) · finished · matched "Guide someone on Shift Together", then the tools · stumbles: "Shift Together" unexplained; no newsletter block after opting in (good)
- Neighbor, Everett, no kids, monthly, talking + organizing (phone) · finished · matched "Join a walk audit in Everett", "See upcoming walks" → /walk-audits (200), as Keith decided
- Errors: Next on an empty town gives "Enter the town you live in."; a blank name gives "Enter your name."; "amira@" gives "Enter your email address."; nothing was sent in either case
- Volunteer helping a friend who is moving (tools page): Send the link with the clipboard blocked shows the link selected under "Copy this link:" (shot 10); all five See it links return 200
- Start over: the form returns blank at 1 of 5 · finished
- Keith: act on a sign-up · his email (from code) now lists each step the person saw with his next action, e.g. pick a Saturday and send the CORI form for the school walk; "nothing, the page does it" for the others; a tabling line when they asked to table

## Blind readers
- Board (A Transportation Alternatives, B Rails to Trails, C ours, D LivableStreets; the three outside sites are my picks, captured 2026-12-11, not Keith's): ranked B, A, D, C. Ours: "clean but generic … Every picture is a Wikimedia Commons photo with CC licence lines under it … The quiz form ('1 of 5') reads like a SaaS onboarding screen, not a community group." Logo: "Someone typed the name in a font."
- Reader (Medford parent, phone, from a town Facebook group): "A Massachusetts nonprofit that wants people to walk, bike and take the T more. The first screen made that clear in one line." Would finish because of "Walk a school route". Lost on "Shift Together" and on "five quick questions" being followed by a sixth screen. Thought the page "ignored my answer" when "A few minutes" led with "One Saturday morning". Trusted the CORI check and the first table shift with Keith. (Two of the reader's complaints came from my stitching runs together: the newsletter box I had ticked, and a school name typed in a different run. I have not counted those.)

## Screenshots
docs/gate/shots/2026-12-12-volunteer-r2-01-desktop-step1.jpg, 01b-desktop-step1-clean.jpg, 02-desktop-step1-next.jpg, 03-desktop-school.jpg, 04-desktop-time.jpg, 05-desktop-languages-english.jpg, 06-desktop-reach.jpg, 07-desktop-results-kids-minutes-top.jpg, 08-desktop-results-kids-minutes-bottom.jpg
docs/gate/shots/2026-12-12-volunteer-r2-09-tools-desktop-top.jpg, 10-tools-copy-fallback.jpg, 11-tabling-sending.jpg
docs/gate/shots/2026-12-12-volunteer-r2-12-phone-step1.jpg … 17-phone-reach-newsletter.jpg, 18-phone-results-nokids-once-together.jpg, 19-phone-results-walk-audit.jpg, 20-tools-phone-full.jpg, 21-404-phone.jpg, 22-back-from-tools-results-kept.jpg
docs/gate/shots/2026-12-12-volunteer-r2-30-board-blind.jpg, 31-blur-step1.jpg, 32-blur-results.jpg; logo crop reused: 2026-12-11-volunteer-33-logo.jpg
Typecheck: docs/gate/2026-12-12-volunteer-signup-2-tsc.txt
