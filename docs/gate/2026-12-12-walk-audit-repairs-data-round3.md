# Gate: Walk audit repairs card (organizer results) and partner data portal (/data) · gsi-website · 2026-12-12 (round 3)
Verdict: FAIL
Reviewed: The dev server already running at http://localhost:3001 (code at c1dfa118), in the built-in browser at 1280x800 and 375x812 (viewport reset after). mem-check said BUSY, so I started nothing and ran no typecheck (the builder reports it passed). Results page /walk-audit/results/7a1f…3c68 in its real state (town off): all ticked, all unticked. Also ?preview=on and ?preview=sent. Send was never pressed. /data signed out at both widths, with no form sent. /data?preview=partner at both widths: walk opened, "Paths after snow" tab, spreadsheet download caught in the page without saving a file. /data?walk=<id> signed out. Board: round 1's three rival shots (my picks, not Keith's) beside today's /data. Console: only PostHog's "could not load recorder"; the red "Issues" badge is the dev overlay showing that one message.
Previous: docs/gate/2026-12-12-walk-audit-repairs-data-round2.md (and docs/gate/2026-12-12-walk-audit-repairs-data.md)

| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | yes | GSI identity in use counts. Logo and favicon items are in site.md. |
| 2 The tasks get done | no | The organizer can't tell when the town gets the repairs. Reader: "I honestly can't tell if that's today or never" (r3-06). The after-tap "Done" state has no preview, so I could not see it (Send not pressed, as briefed). The partner task now finishes: preview, open walk, CSV download (r3-17, r3-18). Keith's approve page is still not seen: there is no preview, and its only way in sends real email. |
| 3 We did the work for them | yes | Rows come preselected. One tap queues the filing, and Green Streets files it (r3-01). |
| 4 First screen | yes | Desktop /data opens on Ask for access (r3-13). On a phone the button now sits below the picture (r3-10): see Next. |
| 5 Shape | yes | Card and portal fit at both widths (r3-06, r3-15). Partner facts are numbers and meters (r3-18). Nothing under 14px in the main area. |
| 6 Looks made for this product | yes | Blind board (r3-30): /data ranked 3rd of 4. The reader named Analyze Boston, not ours, as the cheapest: "B… clean and coherent… looks like a small nonprofit, leads with a form, not proof". Rows still carry a dot caption (Must fix 5). |
| 7 Words | no | Organizer: "'Signs on with us' is vague; sounds like a business deal." Committee: "I can't preview any data first." Nothing read as an ad except the site-wide footer (in site.md). |
| 8 True | no | The button says "Send 4 to Somerville", but nothing is sent until the town signs on. Reader: "the button says 'Send' while the text says it waits" (r3-01, r3-06). The chip says "8 problems flagged" and the card lists 4. Reader: "where did the other 4 go" (r3-01). |
| 9 It runs | yes | No error besides PostHog's recorder. "Tick one to send" works (r3-02). The "Paths after snow" empty state has a way forward (r3-16). The download builds a CSV. Typecheck: builder's report (not run here, machine BUSY). |
| 10 Finished edges | yes | 404 and og tags were checked in round 2 and are unchanged. Twitter tags are still under Next. |
| 11 Nothing real left behind | no | Earlier must-fix 2, 3 (in part), 6 (approve page), 7 (features.json) and 8 (dot caption) are not done. build-plan.md has no line for these screens. |
| 12 Measured | no | The events are in now (walk_audit_repairs_sent, data_portal_access_asked, data_portal_signin_link_sent). None could be fired without a send, so none was seen arriving. Neither feature is in features.json. |

## Earlier must-fix
1. "Somervilletakes" typo · fixed · that line is gone (r3-01, r3-06).
2. "8 flagged" vs 4 rows, and the photo promise · partly fixed · the photo words are gone, and the line "Where most walkers said no to something the town fixes" was added. The reader still asks where the other 4 went (r3-01). Not fixed.
3. The organizer has nowhere to send today · partly fixed · they can now queue the repairs (r3-01). But the button says Send when nothing is sent, "signs on" is unexplained, and the after-tap state can't be seen (no preview). Not fixed.
4. /data looks like a component-kit page · fixed against the gate · board r3-30 ranks it 3rd of 4 and doesn't name it cheapest. "Show the data" is not done (moved to Next).
5. Who approves, and how long, before asking · fixed · "Keith Anderson at Green Streets approves each group, usually within a week" sits above the button (r3-12).
6. Partner portal and approve page can't be seen · partly fixed · the partner preview works (r3-14 to r3-18). The approve page has no preview. Not fixed.
7. Measurement · partly fixed · events are added. features.json has no entry. Not fixed.
8. Dot captions, one icon, placeholder, typecheck · partly fixed · icons now differ by kind and the placeholder reads "e.g. Arlington" (r3-11). Rows still read "Corner by the start · 3 of 3 walkers flagged it" (r3-01). Broken sidewalk and Faded crosswalk share one icon. Typecheck per the builder.

