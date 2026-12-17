# Gate: Start biking front door (/start-biking -> /together/start) · gsi-website · 2026-12-17
Verdict: PASS (checks): waiting for Keith's first look
Reviewed: localhost:3317 at 375px and desktop: /start-biking, both answer links, /bike-lessons#street-lesson, /together/start (empty submit, full submit with keith+testcob@gogreenstreets.org), ?lang=es on both. Machine was BUSY on the memory check, so the blind-reader agents and the rival board were not run (see Blind readers).
Previous: none (first review)
| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | could be better | Live GSI look; bar_refs exist; logo item is in site.md |
| 2 Tasks get done | yes | Ad -> /start-biking -> neighbor -> form -> sent in 4 taps plus typing; lesson link lands on the lesson form |
| 3 Did the work | yes | Address autocomplete; no sign-in; no work address asked (shot 02) |
| 4 First screen | yes | One question, two photo answers, verb-less but obvious cards (shot 01, 06) |
| 5 Shape | yes | Phone page is about 1.5 screens, 16 words; photos are over half the first screen |
| 6 Looks made for this product | could be better | Photo cards are clean; board and blind rank not run (machine busy) |
| 7 Words | could be better | Plain; lesson photo is a T station, not a lesson (note 1) |
| 8 True | yes | "7 people near you" shown after send came from the live count; example match is labelled "Example match" |
| 9 It runs | yes | No red screen; only the dev badge (PostHog item already in site.md) |
| 10 Accessible/legal | yes | Terms link and 18+ checkbox; empty box shows "Check the box to agree" (shot 03) |
| 11 Spanish | could be better | Both pages translate; see note 3 |
| 12 Measured | yes | utm_source=start-biking on both links |
## Must fix
none
## Notes
1. The "Not yet, or I feel wobbly" card shows a T station with bike racks, not anyone learning to ride; use a lesson photo if one is in the library (gate 5/6, shot 01).
2. Photo credits on /start-biking sit as 13px dark pills over the picture and cover part of the photo; move to a small line under each card (gate 5, shot 01).
3. /together/start?lang=es: the form briefly shows only "Abriendo Shift Together" before the form appears; fine once loaded, but a blank wait on slow phones (gate 7).
4. The sent card repeats the email and "Use a different email" below a big circle; the circle could carry the count instead of repeating it above (gate 5, shot 04).
## Site-wide (in site.md, not failed here)
Logo, footer type under floor, PostHog console error: already listed.
## Tasks
Newcomer: tap ad page -> "Yes, but traffic worries me" -> street typed, autocomplete picked, "Weekday mornings", email, terms, send: finished, 7 taps + 2 typed fields; empty terms gives a clear red message. Lesson path: "Not yet" opens /bike-lessons#street-lesson with the ZIP form. Easy rides link points to /events?level=easy. Spanish: both pages load fully translated.
## Blind readers
Not run: memory check said BUSY, and the page is a two-card front door with the same photos as live pages. Not a pass of gate 6 on pictures; listed as "could be better".
## Screenshots
docs/gate/shots/2026-12-17-sb-01-start-biking-phone.jpg, -02-together-start-phone, -03-terms-error-phone, -04-sent-circle-phone, -05-es-together-phone, -06-start-biking-desktop
