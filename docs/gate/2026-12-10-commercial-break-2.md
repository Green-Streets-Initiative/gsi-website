# Gate: Commercial Break contest page and official rules, four languages · gsi-website · 2026-12-10
Verdict: FAIL
Reviewed: The local server already running at http://localhost:53877 (it talks to the production database), in the built-in browser pane, tab "seed". mem-check said BUSY, so I started no server, no simulator and no typecheck.
- **/challenges/commercial-break, desktop 1440 × 900:** first screen and every section top to bottom (cb16-01 to 05).
- **Same page, phone 375 wide:** read top to bottom, stitched into one full-length picture (cb16-20); first screen at 375 × 812 (cb16-21); the page end, scrolled there by wheel, and a real tap on "Privacy policy" (cb16-22, 23).
- **/challenges/commercial-break/rules:** read in full in English; desktop top, phone top and end (cb16-06, 40, 41).
- **Spanish, Portuguese, Chinese:** first screen and prize list of each on a phone (cb16-30, 31, 32); the privacy line, shop count and photo credits on each contest page; rules sections 5, 7, 8 and 10 in each, read against the English.
- **Edges:** the four share images (cb16-60), /icon.svg, /favicon.ico, a wrong address (cb16-51), the entry page reached by the Enter button (cb16-50, nothing typed).
- **Blind readers:** one fresh agent ranked a four-site board and judged the logo; one fresh agent read both pages as a 20-year-old film student in Worcester.
- Nothing was entered, requested, voted on or subscribed to.
Previous: docs/gate/2026-12-10-commercial-break.md

| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | yes | The identity in use counts for GSI, and Keith picked the bar_refs (gate.py check). The typed logo is in site.md. |
| 2 Tasks get done | yes | Every task finished. On a phone the Enter bar slides away at the page end and "Privacy policy" opened /privacy on a tap (cb16-22, 23). |
| 3 Did the work | yes | Nothing is asked on these two pages. |
| 4 First screen | yes | Desktop and phone say what to make, where the winners run, the deadline and one button, "Enter your ad"; the section bar shows what else is there (cb16-01, 21, 30, 31, 32). |
| 5 Shape | yes | Section bar and Enter bar stay reachable. Prizes are a list with pictures and big numbers. Body 16 to 17px; under 15px only photo credits and the NFL line (12px), the photo caption and "Sponsored" (13px) and the feed drawing and score digits (14px), as earlier records accepted. Rules body 15 to 16px. |
| 6 Looks made for this | yes | Board cb16-70: the blind judge ranked ours third of four and named another site cheapest. Its notes on ours are on the plan for Fri Dec 11 or in site.md. Blur (cb16-71): giant title, photo, colour-bar band, not the common skeleton. |
| 7 Words | yes | The reader said what it is, that it is for them, and "Yes, one video". "Nothing sounded like an ad." Stumbles are under Next. |
| 8 True | yes | Rules section 8 now says GSI may use "the ad, with the name shown on it" in English, Spanish, Portuguese and Chinese; no rule publishes a town, so "Your email, town and full last name stay private" holds. Takedown and partner use still match. The softer differences the reader listed are under Next, as before. |
| 9 It runs | yes | No console error on either page in any language beyond the 404s I caused (the wrong address, /favicon.ico). Typecheck not rerun (machine BUSY); it is in the must-fix paperwork below. |
| 10 Finished edges | yes | Four share images opened, each in its language, same picture and "$500" line (cb16-60). Wrong address shows inside the header and footer with a Challenges button (cb16-51). Favicon items are in site.md. |
| 11 Nothing real left | **no** | This morning's record left seven Next items. Two were already on docs/os/build-plan.md. The other five are neither fixed on screen nor on the plan: the plan's newest Commercial Break heading is still "From gate reviews 13 and 14". |
| 12 Measured | yes | Loading the rules page sent us.i.posthog.com/e/ and loaded the Google tag. |

## Earlier must-fix (from 2026-12-10-commercial-break.md)
1. The page promised a maker's town stays private and the rules let GSI use a winner's town · fixed · rules section 8 reads "allows GSI to use the ad, with the name shown on it" ("con el nombre que aparece en él", "com o nome que aparece nele", "连同广告上显示的名字"); section 10 still says only the entry, title and credit name are public (rules text, all four languages).
2. On a phone the Enter bar covered the footer's last links · fixed · at the page end the bar is off screen, the links sit at 740 to 780px of an 812px screen with nothing over them, and a tap on "Privacy policy" opened the policy (cb16-22, 23).

## Must fix (most important first)
1. **Five findings from this morning's review are not fixed and have no day on the build plan.** → Fix each, or add a "From gate review 2026-12-10" block to docs/os/build-plan.md with a day for each (gate 11):
   - Rules section 7 lists prizes by their English names ("Best video ad", "People's Choice") in Spanish, Portuguese and Chinese, while section 6 and the contest page use the translated names.
   - The reader's stumbles on the contest page: the "a title, one line on what your ad says, for a video, whether it's about…" sentence; People's Choice "goes to the finalist with the most public votes" (the rules skip a finalist that already won); "sent to your email" (13 to 17: the parent's).
   - Chinese: section headlines in a thin fallback face (cb16-32); "Photo:" and "Photo by" left in English in all three languages.
   - The rules page ends at section 12 with no "Enter your ad" button (cb16-41).
   - Run the typecheck when the machine is free and fix the 5 errors the 2026-12-09 record shows.

