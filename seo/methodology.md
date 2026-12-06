# SEO / AEO Routine — Methodology

The scheduled task (`~/.claude/scheduled-tasks/seo-aeo-review/SKILL.md`) is a
thin pointer to this file. Read `seo/strategy.md` first, then follow this.

Project: `/Users/keithanderson/gsi-website` · Site: https://www.gogreenstreets.org

## The growth loop (the routine's job, from 2026-09-28)

Keith, 2026-09-28: the analysis should *inform an SEO and growth strategy*,
through an action-oriented loop:

**data → analysis → insight → hypothesis → experiment → data**

Every run moves work around that loop. Reporting numbers is not the output.
Decisions and experiments are.

1. **Data.** Search Console (organic), PostHog (sessions and outcomes by
   channel), the Ad Grants snapshot (paid search), live SERP/AEO checks.
2. **Analysis.** The scripts in `scripts/seo/`. Keep the rigor (fixed cohorts,
   exact baselines), but put it in the report, not the email.
3. **Insight.** A finding only counts as an insight if it names an
   **opportunity or a risk to growth** and the evidence for it. Write each one as
   *"X is happening → which means Y."* A number that changes no decision is
   context, not an insight.
4. **Hypothesis.** Every insight either produces a hypothesis in the backlog
   (`seo/experiments.md` → *Hypothesis backlog*) or says in one line why not.
   A hypothesis is falsifiable: *"If we <change>, <metric> moves <direction> by
   <verdict date>, because <insight>."* Score each **ICE** (impact, confidence,
   ease, 1–5 each), and take the product.