## Must fix (most important first)
1. The button says "Send 4 to Somerville" but nothing goes until the town "signs on", and no one can say when. → Name what it does today (for example "Queue 4 for Somerville's 311"). Explain "signs on" in plain words, or give the step the organizer can take now (Somerville 311 link). (gates 2, 7, 8; r3-01, r3-06)
2. After the tap, the "Done. We send these…" state can't be seen without recording a real confirmation. The lead (it needs checking on screen): the list the card gets back does not seem to carry what was unticked (repairs_skipped is written by walk-audit-file but not read by walk_audit_repairs in 01979). So unticked rows may show under "Done. We send these" as if they will go. → Add ?preview=confirmed with one row unticked. Show unticked rows as "Not sending". Re-gate. (gates 2, 8)
3. The chip says "8 problems flagged" above a card of 4. → Say in the card that the 8 flagged spots are in Stop by stop, or list them. Or rename the chip so the two counts don't collide. (gate 8, r3-01)
4. Keith's approve page still has no preview. → Add a dev preview, as /data has, so it can be gated without sending email. (gate 2)
5. Dot-separated row caption ("Corner by the start · 3 of 3 walkers flagged it"), and Broken sidewalk shares Faded crosswalk's icon. → Put the place on its own line, and give each kind its own icon. (gate 6, r3-01)
6. Not in features.json, and nothing on build-plan.md. → Add both features with their events. Put the Next items below on the plan with days. (gates 11, 12)

## Next (not blocking; the builder puts each on the build plan with a day)
1. On a phone, /data's first screen is the picture and headline. Ask for access sits below the fold. Reader: "I could tell what it was, but I couldn't tell what to do" (r3-10). → Shrink the picture, or put the button above it. (gate 4)
2. /data shows none of the data a group gets. Reader: "no sample of the data and no list of towns". → A few rows of the download, or a sample meter card like the partner view's (r3-18). (gate 6/7)
3. The partner view says "2 stops · 1 problems" (r3-15). → "1 problem". (gate 7)
4. Partner view: "Download (WalkMass fields)" and "Map file (GeoJSON)" bring back the jargon the public page dropped. The walk card has a dot caption strip, "Somerville · Nov 14, 2026 · 9 walkers · Preview neighbors group" (r3-17). → Plain words, and the facts as chips. (gates 6, 7)
5. The CSV's "view" link (/data?walk=<id>) shows a signed-out reader the plain ask form, with no word about the walk (r3-19). → Say "Ask for access to see this walk". (gate 2)
6. Carried from round 2: twitter:title and description are generic, and the share picture is a tall crop. Also, no link to /data from the results page. (gates 10, 2)

## Site-wide (in site.md, not failed here)
- Logo typed in a font; favicon; /favicon.ico 404; footer and newsletter wording ("new ways to move better", seen again in r3-12; the committee reader called it marketing); footer phone type. All open. Nothing added, nothing closed.

## Tasks
- Organizer, desktop and phone, real state: see the repairs · 0 clicks · finished · "8 flagged" vs 4.
- Organizer: untick all · 4 clicks · "Tick one to send", dimmed · finished (r3-02).
- Organizer: get repairs to the town · 1 tap (not pressed) · not finished as a person · button verb vs "the day the town signs on". The after-tap state can't be seen.
- Organizer: town-on and weeks-later states (preview) · 0 clicks · finished (r3-03, r3-04).
- Committee, phone and desktop: understand /data and ask · scroll past the picture on a phone · stopped before Send, as briefed · approval and timing now stated.
- Partner (preview): see walks, open one, download · 2 clicks · finished · a CSV came back with one row (caught in the page, not saved). Snow tab empty state fine.
- Keith: approve a group · not checked (no preview; real email only).

## Blind readers
- Board (A Analyze Boston, B ours /data, C Strava Metro, D Replica): ranked D, C, B, A. Cheapest: A. Ours: "clean and coherent but looks like a small nonprofit… leads with a form, not proof."
- Organizer: "I honestly can't tell if that's today or never"; "'Signs on with us' is vague; sounds like a business deal"; "the chip says 8 problems flagged but the card lists 4"; on unticked rows: "I don't know if it's deleted, saved for later, or I can still send it afterwards."
- Committee: "I can't preview any data first, so I'd be asking blind"; "about a week" understood; "Stay in touch… new ways to move better sounds like marketing"; on phone: the access button "is cut off".
- Logo not re-asked: in site.md.

## Screenshots
docs/gate/shots/2026-12-12-r3-01-repairs-off-desk, -02-repairs-off-none-desk, -03-repairs-on-desk, -04-repairs-sent-desk, -05-repairs-off-phone-top, -06-repairs-off-phone-send, -10-data-phone-top, -11-data-phone-form, -12-data-phone-bottom, -13-data-desk, -14-partner-phone-top, -15-partner-phone-walk, -16-partner-phone-snow-empty, -17-partner-desk, -18-partner-desk-walk-open, -19-data-walk-link-signed-out, -30-board-blind, -32-blur-data-desk, -32-blur-repairs-off-desk (all .jpg)