## Next (not blocking; the builder puts each on the build plan with a day)
1. New: a shared link to the rules page shows only "Green Streets Initiative" with no picture (og:title is the site name, no og:image). → Give /rules the contest's share image and the title "Official rules: Commercial Break" in each language (gate 10).
2. New, from the reader: "The six winning ads" beside "up to 10 finalists" and "the ten finalists" ("six or ten?"); "Each ad can win one prize" then "each one can win"; "Save for a post / Save for a story" ("save what?"); rules section 10 says only the entry, title and credit name are public, while the page and section 4 say the AI answer shows on the ad's page; the rules say a YouTube, Vimeo or TikTok link must stay up until winners are announced and the page doesn't; the page's takedown answer leaves out that a finalist comes out of the vote. → Copy skill and a reader test (gate 7).
3. New: the Chinese first headline breaks 广告 across two lines ("六个获奖广 / 告在超级碗") (cb16-32). → Fix with the Chinese headline face (gate 6).
4. Carried, on the plan for Thu Dec 10 and unchanged on screen: rules section 5 "permanent" and "worldwide" beside the page's three years (reader: "the permanent license annoys me"), "where it practically can", "on any platform", "and their own programs", the section title names only GSI (gate 7).
5. Carried, on the plan for Fri Dec 11 and unchanged: the blind judge again said "the phone-in-hand photo looks like a pasted mock-up", "the headline also crashes into the photo edge", and the "$1,125 in gift cards" prize "is small and says so loudly"; /enter and /rules have no test-card stripe (gate 6, cb16-70, 50, 06).

## Site-wide (in site.md, not failed here)
- The typed logo (blind judge: "Someone typed it in a font … No studio drew this"; at 16px "it does not read as a brand", cb16-72), the favicon, /favicon.ico 404 (seen again), the footer's "Shift" lines and type size, the crowded header ("crowded with ten unrelated links"), the header at 200% text.
- Nothing new added or closed in this run.

## Tasks
- **Maker, phone, deciding whether to enter:** read the page top to bottom, tapped "see official rules", read sections 4, 5, 8 and 10 · 1 tap · finished · page and rules agree on what stays private, takedown and who else can use the ad.
- **Maker, phone, starting an entry:** tapped the first "Enter your ad" · 1 tap · reached the entry page's email step (stopped, nothing typed) · no stumble.
- **Parent or maker looking for the privacy policy, phone:** scrolled to the page end, tapped "Privacy policy" · 1 tap · finished (cb16-22, 23).
- **Maker who finished reading the rules, phone:** no Enter button at the end; back to the top, "← Commercial Break", then "Enter your ad" · 2 taps and a long scroll · finished, with that stumble (cb16-41).
- **Spanish, Portuguese and Chinese readers:** title, first screen, prize list, privacy line and rules are in their language; html lang follows; nothing cut off at 375. Left in English: names, places, the on-ad line, photo-credit words, rules section 7 prize names.
- **Someone sharing the link:** the contest page's share image loads in all four languages; the rules page's link has no picture.

## Blind readers
- **Board (cb16-70; references are Keith's three, screenshots from 2026-12-09):** ranked Sony, Edit Fest, ours, Project Yellow Light. Cheapest: Project Yellow Light. On ours: "The boldest idea of the four … and the clearest offer, but it reads as a clever small organisation, not a funded one."
- **Logo (cb16-72):** "Someone typed it in a font."
- **Reader (film student, Worcester):** "A contest. Make a 30 to 60 second video or one image … Yes, me: phone is enough, and it names the WRTA and Worcester Union Station." Next: "Tap 'Enter your ad' … I'd check the music rule first." Trusted it less for "free, worldwide, non-exclusive and permanent license. The page never says permanent." Would enter: "Yes, one video."

## Screenshots
All in /Users/keithanderson/gsi-website/docs/gate/shots/, prefixed 2026-12-10-cb16-:
- **Desktop:** 01-desk-first · 02-desk-prizes · 03-desk-shops-run-advertise · 04-desk-dates-judges-allowed · 05-desk-questions-closing · 06-desk-rules-top
- **Phone:** 20-phone-full-length · 21-375-first · 22-375-footer-links-clear · 23-375-privacy-opened
- **Languages:** 30-es-375-first · 31-pt-375-first · 32-zh-375-first
- **Rules, phone:** 40-rules-375-top · 41-rules-375-end
- **Edges:** 50-enter-page · 51-404 · 60-share-en, -es, -pt-BR, -zh-Hans
- **Gate 6:** 70-board-blind · 71-ours-blur · 72-logo-large-and-16px
