# Gate: Commercial Break contest page, entry flow and share kit · gogreenstreets.org · 2026-12-08 (run 5)
Verdict: FAIL
Reviewed: `/challenges/commercial-break`, `/challenges/commercial-break/enter` (email step, and the form past it with the placeholder `gsi-creative-person` key, removed at the end), `/challenges/commercial-break/share`, each in English and with `?lang=es`, `pt-BR`, `zh-Hans`; also `/challenges`, a wrong address, a made-up entry address and the share image. Dev server already running at `http://localhost:53877` (none started). Browser pane at 375x812 and 800 wide for the tasks; headless system Chrome (repo's playwright-core) for full-length captures at 1440 and 390 wide, 200% zoom and the dark setting, and for the three reference sites in `docs/os/bar-refs.md`, captured today. Not done, by the brief's limits: no code requested, no entry sent, no vote. Pressing "Send me a code" (even with the incomplete address `sam@gmail`) was refused by this session's permission check, so the email-step messages were not seen this run. Memory check read BUSY: no typecheck, test run or build.

| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | Yes | Overpass headlines, Trebuchet body, forest green on pale green, navy text (shots 03, 04); `gate.py check`: GSI identity in use counts, `bar_refs` set. |
| 2 The tasks get done | No | Done: read the brief, open the form, AI Yes opens "What did you use AI for?" (26), 13 to 17 opens the parent's email box (27), Copy link shows "Copied" (29). Not done: code email, upload, sending, confirmation, parent OK, entry page. The share kit ignores `?lang=` and has no language switch: Spanish, Portuguese and Chinese readers get it in English with `lang="en"` (15). The local Challenges page still lists no Commercial Break row (18). |
| 3 We did the work for them | Yes | The form fills last name and town from the email step and suggests the credit "Sam R." (07); the AI follow-up and the parent's email only appear when they apply (26, 27). |
| 4 First screen | Yes | Desktop (03) and phone (04, read with the full capture 02): what it is, the prize, the deadline, one "Enter your ad" button, the facts strip. At 200% zoom a fixed "Enter your ad" bar shows (20). |
| 5 Shape | Yes | The page runs about 17 phone screens (02), with a sticky jump bar and Enter bar that stay reachable. The form has no text under 15px now (measured); under 15px on the page are only photo credits (13px) and the feed mock-up's labels. Prizes are a grid of numbers. |
| 6 Looks made for this product | No | Blind board (22, references from `docs/os/bar-refs.md`): ours ranked third of four for funded and trustworthy, and named second most template-made: "the standard AI/SaaS landing pattern... It's tidy but has no brand mark or visual signature, and the corner brackets are the one decorative tell." Held back by "No real identity... It could be any organisation's page." Logo (23, 23b): "It looks like someone typed the name in a font." The hero is an Unsplash stock photo, not a picture made for this contest. |
| 7 Words | No | The reader could say what it is, who it is for and what to do, and would enter, but quoted lines that lost them (Blind readers below), and the share kit is English-only in every language (15). |
| 8 True, and sold only when it exists | No | Checked true: prizes add to $1,000; Jan 17, 2027 is a Sunday; the form's rules box matches the page on the paid run. Not checked: "Then it shows on this page with the other entries, usually within a few minutes" and "anyone who watches your ad on this page" sees the AI answer: the page shows no entries area and no entry exists to open. |
| 9 It runs | No | No page error during the tasks (the 401 lines are the preview token being refused). A made-up entry address shows the not-found page with status 200 (17). Typecheck and tests not seen (machine BUSY). Upload failure, wrong code and offline not reachable. |
| 10 Finished edges | No | Share image (21) is in the identity, but on the live site it returns 404 and so does the new hero picture; every picture in `public/challenges/commercial-break/` and the new files `Break.tsx`, `BreakClient.tsx`, `_lib/break.ts` and `prize/` are untracked in git. `/favicon.ico` and `/apple-touch-icon.png` return 404 on the live site; the favicon is Shift's lime and blue chevrons (24). 404 page in the identity with three ways on (16). Dark setting cuts nothing (19). |
| 11 Nothing real left behind | No | Everything below is open and `build_plan` is null in os.json, so nothing has a day. |
| 12 Measured | No | `features.json` plans `creative_share_tap`; pressing Copy link showed "Copied" but no request left for PostHog in this session, so no event was seen arriving. No event between opening the page and a sent entry. |

## Must fix (most important first)

1. Beside the three contest sites the page reads as a template: the blind reader called it "the standard AI/SaaS landing pattern" with "no brand mark or visual signature", the hero is an Unsplash stock photo, and the wordmark reads as "someone typed the name in a font". → Put a picture made for this contest in the hero (a frame shot for it, or a sample ad cut for it) and give the page one visual signature of its own beyond the corner brackets. The wordmark is the brand record's and is Keith's call. (gate 6, shots 22, 23, 03)
2. If the page code goes live without its pictures, people see broken images: the hero, mode photos, judge logos, share pictures and share image are untracked in git and the hero and share image return 404 on the live site today, as do three new component files. → Commit the pictures and new files with the page, then open the hero and the share image on the live address after the deploy. (gate 10, shot 21)
3. The three-year paid run sits only in the FAQ; the box people tick says "run it as a paid ad if it wins a prize" with no term. The reader: "It feels like the small print is hiding something." → Put "for up to three years" in the rules box and under "Where the winning ads run", next to "Your name is on it every time it runs". (gates 7, 8, shots 02, 07)
4. A Spanish, Portuguese or Chinese reader who opens the share kit gets it all in English, with no language switch. → Translate the share kit like the page and form, or take `?lang=` and the switch through to it. (gates 2, 7, shot 15)
5. The strip under the facts ("Run by Green Streets Initiative, a nonprofit in Somerville that makes Shift, a free app...") lost the reader, and "It isn't an ad for Green Streets, so leave our name..." puzzled them ("You're paying for ads that aren't for you?"). → Say in half a sentence why we pay to run ads for walking, biking and transit, and drop Shift from the top. (gate 7, shots 02, 04)
6. The share kit's newsletter paragraph and "What to make" say "riding the T or a bus", which leaves out Worcester and Springfield readers the page courts; the reader called the paragraph "a press release". → Say "a bus or train" as the page does and write the paragraph the way a person would pass it on. (gate 7, shot 09)
7. The site's own Challenges page has no Commercial Break row on this build, so the top menu leads nowhere near it. → Show the contest there. (gate 2, shot 18)
8. Smaller things on screen: the form says "Entries close Sun, Jan 17." without the 11:59 PM the page gives; "Credit it as" says only "Made it with others? Name the team." when a handle is allowed for 18+; the reader wanted to know if a video can be replaced after entering and whether their account is tagged when the ad runs; "Founder Emeritus" (say "Founder"); one judge is from Green Streets; a pasted non-video link shows no message (the server refused the preview token, shot 28); a made-up entry address answers 200 (17); `/favicon.ico` and `/apple-touch-icon.png` 404; the footer's "move better" lines read as "nonprofit-brochure talk". (gates 7, 9, 10)

Could not be checked in this run, each counted against its gate:

9. The code email and its messages, upload and a failed upload, sending, the confirmation, the parent's email and OK page, an entry's own page, the link check with a real address, offline, entries showing "within a few minutes". → One test entry on a phone and a laptop, with screenshots, by someone allowed to make it. (gates 2, 8, 9)
10. Typecheck and tests clean. (gate 9)
11. `creative_share_tap` and the entry events arriving in PostHog. (gate 12)

Records:

12. No `build_plan` slot in os.json, so nothing from a gate gets a day. (gate 11)
13. No event for code sent, email confirmed or form started, so a drop at the code can't be told from a drop at the form. (gate 12)

## Tasks

Creator, 23, Worcester, link from a friend (`creator`):
- Learn what it is, the prize, the deadline · 0 clicks · finished · first screen at both widths (03, 04).
- Check ownership, music, AI, who can enter · jump bar or scroll · finished · the three-year term is only in the FAQ.
- Start an entry · 1 click · finished, lands on the email step (05).
- Confirm the email · not done: pressing "Send me a code" was refused by this session's permission check.
- Fill the form (placeholder key) · AI Yes shows "What did you use AI for?" with "A few words is enough: the app and what it did." (26); last name and town prefilled; credit suggestion "Sam R."; Paste a link with a non-video address: no message (28). Upload and send: not done.

Teen, 13 to 17:
- Choose "13 to 17" · 1 click · the parent's email box appears (27). Parent flow: not done.

Someone passing it on (`car-light-regular`):
- Copy link on the contest page · 1 click · "Copied" (29). Share kit: link, two pictures, three posts, a fact table (08, 09).

Reader in Spanish, Portuguese or Chinese:
- Page and form translated (10, 11, 12, 13, 14); share kit English only (15); photo credits and the mock-up's "Brought to you by" line stay English.

Visitor from the menu:
- Challenges, then the contest · dead end on this build (18).

Keith or a judge: admin and judge pages are outside these screens; not opened.

## Blind readers

Board (22, unlabelled; A Sony Future Filmmaker Awards, B Project Yellow Light, C ours, D Filmsupply Edit Fest). Best funded and most trustworthy: A, D, C, B. Ours: "clean and modern... credible but small and lean. The org name in the corner is tiny and easy to miss." Most template-made: B; second: C, "a big bold headline on the left and a photo on the right... a neat row of three equal photo cards... The pale off-white background and system-like sans complete the default look." Held back by "No real identity." Logo: "someone typed the name in a font"; at 16px "a blurry line of small text".

First-time reader (23, Worcester, phone strips of the page, form and share kit):
- Texted: "a video contest, you make a 30-60 sec ad that gets people to walk, bike or take the bus/train in MA. Top prize is a $500 gift card, 5 winners total, and they pay to run the winners on IG and Facebook during Super Bowl week. Due Jan 17."
- For them: "It really is for me"; the WRTA mention told them it isn't only Boston. The paid run with their name is "the bigger draw than the $500".
- Next: think up a WRTA or Main Street idea and enter. Could stop them: the licensed-music rule, the 100 MB limit for a 60-second phone video, the three-year run "for a $125 card".
- Lost them or sounded like an ad: the Shift line in the opening strip; "It isn't an ad for Green Streets..."; "we may run it as a paid ad for up to three years" ("buried in the FAQ"); "Not affiliated with the NFL or any league."; the footer's "move better" lines; the share kit's newsletter paragraph ("reads like a press release", "nobody in Worcester rides the T"); "Founder Emeritus".
- Trust more: named judges, exact dates and amounts, "You keep the copyright", no account, credited photos outside Boston, the scoring card. Less: three years only in the FAQ, Boston gift card examples, all judges Boston-area, the AI answer shown publicly "feels like a label on me".
- Form: wanted to know whether a handle goes in "Credit it as" and gets tagged, whether a video can be replaced, the closing time on the form, and the three years in the rules box.
- Length: read closely to the dates, skimmed from the judges, stopped at the share section and footer.

## Screenshots

All in `/Users/keithanderson/gsi-website/docs/gate/shots/`, names starting `2026-12-08-commercial-break-r5-` (the "N" in a corner is the dev server's badge):

- `01-page-desktop-full.jpg`, `02-page-phone-full.jpg`, `03-desktop-first-screen.jpg`, `04-phone-first-screen.jpg`
- `05-enter-email-step-phone.jpg`, `06-form-desktop-full.jpg`, `07-form-phone-full.jpg`, `25-form-ai-question.jpg`, `26-form-ai-yes-follow-up.jpg`, `27-form-teen-13-17.jpg`, `28-form-non-video-link-no-feedback.jpg`
- `08-share-kit-desktop-full.jpg`, `09-share-kit-phone-full.jpg`, `29-share-box-link-copied.jpg`
- `10-page-es-phone-full.jpg`, `11-page-pt-phone-first.jpg`, `12-page-zh-phone-full.jpg`, `13-form-es-phone-full.jpg`, `14-form-zh-phone-full.jpg`, `15-share-pt-phone-full.jpg`
- `16-404.jpg`, `17-entry-wrong-id.jpg`, `18-challenges-hub.jpg`, `19-dark-setting-phone.jpg`, `20-zoom200-first-screen.jpg`, `21-share-image.jpg`
- `22-board-blind.jpg`, `22-board-labelled.jpg`, `23-logo-large.png`, `23b-logo-16px-shown-6x.png`, `24-favicon-large-and-16px.png`
