# Gate: /shift/commute?town=jp (JP to Back Bay, by bike) · gsi-website · 2026-12-18
Verdict: PASS (checks): waiting for Keith's first look
Reviewed: live https://www.gogreenstreets.org/shift/commute?town=jp in headless Chrome at 375 and 1280 wide. Typed 50 Burroughs Street and 500 Boylston Street, picked each from the list, ran the trip on both widths. Seen on screen: the JP headline, bike bars and Jamaica Pond photo.
Previous: none (first review)
| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | yes | GSI wordmark and greens; bar_refs set; logo parked in site.md. phone-01 |
| 2 Tasks | yes | Two addresses picked, one button, result in about 12 s on phone and desktop: 3 clicks plus typing. phone-06, desk-06 |
| 3 Did the work | yes | $40 parking prefilled from the town; bike chosen as the pick; "Arrive by 9:00" preset |
| 4 First screen | yes | Headline, two bars (bike 28 min vs drive 29-42), form with the button, all in the first phone screen. phone-01 |
| 5 Shape | could be better | Phone page 3,556px (about 4.4 screens) before the result; the result sheet is long but navigable |
| 6 Looks made for this | could be better | Board against references not built this run (not checked). The fresh reader called it less template-made than a typical commuter-app page; stray lowercase "starbucks" map label looks cheap |
| 7 Words | could be better | Reader understood it at once ("the headline names me and my route"). Lost on "the price in Adjust costs" |
| 8 True | yes | Result said $41 a day cheaper, 28-29 min bike vs 27-39 drive; matches the headline. No payment asked |
| 9 Runs | yes | No console errors on either width; no sideways scroll at 375 |
| 10 Edges | yes | og:image share-jp.jpg 1200x630 with JP alt, og:title and url set; 67 links, none failing; favicon and 404 are site-wide |
| 11 Nothing left | yes | New page |
| 12 Measured | not checked | Events not inspected |

## Must fix (launch blockers only, most important first)
None.

## Notes (at most five)
1. The result's app line still sells trains: "Get Shift free: ... bus and train delays and times", plus two app shots captioned "Next buses and trains" and "Bus and train trips unlock rewards" → for bike towns say "your ride to work each morning with the weather and Bluebikes near you" and drop or recaption the rewards shot (gate 7, phone-06, phone-08-scroll1)
2. "the price in Adjust costs" means nothing to a reader → "the garage price we assumed; change it below" (gate 7, phone-06)
3. The table lists a "Bike, then train" row (Stony Brook) and a Route 39 bus row under a bike answer → shared advisor, set aside for bike towns or relabel the first "Bike + Orange Line" (gate 7, result text)
4. The map pin for 500 Boylston reads "starbucks" in lowercase → hide POI names on the work pin (gate 6, phone-06)
5. $41 against $40 parking: the headline saving is car total less upkeep; the Sum card explains it only on the page before the form → one line in the result: "$40 parking + $2.36 gas, less $0.92 upkeep" (gate 7)

## Site-wide (in site.md, not failed here)
Logo, favicon, header, footer type and length, 404, and the shared advisor's small result text. Nothing new added.

## Tasks
- Fed-up commuter: see answer from the ad headline · 0 clicks · finished · none
- Fed-up commuter: type home and work, pick each, run · 3 clicks · finished · none
- Fed-up commuter: change parking price · not done (offered by "Change something")
- Fed-up commuter: get the app · badges on first phone screen and result · not clicked

## Blind readers
Reader (JP driver): understood it, would type addresses; lost on "Adjust", the lowercase "starbucks" pin, $41 vs $40, and the train/bus app line. Less template-made than a typical commuter page. No board was built.

## Screenshots
docs/gate/shots/2026-12-18-jp-phone-01-first.png, phone-06-result-top.png, phone-08-scroll1.png, phone-08-scroll2.png, desk-06-result-top.png, desk-08-scroll2.png, desk-09-404.png