5. **Experiment.** Every backlog row that is ready becomes a proposed
   experiment with an exact change, a metric, a baseline and a verdict date.
   There is **no cap on how many run at once** (Keith, 2026-11-08: "We don't
   need the SEO lead to mete out 1 idea a week, we need all good
   ideas/experiments for consideration every week"). The only limit is
   measurement: two changes that would move the same page's metric in the
   same window confound each other, so ship those together as one experiment
   or say which goes first and why. Changes on different pages or page classes
   run side by side. Fewer than 2 running is itself a finding.
6. **Data → verdict → learning.** At the verdict date the result is won / lost /
   inconclusive-extend. Each verdict writes one line to *Learnings* in
   `seo/strategy.md`. Learnings are where the next hypotheses come from, which
   closes the loop.

**Operating rules**

- **Recommend, don't hedge.** Every item Keith is asked to decide carries a
  clear recommendation (ship / decline / change X then ship) and the cost of
  waiting. An experiment is how we find out. Do not argue an idea to death
  before running it when the downside is small and reversible.
- **Once Keith says he wants to ship something, stop relitigating it.** New
  evidence can shape *how* it ships, e.g. a title tweak. It does not reopen
  *whether*. (Lesson: the cargo e-bike guide sat three weeks because the
  routine kept attaching doubts drawn from a different query's SERP.)
- **Cheap and reversible beats perfect.** Titles, snippets, internal links,
  structured data, llms.txt, a new guide: all reversible. Bias toward shipping
  these and letting the verdict decide.
- **Every good idea, every week, ranked.** Bring Keith every play the run
  considered that is ready to act on: every backlog row with ICE ≥ 20, every
  time-sensitive one regardless of score, and anything carried in the report
  "for an interactive session" (llms.txt gaps, answer-page refreshes, tracking
  fixes). Never hold a ready idea back to pace the queue, and never keep a
  slot open for later. Order them for him (most growth per effort first, with
  anything that has a deadline flagged at the top), each with a
  recommendation, and give one phrase that ships all the recommended ones at
  once ("ship SEO items 1-N"). Ideas below the bar, or not ready, still get
  one line each under *Considered, not proposed* with the reason, so nothing
  the run thought of is invisible.
- **Organic and paid are one system.** Paid search is the fastest test bed we
  have: search terms reveal demand we don't rank for, and ad headlines that
  win are title candidates. Organic pages that rank well can take paid budget
  elsewhere. Reason across both.
- **North star.** *App-intent sessions from search, answer engines and paid*:
  sessions in which the visitor clicked toward the Shift app (store button or
  app CTA). Traffic is the leading indicator. Intent is the outcome.
  `analyze.mjs --section growth` prints it.

## Which mode

Check today's date. If day-of-month ≤ 7 **and** `.seo-state.json.last_deep_dive`
is not in the current month → run the **monthly deep-dive**. Otherwise run the
**weekly pulse**. The deep-dive replaces that week's pulse (it is a superset).

## Environment & tools

- **Search Console**: `node scripts/seo/pull-gsc.mjs --mode weekly|monthly|backfill`.
  It writes JSON to `seo/data/gsc/`. If it exits non-zero (missing key at
  `~/.config/gsi-seo/gsc-service-account.json`, or a missing `$CRON_SECRET`
  later), **email Keith the one-line blocker and stop** — do not fall back to
  the keychain or `$(...)`; both stall unattended runs on permission prompts.
- **PostHog** (organic sessions): `node scripts/seo/pull-posthog.mjs --mode weekly`.
  It writes JSON to `seo/data/posthog/`. Auth is `$POSTHOG_API_KEY` — the same
  "Claude PLG" personal key the `plg-review` routine uses, injected from the env
  block in `.claude/settings.local.json` (gitignored, so the key never enters
  git). One key to rotate, not two. `$POSTHOG_PROJECT_ID` is 436603, which holds
  the **website's** traffic as well as the app's — verified 2026-09-14 by the
  landing-page list coming back as site paths. A key file at
  `~/.config/gsi-seo/posthog.json` still works as a fallback if the env block is
  ever missing. If the script exits non-zero, email Keith the one-line blocker
  and stop — same contract as the GSC puller.
  **Do not use the PostHog MCP server.** It authenticates with OAuth, which an
  unattended run cannot complete, so PostHog silently vanished from the ledger
  whenever its session lapsed — that is exactly what happened on 2026-09-14. A
  key in a file behaves the same at 3am as it does by hand.
  The pull also writes `channels_by_week`: sessions per channel
  (`organic_search`, `paid_search` = Ad Grants/Google Ads, `paid_other` = the
  Meta/Reddit campaigns, `answer_engine`), each with `activated` (used the
  Commute Advisor or a /nearby snapshot) and `app_intent` (clicked toward the
  Shift app), plus `paid_landings_7d` by click id and campaign. **Organic
  excludes paid** in this series: an Ad Grants click has a google.com referrer
  like an organic one, and only the gclid separates them.
- **Ad Grants (paid search)**: read, don't pull. The `ad-grants-review` routine
  checks the live account every Wednesday and appends a snapshot to
  `ads/ad-grants-state.json` (impressions, clicks, CTR vs the 5% grant floor,
  conversions, per-campaign rows, open items, and from 2026-09-30 the top
  `search_terms`). `node scripts/seo/analyze.mjs --section growth` prints the
  newest snapshot next to the PostHog funnel. This routine never opens the Ads
  account. Say how old the snapshot is. If PostHog's gclid sessions and the
  snapshot's clicks disagree badly, report the gap as a finding rather than
  choosing one.
- **Live search / AEO checks**: the `WebSearch` tool. Competitor teardown pages:
  `WebFetch`.
- **Email**: `node scripts/seo/send-report-email.mjs --subject "…" --body
  seo/reports/YYYY-MM-DD-email.txt` (delivers to keith@gogreenstreets.org via
  the `sentry-triage-email` function; reads `$CRON_SECRET` itself). Write the
  email as a plain `.txt` file — the script does the JSON escaping. Subject
  prefix: `[GSI] SEO weekly —` or `[GSI] SEO monthly deep-dive —`. `--dry-run`
  prints what would be sent without sending.
  **Always send an email, even on a quiet week**, so Keith knows it ran.
  Do not hand-escape a JSON payload and do not build a `curl` line: a 7,000
  character email escaped by hand is a silent-corruption risk, and a bespoke
  curl cannot be allowlisted, so it stops an unattended run at the last step
  with the whole report already written.
- **Analysis**: `node scripts/seo/analyze.mjs` — baselines, the weekly table,
  cluster replay against the *current* portfolio, the page-class rollup, and the
  unmatched-query list. `--section baselines|weeks|clusters|pages|queries` to
  narrow it.
- **Health + AEO surfaces**: `node scripts/seo/health-check.mjs` — sitemap,
  robots, llms.txt, and the five key pages' title/canonical/JSON-LD, plus a
  sitemap-vs-llms.txt page-class gap check. `--json` for machine output.
- **Git**: `git pull` at the start. Commit reports/state/data/drafts **by
  filename** (never `git add -A`) and push to `main`. Page-code changes only
  ever go on `seo/…` branches — never committed to main by the routine.
- Never use `$(...)` command substitution. Single-line `curl` commands only.

### Command shape (this is a real constraint, not style)

Run **one simple command per call**, and prefer the `Read` tool over `cat`.

A transcript scan on 2026-09-09 across 50 sessions found ~7,400 tool calls whose
most frequent "commands" included fragments like `for (const`, `} }`, `import {`
and `} catch` — i.e. large amounts of `node -e '…'` and compound
`a && b | c` chains. Two consequences, both bad:

- **Inline interpreter code can never be allowlisted.** `node -e` is arbitrary
  code execution; granting it is granting everything. So it prompts forever, and
  an unattended run either stalls or leans on a blanket grant that should not
  exist.
- **Compound commands defeat prefix matching.** `Bash(node -e *)` does not match
  `for f in …; do node -e "…"; done`. Wrapping an allowed command in a loop or a
  pipeline turns it back into a prompt.

So: put analysis in `scripts/seo/analyze.mjs` (or a new committed script) rather
than inlining it. A committed script is reviewable in git, reproducible run to
run, and matchable as a fixed prefix. The four scripts in `scripts/seo/` exist
precisely because the routine kept re-deriving the same work in throwaway
one-liners — and `Bash(node scripts/seo/:*)` covers all four and every future
one with a single rule.

**Hard rules (Keith, 2026-10-12, after yet another run that made him click
approve over and over):**

- **Never start a command with `cd … &&`.** The shell is already in the repo.
  `cd x && git commit` does not match `Bash(git commit:*)`, so a command that
  is allowed on its own prompts the moment it is prefixed.
- **No raw `grep`, `curl`, `sed`, `ln`, `rm` or `cat` against data or live
  pages.** Use `node scripts/seo/inspect.mjs`: `queries <regex>` and
  `pages <regex>` search the newest GSC file, `meta <path>` prints a live
  page's title, description, canonical and JSON-LD types, and `listed <slug…>`
  checks the sitemap, llms.txt and /guides. If a lookup is missing, add a
  subcommand to that script instead of improvising a shell line.
- **Page-edit branches go through `node scripts/seo/branch.mjs`**:
  `start seo/<name>` (worktree under `.claude/worktrees/`, never the shared
  tree), edit with the Edit tool, `check seo/<name>` (typecheck), then
  `finish seo/<name> --message-file <f> <paths…>` (commit, push, merge
  preview, remove worktree). Step 2's pending-branch rebase is
  `branch.mjs rebase seo/<name>`.

Two habits to drop, both of which cost the 2026-09-14 run a prompt each time:

- **Do not validate JSON with `python3 -c`.** Running
  `node scripts/seo/analyze.mjs --section baselines` parses both
  `.seo-state.json` and `keyword-portfolio.json` and fails loudly if either is
  malformed. That is the check.
- **Do not hand-build the email payload or the curl.** Use
  `scripts/seo/send-report-email.mjs`.

The allowlist lives in `.claude/settings.json`. `.claude/` is gitignored, so it
is machine-local; a new machine needs it recreated. Keep its rules **general** —
one rule per tool, never one per invocation. A rule containing a specific
filename, SHA or search term will match exactly once and then never again; a
file full of those looks like a configured allowlist while behaving like none at
all, which is how the 2026-09-14 run ended up prompting 15+ times against a
200-entry list.

## Weekly pulse

1. `git pull`. Read `seo/strategy.md`, `seo/keyword-portfolio.json`,
   `.seo-state.json`, and last week's report in `seo/reports/`.
2. **Rebase every pending `seo/…` branch onto `main` before quoting its diff**
   (see "Keeping pending branches shippable" below). Do this even when nothing
   new is being proposed.
3. `node scripts/seo/pull-gsc.mjs --mode weekly`.
4. `node scripts/seo/pull-posthog.mjs --mode weekly` — organic sessions this week
   vs the trailing 4-week mean, top organic landing pages, answer-engine
   referral sessions, and sessions + outcomes by channel. Then read the Ad
   Grants snapshot via `analyze.mjs --section growth`. The organic definition lives in the script, not in prose,
   so it cannot drift between runs.
5. **SERP spot-checks (6 queries):** the 3 fixed sentinels from the
   `aeo-sentinels` cluster + 3 rotated through the portfolio using
   `.seo-state.json.serp_rotation_index`. For each: does gogreenstreets.org
   appear, roughly what position, and which domains rank above us. Advance and
   save the rotation index.
6. **Health checks (curl only):** sitemap.xml returns 200 and its `<loc>` count
   vs the state fingerprint (a drop = a DB blip dropped a section — flag it);
   robots.txt and llms.txt return 200 and hash vs fingerprint; 2 key pages
   still emit their expected `<title>` and canonical. Then tell Bing and the
   other IndexNow engines about anything new or changed:
   `node scripts/seo/indexnow.mjs <paths>` after shipping pages, and the whole
   sitemap once a week (`node scripts/seo/indexnow.mjs`). ChatGPT's web answers
   lean on Bing's index (baseline 2026-10-16: ChatGPT cited us 0 of 53).
7. **Analysis:** `node scripts/seo/analyze.mjs` (all sections, including
   `cohort`, `trigger` and `growth`). Per cluster, clicks / impressions /
   avg-position vs the 4-week and 12-week baselines. Flag movers (±20% clicks
   or ≥3 positions). Read page classes on fixed cohorts, and name any single
   page carrying >25% of its class before reading the class total.
8. **Close the loop (this step decides the email):**
   - **Verdicts.** Any `experiments.md` entry past its `verdict-by` gets won /
     lost / inconclusive-extend, from its stated metric. Each verdict appends one
     line to *Learnings* in `seo/strategy.md`.
   - **Insights.** Write at most 5, each as "X is happening → which means Y",
     spanning organic, paid and the funnel. At least one must be about
     **outcomes** (activation / app intent), not just traffic.
   - **Hypotheses.** Add or re-score backlog rows from those insights (ICE).
     Retire rows the data has overtaken.
   - **Experiments.** If fewer than 2 are running, promote the top of the
     backlog to proposed. Anything proposed carries a recommendation.
9. Write `seo/reports/YYYY-MM-DD.md` (full analysis lives here). Update
   `.seo-state.json` (baselines cache, rotation index, `stagnant_weeks`,
   `north_star`, pending-item registry, health fingerprints). Commit + push.
10. **Email:** see *The email* below.

### The email (growth format, from 2026-09-28)

Short. The report on GitHub holds the analysis. The email holds the decisions.
In this order:

1. **Headline.** One sentence: the most important thing that happened to
   growth this week and what we're doing about it.
2. **Scoreboard** (≤6 lines, each vs 4-wk): north star (app-intent sessions);
   organic clicks and impressions (GSC); sessions by channel (organic / Ad
   Grants / other paid / answer engines) with app-intent rate; Ad Grants
   month-to-date CTR vs the 5% floor, and conversions; non-brand discovery
   impressions.
3. **Plays for Keith, ranked** (every ready one, no cap). Each: what, the
   recommendation, why (the insight), the cost of waiting, and its number.
   Deadline-bound plays first. Close the list with the ship phrases: *"to
   ship: open Claude Code and say 'ship SEO items 1-N'"* for all recommended,
   or "ship SEO item N" / "decline SEO item N" one at a time.
4. **Experiment board.** Running experiments, one line each: what, metric,
   verdict date, early read. Plus any verdicts this week and the learning each
   produced.
5. **Considered, not proposed.** Every other idea the run weighed this week
   (backlog rows below the bar, ideas waiting on data or on a launch, ideas
   dropped), one line each with the reason, so Keith can pull any of them
   forward.
6. **Health.** One line. Link to the full report.

Don't put diagnostic detail in the email (cohort tables, pattern coverage,
instrument fixes) unless it changes a decision. It belongs in the report.

## Monthly deep-dive (first ≤7 days of the month)

Everything in the weekly pulse, plus:

1. `node scripts/seo/pull-gsc.mjs --mode monthly` (28-day + 12-month trend +
   device split).
2. **Competitor teardown:** for the top 3 priority clusters, `WebSearch` the
   head query, then `WebFetch` the top 2–3 ranking pages (cap 8 fetches total).
   For each cluster write a short "what would beat this" paragraph: what
   question their page answers that ours doesn't, its structure, schema, and
   freshness.
3. **Portfolio re-evaluation:** promote recurring `unmatched_top_queries` into
   clusters (or new clusters); retire queries with zero impressions across 3
   monthly pulls; re-rank priorities. Edit `keyword-portfolio.json`, explain in
   the report.
4. **AEO health:** validate the JSON-LD on 5 key pages (curl + parse the
   `application/ld+json` blocks, check required fields); confirm llms.txt covers
   every indexable page class in the sitemap; run each cluster's `aeo_questions`
   through `WebSearch` and record whether GSI is cited/surfaced. Then run the
   **AI answer sample** (below) on the full question bank.
5. **Answer-page refresh:** work every entry in `seo/answer-pages-refresh.json`
   whose `next_check` has passed (re-run evidence queries quarterly), check every
   outbound link on the answer pages live, update pages and `reviewed:` dates,
   set the next dates, and list the changes in the report
   (`seo/answer-pages.md` section 9).
6. **Experiment proposals:** append 1–3 entries to `experiments.md` as
   `proposed` — hypothesis, exact change, success metric + cluster,
   `verdict-by` (≈ +6 weeks).
7. **Content drafting:** answer pages for `question-bank.json` gaps follow
   `seo/answer-pages.md` (query our own data first; evidence in
   `seo/data/answer-evidence/`). Up to 2 new micro-guide drafts into
   `seo/drafts/guides/<slug>.md` (full YAML + body, library voice, messaging
   policy), and/or one page-edit branch `seo/YYYY-MM-<slug>` (pushed, never
   merged). Self-check every drafted word against `seo/strategy.md`.
8. **Growth strategy review:** re-rank the hypothesis backlog end to end.
   Check the channel mix (is organic's app-intent rate improving? what are
   paid search terms telling us about unmet demand?), and propose one change to
   `seo/strategy.md` if the learnings warrant it.
9. **Email:** the growth format above, plus teardown highlights and portfolio
   changes in two lines each.

## The accountability ledger (top of every report and email)

| Metric | This period | vs 4-wk avg | vs 12-wk avg |
|---|---|---|---|
| **North star: app-intent sessions** (search + answer + paid) | | | |
| Organic clicks (GSC) — total + per active cluster | | | |
| Impressions + avg position per cluster | | | |
| Sessions by channel + app-intent rate (PostHog `channels_by_week`) | | | |
| Ad Grants: clicks, CTR vs 5% floor (month to date), conversions — snapshot date | | | |
| AEO sentinel citations (n of 6) | | | |
| AI answer sample (monthly): GSI named, n of 53, per assistant (Google AI Overview / ChatGPT / Gemini) | | | |

Baselines are trailing means recomputed each run from the committed
`seo/data/gsc/weekly-*.json` files — git history is the time series; state only
caches the latest values.

**Which files count (do not skip this filter).** `seo/data/gsc/` holds two
series with overlapping date ranges:

- The **current series** — every file containing a `site_totals` key. These are
  true no-dimension Search Console totals on Saturday-to-Friday windows,
  written by the puller from 2026-08-31 onward.
- A **superseded series** — the sixteen files from the 2026-08-20 backfill,
  which have no `site_totals`, use Monday-ending windows, and understate real
  traffic roughly 4× on clicks and 6× on impressions. Kept on disk for
  reference only.

Recompute baselines from **files containing `site_totals`, and only those**.
Mixing the two double-counts overlapping weeks. Read the level from
`site_totals`; `totals` remains query-dimension and is what the clusters are
bucketed from, so the two are not interchangeable. A correct selection is
contiguous with no overlapping `range` values — assert that before trusting the
numbers.

## Stagnation trigger (mechanical — do not skip)

**Basis from 2026-12-06: US impressions** (`us_site_totals` in the weekly
files; `analyze.mjs --section trigger` prints it first). The non-brand basis
below read a query sample that fell under 8% of impressions for five weeks
(588 of 22,628 in the week to 12-04), half of it one foreign search, and it
reported −53% while US impressions rose 7,982 → 17,785 in four weeks. The same
rule applies: increment `stagnant_weeks` when the trailing-4-week mean is within
±2% of the prior 4 weeks and no experiment is mid-flight; reset on a >5% gain.
US totals start with the week to 2026-11-13, so the first full 4-over-4 read is
the week to 2027-01-08; until then read the trailing 4 against the weeks before
it and say so. Non-brand stays in the report as context. The section below is
the former basis, kept for its reasoning.

Formerly: read the trigger on **non-brand discovery impressions**: bucketed
query-dimension impressions from every cluster except `brand-navigational`,
plus unmatched. Increment `.seo-state.json.stagnant_weeks` when the
trailing-4-week mean is within ±2% of the prior 4-week window **and** no
experiment is mid-flight. Reset to 0 on any >5% 4-week-over-4-week gain.

**Why not total clicks** (changed 2026-09-08, resolving a watch-list item from
2026-08-31). The trigger used to read total organic clicks, which brand searches
dominate. In the four weeks to 2026-08-28 the headline rose 51% while non-brand
discovery impressions were flat, 48 → 49: the trigger would have reported
healthy growth while the thing the strategy is accountable for had not moved at
all. Clicks are also too sparse at these volumes to read weekly — non-brand
clicks run 0–2 a week — so impressions are the signal and clicks are the
confirmation. Keep reporting total clicks in the ledger; just do not trigger on
them. First baseline on the new basis: 258/wk for the week ending 2026-09-04.

At **`stagnant_weeks` ≥ 6**, the next run (even a weekly) must run a
**re-strategize block**: re-score every cluster, kill or restructure at least
one, propose one *structural* experiment (new page, new content series, or an
IA change — not another tweak), and open the email with
"Organic traffic has been flat for N weeks. Here is the revised plan."
Never report flat traffic as "steady."

## AI answer sample (monthly, added 2026-10-16)

Ask the assistants the questions directly and record what a logged-out person
sees. The questions are `seo/question-bank.json` (53 questions from people who
are fed up with how they get around or curious about another way, each tied to
a real search query or forum thread, with our best page and how well it fits).

1. In the Browser pane, logged out, one fresh chat per question:
   - **Google AI Overview**: `google.com/search?q=<question>&hl=en&gl=us`, take
     a small screenshot so the Overview renders, then run `google()`.
   - **ChatGPT**: `chatgpt.com`, type the question, Return, run `chatgpt()`.
   - **Gemini**: `gemini.google.com/app`, click the prompt box, type, Return,
     run `gemini()`.
   The extractors are in `scripts/seo/ai-answers-extractors.js` (paste the
   function body into javascript_tool). Perplexity, Copilot and Claude need a
   sign-in, so they are out of scope; never create an account for this.
2. **Pacing:** about 15 s between Google queries. If Google shows its "unusual
   traffic" page, stop Google, run the other two, and come back after ~40 min.
   Never solve or route around a CAPTCHA.
3. Write `seo/data/ai-answers/YYYY-MM-DD.json` (same shape as 2026-10-16) and
   update each question's `baseline_*` block only on the first run; later runs
   live in the dated files.
4. Report: GSI named n of 53 per assistant, split fed-up vs curious; which
   questions gained or lost us; who gets cited instead (by type: Reddit and
   forums, real estate, government, car services, law firms, advocacy).
5. If this run has no Browser pane, skip the sample and say so in one line.
   Keith can say "run the AI answer sample" in a chat.

Answers change from run to run and ChatGPT tailors them to the browser's
location (Arlington on 2026-10-16). Read month-over-month movement across the
whole bank; a single question flipping is noise.

## AEO honesty

State the limits in the first email and whenever asked. We measure GSC data,
live-search presence for question-shaped queries, citation presence in
search-grounded answers, structured-data/llms.txt health, and, monthly, a
logged-out sample of what Google's AI Overview, ChatGPT and Gemini actually
say to the question bank. That sample is a count of answers that name GSI, with
its method stated; it is a sample, and we never present it as a ranking or
blend it into an "AI visibility" score.

## Draft-and-approve delivery

- **New guides** → commit `seo/drafts/guides/<slug>.md` to `main`. Safe: the
  live site only serves Supabase rows with `status='approved'`; a draft file
  renders nothing. Keith can read it on GitHub from his phone.
- **Page/code edits** → branch `seo/YYYY-MM-<slug>`, pushed. The email links the
  GitHub compare URL and the Vercel preview.
- Give every proposed item a stable ID and record it in
  `.seo-state.json.pending` (`report_date`, `item_n`, `type`, `ref`,
  `ship_steps`). End each emailed item with:
  _"to ship: open Claude Code and say 'ship SEO item N'"_ (and "decline SEO
  item N"). Age unshipped items out after 8 weeks with a one-line note.

## Keeping pending branches shippable (step 2 of every run)

A proposed branch is cut from `main` and then waits for approval while ordinary
work keeps landing on `main`. The longer it waits, the further it drifts.

### What drift does and does not do (corrected 2026-09-22)

**It does not silently revert later work.** This file previously claimed that a
drifted branch "does not merely conflict, it silently *reverts* whatever landed
after it was cut," citing ~125-file diffs on 2026-08-31 and noting that "only
the diff stat gave it away." That was a misreading of the diff stat, and it was
repeated on 2026-09-14 and 2026-09-21 before being caught.

`git diff main..branch` compares two **end states**. It counts everything `main`
gained after the branch was cut as though the branch would undo it, which is why
a stale branch shows a huge deletion count. A merge does not work that way: it
is a three-way merge against the point where the branch split off, so it applies
**only the branch's own changes**. Verified on 2026-09-22 against
`seo/2026-09-answer-schema`, whose `git diff` read 241 files / −15,156 lines
while the actual merge result was 2 files / +19 lines.

**What drift really costs**, and why step 2 still exists:

- **Conflicts**, which grow with distance. Two of the four September branches
  conflicted against the cream refresh because they still carried the old
  `<Footer />` form.
- **A dishonest diff.** The number quoted to Keith should be the number he is
  approving. An unrebased branch cannot give one.
- **A bad conflict resolution.** This is the real hazard: resolving a conflict
  by taking the branch's side reintroduces pre-drift code. Narrow, and only
  reachable through a conflict someone then resolves carelessly.

**Preview the merge, don't read the two-dot diff.** To see what a branch would
actually do:

```
git merge-tree --write-tree --name-only main <branch>
```

Non-zero exit means it would conflict, and the output names the files. On a
clean exit, `git diff --stat main <the printed tree>` is the true merge preview.

### The step

At the start of **every** run, before reading or quoting any branch:

1. List pending branches: `git branch --list 'seo/*'`.
2. **Check whether the branch is still the only copy of its change.** If its
   content already landed on `main` by another commit — a re-implementation, or
   Keith shipping it by hand — the branch is dead and should be deleted, not
   rebased. `git branch --merged main` catches the easy cases; a
   re-implementation leaves the branch unmerged and looking live, so grep the
   actual change on `main`. All four September branches failed this test.
3. For each surviving branch: `git checkout <branch>` then `git rebase main`.
   If another session holds uncommitted work in the shared tree, do this in a
   throwaway `git worktree` — never stash or check out over their edits.
4. Confirm the diff is what the item claims. Use the merge preview above, not
   `git diff main..HEAD --stat`.
5. `git push --force-with-lease origin <branch>` (never a bare `--force`).
6. `git checkout main` before continuing.

Then quote the *rebased* diff in the report and email, so the size Keith sees is
the size he would actually be approving. If a rebase conflicts, say so in the
email as a blocker on that item rather than quietly leaving it stale.

The real fix is a fast decision — an approve or a decline both end the drift —
so keep the pending list short and age items out on schedule.

## Shipping items (for an interactive session, when Keith says "ship SEO item N")

Resolve the item(s) from the latest report + `.seo-state.json.pending`, then by
type:

- **Guide draft:** append the draft's YAML+body block to
  `content/micro-guides-library.md`, run
  `node scripts/build-micro-guides-migration.mjs`, commit both by filename, push,
  and apply the generated migration through the existing migration flow (the
  `apply-pending-migrations` routine, or directly with Keith watching).
- **Page-edit branch:** `node scripts/seo/branch.mjs ship seo/…` (merges on a
  worktree at origin/main, pushes, deletes the branch), then
  `node scripts/seo/inspect.mjs meta <path> --expect "<new text>"` to wait for
  the Vercel deploy and confirm it is live.

Email auth: `send-report-email.mjs` reads the cron secret from Supabase Vault at
send time (keychain Supabase login, in memory only, never printed). Rotations
need no local copies updated. `--check-secret` compares fingerprints if a send
ever 401s.

Then record the ship date in `experiments.md` (this starts the verdict clock)
and clear the pending entry. "decline SEO item N" marks it declined in state so
it is never re-proposed without new evidence.

## Hard guardrails

- Never merge branches, never edit `content/micro-guides-library.md` directly,
  never apply migrations, never touch production data — the routine drafts and
  proposes; Keith approves.
- Every drafted word obeys `seo/strategy.md`: positive framing, "active
  transportation" (never "sustainable"), never positioned against cars, no
  negative framing. Self-check before committing.
- SELECT-only for any DB access. No emails to anyone but Keith. No PII in
  reports.

## GSC access — already set up

The puller reuses the existing GSI service account
`shift-plg@shift-490216.iam.gserviceaccount.com`, whose key is at
`~/.config/gsc/shift-plg.json` and which is already a user on the
gogreenstreets.org **Domain** property (`sc-domain:gogreenstreets.org`).
"Restricted" permission is confirmed sufficient for the search-analytics read.
No setup is required — `node scripts/seo/pull-gsc.mjs --mode check` works today.

**Fallback — if that key is ever removed/rotated** and you need a fresh one:
console.cloud.google.com → new project → enable "Google Search Console API" →
create a service account → add a JSON key → in Search Console add the service
account's email as a user (Restricted is fine) → save the key file and point
`$GSC_KEY_FILE` at it (or update the default path in `scripts/seo/pull-gsc.mjs`).

## First run (baseline)

Run supervised. `--mode backfill` (16 weekly files → instant 4/12-week
baselines), a SERP baseline for all priority-1 queries, an AEO sentinel
baseline, and verify the PostHog `$referring_domain` property. The report is a
"Baseline" edition — absolute numbers, no deltas, the AEO-limits paragraph, and
a note on what will be measured and when the first verdicts land.

## `.seo-state.json` shape

```json
{
  "last_run": "YYYY-MM-DD",
  "last_deep_dive": "YYYY-MM",
  "serp_rotation_index": 0,
  "stagnant_weeks": 0,
  "baselines": { "clicks_4wk": null, "clicks_12wk": null },
  "health": { "sitemap_loc_count": null, "llms_txt_hash": null, "robots_hash": null },
  "pending": []
}
```
