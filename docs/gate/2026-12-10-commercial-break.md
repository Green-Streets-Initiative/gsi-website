# Gate: Commercial Break contest page and official rules, four languages · gsi-website · 2026-12-10
Verdict: FAIL
Reviewed: The local server already running at http://localhost:53877 (it talks to the production database), in the built-in browser pane, tab "seed". mem-check said BUSY both times I ran it, so I started no server, no simulator and no typecheck.
- **/challenges/commercial-break, desktop 1440 × 900:** every section top to bottom (cb15-01 to 14).
- **Same page, phone 375 × 812:** read top to bottom in 26 screens, stitched into one full-length picture (cb15-20). Also 390 × 844 at 200% text (cb15-52, 53).
- **/challenges/commercial-break/rules:** read in full in English; phone top and section 5 (cb15-40, 41).
- **Spanish, Portuguese, Chinese:** Spanish reached with the footer's own "Español" link, the other two by address. In each I read the first screen, the prize list, "Who owns my ad?", "Can I take my ad down later?", "Where the winning ads run", the judges, and rules sections 4, 5 and 7, and compared every line with the English page to find text left in English.
- **Edges:** the four share images, /icon.svg, /favicon.ico, a wrong address, 13 outside links.
- **Blind readers:** one fresh agent ranked a four-site board and judged the logo; one fresh agent read both pages as a 20-year-old film student in Worcester.
- Nothing was entered, requested, voted on or subscribed to.
Previous: docs/gate/2026-12-09-commercial-break-14.md

| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | yes | The identity in use counts for GSI, and Keith picked the bar_refs (gate.py check). The typed logo is in site.md. |
| 2 Tasks get done | **no** | On a phone, the floating "Enter by Sunday, January 17 / Enter your ad" bar sits on top of the last rows of the footer when the page is scrolled to its end. "Privacy policy", "Terms of use", "Contact" and info@gogreenstreets.org are underneath it and can't be tapped (cb15-22). Every other task finished. |
| 3 Did the work | yes | Nothing is asked on these two pages. The Spanish "Envía tu anuncio" button keeps Spanish on the entry page (cb15-50). |
| 4 First screen | yes | Desktop and phone say what to make, where the winners run, the deadline, one button "Enter your ad", and the section bar shows what else is there (cb15-01, 21, 30, 31, 32). |
| 5 Shape | yes | The section bar and the Enter bar stay reachable all the way down. Prizes are a list with pictures and big numbers. Body text is 16 to 17px; only photo credits and the NFL line are 12px, as earlier records accepted. Rules body is 16px. |
| 6 Looks made for this | yes | Board cb15-70: the blind judge ranked ours third of four and named another site (the yellow one) cheapest. Its notes on ours are already on the plan or in site.md. Blur (cb15-71) shows the big title, the photo and the colour-bar band, not the common skeleton. |
| 7 Words | yes | The reader said what it is, who it's for and that they'd "probably enter one video". Their stumbles are under Next. |
| 8 True | **no** | The contest page says "Your email, town and full last name stay private." Rules section 8 says accepting a prize "allows GSI to use the winner's name, town and ad to promote the contest and its programs", and rules section 10 says only the entry, its title and its credit name are public. The blind reader caught it unprompted. The two earlier contradictions (takedown, other nonprofits) are fixed in all four languages. |
| 9 It runs | yes | No console errors on either page in any language, at desktop or phone. All local links answer 200. Typecheck was not rerun (machine BUSY); yesterday's record shows 5 errors, none in these pages. The product has no test script. |
| 10 Finished edges | yes | Four share images opened: same picture, title and "$500 for the best video" line, each in its language (cb15-60). 200% text on a 390 phone cuts nothing in the judges or the questions (cb15-52, 53). The wrong-address page is now inside the site header and footer with a Challenges button (cb15-51). Favicon items are in site.md. |
| 11 Nothing real left | yes | Review 13 and 14's Next items are on docs/os/build-plan.md with a day (Thu Dec 10, Fri Dec 11). |
| 12 Measured | yes | Loading the rules page sent a PostHog event (us.i.posthog.com/e/) and a Google page_view. |

