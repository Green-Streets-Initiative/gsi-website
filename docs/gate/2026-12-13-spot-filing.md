# Gate: Report a spot sheet + bike note sheet (town filing, Shift 01988) · gsi-website · 2026-12-13 (second review)
Verdict: FAIL
Reviewed: I used the dev server already running at http://localhost:3000 (pid 42793, cwd this worktree, HEAD 3c092492). I started nothing; mem-check said BUSY at the start (27 MB/s) and later (102 MB/s), so I ran no typecheck. I opened one tab of my own in the built-in browser, reset its viewport and closed it. Phone 375x812: /nearby?lat=42.41849&lng=-71.10622&filing_test=1&spot=1 → Report a spot (EN, then 中文). Desktop 1280x800: same page. Bike note: …&filing_test=1&notes=1 → Go somewhere → typed "Davis Square" → Davis Square, Somerville → Add a note, filled to its Send button, not sent. One spot report sent at 15:06 EST (route_feedback 1d0bac0d-d8ed-477d-a244-478fdd9156de, created 20:06:07 UTC, external_system dry_run) with keith+demo@gogreenstreets.org. I read that row with a read-only query (~/.claude/bin/sbq.sh). Also opened /nearby's share tags and share image. The only console errors were the three PostHog "could not load recorder" lines, which come from the browser pane blocking outside scripts (same as the first review).
Previous: first review, same day, kept below under "First review (kept)" (FAIL, 11 must-fix)

| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | yes | carried. Logo and favicon are in site.md. |
| 2 Tasks get done | yes | Walker: map → Report a spot → Walk signal → "The walk light never comes on" → note + email → Send → "Sent to Medford." (01–05). Bike note filled to "Send to Medford" (08–11). |
| 3 We did the work | yes | Medford gets the address "Medford Square, Medford, MA" (row 1d0bac0d file_request.request.address; it was "Medford, Medford" before). The filing is done for the person. The town-report link is in the code (ReportSpotSheet.tsx 541, NoteSheet.tsx 461, filing.ts returns url) but the dry run returns none, so it was not seen on screen (see Next). |
| 4 First screen | yes | Desktop 1280x800: "Report a spot" sits at the map's top left on the first screen (06). Phone unchanged (00). |
| 5 Shape | yes | carried. The sheet text measured 15–17px (subtitle, hint and line above Send 15px; title 17px). |
| 6 Looks made for it | yes | carried (board 30, blur 31 from the first review). The fixes changed copy and one button position only. |
| 7 Words | yes | The new blind reader: the screens "mostly agree", the line above Send "sits at the bottom of every one", and they would "probably" leave an email because the hint says what they get. Nothing sounded like an ad. Remaining doubts go under Next. |
| 8 True | yes | "Next: we'll send it to Medford for you." shows before a pick (01, 12 zh), after a pick (02) and at Send (04). The header says "we'll send it to the town for you". The bike note's photo line matches the spot sheet ("Your photo goes to Medford too, on its public report. Try to keep people's faces out.") (03 vs 11). "This map is wrong" says it goes to Green Streets to fix the map (13). |
| 9 It runs | no | No app errors while doing the tasks; Send works (05). The typecheck is not checked: the machine was BUSY all review, and no typecheck output was kept beside the record as the first review asked. |
| 10 Finished edges | yes | /nearby has og:image and twitter:image, 1200x630, which loads as a PNG (10). The 404 page is carried. The favicon is in site.md. |
| 11 Nothing left behind | yes | Earlier must-fixes are answered below; the two still open are listed again under Must fix. |
| 12 Measured | no | features.json now has "town-filing" (events spot_reported, note_added), and both events send has_email and filed (ReportSpotSheet.tsx 397–400, NoteSheet.tsx 359–360). Nobody has seen one arrive: the pane blocks PostHog and I have no PostHog access. The product is live. |

