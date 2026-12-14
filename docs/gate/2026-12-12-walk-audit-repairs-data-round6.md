# Gate: Walk audit repairs card (organizer results) and partner data portal (/data) · gsi-website · 2026-12-12 (round 6)
Verdict: PASS WITH NOTES
Reviewed: The dev server already running at http://localhost:3001 (this worktree, code at 385737c8), in the built-in browser at 1280x800 and 375x812; viewport reset afterwards. mem-check said BUSY, so I started nothing. TEST walk /walk-audit/results/7a1f…3c68 in its cleared state (Save not pressed, as asked), How it works opened, and the ?preview=confirmed, on and sent states read. /data, /data?preview=partner and /data/approve/preview not re-shot: the only commit since round 5 touches RepairsCard.tsx and build-plan.md, so round 4's look at them stands. Console: PostHog "could not load recorder" errors, and a hydration mismatch (see Next 1).
Previous: docs/gate/2026-12-12-walk-audit-repairs-data-round5.md (also rounds 4, 3, 2 and the first record)

| Gate | Answer | Evidence |
|---|---|---|
| 1 Identity | yes | GSI identity in use; logo and favicon are in site.md. |
| 2 The tasks get done | yes | Round 5's real Save and reload stand; this round the card reads and unticks the same way (r6-02, r6-03). |
| 3 We did the work for them | yes | Rows come ticked; one tap saves them; Green Streets files them. |
| 4 First screen | yes | Card does its job where it sits; /data phone fold is dated Next from round 4. |
| 5 Shape | yes | Meters, per-kind icons, 44px rows, nothing under 14px in the card (r6-03). |
| 6 Looks made for this product | yes | Card shape unchanged since round 4's blur test; /data unchanged since round 3's board. |
| 7 Words | yes | Reader: Save "saves my 5 ticked items. Nothing goes now". Leftovers under Next. |
| 8 True | yes | The second curb ramp row now reads "About 100 m from Corner by the start · A walker marked it here"; the reader counted "Five reports, none listed twice" (r6-02, r6-03). |
| 9 It runs | yes | Card renders and opens on both widths. The dev server's server render is stale (Next 1). |
| 10 Finished edges | yes | 404 and og tags unchanged since round 2; twitter tags dated Next. |
| 11 Nothing real left behind | yes | The 01982 line in build-plan.md now says applied, deployed and checked. Round 5's undone Next items have no day yet (Next 5). |
| 12 Measured | yes | features.json entry dated Wed Dec 16 on the build plan. |

## Earlier must-fix
1. The extra "Curb ramp needed" row looked like the same curb ramp twice · fixed · it now says where it is and that one walker marked it, "Near Corner" capital gone; blind reader: "none listed twice" (r6-02 desktop, r6-03 phone).

## Must fix (most important first)
None.

## Next (not blocking; the builder puts each on the build plan with a day)
1. The running dev server still renders the round-5 text on the server ("Where most walkers said no", "Near Corner by the start", "nothing else for you to do"), so React throws a hydration mismatch and the Next "Issues" badge shows; the browser then swaps in the new text. → Restart the dev server or run a clean build and confirm the page source carries the new text before shipping. (gate 9, console)
2. The stand-alone spot is "about 100 m" from a stop with no direction; reader: "maybe 50% sure it's real and separate. I'd want a map pin." → A small map or a street name ("100 m up Somerville Ave"). (gate 7, r6-02)
3. "Signed on with Green Streets" still loses the reader ("Does the city sign up for something?"), and round 5's "you're free to call 311 yourself" isn't there. → One plain clause: "Somerville isn't taking reports from us yet; you can call 311 yourself any time." (gate 7, r6-03)
4. Meter totals differ by row (4, 11, 2) with no word why; reader: "4 of 4 walkers ... Four of four what?". → "4 of 4 who answered here". (gate 7, r6-02; carried from round 5 Next 4)
5. Round 5's Next 2 (call 311 yourself) and Next 4 (meter totals) aren't on build-plan.md with a day. → Add them. (gate 11)
6. Carried from round 4, already dated on the build plan: tick a "Not sending" row back; Approve page line; partner view plain names; /data phone fold; /data data sample; CSV view link signed out; share card and twitter tags.

## Site-wide (in site.md, not failed here)
- Logo, favicon, /favicon.ico 404, footer Shift line, header and newsletter wording, footer type on phones: all open. Nothing added, nothing closed.

## Tasks
- Organizer, desktop and phone, TEST walk: read what will go to the city and what each row is · 0 clicks (1 to open How it works) · finished · stumble: where the 100 m spot is.
- Organizer, previews confirmed / on / sent: read each state · 0 clicks · finished · "Nothing else for you to do" now appears once (confirmed state only).
- Partner and Keith (/data, approve): code unchanged since round 4; round 4's tasks stand.

## Blind readers
- Organizer reader (card text; the phone shot was not yet on disk when it ran): Save "saves my 5 ticked items. Nothing goes now"; "Five reports, none listed twice"; the last row "one walker only ... I'd want a map pin"; "'Signed on with Green Streets' lost me"; "Four of four what?".
- Board: round 3's board (r3-30) stands; no visual change.

## Screenshots
docs/gate/shots/2026-12-12-r6-01-repairs-top-desk.jpg, -02-repairs-rows-desk.jpg, -03-repairs-phone.jpg, -04-howitworks-desk.jpg, -05-sent-preview-desk.jpg
