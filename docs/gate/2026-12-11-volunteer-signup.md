# Gate: volunteer sign-up (/get-involved) and the tools page (/get-involved/tools) · gsi-website · 2026-12-11
Verdict: FAIL
Reviewed: the running dev server at http://localhost:53877 in the Browser pane, at 1280 and 1024 wide and at 390 wide (phone), plus 195 wide for 200% text. Did the five questions, the contact step and the results four times with different answers, with `/api/volunteer` stubbed in the page so nothing was written or emailed. Pressed "I'd like to table" (stubbed), "See the tools", every "Open it" and "Copy link", Back from the tools page, a reload mid-form, a wrong address, the icon, and the share tags. Keith's side was read from the inbox: the "New volunteer inquiry" email from the builder's own test today, 17:43 UTC.
Previous: none (first review)

| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | yes | GSI identity in use: wordmark, Overpass headings, forest green (shots 01, 11). The logo and favicon are already in site.md. bar-refs.md exists but has no volunteer page, so gate 6 used three reference sites I picked myself |
| 2 Tasks get done | no | Every sign-up finished (shots 07, 09, 12, 19). But after signing up, "See the tools" then Back drops the person's results and starts the form again, blank, at 1 of 5 (shot 10), so the table card and the matched step are gone |
| 3 Did the work for them | no | The page is in English, but "English" isn't preselected (shot 05). "Town you work in" is asked "for a team challenge at your workplace" and no answer combination used it (shots 09, 12, 19) |
| 4 First screen | no | Desktop and phone open on an org paragraph, then an empty form with a pale Next button that looks switched off (shots 01, 11). The first screen gives no idea what helping looks like; the blind reader: "You want my email before you show me anything" |
| 5 Shape | yes | The flow is one question per screen. On a phone the tools page is about 2.7 screens of main content (shot 23), under a header that stays reachable. Type: body 15–17px, chips and credits 14px, nothing under 14 in main |
| 6 Looks made for this product | no | The blind board reader named ours (B) "cheapest or most template-made": "a form with empty fields … the main button is pale and looks disabled … generic Commons park shot with no volunteers in it … reads as a survey tool, not an organization". It ranked us 4th of 4 (shot 30). Blurred, the page is the shared skeleton: a text column, a rounded stock photo on the right, one green pill (shot 31). The same Boston Common photo sits on every step, and the phone shows no picture at all (shots 11–18) |
| 7 Words | no | Reader lost on "team challenge" ("sounds like a corporate wellness pitch"), "Shift Together" and "Commute Advisor" ("What's Shift?"), and "Help someone starting something new" ("I wouldn't have guessed it meant share our links … felt like I was being asked to promote their products"). An org paragraph and progress bar sit above the headline on step 1 (shot 01) |
| 8 True everywhere | no | Step 2 promises "We'll suggest a walking route near it". With "A few minutes" the school is named but no route step appears (shot 07). The work-town hint promises a team challenge that never appears. /get-involved/tools shares as "Volunteer with Green Streets Initiative" with the sign-up page's description, and its search description mentions "a new baby", which the page never does |
| 9 It runs | no | "Copy link" does nothing visible when the clipboard is blocked: the button stays "Copy link" with no message (seen in the pane; Facebook's in-app browser, where these people arrive, can block it too). Results are lost on Back (gate 2). Typecheck not run: the memory check said BUSY twice. Mid-form reload kept the answers (good). No console error came from this flow |
| 10 Finished edges | no | Neither page has a share image: no og:image, while twitter:card says summary_large_image. Other pages have one (/bike-lessons, /events). A link pasted into a town Facebook group, which is how this flow is meant to travel, shows no picture. 404 is fine (shot 24); favicon is in site.md. At 200% (195 wide) the main column doesn't overflow |
| 11 Nothing left behind | yes | First review; no earlier record for this flow, and the build plan has nothing open for it |
| 12 Measured | yes | Seen in the PostHog log, with requests going to us.i.posthog.com: volunteer_step at each step, volunteer_signed_up, volunteer_tabling_asked, volunteer_step_opened. The events aren't in features.json, and tabling also fires ambassador_signed_up (see must-fix 12) |

## Must fix (most important first)
1. The first screen looks like an empty survey, the cheapest of four volunteer pages: a pale Next that looks broken, a stock park crowd with nothing to do with helping, no picture at all on a phone, and the shared two-column skeleton → open on what helping looks like, not a blank field. Lead with a headline and a strip of the three or four kinds of help (school route walk, walk audit, table, sending a tool), each with its own picture made for it: a route map, the table kit, a street being rated. That means credited place or object pictures, not new photos of people. Give the phone a picture too, and make Next look ready, not off (gates 6, 4; shots 01, 11, 30, 31)
2. After signing up, tapping "See the tools" and coming back loses everything: the form restarts blank and the table card is gone. Pressing submit again would sign the person up twice → keep the results (session storage or the URL) and show them again on return. Or open the tools on the results screen itself (gates 2, 9; shot 10)
3. "We'll suggest a walking route near it" is broken for anyone who picks "A few minutes": they named their child's school and get no route step (shot 07). The reader: "If I'd picked 'A few minutes,' I'd only have seen the share-links card, and I'd probably close the tab." → anyone who names a school always sees the school step (as "when you have a Saturday" if time is short), or the hint stops promising it (gate 8; shots 02b, 07)
4. "Town you work in: For a team challenge at your workplace" leads to nothing: no workplace step in any result → show a workplace step when a town is given (for example, "Start a team challenge at your work"), or drop the field. The reader read it as a corporate pitch (gates 3, 8, 7; shots 01, 09, 12, 19)
5. Card 2 reads as "promote our products": "Help someone starting something new … send them a free tool". On the tools page, "Shift Together" and "Commute Advisor" are product names nobody outside knows → name what the person does for a friend ("Send a friend moving house the map of buses and bike paths near the new place") and say in plain words what each tool is before its name (gate 7; shots 07, 23)
6. "Copy link" fails silently when the clipboard is blocked → on a phone open the share sheet (navigator.share). When copying fails, show the link selected with "Press and hold to copy", and show "Copied" when it works (gate 9; shot 21)
7. No share image on /get-involved or /get-involved/tools, so a post in a town Facebook group shows a bare link → give each page its own og:image. Give the tools page its own share title and description, and drop "a new baby" unless the page covers it (gates 10, 8)
8. Step 1 puts an org paragraph and a progress bar above the headline → headline first (what this is: volunteering with Green Streets), then one line, then the question (gate 7; shots 01, 11)
9. "Which languages do you speak?" on an English page with English not picked → preselect English (gate 3; shot 05)
10. The newsletter block ("Stay in touch") shows right under the results, even for someone who just ticked "Also send me the newsletter" → hide it on the results screen, or at least once they've opted in (gate 3; shot 13)
11. Keith's email shows internal role names ("Roles: Volunteer sign-up, Safe Route Mapper") instead of what the person was shown ("Walk and check the route to Roberts Elementary"). It doesn't say what Keith owes them next (pick a Saturday, send the CORI form) → name the step as the volunteer saw it, with Keith's next action on its own line (gate 2, admin task; inbox 2026-12-11 17:43 UTC)
12. Paperwork: put the volunteer events in features.json. Stop "I'd like to table" also firing ambassador_signed_up, which counts tablers as ambassadors. Run the typecheck once the machine is free and keep its output beside this record (gates 12, 9)

## Next (not blocking; the builder puts each on the build plan with a day)
None. This is a first review, so every finding outside site.md is a must-fix above.

## Site-wide (in site.md, not failed here)
- The logo is the name typed in Trebuchet. This board's reader again: "Someone typed the name in a font … At 16 px it's just a line of small green text" (shot 33)
- The favicon is a lime and blue chevron
- The shared footer is about 2,200px tall on a phone, with small type, and "Move better" newsletter copy (seen under every step here)
- The shared header at 200% text

## Tasks
- Parent, kids yes, few minutes, talking (desktop): town, kids + school, time, enjoy, language, name + email, submit · 9 clicks plus typing · finished · stumbles: English not preselected; named the school but got no route step; Back from the tools lost the results
- Parent, kids yes, monthly, organizing + behind the scenes, English + Português, work town Boston, newsletter ticked (phone 390) · finished · matched "Walk and check the route to Peirce" (One Saturday morning, background check first), then the tools, then the table card · stumbles: no workplace step despite the work town; newsletter block shown right after opting in
- Neighbor, no kids, once, walking with others, Español, work town Cambridge (desktop) · finished · matched "Guide someone on Shift Together", then the tools, then the table · stumbles: work town unused
- Neighbor, no kids, monthly, talking + organizing, Arabic typed in "Another language", no work town (1024) · finished · matched "Join a walk audit in Everett" (no link, as Keith decided) · no stumble
- Volunteer: help a friend who is moving (tools page) · "See the tools", "Copy link" · Copy failed silently in the pane; "Open it" works for all five (/nearby, /trip, /commute-advisor, /bike-lessons, /together all 200)
- Volunteer: offer to table · 1 click (stubbed) · finished: "Thanks. Keith will email you to plan your first outing." (shot 08)
- Volunteer: leave mid-form and come back · reload at step 2 · answers kept · finished
- Keith: see the sign-up and act on it · read the builder's test email from 17:43 UTC · all answers are there, but the roles use internal names and there's no next action for Keith (must-fix 11). I didn't send one myself (the brief forbids a real send)
- Empty and invalid input: a blank name gives "Enter your name."; "dana@" gives "Enter your email address."; Next stays off until a town is typed

## Blind readers
- Board (A LivableStreets, B ours, C Transportation Alternatives, D Rails to Trails take-action; the three outside sites are my picks, not Keith's): ranked D, C, A, B. Ours "tidy but anonymous … the stock photo has no connection to volunteering, and the faint type and pale button make it feel unfinished." Logo: "Someone typed the name in a font."
- Reader (Medford parent from a Facebook group link, phone): understood "a small Massachusetts nonprofit … wants volunteers"; would finish "because of the school route walk"; "If I'd picked 'A few minutes,' I'd only have seen the share-links card, and I'd probably close the tab." Lost on "team challenge", "the tool for each moment", "Shift Together", "Commute Advisor", "starting something new". Trusted it less because "no Medford-specific anything." Expected "a list of actual dates or needs in Medford" and to know when the walk is before committing

## Screenshots
docs/gate/shots/2026-12-11-volunteer-01-desktop-step1.jpg
docs/gate/shots/2026-12-11-volunteer-02-desktop-kids.jpg
docs/gate/shots/2026-12-11-volunteer-02b-desktop-school.jpg
docs/gate/shots/2026-12-11-volunteer-03-desktop-time.jpg
docs/gate/shots/2026-12-11-volunteer-04-desktop-enjoy.jpg
docs/gate/shots/2026-12-11-volunteer-05-desktop-languages.jpg
docs/gate/shots/2026-12-11-volunteer-06-desktop-reach.jpg
docs/gate/shots/2026-12-11-volunteer-07-desktop-results-kids-minutes-talking.jpg
docs/gate/shots/2026-12-11-volunteer-08-desktop-tabling-sent.jpg
docs/gate/shots/2026-12-11-volunteer-09-desktop-results-nokids-once-walking.jpg
docs/gate/shots/2026-12-11-volunteer-10-desktop-back-from-tools-results-lost.jpg
docs/gate/shots/2026-12-11-volunteer-11-phone-step1.jpg
docs/gate/shots/2026-12-11-volunteer-12-phone-results-kids-monthly-top.jpg
docs/gate/shots/2026-12-11-volunteer-13-phone-results-kids-monthly-bottom.jpg
docs/gate/shots/2026-12-11-volunteer-14-phone-kids.jpg … 18-phone-reach.jpg
docs/gate/shots/2026-12-11-volunteer-19-results-nokids-monthly-talk-organize.jpg
docs/gate/shots/2026-12-11-volunteer-20-tools-desktop-top.jpg, 21-tools-desktop-cards.jpg, 22-together-destination.jpg, 23-tools-phone-full.jpg, 24-404-phone.jpg
docs/gate/shots/2026-12-11-volunteer-r1-rtc-take-action.jpg, r2-livablestreets.jpg, r3-transalt.jpg
docs/gate/shots/2026-12-11-volunteer-30-board.jpg, 31-blur-step1-results.jpg, 32-blur-step1.jpg, 33-logo.jpg