## Earlier must-fix (repeat review only)
1. Two stories about what happens · fixed · 01, 02, 04, 12 (the same line before and after a pick, in EN and 中文; the header agrees)
2. Bike note promised blurring that the town filing doesn't do · fixed · 11 (it now uses the spot sheet's photo line)
3. No Medford link or number after Send · fixed in code, not seen on screen (the dry run returns no URL) · 05; ReportSpotSheet.tsx 541, NoteSheet.tsx 461; Shift filing.ts 228/270
4. Email hint didn't say who keeps the address · fixed · 03 ("Green Streets will email you when Medford writes back or closes it."); the reader would now leave it
5. Desktop button below the first screen · fixed · 06
6. "Medford, Medford" in the address · fixed · row 1d0bac0d address "Medford Square, Medford, MA"
7. No /nearby share image · fixed · 10
8. No plan entry or has_email · partly fixed: the entry and properties are there, but no event has been seen arriving · features.json "town-filing"
9. Bike note button said "Add note" · fixed · 11 ("Send to Medford")
10. Typecheck not run · not fixed: no output is kept beside the record, and the machine was BUSY for this review
11. Lone "it." line, straight apostrophe, "This map is wrong" looked like a link · fixed · 03 (the hint wraps to two full lines, ’ used), 01 and 13 (it is a choice chip, and picking it changes the line above Send)

## Must fix (most important first)
1. Run the typecheck and keep its output beside this record (`nice -n 10 npx tsc --noEmit > docs/gate/2026-12-13-spot-filing-tsc.txt 2>&1`) once mem-check says OK and no other tsc is running. (gate 9, earlier must-fix 10)
2. Watch spot_reported and note_added arrive in PostHog with has_email and filed set, from one test send, and note the event time here. (gate 12, earlier must-fix 8)

## Next (not blocking; the builder fixes each now)
1. The town-report link has not been seen on screen. → On the first real filing (or a SeeClickFix sandbox one), screenshot the "See it on Medford's report page" link on the sent screen and check that it opens the right report. (gate 3, 05)
2. The reader asked "who am I actually dealing with, Green Streets or the city?" and "why they sit between me and the city". → One short clause on the sent screen naming the role, e.g. "Green Streets filed it with Medford 311 for you." (gate 7, 05)
3. The reader still read "This map is wrong" as unclear ("a problem with the street or with their map?") and "spot" as a parking spot. → Try "Our map is wrong here" for the chip, and test "Report a problem" against "Report a spot" with the next reader. (gate 7, 01)
4. The spot sheet's button says "Send" while the bike note's says "Send to Medford". → Use "Send to Medford" on the spot sheet too when it files. (gate 7, 04 vs 11)
5. The share image ends with a dot-separated caption ("Green Streets Initiative · gogreenstreets.org"). → Put the name alone, or the address alone. (gate 6, 10)

## Site-wide (in site.md, not failed here)
Typed logo, favicon, missing /favicon.ico, footer Shift line, crowded header, footer type: all still open, nothing new added.

## Tasks
- Walker, signed out (car-light-regular): report a walk signal from the map's front door. 4 taps plus typing; finished ("Sent to Medford.", 05). No stumbles; the line above Send stayed the same throughout.
- Walker in 中文: opened the sheet; the subtitle and line above Send say the town filing from the start (12). Picking 这张地图有误 changes the line to say it goes to Green Streets to fix the map (13).
- Walker on desktop 1280x800: "Report a spot" visible on the first screen at the map's top left; the sheet opens with the same line (06, 07).
- Bike rider (bike note): Go somewhere → Davis Square → Add a note → Bike lane often blocked → A parked car or truck. Before the pick the line reads "People planning a bike route here will see your note"; after it, "Next: we'll send it to Medford for you." and the button "Send to Medford" (08, 09, 11). Not sent, per the brief.
- Town staff (receiver): the dry-run row shows the address "Medford Square, Medford, MA" and the category "Traffic Signal Issue".

## Blind readers
- Board: carried from the first review (ours ranked most trustworthy of three; references are reviewer picks).
- Walker reader (fresh agent, screenshots 01, 02, 03, 05 only): "Green Streets sends my report to the City of Medford"; the screens "mostly agree"; would "probably" leave an email; wanted "a number or link to check on it"; "This map is wrong" and "spot" were unclear; nothing sounded like an ad.

