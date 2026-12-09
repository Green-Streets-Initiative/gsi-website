# Gate: learner release of liability for free bike lessons (lesson form, read-only release page, email agree page, /bike-lessons share preview) · gsi-website · 2026-12-09
Verdict: FAIL
Reviewed: the dev server already running at http://localhost:53877 (reused; nothing started). In the built-in browser at 1280 and 375 wide: /bike-lessons?terms=draft&test=1 (typed "Somerville" and sent an adult request on desktop; typed 02474 and sent a parent request on a phone; test mode, nothing saved or emailed), "Choose someone else", the full-length phone page, the page at 200% text; /bike-lessons/release?terms=draft (phone and desktop); /bike-lessons/release/c1955…c1?terms=draft (all error states, agreed as a parent, reopened) and a broken token; a wrong address (404); the /bike-lessons head tags and share image. Read-only SQL: lesson_teachers (League profile ids, checked today), app_feature_flags, lesson_terms, the lesson_teachers_for matching function, lesson_releases. Opened Mark's and Laura's League listings on bikeleague.org. Memory check said BUSY three times (up to 211 MB/s), so no typecheck was run.
Previous: docs/gate/2026-12-09-lesson-release-2.md (and docs/gate/2026-12-09-lesson-release.md)

| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | yes | Lesson page type (Overpass headings, Trebuchet body) on all three pages (r3-01, r3-14, r3-18). The typed wordmark and favicon are in site.md. |
| 2 Tasks get done | yes | Adult request sent from a typed town in 5 taps plus typing (r3-06); parent request sent on a phone (r3-12); email page agreed as a parent and its lesson_releases row arrived (signer parent, source page, 16:30:05 UTC; r3-23); reopening shows "Thanks, that's done" (r3-24). Buttons grey with "Sending…" while working (r3-05, r3-22). "Choose someone else" lists Laura, Mark and Evan (r3-33). |
| 3 We did the work | yes | Instructor picked from ZIP and times; "Who is the lesson for?" first, fields relabel for a parent (r3-10). The email page now preselects nothing and asks (r3-19, r3-20). |
| 4 First screen | yes | Desktop: headline, what you get, ZIP field and "Find an instructor" (r3-01). Phone: headline, offer, "Ask for your free lesson" and the ZIP field; the button sits just under the fold when no ZIP is prefilled (r3-08, under Next). |
| 5 Shape | no | Text under the 15px floor on /bike-lessons: the class-alert box ("Email", "Town or ZIP", "At most one email a week…" at 14px) and the group-ride cards ("Guided Ride · Meet & Ride", "6 PM", "Easy", "No-drop", "Free" at 14px; "WED" at 13px) (measured on the phone page, r3-13). The form's own hints are now 15px. Jump bar stays reachable on the phone (r3-17). |
| 6 Looks made for us | yes (repeat-review rule) | The blind board ranked ours last of four and named it cheapest (r3-30): the typed logo, the header's "Download Shift" and tiny nav (all in site.md), and the Unsplash stock photo with its credit printed on it (earlier Next item, still open). Blur (r3-32): headline block, photo, form card; not the card-grid skeleton. Dot-separated strips in the class and ride cards are under Next. |
| 7 Words | yes | The persona reader got it in "about five seconds", the headline "is exactly my list", and would ask for a lesson for themself. Their stumbles (who Green Streets is and why it pays, the app pitch after sending, the release lines, whether a parent can be there) are under Next. |
| 8 True | yes | "Laura/Mark teaches in Arlington/Cambridge and is a bike instructor certified by the League" now links to each instructor's League listing; both listings open on bikeleague.org with the same name and town. SQL: Evan, Laura, Mark and Pat have league_profile (checked 2026-12-09); the only one without (Bicycle Riding School) is left out of the form's list (r3-33), and lesson_teachers_for skips anyone without a League profile or LCI number once the release is current. |
| 9 It runs | no | No console errors in any task; every error and empty state says what to do (r3-03, r3-04, r3-20, r3-21, r3-25, r3-26). Not checked: the typecheck. The newest run (11:16, docs/gate/2026-12-09-typecheck-r13.txt) predates the edits to FreeLessonForm.tsx (11:19), page.tsx (11:24), bike-lessons.ts and the release pages, and the memory check never allowed a run. |
| 10 Finished edges | yes | /bike-lessons has its own title, description, url and share image (1400×934 street photo, opened). 404 opened (r3-26). Favicon in site.md. At 200% text the grid cells and the photo credit still crowd and clip (r3-27, r3-28): earlier Next item, still open. |
| 11 Nothing real left behind | no | docs/os/build-plan.md holds only the translation item (Mon Dec 14). None of the open Next items from docs/gate/2026-12-09-lesson-release-2.md (stock photo, email page's opening line, the three release lines, who can learn and whether a parent comes, large text, release page share image, the two app-side parity gaps) is on it with a day. |
| 12 Measured | yes | Agreeing on the email page sent `lesson_release_agreed` to PostHog (console 11:30:05). Test-mode sends logged "would count free_lesson_code_requested {state: sent}" and "lesson_release_agreed {source: form, signer: self / parent}"; the empty press sent `free_lesson_form_error`. |

## Earlier must-fix (repeat review only)
1. Learners told their instructor is League-certified with nothing behind it · fixed · r3-02, r3-09, r3-18: each claim now links to the instructor's League listing; Mark's and Laura's listings opened and match; SQL shows four of five instructors with league_profile and matching drops the fifth once the release is current. Whether the League agrees to be named as a released party is still Keith's question (under Next).
2. The instructor was a letter in a circle with no detail · fixed · r3-02, r3-09: "Laura teaches in Arlington and is a bike instructor certified by the League of American Bicyclists" plus her listing. The reader: "A real first name, Laura… 'Teaches in Arlington.'… that link is what would win me over." A photo and a line in her own words are under Next.

## Must fix (most important first)
1. Text under the 15px floor on /bike-lessons: the class-alert box ("Email", "Town or ZIP", "At most one email a week. We'll send a link to confirm first." at 14px) and the group-ride cards ("Guided Ride · Meet & Ride", the time, the "Easy/No-drop/Free" chips at 14px, the day at 13px). → Set them to 15px (labels and chips included); the map credit may stay small. (gate 5, r3-13)
2. No typecheck covers today's last edits to the lesson form, page, strings and release pages (11:19 to 11:24). → Run `nice -n 10 npx tsc --noEmit` once the memory check says OK and save it beside this record; fix anything in a bike-lessons file. (gate 9)
3. The open Next items from docs/gate/2026-12-09-lesson-release-2.md are not on the build plan. → Put each one still open (and each item under Next below) on docs/os/build-plan.md with a day. (gate 11)

## Next (not blocking; the builder puts each on the build plan with a day)
1. The blind board ranked ours last and named it cheapest: "The hero photo carries the credit 'Photo by Aaron Doucett on Unsplash'… it shows none of their own instructors, riders or town." The persona reader: the downtown bus-and-car scene "is the scene I'm scared of. It doesn't show me starting 'on a quiet street.'" → Use a photo of a real Green Streets lesson on a quiet street, and move the credit off the picture. (gate 6, r3-30)
2. The release on the email page still opens "Please read this before you ask for a lesson" to someone already matched. The reader: "It reads like it was pasted in." → On that page, open with "Please read this before your lesson." (gate 7, r3-18)
3. The reader on the release, for a child: "'So neither can sue' reads like the point of the whole page"; "The bill goes to you and your health insurance… So the instructor carries no insurance that covers me?"; "You confirm you are healthy enough to ride" still says "you" to a parent. → Have the release's writer and Keith look at these lines; for under-18s say "the learner confirms". Confirm too that the League agrees to be named as a released party before the release is switched on. (gate 7, reader)
4. Nothing says whether a parent can come along to a child's lesson, what age a child can be, or whether instructors are background-checked. The reader would hold off on Sam for exactly these. → One line by "My child (under 18)" answering the first two, and say what checks instructors have, if any. (gate 7, r3-10)
5. "Green Streets Initiative pays for it." The reader: "Who are they, and why would they pay?… what the catch is." → One line saying who Green Streets is (a Massachusetts nonprofit, since 2006) and why the lesson is free. (gate 7, r3-01)
6. After sending, the app pitch still reads as "the catch showing up, a sales pitch right after I hit send", and the done state keeps "Type your ZIP code, then tap the times you're free." above the thanks. → Put what happens next with the lesson first, and hide the form's instructions once sent. (gate 7, r3-06, r3-12)
7. At 200% text on a phone the time grid cells are slivers that cover the "AM/PM" labels, and the photo credit runs off the left edge. → Keep side padding in px and let the grid wrap or scroll at large text. (gate 10, r3-27, r3-28)
8. On the email page, "Please choose who the lesson is for." and the parent-name error appear under the Agree button, away from the choice and the field. → Show each beside its control and move focus there, as the form now does. (gate 2, r3-20, r3-21)
9. "Choose someone else" lists Laura, Mark and Evan with only "Fits 1 of your times": no town and no League link, so the second choice tells you less than the first. The reader also asked "choose from what?" → Show each one's town in the list. (gate 3, r3-33)
10. Dot-separated caption strips in the class cards ("Free · Usually late April to mid-October") and ride cards ("Guided Ride · Meet & Ride"). → Write each as a short line or a chip. (gate 6, r3-13)
11. On a phone with no ZIP prefilled, "Find an instructor" sits just under the first screen. → Tighten the photo or intro so the button shows on the first screen. (gate 4, r3-08)
12. /bike-lessons/release has its own title and description but no share image (twitter:card summary, no og:image). → Give it the lesson page's image. (gate 10)
13. The hero alt text names "a bus and a car in the bus and bike lane" and not the person riding. → Describe the rider. (gate 10)
14. The instructor is shown as a letter in a circle. → Add a photo and one line in the instructor's own words once instructors can add them. (gate 7, r3-02)

## Site-wide (in site.md, not failed here)
- The typed Trebuchet wordmark. The blind reader: "Someone typed the name in a font. No design studio made this… At 16 pixels high… there is no initial or shape to shrink down to."
- The favicon (not a new finding).
- The crowded header with "Download Shift" as its main button; the blind reader: "It reads like a lesson page pasted onto another product."
- The footer and newsletter's "move better" line; the persona reader: "'Impact updates' and 'move better' are what an organisation says about itself."

## Tasks
- First-timer, adult (desktop, from the front door): type "Somerville", "Find an instructor", tap Thursday evening and Saturday morning (Mark offered, with his League listing), "Ask Mark" empty (name error beside the field, focus moved), fill name and email, open the release, press without ticking (clear error), tick, send · 5 taps plus typing · finished: "Thanks, Dana. Your request is in. We asked Mark." · no stumble.
- Parent of a 14-year-old (phone): type 02474, tap Saturday morning (Laura, Arlington), "My child", fields relabel, fill child, parent and email, tick, "Ask Laura" · 4 taps plus typing · finished: "Thanks, Jordan. Your request is in." · stumble: nothing says whether the parent comes along.
- Learner choosing another instructor: "Choose someone else" · 1 tap · finished: list of three · stumble: the list drops each one's town.
- Matched learner from the email (phone): open link, "Agree" with nothing chosen (error under the button), "My child", tick, "Agree" with no name (error under the button), type name, "Agree" · 6 taps plus typing · finished; row arrived; reopening shows "Thanks, that's done"; event sent · stumble: errors sit below the button.
- Broken email link · finished: "This link isn't working. Reply to any email about your lesson and we'll send a new one." (r3-25)
- Re-reading the release at /bike-lessons/release (phone, desktop) · finished: heading, draft line, "Ask for a free lesson" link (r3-14, r3-15).
- Keith/admin: the instructor's "Release: Agreed / Not yet" view is outside this brief and was not opened.

## Blind readers
- Board (my picks, not Keith's: Bikeability, Bike New York, Cycle Confident; ours is the /bike-lessons first screen at 1280, dev badge hidden): Bikeability, Bike New York, Cycle Confident, ours. Cheapest: ours, "No logo mark, a stock photo, tiny type and a lot of empty space… looks like one person or a very new project"; "'Green Streets Initiative pays for it' gives no reason why and no proof". Least willing to give a child's name to: ours, "nothing says who they are… It also never mentions children".
- Logo: "Someone typed the name in a font. No design studio made this." (site.md)
- Persona reader (Arlington parent, 41, nervous of car doors, with a 14-year-old): understood it in "about five seconds"; would ask for themself first; trusts Laura "more than I expected to" because of the town and the League listing; would hold off on Sam until they know "whether a parent can be there… background-checked… insurance". For themself: "Would I tick it? For myself, yes."

## Screenshots
docs/gate/shots/2026-12-09-lesson-release-r3-01-form-desk-first.jpg
docs/gate/shots/2026-12-09-lesson-release-r3-02-form-desk-mark.jpg
docs/gate/shots/2026-12-09-lesson-release-r3-03-form-desk-name-error.jpg
docs/gate/shots/2026-12-09-lesson-release-r3-04-form-desk-tick-error.jpg
docs/gate/shots/2026-12-09-lesson-release-r3-05-form-desk-sending.jpg
docs/gate/shots/2026-12-09-lesson-release-r3-06-form-desk-sent-adult.jpg
docs/gate/shots/2026-12-09-lesson-release-r3-07-form-desk-release-open.jpg
docs/gate/shots/2026-12-09-lesson-release-r3-08-form-phone-first.jpg
docs/gate/shots/2026-12-09-lesson-release-r3-09-form-phone-laura.jpg
docs/gate/shots/2026-12-09-lesson-release-r3-10-form-phone-parent-filled.jpg
docs/gate/shots/2026-12-09-lesson-release-r3-11-form-phone-how-it-works.jpg
docs/gate/shots/2026-12-09-lesson-release-r3-12-form-phone-sent-parent.jpg
docs/gate/shots/2026-12-09-lesson-release-r3-13-form-phone-full.jpg
docs/gate/shots/2026-12-09-lesson-release-r3-14-readpage-phone-top.jpg
docs/gate/shots/2026-12-09-lesson-release-r3-15-readpage-desk.jpg
docs/gate/shots/2026-12-09-lesson-release-r3-16-readpage-phone-loading.jpg
docs/gate/shots/2026-12-09-lesson-release-r3-17-form-phone-jumpbar.jpg
docs/gate/shots/2026-12-09-lesson-release-r3-18-agree-phone-top.jpg
docs/gate/shots/2026-12-09-lesson-release-r3-19-agree-nothing-preselected.jpg
docs/gate/shots/2026-12-09-lesson-release-r3-20-agree-choose-error.jpg
docs/gate/shots/2026-12-09-lesson-release-r3-21-agree-parent-error.jpg
docs/gate/shots/2026-12-09-lesson-release-r3-22-agree-sending.jpg
docs/gate/shots/2026-12-09-lesson-release-r3-23-agree-done.jpg
docs/gate/shots/2026-12-09-lesson-release-r3-24-agree-reopened.jpg
docs/gate/shots/2026-12-09-lesson-release-r3-25-agree-badlink.jpg
docs/gate/shots/2026-12-09-lesson-release-r3-26-404-phone.jpg
docs/gate/shots/2026-12-09-lesson-release-r3-27-phone-200text-top.jpg
docs/gate/shots/2026-12-09-lesson-release-r3-28-phone-200text-grid.jpg
docs/gate/shots/2026-12-09-lesson-release-r3-29-ours-desk-first-nobadge.jpg
docs/gate/shots/2026-12-09-lesson-release-r3-30-board-blind.jpg
docs/gate/shots/2026-12-09-lesson-release-r3-31-board-labelled.jpg
docs/gate/shots/2026-12-09-lesson-release-r3-32-ours-blur.jpg
docs/gate/shots/2026-12-09-lesson-release-r3-33-form-phone-choose-someone-else.jpg
Rival captures reused from this morning: 2026-12-09-lesson-release-20/21/22-rival-*.jpg; logo crop 2026-12-09-lesson-release-27-logo.png.
