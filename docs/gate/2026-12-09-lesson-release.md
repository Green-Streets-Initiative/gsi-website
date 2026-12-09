# Gate: learner release of liability for free bike lessons (form step, read-only page, email agree page) · gsi-website · 2026-12-09
Verdict: FAIL
Reviewed: the dev server already running at http://localhost:53877 (another session's; Fast Refresh was rebuilding while I worked, so the code was still changing). In the built-in browser at 1280 and 375 wide: /bike-lessons?terms=draft&zip=02144 (picked free times, filled Name and Email, both "Who is the lesson for?" choices; stopped before "Ask Mark": the brief forbids the final submit and my press with the request blocked was refused), /bike-lessons/release?terms=draft, and /bike-lessons/release/c1954…c1?terms=draft (error states, then agreed as a parent for the test learner; reopened). Read-only SQL to check the release row arrived and whether instructors hold the League Cycling Instructor number the release claims. Memory check said BUSY all review, so no typecheck and no new server.
Previous: none (first review)

| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | no | The release page and the email agree page render in DM Sans, the retired face; the lesson form beside them uses the street-sign type (11, 13 vs 02). The bar_refs Keith picked are contest pages, not this job, so the board uses my own picks. |
| 2 Tasks get done | no | The email agree task finished (16, 17) and its row arrived in lesson_releases. The form's own task (ask for a lesson with the release ticked) could not be finished: there is no test instructor or test mode, so the submit and its release errors are unchecked. |
| 3 We did the work | no | When a parent picks "My child", the Name and Email fields above are not relabelled. A parent types their own name, then is asked for it again as "Your name, as their parent or guardian" (04). The blind reader would have had to go back and change it. |
| 4 First screen | no | /bike-lessons answers its main question with one action (02, 01). The read-only release page has no heading, no date and no way back or forward: only a card of legal text, then the footer (10, 11). |
| 5 Shape | no | The release sits in a box 318px tall. On a phone it holds 1823px of text, about six boxfuls (06). With text at 200% it holds 5276px, about seventeen boxfuls (07). |
| 6 Looks made for us | no | The blind board ranked ours last and "cheapest or most template-made": "a cropped wheel on a green lane with no person", the stock credit, "small grey legal-release text" (23, 05). The blur shows the photo has lost its subject (25). |
| 7 Words | no | The reader: the release "felt like a cold shower"; "except in the two cases at the end of 'What you release'" sent them hunting in a tiny box; needing your own bike and helmet "only shows up in the release". The email page tells someone already matched to "read this before you ask for a lesson" (13). |
| 8 True | no | The release says "Your instructor is a League Cycling Instructor, certified by the League of American Bicyclists". All five active instructors, Mark included, have no LCI number on file, and lesson_certified_only is off. The page title says "Free adult bike lessons" while the release offers lessons for children. The hero alt text says Somerville; the photo is downtown Boston. |
| 9 It runs | no | No console errors in the tasks. Error states each say what to do (14, 15, 19), and reopening keeps the agreement (17). Typecheck not checked: I could not run it (memory BUSY), and the builder's 10:08 file shows 4 errors repo-wide. |
| 10 Finished edges | no | /bike-lessons has no share image, and its og:title, og:description and og:url are the home page's. At 200% text the form spills to 499px on a 375px screen and the release is cut off at the right (07). The 404 page is fine (28). The favicon is in site.md. |
| 11 Nothing real left behind | no | parity.md names the gap "the release text is English only in every language"; it is not on docs/os/build-plan.md with a day. |
| 12 Measured | no | Agreeing fires only $autocapture, with no named event, on the email page or the form. features.json has no entry for the release step. The lesson_releases row did arrive (signer parent, source page, 15:14:44 UTC). |

