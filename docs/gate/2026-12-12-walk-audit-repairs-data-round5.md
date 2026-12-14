# Gate: Walk audit repairs card (organizer results) and partner data portal (/data) · gsi-website · 2026-12-12 (round 5)
Verdict: FAIL
Reviewed: The dev server already running at http://localhost:3001 (this worktree, code at 17824899), in the built-in browser at 1280x800 and 375x812; viewport reset afterwards. mem-check said BUSY, so I started nothing. On the TEST walk /walk-audit/results/7a1f…3c68 (Somerville filing off, test walks skipped by the sweep) I did the real task once: unticked Faded crosswalk by tapping its row, pressed "Save 4 for Somerville's 311", then reloaded on desktop and on a phone. The saved state is left in place for the builder to clear. /data, /data?preview=partner and /data/approve/preview were not re-shot: the only commit since round 4 touches RepairsCard.tsx alone, so round 4's look at them stands. Console: only PostHog "could not load recorder" errors.
Previous: docs/gate/2026-12-12-walk-audit-repairs-data-round4.md (also -round3, -round2, and the first record)

| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | yes | GSI identity in use; logo and favicon are in site.md. |
| 2 The tasks get done | yes | Untick by tapping the row, Save, reload: three "Saved", one "Not sending", the Saved line (r5-02, r5-03, r5-04, r5-05). |
| 3 We did the work for them | yes | Rows come ticked; one tap saves them; Green Streets files them. |
| 4 First screen | yes | Card does its job where it sits; /data phone fold is under Next (round 4). |
| 5 Shape | yes | Meters, per-kind icons, 44px row labels, nothing under 14px in the card (r5-05). |
| 6 Looks made for this product | yes | Card shape unchanged from round 4's blur test; /data unchanged since round 3's board. |
| 7 Words | yes | Reader: Save means "saved 4 problems on a list. Nothing went to the city yet." Leftovers under Next. |
| 8 True | no | "Curb ramp needed · Near Corner by the start" sits as a fifth row under "Missing curb ramp · Corner by the start", with no meter. The reader: "looks like … listed twice", "how many people said it?". The change meant to merge nearby spots into one report; on screen the organizer can't tell whether the city gets one curb-ramp report or two (r5-01). |
| 9 It runs | yes | The real Save path now keeps what was unticked across a reload (r5-04, r5-05). |
| 10 Finished edges | yes | 404 and og tags unchanged since round 2; twitter tags under Next. |
| 11 Nothing real left behind | yes | build-plan.md has a dated section with every round-4 Next item. Its first line still says 01982 "needs Keith's yes", which is now stale: Next. |
| 12 Measured | yes | features.json entry has a day (Wed Dec 16) on the build plan, waiting on another session's edits. |

## Earlier must-fix
1. Real Queue/Save tap couldn't keep unticked rows (01982 missing) · fixed · after Save and a reload, Faded crosswalk shows "Not sending", the other four "Saved", and the line "Saved. The day Somerville signs on…" (r5-04 desktop, r5-05 phone).
2. build-plan.md had nothing for these screens · fixed · "Walk audit repairs card and /data partner portal" section with a day on every round-4 Next item and the features.json entry.

## Must fix (most important first)
1. The organizer sees what looks like the same curb ramp twice ("Missing curb ramp · Corner by the start" and "Curb ramp needed · Near Corner by the start", the second with no walker count) and can't tell whether Somerville gets one report or two. → If the spot is the same corner, merge it (check why the 40 m join missed it: distance, or a status mismatch). If it is truly a different place, say where in plain words ("Spot a walker marked, about 80 m up Somerville Ave"), give it "1 walker marked this", and fix the capital in "Near Corner". (gate 8, r5-01)

## Next (not blocking; the builder puts each on the build plan with a day)
1. Subtitle says "Where most walkers said no", but "Walk signal too short" is 2 of 4 (half). → "Where half or more said no", or drop rows under half. (gate 7, r5-01)
2. The fact that Somerville hasn't signed on is now only inside "How it works"; the line above the button reads as a promise. Reader: "'Save' might really mean 'never sent.' I'd wonder whether I should just call 311 myself." "Signs on" still means nothing to the reader. → Keep one plain clause above the button ("Somerville isn't taking reports from us yet"), and say they're free to call 311 themselves. (gate 7, r5-01)
3. "Nothing else for you to do" appears twice (How it works and the Saved line); reader: "sounds like it's trying to calm me down". → Keep it once. (gate 7, r5-03)
4. Meter totals differ by row (4, 11, 2) with no word why; reader: "how many of us walked?". → "4 of 4 who answered at this stop". (gate 7, r5-05)
5. build-plan.md's first line in the section still says 01982 "needs Keith's yes". → Mark it done. (gate 11)
6. Carried from round 4, all already dated on the build plan: tick a "Not sending" row back; Approve page line; partner view plain names; /data phone fold; /data data sample; CSV view link signed out; share card and twitter tags.

## Site-wide (in site.md, not failed here)
- Logo, favicon, /favicon.ico 404, footer Shift line, header and newsletter wording, footer type on phones: all open. Nothing added, nothing closed.

## Tasks
- Organizer, desktop, real TEST walk: untick one repair and save the rest · 2 clicks (row, Save) · finished · stumble: two curb-ramp rows at the same corner.
- Organizer, reload desktop and phone: see what's going and what isn't · 0 clicks · finished · no way to tick "Not sending" back (Next 6).
- Partner and Keith (/data, approve): unchanged code since round 4; round 4's tasks stand.

## Blind readers
- Organizer reader (card text before and after Save): understood Save correctly ("Nothing went to the city yet"); flagged the curb-ramp row "listed twice" with no count, "most" vs 2 of 4, "signs on … mean nothing to me", "Nothing else for you to do, said twice", and that the town not being signed on is "tucked inside How it works".
- Board: round 3's board (r3-30) stands; no visual change to /data.

## Screenshots
docs/gate/shots/2026-12-12-r5-01-repairs-off-desk.jpg, -02-unticked-desk.jpg, -03-after-save-desk.jpg, -04-after-reload-desk.jpg, -05-saved-phone.jpg