## Screenshots
docs/gate/shots/2026-12-13-spot-filing-2-00-phone-map.jpg
docs/gate/shots/2026-12-13-spot-filing-2-01-phone-open.jpg
docs/gate/shots/2026-12-13-spot-filing-2-02-phone-picked.jpg
docs/gate/shots/2026-12-13-spot-filing-2-03-phone-email-hint.jpg
docs/gate/shots/2026-12-13-spot-filing-2-04-phone-ready.jpg
docs/gate/shots/2026-12-13-spot-filing-2-05-phone-sent.jpg
docs/gate/shots/2026-12-13-spot-filing-2-06-desktop-first-screen.jpg
docs/gate/shots/2026-12-13-spot-filing-2-07-desktop-open.jpg
docs/gate/shots/2026-12-13-spot-filing-2-08-note-open.jpg
docs/gate/shots/2026-12-13-spot-filing-2-09-note-picked.jpg
docs/gate/shots/2026-12-13-spot-filing-2-10-nearby-share-image.png
docs/gate/shots/2026-12-13-spot-filing-2-11-note-send.jpg
docs/gate/shots/2026-12-13-spot-filing-2-12-zh-open.jpg
docs/gate/shots/2026-12-13-spot-filing-2-13-zh-map-wrong-picked.jpg

---

# First review (kept)

## Gate: Report a spot sheet + bike note sheet (town filing, Shift 01988) · gsi-website · 2026-12-13
Verdict: FAIL
Reviewed: I used the dev server that was already running at http://localhost:3000 (pid 42793, cwd this worktree, code at bfc3cdb9). I started nothing: mem-check said BUSY at the start and again at the end, so I ran no typecheck. I opened one tab of my own in the built-in browser and closed it at the end, after resetting the viewport. Phone (375x812): /nearby?lat=42.41849&lng=-71.10622&filing_test=1&spot=1, then Report a spot, in EN, ES, PT and 中文. Desktop (1280x800): the same page. Bike note: /nearby?…&filing_test=1&notes=1, Go somewhere → Davis Square → Add a note, opened and filled up to Send but not sent (the brief allowed sending only on the spot sheet). One spot report was sent at 14:53 EST (19:53:22 UTC) with keith+demo@gogreenstreets.org. It is route_feedback id bb5325d2-95e2-4742-b9cb-6f882412204e, external_system dry_run, and the builder can delete it. I made only that one send. Also opened: the 404, the favicon tag, /nearby's share tags, and two rival report forms (FixMyStreet and BOS:311).
Previous: none (first review)

| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | yes | GSI identity in use (green/navy, house fonts) on 01, 18. bar_refs exist. Logo and favicon are already in site.md. |
| 2 Tasks get done | yes | Walker: map → Report a spot → problem → detail → note + email → Send → "Sent to Medford." in 4 taps plus typing (01–08). The bad email was caught before Send (05). The bike note was filled to its Send button (14–16) but not sent, per the brief. |
| 3 We did the work | no | The saved row shows the address Medford gets as "Medford Square, Medford, Medford, MA" (town doubled). The sent screen (08) gives no Medford report link or number, so the blind reader said they'd "look up Medford's 311 myself". |
| 4 First screen | no | Phone: the button is top left of the map (00). Desktop 1280x800: "Report a spot" sits at y=808, below the first screen (17); it shows only after scrolling. |
| 5 Shape | yes | The sheet is about 2.5 phone screens with a sticky Send bar. Measured type: body 15px, hints 14px, title 17px; only the OpenStreetMap credit is 12px (map legal). Contrast: #4A4D68 on white. |
| 6 Looks made for it | yes | The blind board (30) ranked ours first of three ("feels like a product someone designed"). Caveat: the GSI wordmark was legible on the board, so it was not fully blind. Blur (31): a stacked form with one green button, which suits a form sheet. |
| 7 Words | no | The reader found three versions of what happens ("help you send it" / "open their report page with your words copied" / "we'll send it … for you"), asked "who is 'we'?", and would not leave an email. Our headline beat FixMyStreet's. |
| 8 True | no | Before a problem is picked, the line above Send says "We'll open their report page with your words copied" (01, 09, 10 zh, 18 desktop). After a pick it says "we'll send it to Medford for you" (03). The bike note's photo hint promises plates and faces are blurred (16), but the spot sheet says the same town filing puts the photo on Medford's public report and asks the person to keep faces out (04). |
| 9 It runs | no | I saw no app errors while doing the tasks: the console showed only PostHog's recorder being blocked by the browser pane. Send shows "Sending…" (07). Typecheck not checked: the machine was BUSY, so I started nothing heavy. |
| 10 Finished edges | no | /nearby has no og:image or twitter:image (share tags have title and description only), and /nearby/opengraph-image is a 404. The 404 page is fine (23). The favicon is in site.md. |
| 11 Nothing left behind | yes | No earlier record for this flow. The site.md items still apply. |
| 12 Measured | no | features.json has no entry for Report a spot or town filing. spot_reported has no has_email property, so the new email field isn't measured. I could not see events arrive, because the pane blocks PostHog. |