## Must fix (most important first)
1. A learner is told their instructor is a certified League Cycling Instructor, and none of the five active instructors (Mark, the one the form asks, included) has an LCI number on file, with the certified-only switch off. → Before the release goes live, either collect the numbers and turn lesson_certified_only on in the same step, or change the sentence to what is true today. Confirm the League of American Bicyclists has agreed to be named as a released party, or drop it. (gate 8, 03, SQL)
2. On a phone the release is a 318px box you scroll six times. At large text sizes it is seventeen scrolls and runs off the right edge of the screen. → Show the release at full height in the page, or behind a "Read the whole release" opener, with no fixed-height box. Fix the sideways overflow at large text. (gate 5, gate 10, 06, 07)
3. A parent can't tell whose name and email go in the boxes. → Ask "Who is the lesson for?" before Name and Email. When "My child" is picked, label the fields "Your child's first name" and "Your email (we write to you)", and drop the second parent-name box or prefill it. (gate 3, 04, reader)
4. The release makes the desktop form about 1550px tall. The photo beside it stretches from 1400×934 to 480×2008, so it shows a blurry, upscaled crop of wheels with no person. The blind board named it the cheapest of four. → Keep the photo at its own shape and make it stick while the form scrolls, rather than stretching to the column's height. (gate 6, 05, 23)
5. "Bring a bike with working brakes and tires, and wear a helmet" appears only inside the legal text, while every class listed above says "Bikes provided". → Say it in plain words beside the form ("Bring your own bike and a helmet"). For anyone without a bike, point to the classes. (gate 7, reader)
6. The read-only release page and the email agree page are in DM Sans, not the lesson page's type. The read-only page has no heading, no date the release took effect and no link back. → Use the lesson page's fonts. Add a heading, "In force since <date>" and an "Ask for a free lesson" link. (gate 1, gate 4, 10, 11, 13)
7. The email agree page opens with "Please read this before you ask for a lesson" to someone who has already asked and been matched. Its done page says "Your instructor" when we know the name. → On that page, lead with the instructor's name and what the release is for ("Mark is teaching your lesson. Before you ride, read and agree to this release"). (gate 7, 13, 16)
8. The page says "Free adult bike lessons" (title and description) while the release now offers lessons for children under 18. → Decide whether children can have a lesson. If yes, say so on the page; if no, remove "My child". (gate 8)
9. The hero photo's alt text says "Washington Street in Somerville, near Union Square". The photo shows the SL5 bus on Washington Street in downtown Boston (the Paramount and Opera House signs; the file is washington-st-boston.jpg). → Correct the alt text. (gate 8, 02)
10. A shared /bike-lessons link previews as the home page ("Green Streets Initiative", the home blurb, og:url = home) with no picture. → Give the page its own title, description, url and share image. (gate 10)
11. Agreeing to the release fires no named event. → Send lesson_release_agreed {source: form|page, signer} to PostHog and add the step to features.json. (gate 12)
12. The known gap "release text is English only" is not on the build plan. → Put it on docs/os/build-plan.md with a day, and give the Español, Português and 中文 pages at least a translated summary. (gate 11)
13. The form's submit with the release could not be checked. → Provide a test instructor or a test mode that sends no real email, so the next gate can finish the request end to end and see the release errors and free_lesson_code_requested arrive. (gate 2, gate 12)
14. "We'll ask Mark first" names a stranger with no photo or line about him, right before the learner signs away the right to sue him. → Add his photo and one line (where he teaches, how long), from the instructor's own page. (gate 7, reader)
15. "No group classes are posted right now" sits directly under a list of six classes, and the alert below says "lesson" for a class. → Say "None of these classes has a date posted right now" and "Get an email when a class is posted near you". (gate 7, 01, reader)
16. Typecheck was not run by the reviewer. → Run `nice -n 10 npx tsc --noEmit` when the memory check says OK and attach a clean result. (gate 9)

## Next (not blocking; the builder puts each on the build plan with a day)
None (first review: every finding is a must-fix).

## Site-wide (in site.md, not failed here)
- The typed Trebuchet wordmark. The blind reader again: "Someone typed the name in a font … nothing recognisable" (27).
- The favicon: not reopened as a new finding.
- The footer's unexplained "Shift app" / "Shift towns" headings.

