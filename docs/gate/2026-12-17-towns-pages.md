# Gate: /programs/for-towns and /programs/town-challenge · gogreenstreets.org · 2026-12-17
Verdict: PASS
Reviewed: Vercel preview of branch towns/2026-12-offer at d73a3957 (confirmed on screen: both for-towns videos load with `#t=2` and show a frame, readyState 4), https://gsi-website-git-towns-f15f32-keith-andersons-projects-5437326c.vercel.app/programs/for-towns and /programs/town-challenge, in Claude in Chrome (signed in to Vercel). Desktop through a same-origin 1280-wide iframe; phone through same-origin 390-wide iframes, read top to bottom in full. Booking link opened to its slot list; no booking was made.
Previous: none (first review)

| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | yes | GSI identity in use (wordmark, green, Overpass/Trebuchet) on both pages; bar_refs set (docs/os/bar-refs.md). Logo item is parked in site.md. Shots 01, 05 |
| 2 Tasks | yes | Town staff: email link → for-towns → "See the challenge in full" → town-challenge → Book a call → Google booking page with open 30-minute slots Dec 17-23, 2 clicks. Print or save as PDF calls the print dialog. All 45 internal links on the page return 200. Shots 05, 18 |
| 3 Did the work | yes | Booking is one click to Keith's open slots; the mailto prefills subject and body; Print/PDF for passing to a boss. Shot 18 |
| 4 First screen | could be better | Both first screens say what it is, who for and how it's paid for, with one "Book a call" (shots 01, 05, 08, 12). No approved positioning for GSI (known gap, gate.py) |
| 5 Shape | could be better | Phone: for-towns 8,779px tall (about 7.9 phone screens of its own content before the shared footer), town-challenge 11,069px (about 10.8). Town-challenge has a sticky in-page bar with Book a call; for-towns does not. Grids used for goals and who-does-what; no text under 13px in the page's own content (captions 13-14px) |
| 6 Made for this | yes | Blind board (shot 20): reader ranked 6, 5, 2, 4, 1, 3; ours are 4th and 5th of six, not cheapest (that was Project Yellow Light, one of Keith's references). Blur (shot 21): green hero card + phone + two cards, a common skeleton. Real videos and the Bologna photo below the fold |
| 7 Words | yes | Planner reader named the offer, the funding and the next step, would book the call, "Nothing sounded like a machine"; picked our headline over the reference's ("answers my first question, which is how I'd fund it") |
| 8 True | yes | Fee law and Chapter 101 of 2026 sourced in Shift docs/programs/municipalities/state.json; Everett (hired 2023, 19 videos, 51% walk) and Frisoli (200+ surveyed) match the live study pages; Bologna figures credited to Tools of Change. No price asked, no payment |
| 9 Runs | yes | No console errors on either page load; videos play |
| 10 Edges | could be better | Favicon and 404 are the site-wide items in site.md (404 is the lone white card, shot 17). Both pages share the site's generic share card: og:title "Green Streets Initiative", the general description, og:url = home page, no og:image |
| 11 Nothing left | yes | No earlier record for these pages; site.md items unchanged |
| 12 Measured | could be better | GA4 outbound click to calendar.app.google arrived (204) on Book a call. The page's PostHog `town_challenge_cta` event did not load on the preview (no posthog on window), so it was not seen arriving |

## Must fix (launch blockers only, most important first)
None.

## Notes (at most five; the builder makes the feasible ones, no re-review)
1. Typo in town-challenge "Who does what": "Bring a table to one your town event" → "Bring a table to one of your town's events" (gate 7, shot 03)
2. Emailed links preview as the generic site card: both pages carry og:title "Green Streets Initiative", the site-wide description, og:url pointing at the home page and no image → set each page's openGraph title, description, url and an image (the hero phone or the Bologna photo) (gate 10)
3. A planner said procurement would ask whether "A full year" is a year cut up to stay under $10,000, and that the fee-money use needs finance's say-so → in for-towns "How you pay for it", say whether the full year is also one agreement under $10,000, and add town-challenge's own line "your finance office confirms what the fund pays for" (gate 8, shot 09)
4. Words the planner had to work out: "your December 31 fee report" → "your December 31 Uber and Lyft fee report"; the heading "Free" → "Free for every city and town" (gate 7, shots 08, 10)
5. for-towns runs about 7.9 phone screens with no way to the call between the hero and the end → add town-challenge's sticky in-page bar with "Book a call" (gate 5, shots 08-11)

## Site-wide (in site.md, not failed here)
Logo (parked by Keith), favicon, the lone-card 404 (seen again here, shot 17), the shared header, the long phone footer and its small type, the footer's different typeface. Nothing new added.

## Tasks
- Town staff (from the email link): read what it is and how it's paid for · 0 clicks · finished · none
- Town staff: see the full challenge · 1 click ("See the challenge in full") · finished · none
- Town staff: book a 30-minute call · 1 click from either page · finished to the slot list (not submitted) · opens in a new tab
- Town staff: pass it to a boss · 1 click (Print or save as PDF, desktop only) · finished · hidden on phone by design
- Town staff: write instead · 1 click (mailto with subject and body prefilled) · finished · none
- Town staff: check the past studies · 1 click each · both pages load, figures match

## Blind readers
Board (unlabelled, ours = 1 and 4): best funded Sony Future Filmmaker Awards; cheapest Project Yellow Light ("off-the-shelf WordPress theme"); ranking 6, 5, 2, 4, 1, 3. On ours: "Nothing is broken, but it reads as a generic SaaS template"; no photo in the first screen; the two pages share one layout.
Planner reader: "Yes, I'd book the call, mostly to get the price." Lost on "December 31 fee report", "once enough of them use Shift", "Walk/Ride Day", the bare "Free" heading. Trust: the under-$10,000 line next to "A full year"; would look up Chapter 101 before repeating it. Headline: ours over Project Yellow Light's, "answers my first question".

## Screenshots
docs/gate/shots/2026-12-17-towns-01-tc-desktop-1.jpg … 04-tc-desktop-4.jpg (town-challenge desktop, full length)
docs/gate/shots/2026-12-17-towns-05-ft-desktop-1.jpg … 07-ft-desktop-3.jpg (for-towns desktop, full length)
docs/gate/shots/2026-12-17-towns-08-ft-phone-0-2000.jpg … 11-ft-phone-6000-8000.jpg (for-towns phone, 390 wide, two consecutive slices per image)
docs/gate/shots/2026-12-17-towns-12-tc-phone-0-2000.png … 16-tc-phone-8000-10000.png (town-challenge phone)
docs/gate/shots/2026-12-17-towns-17-404.jpg
docs/gate/shots/2026-12-17-towns-18-booking-page.jpg
docs/gate/shots/2026-12-17-towns-20-board-blind.jpg (1 for-towns, 2 Rails to Trails, 3 Project Yellow Light, 4 town-challenge, 5 Filmsupply Edit Fest, 6 Sony; references from the 2026-12-08 and home-board captures)
docs/gate/shots/2026-12-17-towns-21-blur-ft.jpg
