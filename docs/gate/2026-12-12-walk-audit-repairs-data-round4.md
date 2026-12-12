# Gate: Walk audit repairs card (organizer results) and partner data portal (/data) · gsi-website · 2026-12-12 (round 4)
Verdict: FAIL
Reviewed: The dev server already running at http://localhost:3001 (this worktree, code at 79edb987), in the built-in browser at 1280x800 and 375x812. The viewport was reset afterwards. mem-check said BUSY, so I started nothing and ran no typecheck; the builder reports it clean. I opened the results page /walk-audit/results/7a1f…3c68 in its real state (town off) and in ?preview=confirmed, ?preview=on and ?preview=sent, without pressing Queue or Send. I also opened /data signed out on a phone, /data?preview=partner on a phone, and /data/approve/preview without pressing Approve or Decline. I ran one read-only database check (information_schema) to see whether the column behind "Not sending" exists. Console: only PostHog's "could not load recorder" errors, which the dev overlay counts as "Issues".
Previous: docs/gate/2026-12-12-walk-audit-repairs-data-round3.md (also -round2.md and docs/gate/2026-12-12-walk-audit-repairs-data.md)

| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | yes | GSI identity in use counts. Logo and favicon are in site.md. |
| 2 The tasks get done | yes | Organizer: the repairs list, untick, and the Queue button, with what happens and when (r4-01, r4-06). After the tap: "Queued" and "Not sending" (r4-03, preview). Partner: preview walk card (r4-14). Keith: approve page preview (r4-20). |
| 3 We did the work for them | yes | Rows come preselected. One tap queues them, and Green Streets files them (r4-01). |
| 4 First screen | yes | The results card does its job where it sits. /data on a phone still opens on the picture (r4-10): see Next. |
| 5 Shape | yes | Walker meters replace the dot captions, and each kind has its own icon (r4-01, r4-06). Partner facts are tiles (r4-14). Nothing in the main area is under 14px. |
| 6 Looks made for this product | yes | /data looks the same as round 3's blind board (r3-30, ranked 3rd of 4, not named cheapest), so that board stands. The repairs card blurred (r4-32) shows rows, tiles, meters and one primary button. |
| 7 Words | yes | Organizer reader: "Every flagged spot is under Stop by stop" settles 8 vs 4. Leftover words ("Queue", "Preview group", "Map file") are under Next. |
| 8 True | yes | The button now says "Queue 4 for Somerville's 311", and the line under it says nothing goes until Somerville signs on (r4-01). |
| 9 It runs | no | Screens run. But the real Queue tap depends on walk_audits.repairs_skipped, and that column is not in the database: migration 01982 is "not yet applied" (read-only check, 12 Dec). "Not sending" shows only in the dev preview. The real tap would either fail or lose what was unticked. |
| 10 Finished edges | yes | 404 and og tags are unchanged since round 2. Twitter tags are under Next. |
| 11 Nothing real left behind | no | docs/os/build-plan.md has no line for the repairs card or /data, and none of round 3's Next items has a day. The features.json entry waits in the session notes because the file holds another session's unsaved edits (still dirty, checked). The plan doesn't record that it waits. |
| 12 Measured | no | The events exist but are not in features.json (it waits as above). None was seen arriving, since none can fire without a send. |

## Earlier must-fix
1. "Send" while nothing is sent; "signs on" unexplained · fixed · "Queue 4 for Somerville's 311", with "Somerville hasn't signed on to take reports from Green Streets yet. The day it does, these go to its 311…" (r4-01, r4-06).
2. After-tap state unseen; unticked rows may show as going · fixed on screen in ?preview=confirmed: three show "Queued", one shows "Not sending", and a "Nothing else for you to do" line (r4-03). The real path doesn't work yet (the column is missing): new must-fix 1.
3. Chip "8 problems flagged" vs 4 rows · fixed · subtitle "Every flagged spot is under Stop by stop". The reader: "doesn't bother me much" (r4-01).
4. Approve page has no preview · fixed · /data/approve/preview shows the request with Approve and Decline (r4-20).
5. Dot caption and shared icon · fixed · meters ("8 of 11 walkers"), a place line, separate sidewalk and crosswalk icons (r4-01).
6. Not in features.json; nothing on build-plan.md · not fixed · build-plan.md has no section for these screens. The features.json entry is drafted in the session notes, waiting on another session's edits.

