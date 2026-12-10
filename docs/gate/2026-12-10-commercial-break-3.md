# Gate: Commercial Break contest page and official rules, four languages · gsi-website · 2026-12-10
Verdict: PASS WITH NOTES
Reviewed: The local server already running at http://localhost:53877 (it talks to the production database), in the built-in browser pane, tab "seed". mem-check said BUSY at the start and again at the end, so I started no server, no simulator and no typecheck.
- **/challenges/commercial-break, desktop 1440 × 900:** first screen and every section top to bottom (cb17-01 to 12).
- **Same page, phone 375 × 812:** 24 screens read top to bottom, set side by side in one sheet (cb17-20); first screen (cb17-21); a real tap on "Questions" in the section bar and on the first "Enter your ad" (cb17-22, 50).
- **/challenges/commercial-break/rules:** read in full in English; desktop top, phone top and end (cb17-13, 40, 41).
- **Spanish, Portuguese, Chinese:** first screen of each on a phone (cb17-30, 31, 32); the Spanish and Chinese contest pages read in full; the Portuguese headings, prize names, gift card, privacy and judges' lines; every string left the same as the English, on the contest page and the rules; rules sections 5, 7, 8 and 10 in each.
- **Edges:** the four share images (English and Chinese looked at, cb17-60; Spanish and Portuguese load), /icon.svg (cb17-61), /favicon.ico, a wrong address (cb17-51), the entry page (cb17-50, nothing typed).
- **Blind readers:** one fresh agent ranked a four-site board and judged the logo; one fresh agent read both pages as a 20-year-old film student in Worcester.
- Nothing was entered, requested, voted on or subscribed to.
Previous: docs/gate/2026-12-10-commercial-break-2.md

| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | yes | The identity in use counts for GSI, and Keith picked the bar_refs (gate.py check). The typed logo is in site.md. |
| 2 Tasks get done | yes | Every task finished: section bar jumps to Questions (cb17-22), "see official rules" opens the rules, "Enter your ad" opens the email step (cb17-50), each language's links keep the language. |
| 3 Did the work | yes | Nothing is asked on these two pages. |
| 4 First screen | yes | Desktop and phone say what to make, where the winners run, the deadline and one button, "Enter your ad" (cb17-01, 21, 30, 31, 32). On a phone the prize is below the first screen: under Next. |
| 5 Shape | yes | Section bar and Enter bar stay reachable down the whole phone page (cb17-20). Prizes are a list with pictures and big numbers. Body 16 to 17px; under 15px only the photo credits and NFL line (12px), the photo caption and "Sponsored" (13px) and the feed drawing (14px), as earlier records accepted. Rules body 15 to 16px. No sideways scroll at 375 in any language. |
| 6 Looks made for this | yes | Board cb17-70: the blind judge ranked ours third of four and named another site cheapest. Its notes on ours are on the plan for Fri Dec 11 or in site.md. Blur (cb17-71): giant title, photo, colour-bar band, not the common skeleton. |
| 7 Words | yes | The reader said what it is and that it is for them ("goes to college here", "the WRTA in Worcester") and would enter one video. Stumbles are under Next. |
| 8 True | yes | Dates, days of the week, prize amounts ($1,125 in all), the three years, takedown, who else may use the ad and what stays private say the same on the page, the rules and the share image, in all four languages. The softer differences (People's Choice and a finalist that already won; "sent to your email" for 13 to 17; "permanent") are carried under Next with days on the plan. |
| 9 It runs | yes | No console error on either page in any language beyond the 404s I caused (the wrong address, /favicon.ico). Typecheck not rerun by me (machine BUSY); it is on the plan for today, Next 1. |
| 10 Finished edges | yes | Share images load in four languages, same picture and "$500" line (cb17-60). Wrong address shows inside the header and footer with a Challenges button (cb17-51). Favicon items are in site.md. |
| 11 Nothing real left | yes | docs/os/build-plan.md now has a block "From gate reviews 2026-12-10" with a day for each of the five items and both runs' Next items (Thu Dec 10, Fri Dec 11, Mon Dec 14). No item on the plan is past its day. |
| 12 Measured | yes | Loading the rules page sent us.i.posthog.com/e/ and loaded the Google tag. |

## Earlier must-fix (from 2026-12-10-commercial-break-2.md)
1. Five findings from this morning's review were not fixed and had no day on the build plan · fixed · the plan's new block gives each a day: typecheck Thu Dec 10; rules section 7 prize names, the reader's stumbles, the Chinese headline face and photo-credit words, and the Enter button after rules section 12 all Fri Dec 11. On screen they are unchanged (rules section 7 still reads "Best video ad", "People's Choice" in Spanish, Portuguese and Chinese; "Photo:" still English; no Enter button at cb17-41), which is what the plan says.

## Must fix (most important first)
None.

## Next (not blocking; the builder puts each on the build plan with a day)
1. Carried, on the plan for today: the typecheck has not been rerun where a reviewer can see it. → Run `tsc --noEmit` when the machine is free, save the output beside the gate records, fix what it shows, before the go-live ask (gate 9).
2. New: on a phone the first screen never says what you win; the "$1,125 in gift cards, $500 for the best video" band is under the photo. The reader: "the first screen never says what I win. I had to scroll." → Put "$500 for the best video" in the first paragraph or beside the button on a phone (gate 4, cb17-21).
3. New, from the reader: nothing says whether an ad already posted elsewhere can be entered, or whether the maker can post it on their own account during the contest; "Up to 3 different ads" ("Different how?"); the page says the ad "shows on this page with the other entries" and no entries or place for them is on the page ("Where do I see the other entries?"); whether the card is picked before or after winning. → Copy skill and a reader test; show where entries will appear (gate 7).
4. New: Chinese names People's Choice two ways (人气奖 in the prize list, 观众选择奖 in the image-ad paragraph), finalist two ways (入围作品, 决选作品) and the rules link two ways (正式规则, 官方规则). Spanish and Portuguese give the same title two ways ("Dirección Ejecutiva Interina" for one judge, "Directora ejecutiva interina" for another; "Direção Executiva Interina", "Diretora executiva interina"); the plan names only the Chinese. Spanish and Chinese read "9 de febrero al 14 de febrero", "2月9日至2月14日". → One name each; add Spanish and Portuguese to the plan's judges item (gate 7).
5. New, from the reader: rules section 5 lets the ad promote "GSI's programs" and other groups' "own programs", while the page tells makers to "leave Green Streets' name and logo out of it"; the rules' taxes, publicity and original-file lines appear nowhere on the page. → One line in "Who owns my ad?" (gate 7).
6. Carried, on the plan for Fri Dec 11 and unchanged on screen: rules section 7 prize names in English in three languages; "Photo:" and "Photo by" in English; the Chinese headline face; no Enter button after rules section 12 (cb17-41); "Each ad can win one prize" then "each one can win" (reader: "I read that twice"); People's Choice "goes to the finalist with the most public votes"; "sent to your email"; whether posts already made come down.
7. Carried, on the plan for Thu Dec 10 and unchanged: rules section 5 "permanent", "where it practically can", "on any platform" (reader: "the 'permanent' bit and strangers' nonprofits running it make me hesitate").
8. Carried, on the plan for Fri Dec 11 and Mon Dec 14: the blind judge again said the hand-and-phone photo "looks like a pasted composite", the "$1,125 in gift cards" figure "looks small against a headline that large" and "the small grey text under the button is hard to read"; /enter and /rules have no test-card stripe; a shared link to /rules shows only "Green Streets Initiative" with no picture.

## Site-wide (in site.md, not failed here)
- The typed logo (blind judge: "Someone typed it in a font … At 16 pixels it is a line of small text and does not read as a brand", cb17-72), the favicon (cb17-61), /favicon.ico 404 (seen again), the footer's "Shift" lines and type size, the crowded header (blind judge: "The nav belongs to a different product … its lime-green pill clashes with the page"), the header at 200% text.
- Nothing new added or closed in this run.

## Tasks
- **Maker, phone, deciding whether to enter:** read the page top to bottom, tapped "Questions" in the section bar, then "see official rules", read sections 4, 5, 7, 8 and 10 · 2 taps · finished · stumble: the prize is not on the first screen.
- **Maker, phone, starting an entry:** tapped the first "Enter your ad" · 1 tap · reached the entry page's email step (stopped, nothing typed) · no stumble.
- **Maker who finished reading the rules, phone:** no Enter button at the end; "On this page" then "← Commercial Break", then "Enter your ad" · 3 taps · finished, with that stumble (cb17-41).
- **Spanish, Portuguese and Chinese readers:** title, first screen, prize list, privacy line, questions and rules are in their language; html lang follows; links keep ?lang; nothing cut off at 375. Left in English: names, places, the on-ad line, photo-credit words, rules section 7 prize names.
- **Someone sharing the link:** the contest page's share image loads in all four languages; the rules page's link has no picture.
- **Someone with a wrong address:** lands on a page inside the site with Home, Challenges and the app · 1 tap back to Challenges.

## Blind readers
- **Board (cb17-70; references are Keith's three, reference screenshots from 2026-12-09, ours from this run):** ranked Sony, Edit Fest, ours, Project Yellow Light. Cheapest: Project Yellow Light. On ours: "a bold headline and a real concept (TV colour bars), but it looks like one keen person made it, with a small organisation behind it."
- **Logo (cb17-72):** "Someone typed it in a font … It signals a volunteer-run organisation."
- **Reader (film student, Worcester):** "A contest … It is for me: 'goes to college here', and it names 'the WRTA in Worcester'. But the first screen never says what I win." Next: "Scroll for the prize, then read 'Who owns my ad?'" Trusted it less for "Other Massachusetts nonprofits … can do the same": "groups I can't name are running my video." Would enter: "Probably one WRTA bus video over winter break."

## Screenshots
All in /Users/keithanderson/gsi-website/docs/gate/shots/, prefixed 2026-12-10-cb17-:
- **Desktop:** 01-desk-first · 02-desk-prizes · 03-desk-shops · 04-desk-where-ads-run · 05-desk-advertise · 06-desk-dates-judges · 07-desk-judges-allowed · 08-desk-allowed · 09-desk-questions · 10-desk-closing · 11-desk-share · 12-desk-footer · 13-desk-rules-top
- **Phone:** 20-phone-full-length · 21-375-first · 22-375-questions-jump
- **Languages:** 30-es-375-first · 31-pt-375-first · 32-zh-375-first
- **Rules, phone:** 40-rules-375-top · 41-rules-375-end
- **Edges:** 50-enter-page · 51-404 · 60-share-en · 60-share-zh-Hans · 61-icon
- **Gate 6:** 70-board-blind · 71-ours-blur · 72-logo-large-and-16px
