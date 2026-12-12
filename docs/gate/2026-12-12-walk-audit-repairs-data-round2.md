# Gate: Walk audit repairs card (organizer results) and partner data portal (/data) · gsi-website · 2026-12-12 (round 2)
Verdict: FAIL
Reviewed: The dev server already running at http://localhost:3001 (this worktree), in the built-in browser at 1280x800 and 375x812 (viewport reset after). mem-check said BUSY, so I started nothing and ran no typecheck. Results page /walk-audit/results/7a1f…3c68 in its real state (town filing off), ?preview=on (all ticked, then all unticked; Send never pressed) and ?preview=sent, both widths. /data signed out at both widths; did not submit the form or ask for a sign-in link. Opened /walk-audits (link to /data), /data/no-such-page (404), read /data's share tags. Board reused the three rival shots from round 1 (my picks, not Keith's). Console: only PostHog's "could not load recorder".
Previous: docs/gate/2026-12-12-walk-audit-repairs-data.md

| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | yes | GSI identity in use counts; logo and favicon are in site.md. |
| 2 The tasks get done | no | Organizer today still has no one to send the problems to (shot r2-01; reader: "So the answer is 'wait'"). Partner sign-in and download, and Keith's approval, still not checked: no preview, and the only way in sends real email. |
| 3 We did the work for them | no | Off state: "They're in the city file above too" leaves the organizer to find a city contact (shot r2-01). On state does the work (shot r2-02). |
| 4 First screen | yes | /data now opens on Ask for access (shots r2-10, r2-13). |
| 5 Shape | yes | Phone, sent state: chips and 311 link under the text, meter on its own line (shot r2-05). Nothing under 14px in /data's main area (measured). |
| 6 Looks made for this product | no | Blind board (shot r2-30): /data still ranked last of four, "looks like a landing page generated from a component kit… no real photo, no named partners". The phone picture helps but sits below the form on phones (shot r2-12). Card rows unchanged: dot-separated caption and the same wrench on every row. |
| 7 Words | no | Committee reader: page "never says who reads the request… or how long it takes… This is my biggest gap"; "Spreadsheet or map file (which? what's a map file?)". The approval line exists only after sending; not seen. |
| 8 True | no | Card: "8 problems flagged" above, 4 rows below; reader: "It looks like a mismatch." On state says "with any photos walkers took", but these rows are stop answers, which carry no photos (builder's own note), so no photo goes with any of the four (shot r2-02). /data's earlier over-promises are gone. |
| 9 It runs | no | Off-state line renders "Once Somervilletakes reports from us" on desktop and phone (shots r2-01, r2-06; reader caught it). "Tick one to send" works (shot r2-03). Typecheck not checked (machine BUSY). |
| 10 Finished edges | yes | og:title, og:description and a picture now set; 404 fine. twitter:title/description still the generic site text, and the share picture is a tall 914x1564 phone shot that a wide card will crop (Next). |
| 11 Nothing real left behind | no | Earlier must-fix items 1, 3, 4, 8, 9 and parts of 5 and 10 are not done (below). |
| 12 Measured | no | /data has access-asked and sign-in-link events in code (could not fire them without sending email); Send to town has none; neither feature is in features.json. |

## Earlier must-fix
1. /data looks like a starter template, nothing of the data shown · not fixed · board r2-30 ranks it last again ("component kit"); a phone mock of the questions was added, nothing of the results (no map, no sample rows).
2. /data over-promises (Greater Boston, snow, any town) · fixed · shots r2-10, r2-13.
3. Card: 8 flagged vs 4 listed, flagged spots not offered, "with your photos" with no photo shown · not fixed · shots r2-01, r2-02 ("with any photos walkers took" still promises photos these rows cannot carry). Street names: accepted as test placeholders.
4. Today's state leaves the organizer stuck · not fixed · shot r2-01: it now says sending will come later, still no recipient or step today.
5. /data opens on sign-in; no word on what happens after asking; GeoJSON / WalkMass words · partly fixed · opens on Ask for access, jargon gone (r2-13); nothing before Send says who approves or how long (r2-11).
6. Phone sent state squeezed · fixed · shot r2-05.
7. /data linked from nowhere, generic share card · fixed · /walk-audits "Get the walk audit data" link; og tags set. (No link from the results page; twitter tags generic: Next.)
8. Signed-in portal and approval page cannot be checked · not fixed · no preview exists. This blocks: gate 2 stays unchecked for the partner and for Keith.
9. Events and features.json · not fixed · no Send-to-town event; no features.json entry.
10. Small items · partly fixed · "Send 0" now "Tick one to send" (r2-03) and preview sample matches (r2-04): fixed. Dot captions and one wrench icon per row (r2-01), cut-off placeholder "Arlington, Lexingto" on phone (r2-11), typecheck: not fixed / not checked.

## Must fix (most important first)
1. Card off state shows "Somervilletakes" (missing space) on every screen size → put the space back (the whitespace node between the town and "takes" is being dropped in that paragraph). (gate 9, shots r2-01, r2-06)
2. Card count and photo promise mislead: "8 problems flagged" above, 4 rows; "with any photos walkers took" on rows that carry no photos → list the flagged spots too (they have the photos), or say in one line that these are the stop answers and drop the photo words. (gate 8, shots r2-01, r2-02)
3. Today the organizer has nowhere to send the problems → name the town's 311 (link) or give a ready email with the city file attached; or file it for them. (gate 2/3, shot r2-01)
4. /data still looks like a component-kit landing page and shows none of the data → show what a group gets: a map of audited spots or a few real rows of the download; on phones put the picture above the form. (gate 6, shots r2-30, r2-10, r2-12)
5. Before pressing Ask for access, nothing says who approves or how long → move "Keith Anderson at Green Streets approves each group and emails you a sign-in link" above the button, with a time. (gate 7, shot r2-11)
6. Partner sign-in/download and Keith's approve page cannot be seen → add a dev preview (as the card has ?preview) and re-gate. (gate 2)
7. Measurement → add a Send-to-town event; add both features to features.json. (gate 12)
8. Row captions dot-separated, same wrench on every row → place on its own line, icon by kind; shorten the "Arlington, Lexington" placeholder; typecheck once the machine is free. (gates 6, 9, shots r2-01, r2-11)

## Next (not blocking; the builder puts each on the build plan with a day)
1. twitter:title and twitter:description are the generic site text; share picture is a tall phone shot a wide card will crop → set both, use a 1200x630 crop. (gate 10)
2. Committee reader: "I can't tell whether my town has any walks… show the towns covered" → once there are real walks, name the towns (no counts, per Keith's rule). (gate 7, shot r2-13)
3. No link to /data from the organizer's results page. (gate 2)

## Site-wide (in site.md, not failed here)
- Logo typed in a font; favicon; /favicon.ico 404; footer/newsletter wording and phone type ("move better" seen again under /data, shot r2-12). Open, nothing added, nothing closed.

## Tasks
- Organizer, desktop and phone: see what the walk found · 0 clicks · finished · "8 problems" vs 4 rows.
- Organizer: get problems to the town today (filing off) · 0 clicks, then nowhere · not finished · no recipient; typo in the line.
- Organizer: choose and send (preview on) · untick 4 → "Tick one to send", dimmed · finished up to Send (not pressed).
- Organizer: see results later (preview sent) · 0 clicks · finished · phone layout fine.
- Committee, phone and desktop: understand /data and ask for access · 0 clicks to the form (opens on it) · stopped before Send as briefed · no word on approval or timing.
- Committee: find /data · /walk-audits → "Get the walk audit data" · 1 click · finished.
- Partner: sign in and download · not checked (email only, no preview).
- Keith: approve a group · not checked (needs a real request email).

## Blind readers
- Board (A Strava Metro, B Replica, C ours /data, D Analyze Boston; unlabelled, dev badge masked): ranked B, A, D, C. Ours "cheapest and most template-made… generic rounded pill buttons and small chip boxes… a phone mockup pasted in beside a form… looks like a landing page generated from a component kit". Expected: "a free spreadsheet… small and volunteer-scale".
- Committee member: "The page never says who reads the request… or how long it takes… This is my biggest gap"; "'Spreadsheet or map file' (which? what's a map file?)"; "I can't tell whether my town has any walks."
- Organizer: "So the answer is 'wait'"; "Typo: yes. 'Somervilletakes'"; "the top says '8 problems flagged', but the list shows 4… It looks like a mismatch"; on photos, "I'm not told which ones, or whether they show people."
- Logo not re-asked: in site.md.

## Screenshots
docs/gate/shots/2026-12-12-r2-01-repairs-off-desk.jpg, -02-repairs-on-desk, -03-repairs-on-desk-none, -04-repairs-sent-desk, -05-repairs-sent-phone, -06-repairs-off-phone, -10-data-phone-top, -11-data-phone-form, -12-data-phone-picture, -13-data-desk, -30-board-blind, -32-blur-data-desk, -32-blur-repairs-sent-desk (all .jpg)