## Must fix (most important first)
1. The real Queue tap can't keep what the organizer unticked: walk_audits.repairs_skipped doesn't exist in the database (01982 not applied). "Not sending" appears only in the dev preview. → Apply 01982 and deploy walk-audit-file to match. Then confirm one real walk (a test audit) shows "Not sending" after Queue. (gate 9, r4-03)
2. build-plan.md has nothing for these screens. → Add a "Walk audit repairs + /data" section: every Next item below with a day, plus "features.json entries (drafted in notes) the day the file is clean". (gates 11, 12)

## Next (not blocking; the builder puts each on the build plan with a day)
1. On a phone the explanation sits under the Queue button, so it is read after the tap. "Queue" reads as computer talk, and "hasn't signed on… yet" has no date. Reader: "it might be never." → Put one short line above the button, and say what Green Streets is doing to get Somerville on, or when you'll know. (gate 7, r4-06)
2. "Not sending" reads as dropped for good. Reader: "Can I put it back?" → Say how to change it, or let them tick it back. (gate 2, r4-03)
3. Approve page: Keith can't tell what Approve gives them. → One line under the buttons: what they see (which towns, no walker names), that they get an email, and how to take access back. (gate 7, r4-20)
4. Partner view: "Preview group" (demo or real?), "path reports" vs the "Paths after snow" tab, "Map file" (what opens it), and the walk card's dot strip "Somerville · Nov 14, 2026 · 9 walkers · …" (r4-14). → Plain names, the facts as chips. (gates 6, 7)
5. Carried: /data on a phone opens on the picture, with Ask for access below the fold (r4-10). (gate 4)
6. Carried: /data shows no sample of the data. (gates 6, 7)
7. Carried: the CSV "view" link signed out shows the plain ask form with no word about the walk. (gate 2)
8. Carried: generic twitter tags, a tall share crop, no link from results to /data. (gates 10, 2)

## Site-wide (in site.md, not failed here)
- Logo, favicon, /favicon.ico 404, footer Shift line, header and newsletter wording, footer type on phones: all open. Nothing added, nothing closed.

## Tasks
- Organizer, desktop and phone, real state: read the repairs, see what Queue does · 0 clicks · finished · the explanation sits below the button on a phone.
- Organizer, after Queue (preview): see what's going and what isn't · 0 clicks · finished on screen · the real path is missing its column (must-fix 1).
- Organizer: town on, and weeks later (previews) · 0 clicks · finished (r4-04, r4-05).
- Committee, phone: understand /data · scroll past the picture · unchanged from round 3.
- Partner (preview), phone: see the totals and the walk card · 0 clicks · finished · "Preview group", "Map file".
- Keith: approve a group (preview) · 0 clicks to see it, not pressed · can decide who and why, not what Approve gives.

## Blind readers
- Board: round 3's board (r3-30) stands, since /data looks the same. Ours was 3rd of 4, not cheapest.
- Organizer: Queue means "save these four so they go out later"; "Not sending… reads as dropped for good"; 8 vs 4 "doesn't bother me much"; "'Queue' sounds like computer talk"; "hasn't signed on… yet, which has no date".
- Committee: "Preview group (am I in a demo or the real thing?)", "path reports" vs "Paths after snow", "Map file (what program opens it?)"; "1 of 2 repairs fixed is clear".
- Approver: "I can't tell what Approve does… which data… whether Dana gets an email or whether I can take access back".

## Screenshots
docs/gate/shots/2026-12-12-r4-01-repairs-off-desk, -02-repairs-off-queue-desk, -03-repairs-confirmed-desk, -04-repairs-on-desk, -05-repairs-sent-desk, -06-repairs-off-phone-queue, -10-data-phone-top, -14-partner-phone-top, -20-approve-preview-phone, -32-blur-repairs-off-desk (all .jpg)
