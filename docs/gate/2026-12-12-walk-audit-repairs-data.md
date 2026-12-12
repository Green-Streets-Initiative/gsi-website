# Gate: Walk audit repairs card (organizer results) and partner data portal (/data) · gsi-website · 2026-12-12
Verdict: FAIL
Reviewed: The dev server already running at http://localhost:3001 (this worktree, production database), in the built-in browser at 1280x800 and 375x812. mem-check said BUSY (22 MB/s), so I started nothing and did not run the typecheck. Results page /walk-audit/results/7a1f…3c68 in its real state (town filing off), ?preview=on (ticked and unticked rows, never pressed Send) and ?preview=sent, at both widths, with font sizes and colours measured in the page. /data signed out, both tabs, both widths; did not request a link or submit the form. Opened /data/nope-xyz and a made-up /data/approve link (both 404 page), read /data's share tags, /favicon.ico and /icon.svg. Read-only counts from the database for what /data offers. Three rival sites captured for the board (my picks, not Keith's: Strava Metro, Replica, Analyze Boston). Console: only PostHog's "could not load recorder" messages.
Previous: none for these two screens (first review). The results page around the card was gated in docs/gate/2026-12-11-walk-audit-3.md.

| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | yes | GSI identity in use counts. bar-refs.md exists in the main checkout (Keith's picks are contest sites and the home page, not this job; this worktree lacks the file, so gate.py prints NO). Logo and favicon are in site.md. |
| 2 The tasks get done | no | Organizer, today: "They're in the city file above" with no word on who gets the file (reader: "Who, though?"; shot 01). Committee: /data is linked from nowhere on the site and says nothing on what happens after "Ask for access". Partner sign-in and download, and Keith's approval, not checked: no way in without sending real email, and no preview. |
| 3 We did the work for them | no | Off state leaves the organizer to download a file and find a city contact themselves (shot 01). On state does it (Send N, preselected ticks, shot 02). |
| 4 First screen | no | /data opens on "Sign in" with an email box, though no group has access yet (0 partners); the newcomer's action is the second tab (shots 10, 13). Reader: "Sign in sounds like it's for people who already do." Results card: fine. |
| 5 Shape | no | Phone, sent state: each row's text is squeezed beside the chip to two or three words a line ("Broken / sidewalk", "the start · 8 / of 11 walkers"), and the heading wraps beside the meter (shot 08). Type measured: nothing under 14px on either screen. |
| 6 Looks made for this product | no | Blind board (shot 30): /data ranked last of four and named cheapest: "no image at all… three thin feature boxes with tiny icons look like a stock SaaS starter kit… reads as a side project". Blurred (shot 32-blur-10) it is the shared skeleton: headline, three label boxes, a form, one dark button. Results card rows use "Corner by the start · 3 of 3 walkers flagged it", a dot-separated caption, and the same wrench icon on every row. |
| 7 Words | no | Committee reader: "GeoJSON" and "Fits WalkMass's statewide audit list" "meant nothing"; "'Any town' sounds bigger than it probably is"; no word on how long approval takes. Organizer reader: "Mid-route crossing is vague: which street?" Nothing read as an ad. |
| 8 True | no | /data: "walk audits, sidewalk problem reports and path conditions after snow, from volunteers across Greater Boston… any town". The database holds 1 walk audit (a TEST walk), 0 path-condition reports, 17 route reports. Results card: the page says "8 problems flagged", the card lists 4 different problems, and the 8 flagged spots with photos ("Signal gives 12 seconds for 4 lanes") are not in the send list, while the send line says "with your photos" and no row shows a photo (shots 02, 04). Preview data pairs "Missing curb ramp" with "Sidewalk panel replaced Jan 6." |
| 9 It runs | no | No console error but PostHog's recorder. Untick-all shows a dead "Send 0 to Somerville" (shot 03). Typecheck not checked (machine BUSY, no builder output for this work in docs/gate). |
| 10 Finished edges | no | /data shares as the generic site card: og:title "Green Streets Initiative", the site's description, og:url the home page, no og:image. 404 page fine (shot 15). Favicon items are in site.md. |
| 11 Nothing real left behind | yes | No earlier record for these screens. (build-plan.md has no line for them yet; the fixes below go there.) |
| 12 Measured | no | No events fired or seen for Ask for access, sign-in link, download, or Send to town; neither feature is in features.json. Product is live. |

## Must fix (most important first)
1. /data looks like a starter template and the blind reader picked it as cheapest of four; there is nothing to see of the data. → Show the data: a map of audited spots, a few real rows of the table, a photo from a walk; let the form sit below that. (gate 6, shots 30, 32-blur-10)
2. /data promises data that is not there: "across Greater Boston", "path conditions after snow", "any town", against one test walk and no snow reports. A committee that asks will find nothing for its town. → Say what a group gets today and as walks come in (towns named once there are any); drop snow conditions until reports exist. (gate 8, shot 10)
3. Repairs card: "8 problems flagged" above, 4 different problems in the card; the photo-backed spot problems are not offered for sending, yet the line says "with your photos" and no row shows one. Reader: "Where did the other 4 go?… Which photos?" → Put the flagged spots in the list (or say why not), show the photo that goes with each row, and name the street for each row ("Mid-route crossing" will not work for 311). (gate 8, shots 02, 04)
4. Today's state leaves the organizer stuck: "They're in the city file above" with no one to send it to. → Name where it goes and give the one step (Somerville 311 link or a ready email to the city with the file), or file it for them. (gate 2/3, shot 01)
5. /data on first open asks for sign-in; nothing says what happens after asking or how long it takes. → Open on "Ask for access" for new visitors; add one line: Green Streets reads each request and emails you, with a time. Replace "GeoJSON" and "Fits WalkMass's statewide audit list" with what they mean to a committee. (gate 4/7, shots 10, 13)
6. Phone, sent state: rows squeezed to three words a line, heading wraps beside the meter. → Put the chip and "311 report" under the text on a phone; meter on its own line. (gate 5, shot 08)
7. /data is linked from nowhere, and shares as the generic site card. → Link it from /walk-audits and the results page; give it its own share title, description and picture. (gate 2/10)
8. Partner sign-in, download and Keith's approval could not be checked without real email. → Add a dev preview of the signed-in portal and the approve page (as the card has ?preview), then re-gate. (gate 2)
9. No events for Ask for access, sign-in link, download, Send to town; not in features.json. → Add them and the plan entry. (gate 12)
10. "Send 0 to Somerville" when nothing is ticked. → "Tick at least one to send". Dot-separated row captions and one wrench icon per row → place as its own line or chip, icon by kind (ramp, crossing, signal). Cut-off placeholder "Arlington, Lexingto" on a phone → shorter example. Preview "Sidewalk panel replaced" under a curb-ramp row → matching sample. Typecheck clean, run once the machine is free. (gates 6, 9, shots 03, 14)

## Next (not blocking; the builder puts each on the build plan with a day)
None (first review: every finding is a must-fix).

## Site-wide (in site.md, not failed here)
- Logo typed in a font; favicon chevron and /favicon.ico 404 (still 404 today); footer and newsletter wording and type (seen again under /data). Already in site.md, open. Nothing added, nothing closed.

## Tasks
- Organizer (ride-organizer), desktop and phone: see what problems the walk found · 0 clicks · finished.
- Organizer: get the problems to the town, today (filing off) · download city file, then ? · not finished · no recipient named.
- Organizer: choose and send to the town (preview on) · untick 1, button updates to "Send 3"; untick all, "Send 0" dims · finished up to Send (not pressed, as briefed).
- Organizer: see what happened weeks later (preview sent) · 0 clicks · finished · "1 of 4 fixed" meter, chips, replies, 311 links; cramped on phone.
- Committee (town-staff volunteer committee / walking group), phone and desktop: learn what this is · 0 clicks · finished with doubts (reader).
- Committee: ask for access · 1 click to the form · stopped before Send, as briefed · no word on what happens next.
- Partner: sign in and download · not checked (email link only).
- Keith: approve a group · not checked (needs a real request email; a made-up approve link shows the 404 page).

## Blind readers
- Board (A Strava Metro, B ours /data, C Replica, D Analyze Boston, unlabelled): ranked A, C, D, B. Ours: "cheapest and most template-made… no image at all… a login wall instead of a product… reads as a side project".
- Committee member on /data: "I'd tap Ask for access"; "'GeoJSON' … 'Fits WalkMass's statewide audit list' meant nothing"; "It doesn't show a count, a map or a sample. 'Any town' sounds bigger than it probably is."; "Days? A week? Nothing tells me."
- Organizer on the card: "I'd guess I'm supposed to … email it to someone at City Hall. Who, though?"; "the top says 8 problems flagged and this card lists 4"; "Which photos? … Could a neighbor's face … end up in a city report?"; "On the phone, the titles break into narrow, cramped columns." Nothing sounded like an ad.
- Logo not re-asked: already in site.md.

## Screenshots
docs/gate/shots/2026-12-12-repairs-data-01-repairs-off-desk.jpg, -02-repairs-on-desk-untick, -03-repairs-on-desk-send0, -04-repairs-sent-desk, -05-results-phone-top, -06-repairs-off-phone, -07-repairs-on-phone-send, -08-repairs-sent-phone, -10-data-signin-desk, -11-data-ask-desk, -12-data-ask-desk-bottom, -13-data-signin-phone, -14-data-ask-phone, -15-404-phone, -20-ref-strava-metro, -21-ref-analyze-boston, -22-ref-replica, -30-board-blind, -32-blur-04-repairs-sent-desk, -32-blur-08-repairs-sent-phone, -32-blur-10-data-signin-desk (all .jpg)
