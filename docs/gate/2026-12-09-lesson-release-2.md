# Gate: learner release of liability for free bike lessons (lesson form, read-only release page, email agree page, /bike-lessons share preview) · gsi-website · 2026-12-09
Verdict: FAIL
Reviewed: the dev server already running at http://localhost:53877 (another session's; reused, not restarted). In the built-in browser at 1280 and 375 wide: /bike-lessons?terms=draft&test=1&zip=02144 (sent a request end to end as an adult on desktop and as a parent on a phone, test mode, nothing saved or emailed), /bike-lessons/release?terms=draft (English and ?lang=es), /bike-lessons/release/c1955…c1?terms=draft (error states, agreed as a parent, reopened, broken link), a wrong address (404), the /bike-lessons head tags. Large text checked by setting the page's root size to 200%. Read-only SQL for the release row, the instructors' League Cycling Instructor numbers and the certified-only switch. Typecheck: the 11:01 run in docs/gate/2026-12-09-lesson-release-tsc.txt (memory check said BUSY, so I ran nothing heavy).
Previous: docs/gate/2026-12-09-lesson-release.md

| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | yes | The form, the read-only page and the email page all use the lesson page's type (Overpass headings, Trebuchet body; r2-16, r2-19). The typed wordmark is in site.md. bar_refs exist (Keith's contest picks); the board uses my picks for this job. |
| 2 Tasks get done | yes | Adult request sent in 4 taps plus typing (r2-07); parent request sent on a phone (r2-12); email agree finished and its lesson_releases row arrived (signer parent, source page, 16:07:21 UTC; r2-23); reopening keeps it (r2-24). Buttons grey and say "Sending…" while working (r2-06, r2-22). |
| 3 We did the work | yes | "Who is the lesson for?" now comes first and relabels the fields for a parent (r2-10, r2-11). The email page asking it again, preset to "Me", is under Next. |
| 4 First screen | yes | Desktop and phone: headline, what you get, "Ask for your free lesson" with the ZIP prefilled (r2-01, r2-09). The read-only page has a heading and an "Ask for a free lesson" link (r2-16, r2-18). The email page leads with "Mark is teaching your lesson" (r2-19). |
| 5 Shape | yes | The release sits behind a "Read the release" opener at full height, no inner scroll box (r2-03, r2-08). Section pills stay reachable on the phone (r2-08). Two 14px hint lines are under Next. |
| 6 Looks made for us | yes | Blind board ranked ours 2nd of 4 (was last). The reader still named ours cheapest: the typed logo (site.md), the stock photo with its Unsplash credit, no photo of our own instructors, "the empty AM/PM grid looks like a wireframe". Those other than the logo are under Next. Blur (r2-32): headline, photo card, form; not the card-grid skeleton. |
| 7 Words | yes | The persona reader understood the offer and would send it. Their stumbles (the "How it works" step 3 sentence, the app pitch after sending, the release's "bill goes to you", the parent signing away their own claim, nothing saying a teen is welcome) are under Next. |
| 8 True | no | The release still says "Your instructor is a League Cycling Instructor, certified by the League of American Bicyclists", and the form and email page now add "Laura/Mark, a bike instructor certified by the League of American Bicyclists". SQL: none of the five instructors has an LCI number on file; lesson_certified_only is off, so matching does not check it. |
| 9 It runs | yes | No console errors in any task. Error states say what to do (r2-04, r2-05, r2-20, r2-21, r2-25). The 11:01 typecheck has 5 errors, all in towns, town-challenge and trip-strings files other sessions are editing; none in any bike-lessons file. |
| 10 Finished edges | yes | /bike-lessons has its own title, description, url and share image (the hero photo, 1400×934). 404 opened (r2-28). Favicon in site.md. At 200% text nothing runs off the screen (page width stays 375). The cramped large-text layout is under Next. |
| 11 Nothing real left behind | yes | The English-only release is on docs/os/build-plan.md for Mon Dec 14, and the Spanish page shows a summary (r2-29). The app-side gaps parity.md names are under Next. |
| 12 Measured | yes | Agreeing on the email page sent `lesson_release_agreed` to PostHog (console, 11:07:21). The form in test mode logged "would count free_lesson_code_requested" and "lesson_release_agreed {source: form, signer: self/parent}". Both are in features.json. |

## Earlier must-fix (repeat review only)
1. Learners are told their instructor is a certified League Cycling Instructor; no instructor has an LCI number on file and the certified-only switch is off · not fixed · SQL today: 0 of 5 have lci_number, lesson_certified_only false; the claim now also appears on the form (r2-02) and the email page (r2-19)
2. The release in a 318px scroll box; seventeen scrolls and sideways overflow at large text · fixed · r2-03, r2-08, r2-14 (opener, full height, page width 375 at 200%)
3. A parent can't tell whose name and email go where · fixed · r2-10, r2-11 ("Your child's first name", "Your name (parent or guardian)", "Your email (we'll write to you here)"); the reader: "Clear"
4. The stretched, upscaled photo with no person · fixed · r2-01, r2-27 (480×320 at its own shape, stays in view while the form scrolls, shows the rider); the board's "cheapest" call for other reasons is under Next
5. "Bring a bike and a helmet" only in the legal text · fixed · r2-01 ("Bring your own bike and a helmet. Don't have a bike? See classes that lend one")
6. Read-only page and email page in DM Sans, no heading, no date, no link back · fixed · r2-16, r2-18 (lesson page type, heading, "Ask for a free lesson" link). The "In force since" date shows only once the release is switched on; in draft the line says it is a draft.
7. The email page told a matched learner "read this before you ask"; the done page said "Your instructor" · fixed · r2-19 ("Mark is teaching your lesson"), r2-23 ("Mark will see that you've agreed"). The sentence left inside the release is under Next.
8. "Free adult bike lessons" while the release offers lessons for children · fixed · head tags: "Free bike lessons in Boston and nearby towns", "Kids can come with a parent's OK"
9. Hero alt text said Somerville · fixed · alt "…on Washington Street in downtown Boston"
10. Shared link previewed as the home page · fixed · og:title, og:description, og:url, og:image and twitter tags are the page's own
11. No named event for agreeing · fixed · `lesson_release_agreed` sent from the email page; features.json has it
12. English-only release not on the build plan · fixed · build-plan.md "Mon Dec 14 · … in Spanish, Portuguese and Chinese"; r2-29 Spanish summary
13. No way to finish a request in a test · fixed · ?test=1 sent both requests end to end (r2-07, r2-12)
14. "We'll ask Mark first" names a stranger with no photo or line about him · not fixed · r2-02, r2-10: a letter in a green circle and "teaches near you and is usually free at those times", which says nothing about the person; no photo, no area, no years
15. "No group classes are posted right now" under six classes · fixed · "None of these has a group class on the calendar right now. Most start again in the spring." and "Get an email when a class is posted near you"
16. Typecheck not run · fixed for this flow · the 11:01 run shows no error in any bike-lessons file; the 5 errors are in towns, town-challenge and trip strings

## Must fix (most important first)
1. A learner is promised, in the release and now in the line above the form and on the email page, that their instructor is "certified by the League of American Bicyclists". None of the five instructors (Mark and Laura included) has an LCI number on file and matching does not check it. → Before the release is switched on, either collect the numbers and turn lesson_certified_only on in the same step, or change all three places to what is true today ("Laura teaches bike lessons near you"). Confirm the League agrees to be named as a released party, or drop it. (gate 8, r2-02, r2-19, SQL)
2. The person you are asked to trust is a letter in a circle and a line that says only that she "teaches near you and is usually free at those times". → Say where she teaches from lesson_teachers.area ("Laura teaches in Arlington") plus one true line from her, and show her photo once instructors can add one. (gate 7, r2-02)

## Next (not blocking; the builder puts each on the build plan with a day)
1. The blind board named ours cheapest: "the only photo is stock, with 'Photo by Aaron Doucett on Unsplash' printed on it. Nothing shows Green Streets' own instructors or riders", "the empty AM/PM grid looks like a wireframe". → Use a photo of a real Green Streets lesson (instructor and learner), move the credit off the picture, and give the time grid filled-in day labels or a softer fill. (gate 6, r2-30)
2. The email page asks "Who is the lesson for?" preset to "Me" even when the request was for a child, so a parent can agree as the wrong person. → Preselect from the request when it is known; when it isn't, preselect nothing and require a choice. (gate 3, r2-19, reader)
3. The release on the email page still opens "Please read this before you ask for a lesson" to someone already matched. → On that page, open with "Please read this before your lesson." (gate 7, r2-19, reader)
4. The reader on the release: "The bill goes to you and your health insurance" is "cold, right after 'free'"; a parent "signing away my own rights when I'm not even riding is scary"; "You confirm you are healthy enough to ride: for Sam, who is 'you'?" → Have the release's writer and Keith look at these three lines; for under-18s say "the learner confirms". (gate 7, reader)
5. Nothing outside the "My child" choice says a teenager can have a lesson, or whether the parent must come. → One line by the choice: who can learn (age) and whether a parent comes along. (gate 7, reader)
6. "How it works" step 3, "past parked car doors, in the bike lanes on big streets, and the rules as you go", does not hold together; the app pitch right after sending read as an ad. → Rewrite step 3 as a sentence a person would say; make the after-send line about the lesson first. (gate 7, reader)
7. "Gray times have no instructor near you" when no time is gray. → Show the line only when some times are gray. (gate 7, r2-01, reader)
8. After an empty "Ask Mark", "Please enter your name." shows under the button, about 1,500px below the Name field with the release open; focus stays on the button. → Move focus to the first field with a problem and show the message beside it. (gate 2, r2-04)
9. At 200% text on a phone the form's side padding grows until the time grid cells are 13px slivers, "Read the release" breaks inside words ("Rea / d the / rele / ase"), the release runs one or two words a line, and "instructor" pokes past the panel. → Keep side padding in px and let the grid wrap or scroll at large text. (gate 10, r2-13, r2-14, r2-15)
10. Two hint lines are 14px ("Tap the times that work for you…", "We share it only with the instructor…"), under the 15px body floor. → 15px. (gate 5)
11. /bike-lessons/release shares as the home page (og:title "Green Streets Initiative"); the email page's title lacks the site name. → Give both their own og tags and title. (gate 10)
12. parity.md names two app-side gaps (the app shows no translated summary; the app sends no `lesson_release_agreed`) that are not on a build plan with a day. → Put both on the Shift build plan with a day. (gate 11)

## Site-wide (in site.md, not failed here)
- The typed Trebuchet wordmark. The blind reader again: "Someone typed the name in a font; no design studio made this… At 16px … it does not read as a brand."
- The favicon (not reopened as a new finding).
- The footer's unexplained Shift headings and the newsletter's "move better" line.

## Tasks
- First-timer (adult, desktop): ZIP prefilled, tap Tuesday evening and Saturday morning, open "Read the release", press "Ask Mark" empty (name error, far below the field), fill Name and Email, press without ticking (clear error), tick, send · 4 taps plus typing · finished: "Thanks, Dana. Your request is in. We asked Mark." Stumble: the name error is out of sight of the field.
- Parent of a child (phone): tap Saturday morning (instructor changes to Laura), "My child", fields relabel, fill child, parent and email, tick, "Ask Laura" · 4 taps plus typing · finished: "Thanks, Jordan. Your request is in." No stumble on whose name goes where.
- Matched learner from the email (phone): open link, Agree unticked (clear error), "My child", tick, Agree with no parent name (clear error), type name, Agree · 5 taps plus typing · finished; row arrived; reopening shows "Thanks, that's done"; event sent. Stumble: "Who is the lesson for?" preset to "Me".
- Broken email link · finished: "This link isn't working. Reply to any email about your lesson and we'll send a new one." (r2-25)
- Re-reading the release at /bike-lessons/release (phone, desktop, Spanish) · finished; heading, link to ask, Spanish summary above the English text.
- Keith/admin: the instructor's "Release: Agreed / Not yet" view was outside the brief and not opened.

## Blind readers
- Board (my picks, not Keith's: Bikeability, Bike New York, Cycle Confident; ours is the /bike-lessons first screen at 1280): Bike New York, ours, Cycle Confident, Bikeability. Cheapest or most template-made: ours, "the logo is plain typed text… The only photo is stock… Nothing shows Green Streets' own instructors or riders… the empty AM/PM grid looks like a wireframe… a well-built app with no organisation behind it." Would give their email to ours: "Probably… the offer is clear, but nothing proves a real group with real instructors exists."
- Logo: "Someone typed the name in a font; no design studio made this… At 16px it … does not read as a brand." (site.md)
- Persona reader (Somerville adult, nervous of traffic, with a 14-year-old): "'Car doors. Big streets. Not sure of the rules.' is exactly me." Would send it for themselves first. Parent fields: "Clear." Trust dropped at "The bill goes to you and your health insurance" and the parent giving up their own claim. On the email page: "'Who is the lesson for?' comes back preset to 'Me'… I could easily agree for the wrong person." (The reader's "I asked Laura, the email page says Mark" comes from my two separate test rows, not a product fault.)

## Screenshots
docs/gate/shots/2026-12-09-lesson-release-r2-01-form-desk-first.jpg
docs/gate/shots/2026-12-09-lesson-release-r2-02-form-desk-who-first.jpg
docs/gate/shots/2026-12-09-lesson-release-r2-03-form-desk-release-open.jpg
docs/gate/shots/2026-12-09-lesson-release-r2-04-form-desk-name-error-far.jpg
docs/gate/shots/2026-12-09-lesson-release-r2-05-form-desk-tick-error.jpg
docs/gate/shots/2026-12-09-lesson-release-r2-06-form-desk-sending.jpg
docs/gate/shots/2026-12-09-lesson-release-r2-07-form-desk-sent-adult.jpg
docs/gate/shots/2026-12-09-lesson-release-r2-08-form-phone-full-parent.jpg
docs/gate/shots/2026-12-09-lesson-release-r2-09-form-phone-first.jpg
docs/gate/shots/2026-12-09-lesson-release-r2-10-form-child-labels.jpg
docs/gate/shots/2026-12-09-lesson-release-r2-11-form-phone-parent-filled.jpg
docs/gate/shots/2026-12-09-lesson-release-r2-12-form-phone-sent-parent.jpg
docs/gate/shots/2026-12-09-lesson-release-r2-13-phone-200text-opener.jpg
docs/gate/shots/2026-12-09-lesson-release-r2-14-phone-200text-release.jpg
docs/gate/shots/2026-12-09-lesson-release-r2-15-phone-200text-grid.jpg
docs/gate/shots/2026-12-09-lesson-release-r2-16-readpage-phone-top.jpg
docs/gate/shots/2026-12-09-lesson-release-r2-17-readpage-phone-end.jpg
docs/gate/shots/2026-12-09-lesson-release-r2-18-readpage-desk.jpg
docs/gate/shots/2026-12-09-lesson-release-r2-19-agree-phone-top.jpg
docs/gate/shots/2026-12-09-lesson-release-r2-20-agree-unticked-error.jpg
docs/gate/shots/2026-12-09-lesson-release-r2-21-agree-parent-error.jpg
docs/gate/shots/2026-12-09-lesson-release-r2-22-agree-sending.jpg
docs/gate/shots/2026-12-09-lesson-release-r2-23-agree-done.jpg
docs/gate/shots/2026-12-09-lesson-release-r2-24-agree-reopened.jpg
docs/gate/shots/2026-12-09-lesson-release-r2-25-agree-badlink.jpg
docs/gate/shots/2026-12-09-lesson-release-r2-26-ours-desk-first-nobadge.jpg
docs/gate/shots/2026-12-09-lesson-release-r2-27-ours-desk-release-step.jpg
docs/gate/shots/2026-12-09-lesson-release-r2-28-404-phone.jpg
docs/gate/shots/2026-12-09-lesson-release-r2-29-readpage-es-summary.jpg
docs/gate/shots/2026-12-09-lesson-release-r2-30-board-blind.jpg
docs/gate/shots/2026-12-09-lesson-release-r2-31-board-labelled.jpg
docs/gate/shots/2026-12-09-lesson-release-r2-32-ours-blur.jpg
Rival captures reused from this morning's review: 2026-12-09-lesson-release-20/21/22-rival-*.jpg; logo crop 2026-12-09-lesson-release-27-logo.png.
