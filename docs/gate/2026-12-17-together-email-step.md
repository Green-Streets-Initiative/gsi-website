# Gate: Shift Together "check your email" step · gsi-website · 2026-12-17
Verdict: PASS
Reviewed: localhost:3317 at 375x812: /together?kind=newcomer (sent form, resend, different email), /together?lang=es, /together/start expired-link state. Narrow scope; only launch-blocker rules applied. Desktop, board and blind-reader steps not run (scope).
Previous: none (first review)
| Gate | Answer | Evidence |
|---|---|---|
| Broken (finish the task) | yes | Form -> card -> resend -> different email all worked; 2nd resend shows "A link was just sent..." as expected |
| Broken links | yes | No links in scope dead |
| False claims | yes | Card names both real subjects |
| Readable text | yes | Card text dark on white, 15px+ (shots) |
| Other gates | not checked | Out of the stated scope |
## Must fix
none
## Notes
1. Spanish card quotes the English subjects ("Confirm your email for Shift") untranslated; correct (the email is English) but add "en inglés" so it is clear (gate 7, es shot).
2. Spanish email field placeholder still "you@example.com" on /together?lang=es (gate 7).
3. Expired-link card shows the full email rather than "keith+demo@…"; fine, just differs from the brief.
## Tasks
Newcomer: send link 3 clicks, finished; resend within a minute shows the wait message; "Use a different email" returns the form with the email prefilled. Expired link: card shows, "Use a different email" returns the normal form.
## Screenshots
shots/2026-12-17-email-step-en-phone.jpg, ...-es-phone.jpg, ...-expired-phone.jpg