## Earlier must-fix (from 2026-12-09-commercial-break-14.md)
1. The page said a winning ad stays up; the rules said it can come down · fixed · "Yes, even if it won a prize … If it won, you keep your prize." in English, Spanish, Portuguese and Chinese, matching rules section 4 in each (cb15-10, and the page text in each language).
2. The page never said other nonprofits can run a winning ad · fixed · "Who owns my ad?" and "Where the winning ads run" now name the other Massachusetts walking, biking and transit nonprofits, community TV for finalists, and the three years, in all four languages; rules section 5 says the same (cb15-04, 10, 41).
3. Review 13's Next items had no day on the build plan · fixed · four dated lines under "From gate reviews 13 and 14".

## Must fix (most important first)
1. **A maker is promised their town stays private, and the rules let Green Streets publish a winner's town.** The page's "What do I need to enter?" says "Your email, town and full last name stay private." Rules section 8 says accepting a prize "allows GSI to use the winner's name, town and ad". Rules section 10 says only the entry, title and credit name are public, so the rules also disagree with themselves. → Pick one and say it in both places and all four languages. If winners' towns will be shown (results post, press), the page says "If you win, we may name your town with your credit name"; if not, section 8 drops "town" and says "the name the ad was entered under". Through the copy skill and a reader test; Keith's call on which (gate 8, page text; reader's answer 6).
2. **On a phone, the bottom of the page can't be used.** Scrolled to the end, the floating Enter bar covers "Privacy policy", "Terms of use", "Contact", the email address and half the copyright line. A parent checking the privacy policy before saying OK can't reach it from here. → Give the page bottom padding as tall as the bar while the bar is showing, or hide the bar once the footer is on screen, as it already hides beside the closing "Enter by Sunday" block (gate 2, cb15-22).

## Next (not blocking; the builder puts each on the build plan with a day)
1. In the Spanish, Portuguese and Chinese rules, section 7 lists the prizes by their English names ("Best video ad", "People's Choice"), while the contest page and the rules' own section 6 use the translated names ("Mejor anuncio en video", "人气奖"). → Use the translated prize names in section 7 (gate 7, rules text in es, pt-BR, zh-Hans).
2. The film-student reader's stumbles on the contest page:
   - "a title, one line on what your ad says, for a video, whether it's about walking, biking or transit, your name and town" (read twice)
   - "People's Choice … goes to the finalist with the most public votes": the rules skip a finalist that already won a prize
   - "Each prize is a digital gift card sent to your email": for 13 to 17 it goes to the parent
   - the takedown answer doesn't say whether posts already made come down
   - "$1,125 in gift cards: sounds big, but it's split six ways" (already on the plan as "lead with $500")

   → Copy skill and a reader test (gate 7).
3. The same reader on the rules, already on the plan for Thu Dec 10 and still as it was: "permanent" and "worldwide" beside the page's "three years"; "where it practically can"; "on any platform"; "and their own programs"; the section 5 title names only GSI (gate 7, cb15-41).
4. Chinese page: the section headlines ("六个获奖广告…") show in a thin fallback face beside the heavy English display type (cb15-33); judges' titles use a Latin comma; "Interim Executive Director" is translated two ways (临时执行总监, 临时执行董事). Photo credits ("Photo:", "Photo by") stay in English in all three languages. → Give Chinese headlines a heavy face, one translation, and translate the credit words (gate 6, 7).
5. The rules page ends with no way to enter: a maker who read to section 12 on a phone scrolls back to the top and taps "← Commercial Break", then "Enter your ad". → An "Enter your ad" button after section 12, with the Fri Dec 11 stripe-and-buttons work (gate 2, cb15-40).
6. Carried, on the plan for Fri Dec 11 and unchanged on screen: the blind judge again said the hand-and-phone "looks pasted onto the station photo", "the white BREAK box collides with the photo edge", and the $1,125 "reads as a small nonprofit" (gate 6, cb15-70); /enter and /rules have no test-card stripe (cb15-15, 50).
7. Run the typecheck when the machine is free and fix the 5 errors yesterday's record shows in other pages (gate 9).

## Site-wide (in site.md, not failed here)
- The typed logo (blind judge: "Someone typed the name in a font … at 16 pixels … does not register as a brand at all", cb15-72), the favicon, /favicon.ico still 404, the footer's "Shift" lines and type size, the crowded header ("crowded nav with tiny links"), the header at 200% text.
- Closed today: the bare 404. On the local server a wrong address now shows inside the header and footer with "Go to the home page", "Challenges" and "About the Shift app" (cb15-51). Check the live site after deploy.

## Tasks
- **Maker, phone, deciding whether to enter:** read the page top to bottom, then "Who owns my ad?" and "Can I take my ad down later?", then tapped "see official rules" and section 5 in the rules' list · 3 taps · finished · the page and the rules now agree on takedown and on who else can use the ad; they disagree on whether a winner's town is private.
- **Maker, phone, starting an entry in Spanish:** footer "Español", then "Envía tu anuncio" · 2 taps · reached the Spanish entry page (stopped there, nothing typed) · no stumble.
- **Maker checking the judges, desktop:** seven rows; the new row (Tiffany Cogell, Boston Cyclists Union) has the logo and the name linked to bostoncyclistsunion.org in a new tab; the other 12 links point where review 14 found them · finished.
- **Parent or maker looking for the privacy policy, phone:** scrolled to the end of the contest page · not finished: the links are under the Enter bar (cb15-22). The rules page's own "GSI Privacy Policy" link in section 10 works.
- **Spanish, Portuguese and Chinese readers:** page title, first screen, prize list, questions, judges and rules are in their language, html lang follows, nothing is cut off at 375. Left in English: names, places, the on-ad line, photo-credit words, and the rules' section 7 prize names.
- **Reader with 200% text, phone 390:** judges and questions wrap whole; the section bar scrolls sideways as built.
- **Someone sharing the link:** share images load in all four languages and match the page.

## Blind readers
- **Board (cb15-70; references are Keith's three, screenshots from 2026-12-09):** ranked Sony, Edit Fest, ours, Project Yellow Light. Cheapest: Project Yellow Light. On ours: "a bold headline and a real local photo give it energy, but the organizer is tiny plain text and the prize is $1,125. It reads as a small nonprofit trying hard."
- **Logo (cb15-72):** "Someone typed the name in a font."
- **Reader (film student, Worcester):** "A contest: make a 30 to 60 second video (or one image) … so me. Naming the WRTA made it feel less Boston-only." Would "probably enter one video". Takedown: "yes, even if it wins, and both pages agree". Other groups: "Both pages agree on that." Trusted it less because "the friendly page says 'three years' and the rules say 'permanent'", and named the town line against rules section 8.

## Screenshots
All in /Users/keithanderson/gsi-website/docs/gate/shots/, prefixed 2026-12-10-cb15-:
- **Desktop:** 01-desk-first · 02-desk-prizes · 03-desk-prizes-end · 04-desk-shops-run · 05-desk-advertise · 06-desk-dates · 07-desk-judges · 08-desk-judges-end-allowed · 09-desk-allowed · 10-desk-faq-own-down · 11-desk-faq2 · 12-desk-closing · 13-desk-share-credits · 14-desk-footer · 15-desk-rules-top
- **Phone:** 20-phone-full-length · 21-375-first · 22-375-bar-covers-footer-links
- **Languages:** 30-es-375-first · 31-pt-375-first · 32-zh-375-first · 33-zh-375-prizes
- **Rules, phone:** 40-rules-375-top · 41-rules-375-s5 · 42-rules-es-375 · 43-rules-zh-375
- **Edges:** 50-es-enter-page · 51-404 · 52-390-200pct-judges · 53-390-200pct-faq · 60-share-en, -es, -pt-BR, -zh-Hans · 61-icon.svg
- **Gate 6:** 70-board-blind · 71-ours-blur · 72-logo-large-and-16px