## Tasks
- First-timer (adult, 02144): open /bike-lessons, type ZIP, pick times · 2 taps · finished. Stumble: on desktop the Eve cell showed a tick on a white cell after a tap, unlike the green PM cell (a focus state; looks unselected).
- First-timer: read and agree to the release in the form · scroll the inner box (6 boxfuls on a phone), choose "Me", tick · finished up to the submit. Stumbles: the inner scroll box; the bike-and-helmet rule appears only inside the legal text.
- First-timer: send the request · not finished (submit forbidden by the brief; no test instructor).
- Parent of a 15-year-old: same form, "My child" · not finished (submit). Stumble: Name and Email are not relabelled, and the parent is asked for their name twice.
- Matched learner from the email: open /bike-lessons/release/<token>, press Agree unticked (clear error), choose "My child", tick, press Agree without a parent name (clear error), type the name, Agree · 5 clicks plus typing · finished. The button greys while sending; the done state survives a reload; the row arrived in lesson_releases.
- Matched learner with a broken link · finished: "This link isn't working. Reply to any email about your lesson and we'll send a new one." (19)
- Anyone re-reading the release at /bike-lessons/release · finished reading. Stumble: no heading, no date, no way back.
- Keith/admin: the instructor's "Release: Agreed / Not yet" on the instructor's lesson page was not in scope and was not opened.

## Blind readers
- Board (rivals are my picks, not Keith's: Bike New York education, Cycle Confident, Bikeability; ours is the desktop form at the release step). Ranking: Bikeability, Bike New York, Cycle Confident, ours last. On ours: "Cheapest or most template-made: C… the photo is a cropped wheel on a green lane with no person in it… small grey legal-release text… looks like an off-the-shelf form kit." The reader would hesitate to give their email to ours: "It asks me to agree to a liability release before it has shown me who runs it." (The reader also cited the Next.js "N" dev badge; that exists only in dev and is not counted.)
- Logo: "Someone typed the name in a font; a design studio did not make this" (site.md).
- Persona reader (an adult in Somerville, not riding in traffic): understood it was a free one-on-one lesson and would ask Mark. On the release: "felt like a cold shower… 'That includes harm caused by their carelessness' stings". Would stop "if I didn't own a bike or a helmet… every class above says 'Bikes provided.'" As a parent: "I'd type my own name and email… then I'd realise the first 'Name' was probably meant for my kid." Also quoted "Who is Mark? There's no photo and nothing about him", and "No group classes are posted right now" sitting under a list of six classes (must-fix 14 and 15).

## Screenshots
docs/gate/shots/2026-12-09-lesson-release-01-form-phone-full.jpg
docs/gate/shots/2026-12-09-lesson-release-02-form-desk-first.jpg
docs/gate/shots/2026-12-09-lesson-release-03-form-desk-release.jpg
docs/gate/shots/2026-12-09-lesson-release-04-form-desk-child.jpg
docs/gate/shots/2026-12-09-lesson-release-05-desk-photo-stretched.png
docs/gate/shots/2026-12-09-lesson-release-06-form-phone-release.jpg
docs/gate/shots/2026-12-09-lesson-release-07-form-phone-200text.jpg
docs/gate/shots/2026-12-09-lesson-release-10-readpage-phone-full.jpg
docs/gate/shots/2026-12-09-lesson-release-11-readpage-desk.jpg
docs/gate/shots/2026-12-09-lesson-release-12-readpage-desk-end.jpg
docs/gate/shots/2026-12-09-lesson-release-13-agree-phone-full.jpg
docs/gate/shots/2026-12-09-lesson-release-14-agree-unticked-error.jpg
docs/gate/shots/2026-12-09-lesson-release-15-agree-parent-error.jpg
docs/gate/shots/2026-12-09-lesson-release-16-agree-done-phone.jpg
docs/gate/shots/2026-12-09-lesson-release-17-agree-reopened.jpg
docs/gate/shots/2026-12-09-lesson-release-18-agree-done-desk.jpg
docs/gate/shots/2026-12-09-lesson-release-19-agree-badlink.jpg
docs/gate/shots/2026-12-09-lesson-release-20-rival-bikenewyork.jpg
docs/gate/shots/2026-12-09-lesson-release-21-rival-cycleconfident.jpg
docs/gate/shots/2026-12-09-lesson-release-22-rival-bikeability.jpg
docs/gate/shots/2026-12-09-lesson-release-23-board-blind.jpg
docs/gate/shots/2026-12-09-lesson-release-24-board-labelled.jpg
docs/gate/shots/2026-12-09-lesson-release-25-ours-blur.jpg
docs/gate/shots/2026-12-09-lesson-release-26-phone-release-blur.jpg
docs/gate/shots/2026-12-09-lesson-release-27-logo.png
docs/gate/shots/2026-12-09-lesson-release-28-404.jpg
