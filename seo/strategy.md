# SEO / AEO Strategy — Green Streets Initiative

_The routine reads this at the top of every run. Keep it current; the monthly
deep-dive may propose edits._

## The job

Steadily grow organic traffic to gogreenstreets.org — from classic search
**and** AI answer engines — by being the most useful, most citable source for
the questions our audiences actually ask. Traffic is the accountable metric
(see the ledger in `methodology.md`), but traffic is a proxy for the mission:
more people choosing to walk, bike, and ride transit across Greater Boston.

## The strategic insight: who is really in our market

We do not only compete for people already searching for a bike nonprofit. Our
real opportunity is **persuadable adjacent audiences** — people at a moment of
change who could be won over to active transportation:

1. **Used-car shoppers** — comparing cars on cost could compare an e-bike
   instead. The money-and-time math is our wedge.
2. **New-to-Boston movers** — a move is the moment commutes get rethought.
   "What's near my new place?" is a question we answer better than anyone.
3. **Parents** — wondering if a family can really get around by bike. We show
   how families here actually do it.
4. **Year-round weather worriers** — people who assume New England weather
   rules it out. We normalize and equip.
5. **The fed up** (added 2026-10-16, Keith's direction) — people frustrated
   with how they get around now: stuck in traffic, paying a lot to park, tired
   of T delays, hit by insurance or car costs. They ask "why is Boston traffic
   so bad?" and "is it worth keeping my car?" We acknowledge the frustration and
   name the specific trips where another way works, with honest times and
   costs. On the 2026-10-16 sample no assistant named GSI on any of the 20
   fed-up questions; Reddit, car services, law firms and realtors answer them.
   The questions live in `seo/question-bank.json` (`kind: fed_up`); the pages
   that answer them follow `seo/answer-pages.md`.

Plus our existing audiences: town-level commuters (our strongest asset),
employers, schools, and local businesses.

Full cluster definitions, queries, and page targets live in
`keyword-portfolio.json`.

**Canonical personas (2026-10-24).** These audiences are defined once, with
jobs to be done, in Shift `docs/programs/personas.md`
(/Users/keithanderson/Documents/GreenStreetsInitiative/Shift). Its "Search
clusters and personas" table maps every cluster in `keyword-portfolio.json`
to persona ids; tag new clusters, questions and drafts with those ids. A
weekly personas routine reads this folder's Search Console files after this
review runs, so a new cluster or question kind should get its persona row
proposed in the report.

## Messaging guardrails (HARD — every drafted word obeys these)

These come straight from org policy and are non-negotiable:

- **Never position against cars or driving.** No "ditch your car," no
  car-shaming, no us-vs-them. We add a capability, we don't attack one.
- **Lead with the positive benefits** of walking, biking, and transit — money
  kept, time reclaimed, health, fresh air, community, fun.
- **Lead with the practical benefits; don't lean on "sustainable."** Prefer
  "active transportation" as our own term for what we do. **This is a matter of
  emphasis, not a banned word** — corrected by Keith 2026-09-22: _"We don't have
  a rule about never using the word 'sustainable,' we just try to lead with
  practical benefits to active transportation."_ So: money kept, time
  reclaimed, health, fresh air, community and fun come first, and "sustainable"
  is fine where it is the accurate word — including in its ordinary sense of
  "something you can keep up." Do not flag an instance of it as a finding on its
  own, and do not propose one-word swaps to remove it. We may also _target_ a
  query containing the word because that is what someone typed.
- **No negative framing.** Don't tell people what things aren't or what they're
  doing wrong. Cut sentences that define by negation.
- Match the site's established voice (see `content/micro-guides-library.md`).

Targeting a query is not the same as echoing its wording. We can rank for
"do I need a car in Boston" with a page titled "Getting around Boston by T,
bike, and foot."

## Channel strategy

- **Classic SEO** — unique titles, clean canonicals, complete sitemap, fast
  pages, strong internal linking. Foundation hardened in the `seo-foundation`
  work; keep it clean.
- **AEO (answer engines)** — be the most parseable, most citable source:
  structured data (FAQPage, Article, Organization), an `llms.txt` index,
  question-shaped headings, and one-paragraph extractable answers. We optimize
  the _inputs_ and measure _proxies_ (see the honesty note below).
- **Content** — new micro-guides slot into the existing pipeline
  (`content/micro-guides-library.md` → migration → Supabase). Town pages are
  the proven organic engine; extend them as towns qualify.

## Growth model (added 2026-09-28)

Search traffic matters because of what visitors do next. The funnel we manage:

**impressions → clicks → sessions → activated (used the Commute Advisor or a
/nearby snapshot) → app intent (clicked toward the Shift app)**

**North star: app-intent sessions from search, answer engines and paid.**
Organic traffic is the compounding asset. Paid is the fast lane and the test
bed.

**Channel roles**

- **Organic search:** durable, compounding reach. Town pages, Roams, events
  and guides. Accountable for impressions → clicks *and*, from now on, for its
  app-intent rate. Organic visitors almost never click through to the app
  (3 in 189 sessions over the four weeks to 2026-09-27), so conversion on
  high-traffic pages is as big a lever as more traffic.
- **Google Ad Grants ($10k/month, search only):** reach for the queries we
  don't rank for yet, a brand defense, and a fast test lab. Its search terms
  are keyword research for organic, and its winning headlines are title
  candidates. Grant rules (5% CTR by calendar month, ≥1 conversion a month) are
  hard constraints. The `ad-grants-review` routine owns the account. This
  routine reads its snapshots and reasons across both channels.
- **Other paid (Meta/Reddit campaigns):** campaign-driven bursts. The SEO
  routine measures them in the funnel so paid spikes are never mistaken for
  organic growth, and borrows what converts (e.g. the semester landing pages
  convert paid social at ~7% to app intent).
- **Answer engines:** input-optimized (structured data, llms.txt, citable
  answers), proxy-measured.

**The loop:** data → analysis → insight → hypothesis → experiment → data. See
`seo/methodology.md`. The hypothesis backlog and experiments live in
`seo/experiments.md`. Verdicts write to *Learnings* below.

## Learnings

One line per verdict or hard-won observation, newest first. Next hypotheses
come from here.

- 2026-12-13 (verdict, request indexing for the T guide and trails, won):
  7 of 8 pages showed up; the T guide went from 0 to 3,477 impressions in
  28 days and the trail class doubled (2,168 → 4,744 a week). The Logan
  pages repeated it: the 10 requested took 363 impressions in a week, the 3
  left unrequested took 0. Request indexing on the day any page launches.
- 2026-12-13 (verdict, Boston winter biking guide, won): 296 impressions and
  12 clicks in 28 days at position 5 (target 50 a week, base 2 in 28 days).
  Its top searches are "r/bikeboston": naming the places riders actually
  talk is what Google matched. One local page beat three generic ones.
- 2026-12-13 (verdict, drive-time description, lost): impressions grew 7×
  (5,246 in 28 days) and CTR fell to 0.10%. A bare conversion question is
  answered on the results page whatever the snippet says. Don't spend
  tests on wording for questions Google answers itself.
- 2026-12-13 (verdict, event page → town link, lost): 1 app intent in 726
  organic event landings, while 10% took an event step. Event pages are
  judged on getting people to the event, not on the app.
- 2026-12-06 (verdict, Brandeis Thanksgiving answer, lost): 3 clicks in 28
  days on 1,002 impressions. People searching a campus shuttle by name want
  the school's own schedule and app (TripShot), not a guide about it. Pick
  campus questions the school doesn't answer itself.
- 2026-12-06 (observed): the hand indexing request worked a fourth time and
  at the largest scale yet. The T fares guide went from 0 to 1,563 impressions
  in a week; trail pages took 3,359 impressions and 58 clicks; US impressions
  rose 62% (10,995 → 17,785). The fastest growth lever this season is getting
  pages found, not rewording them.
- 2026-12-06 (observed): the non-brand query sample fell to 2.6% of
  impressions (588 of 22,628) and read −53% while US impressions grew. The
  stagnation trigger now reads US impressions (methodology.md).

- 2026-11-29 (observed): two weeks after their hand indexing request, the
  walking-groups and group-rides pages took 248 impressions and 17 clicks in
  a week (6.9% CTR), the best click rate of any page class. A lasting page
  for a kind of event, once Google has found it, beats a dated page that
  expires. No verdicts were due this week.
- 2026-11-29 (observed): an ad does not get a page found. Ad Grants started
  sending paid clicks to the T fares guide and 10 park pages on 11-26; 11 of
  those 12 pages still have 0 search impressions in 28 days. Request indexing
  for a page before ads point at it.

- 2026-11-22 (verdict, "How to pay for the T" search title, lost): six weeks
  at 0 impressions while the page was live, in the sitemap, and its
  translations ranked. A title only works on a page Google already shows;
  check that a page earns impressions at all before testing its wording.
- 2026-11-22 (observed): the hand indexing request worked again. Logan parking
  went from 0 to 227 impressions in the week after it; the group rides page
  from 0 to 55. US impressions rose 23% (7,982 → 9,813) in the same week.

- 2026-11-15 (observed): a quarter of impressions come from outside the US
  (Brazil: 1,092 on one Portuguese guide, 0 clicks). US impressions were level
  (8,005 → 7,982) in a week the site total read as a record. Read reach on US
  impressions (`us_site_totals` in the weekly files).
- 2026-11-15 (observed): pages that got a hand "request indexing" in Search
  Console were found within a week (venue parking, 695 impressions); pages
  launched with the sitemap and IndexNow alone had 0 after a week (Logan
  parking, the four events-by-kind pages). Request indexing on every launch.
- 2026-11-15 (observed): a table read with no filter stops at 1,000 rows
  without an error. The sitemap lost 81 of 84 translated guides that way when
  Roam translations grew the table. Filter every read of a shared table, and
  check the sitemap against llms.txt (health-check does now).

- 2026-11-08 (verdict, cargo e-bike cost guide, lost): six weeks, ≤4
  impressions a week. A general price guide on a wedge topic finds nobody;
  what ranks for us is local and specific (an event, a route, a Boston fare).
- 2026-11-08 (observed): when the event season ends, guides and their
  translations carry the impressions (53%) at ~0.45% CTR. Winter's click lever
  is guide and locale titles, not more events.

- 2026-11-01 (verdict, events in sitemap, won): /events grew from 299 to
  4,159 impressions a week and its CTR held at ~2.5%. Event listings are the
  site's growth engine. Getting each one found fast is worth more than any
  title tweak elsewhere.
- 2026-11-01 (verdict, event + Roam app invites, lost): store buttons beside an
  event or a route reach the app 0–0.6% of the time, while 11% of event
  visitors click Register. People who search for a thing to do want to do it.
  Point them at the next useful step (the town page), not the app stores.
- 2026-11-16 (note, PLG L-24 live): ride, walk and bike repair event pages now
  carry "Get every group ride in <town> in your calendar" under the Register
  row (gsi-website 2d28515d). It runs alongside exp-2026-11-1 (reads Dec 13).
  It sits in a different spot and has its own counts (`event_feed_subscribe`,
  `utm_source=calendar`), so read exp-2026-11-1 on its own metric as planned.
- 2026-11-01 (verdict, Roam distance titles, lost): the title alone didn't
  move CTR. The page rebuild (app-shaped first screen, hills) did: cohort CTR
  0.88% → 1.56%. On Roams, what's on the page beats what's in the title.
- 2026-11-01 (observed): a guide can sit at 0 impressions for seven weeks and
  then take 700 a week (the drive-time guide, plus 815 across its
  translations). Don't redirect or merge a page on an early zero; recheck
  before shipping a consolidation.
- 2026-11-01 (observed): when the meta description states the whole answer
  (a 10-minute drive is about 2.5 miles), the page ranks at 6.6 and gets
  0.27% CTR. The search result answers the question for us.
- 2026-10-19 (verdict, campus titles, won small): retitling pages from the
  campaign name to the campus fact took /shift-your-semester from 0 clicks on
  917 impressions to 0.78% CTR. The September volume was seasonal; what lasts is
  a specific, recurring local question (Brandeis shuttle to Boston).
- 2026-10-19 (verdict, campus in llms.txt, lost): listing a page class in
  llms.txt produced no answer-engine traffic in five weeks. Treat llms.txt as
  hygiene. Reaching ChatGPT runs through Bing's index (IndexNow, from 10-17).
- 2026-10-19 (verdict, advisor FAQ schema, lost): valid FAQPage markup left
  /commute-advisor's CTR flat (0.19% → ~0.23%). Google gave the same queries to
  a guide instead. Markup doesn't buy clicks here; matching the question in the
  title and answering it on the ranking page might.
- 2026-10-19 (observed): city-run open-streets days have now repeated
  (Allston 28 clicks, Roslindale 437 impressions at position 5.1 a week ahead,
  SomerStreets Monster Mash 397). They are a seasonal series we can plan for,
  not luck.
- 2026-10-12 (verdict, drive-time guide, lost): a standalone guide on a
  question one of our stronger pages already answers in its title gets no
  foothold. Six weeks, 0 impressions, while `/commute-advisor` kept ~100/wk.
  Consolidate onto the page that ranks; don't add siblings.
- 2026-10-12 (observed): paid search terms surfaced demand for a guide we
  already had ("how to pay for the T") that was invisible organically because
  its title was written for the app. Check existing titles against paid terms
  before drafting anything new.
- 2026-10-05 (observed): named public events with a practical "when, where,
  how to get there" question are the fastest-compounding organic class. The
  Allston Open Streets listing ranked 5.5 and took 11 clicks in one week,
  20% of the site's clicks; Fluff Fest (organizer-owned) took 0. List
  city-run car-free days early; set aside one-offs whose searchers want the
  organizer.
- 2026-10-05 (observed): when every result states the same fact (Fresh Pond
  loop = 2.25 mi), putting it in our title is table stakes, not an edge. The
  next Roam lever is what the others don't combine: start by T/bike, surface,
  time at walking vs riding pace.
- 2026-10-05 (observed): event URLs moved to readable slugs on 2026-09-30
  (308 from legacy ids). Read event cohorts across that date on a mapped
  old-id ↔ slug basis.
- 2026-09-28 (observed): organic sessions convert to app intent at ~1.6%;
  Reddit semester-campaign sessions landing on the same campus pages convert at
  ~7%. The pages can convert. Organic visitors arrive with a different job.
- 2026-09-28 (observed): a festival page run by someone else can take hundreds
  of impressions at zero CTR. Event growth must be read net of one-offs.
- 2026-09-21 (observed): the wedge audiences' *head* queries are owned by
  vendor blogs. The opening is the local, specific question (used prices here,
  local routes, local events), which is also where we already win (Roams, events
  at positions 3–9).
- 2026-09-21 (observed): event pages are the best-converting search class
  (2–3% CTR at positions 4–8), and new event pages supply most event clicks.
- 2026-09-08 (observed): a zero-impression cluster that already has content is
  a visibility/structure problem, not a content problem (year-round-weather).

## What "winning" looks like

- Organic clicks and impressions trending up per audience cluster, not just in
  aggregate.
- Our four wedge audiences (used-car, movers, parents, weather) showing
  impressions where we had ~none.
- The sentinel AEO questions increasingly returning GSI as a cited source.
- No regression on the core town-commuter cluster.
- The north star (app-intent sessions from search + answer + paid) trending up,
  and organic's app-intent rate climbing, not just its session count.
- Ad Grants compliant every calendar month and feeding real search-term
  evidence into organic hypotheses.

Steady and compounding beats spiky. The routine is accountable for the trend,
and must re-strategize (not just report) when it flattens.

## AEO honesty (do not overpromise)

- **We can measure:** Search Console data (clicks/impressions/position,
  including some AI-surface referrals in aggregate), presence and rough
  position in live web search for question-shaped queries, whether GSI is cited
  in search-grounded answers, structured-data validity, and llms.txt health.
- **We sample directly, monthly (since 2026-10-16):** what a logged-out person
  sees from Google's AI Overview, ChatGPT and Gemini for the 53 questions in
  `seo/question-bank.json`, counted as "answers that name GSI". It is a sample
  with its method stated (see methodology.md, "AI answer sample").
- **We cannot measure:** rankings _inside_ these assistants, what signed-in or
  personalized users see, or Perplexity / Copilot / Claude (all need a sign-in).
  The routine will never fabricate an "AI visibility" score.