### Must fix (most important first)
1. The sheet tells a person two different things about what happens. Before a problem is picked, the line above Send reads "Next: send it to Medford. We'll open their report page with your words copied." After a pick it reads "Next: we'll send it to Medford for you." The header says "we'll help you send it to the town." This happens in all four languages, on phone and desktop. A blind reader saw "three different versions of what happens". → When the town files, show the filing line from the moment the sheet opens (don't wait for a pick). Make the header say the same thing ("…and we'll send it to Medford for you"). (gate 8, 01/03/09/10/18)
2. The bike note says "License plates and faces get blurred before it shows". When the note is filed with the town, the spot sheet says the photo goes to the town's public report and to keep faces out. The town filing reads the person's original photo from the private bucket. → On a filed bike note, use the spot sheet's line ("Your photo goes to Medford too, on its public report…"). Otherwise, send the town the blurred copy. Either way, both sheets must say the same true thing. (gate 8, 16 vs 04)
3. After Send, the person gets "Sent to Medford." with no Medford report link or number, so they would go and check 311 themselves. → When the town returns a report URL or id, show "See it on Medford's site" on the sent screen and in the email. Check this with a real filing, because the dry run has none. (gate 3, 08)
4. The email field doesn't say who keeps the address. The reader wouldn't give it: "I don't know who will hold my email, and nothing says they won't put me on a mailing list." "We" is never named. → One short hint, e.g. "Green Streets emails you Medford's reply. Nothing else." (gate 7, 04)
5. At 1280x800, "Report a spot" is below the first screen (bottom left of the map, y=808), so a desktop visitor doesn't see the way in. → Put it at the map's top left, as on phone. (gate 4, 17)
6. Medford receives the address "Medford Square, Medford, Medford, MA". → Drop the repeated town when the place label already ends with it. (gate 3, route_feedback bb5325d2 file_request)
7. /nearby has no share image. → Add an opengraph-image for /nearby. (gate 10)
8. The measurement plan has no Report a spot or filing entry, and spot_reported / note_added don't record whether an email was left. → Add the entry to features.json and has_email to both events, then watch one arrive. (gate 12)
9. On the bike note, the button reads "Add note" while the line above it says "we'll send it to Medford for you". → When filing, label it "Send". (gate 7, 16)
10. The typecheck was not run (machine BUSY). → The builder runs `nice -n 10 npx tsc --noEmit` once the machine is OK and keeps the output beside this record. (gate 9)
11. Small copy fixes: at 375px the email hint wraps a lone "it." onto its own line. The hint uses a straight apostrophe ("We'll") where the rest of the sheet uses ’. The reader also didn't know "This map is wrong" was a link rather than a problem type. → Shorten the hint (e.g. "We'll email you Medford's reply."), use ’, and set "This map is wrong" apart from the problem grid. (gate 7, 04)

### Next (not blocking; the builder fixes each now)
none (first review: every finding is a must-fix)

### Site-wide (in site.md, not failed here)
Typed logo, favicon, missing /favicon.ico, footer type and Shift line, crowded header: all still open, no new item added. A separate note for the plugin: gate.py run from this worktree reports personas, plain_words, parity and measurement as "missing", because os.json's ../Documents paths are relative to the main checkout. The files themselves exist.

### Tasks
- Walker, signed out (car-light-regular, speaking up for their street): report a walk signal that never comes on, from the map's front door. 4 taps plus typing; finished; Sent to Medford. Stumbles: the line above Send changed meaning after the first pick. Typing "keith+demo@gogreen" and pressing Send showed "Check your email, or leave it blank." and moved focus back to the field, which is good.
- Walker in ES / PT / 中文: same path up to Send. All strings were translated, with no cut-offs (10–13). The old handoff line also shows in Chinese before a pick (10).
- Walker on desktop: the button is not on the first screen; once found, the sheet works the same (18, 19).
- Bike rider (bike note): Go somewhere → Davis Square → Add a note → "Bike lane often blocked" → "A parked car or truck". The email field and "Next: we'll send it to Medford for you." showed (15, 16). Not sent, per the brief.
- Town staff (receiver): not opened. Their view is the SeeClickFix report; the file_request in the dry-run row shows the summary "Walk signal not coming on" and the doubled address.

### Blind readers
- Board (A FixMyStreet, B ours, C BOS:311; the references are my picks, not Keith's): ours ranked most trustworthy and BOS:311 most template-made. The reader's hesitation about ours: "who actually files it, and will the city really get it?" Caveat: the wordmark was visible.
- Walker reader: "The screens don't agree on how" it reaches Medford. They wanted a report number or a Medford link, and would probably not leave an email. On the headlines, ours "wins easily: 'Something in the way when you walk?' sounds like my problem", though "spot" was less clear than "problem".

### Screenshots
docs/gate/shots/2026-12-13-spot-filing-00-phone-map.jpg
docs/gate/shots/2026-12-13-spot-filing-01-phone-open.jpg
docs/gate/shots/2026-12-13-spot-filing-02-phone-picked.jpg
docs/gate/shots/2026-12-13-spot-filing-03-phone-detail.jpg
docs/gate/shots/2026-12-13-spot-filing-04-phone-email.jpg
docs/gate/shots/2026-12-13-spot-filing-05-phone-email-error.jpg
docs/gate/shots/2026-12-13-spot-filing-06-phone-ready.jpg
docs/gate/shots/2026-12-13-spot-filing-07-phone-sending.jpg
docs/gate/shots/2026-12-13-spot-filing-08-phone-sent.jpg
docs/gate/shots/2026-12-13-spot-filing-09-phone-reopen-old-line.jpg
docs/gate/shots/2026-12-13-spot-filing-10-zh-open.jpg
docs/gate/shots/2026-12-13-spot-filing-11-zh-email.jpg
docs/gate/shots/2026-12-13-spot-filing-12-es-email.jpg
docs/gate/shots/2026-12-13-spot-filing-13-pt-email.jpg
docs/gate/shots/2026-12-13-spot-filing-14-note-open.jpg
docs/gate/shots/2026-12-13-spot-filing-15-note-picked.jpg
docs/gate/shots/2026-12-13-spot-filing-16-note-email.jpg
docs/gate/shots/2026-12-13-spot-filing-17-desktop-map-first-screen.jpg
docs/gate/shots/2026-12-13-spot-filing-18-desktop-open.jpg
docs/gate/shots/2026-12-13-spot-filing-19-desktop-picked.jpg
docs/gate/shots/2026-12-13-spot-filing-20-ref-fixmystreet-form.jpg
docs/gate/shots/2026-12-13-spot-filing-21-ref-fixmystreet-map.jpg
docs/gate/shots/2026-12-13-spot-filing-22-ref-bos311.jpg
docs/gate/shots/2026-12-13-spot-filing-23-404.jpg
docs/gate/shots/2026-12-13-spot-filing-30-board-blind.jpg
docs/gate/shots/2026-12-13-spot-filing-31-ours-blurred.jpg
