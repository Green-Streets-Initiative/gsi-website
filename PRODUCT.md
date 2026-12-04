# Product

<!-- impeccable:product-schema 1 -->

Written 2026-12-04 at Impeccable setup, from the GSI repos' own records.
This file is a short map for design tools. The sources it names stay the
authority: when they change, they win, and this file is updated to match.

## Platform

web

gogreenstreets.org (Next.js + Tailwind), with the Shift pages, the Commute
Advisor, the employer portal, the organizer console and admin pages in the
same app. Checked at desktop and 375px wide.

## Users

The canonical list of who we serve and their jobs to be done is
`Shift/docs/programs/personas.md` (in the Shift repo). Name the persona ids
a piece of work serves; propose changes there, not here.

- Public pages, guides, events and the Commute Advisor: people deciding how
  to make a trip (`event-goer`, `trail-seeker`, `first-timer`, `new-mover`,
  `fed-up-commuter`, `visitor`).
- Employer portal: `employer-buyer` and `program-staff`.
- Organizer console and rides: `ride-organizer`.
- Town, school, housing and shop pages: `town-staff`, `school-champion`,
  `property-manager`, `local-shop`.

## Product Purpose

The public home of Green Streets Initiative (a Massachusetts nonprofit) and
its Shift app: helps people find a better way to make a trip on foot, by
bike, on transit or in a carpool, gets them to local rides, walks and
events, and gives employers, organizers, towns and schools the tools to run
programs and show they worked.

## Positioning

Local and run by a nonprofit: real MBTA, bike-lane and trail knowledge, a
calendar of local rides and walks from hundreds of organizers, and programs
employers, towns and schools pay for.

## Operating Context

Which capability lives on which surface (app, website, portal, console,
admin, edge functions) is in `Shift/docs/programs/product/parity.md`; check
it before designing. The web is not the lite version of the app.

## Capabilities and Constraints

Project rules: `CLAUDE.md` in this repo (contrast floors, Tailwind patterns).

## Brand Commitments

- **The design system is `Shift/docs/programs/design/system.md`** (owned by
  the Design Lead), shared with the app. It is this project's design file:
  there is no DESIGN.md, and none should be written. It wins any conflict
  with outside guidance.
- Copy: `Shift/docs/programs/plain-words.md` and the Words section of
  personas.md. Lead with shifting trips; never adversarial to cars or
  driving. Roams are "self-guided".
- No eyebrows above headlines, no sparkle icon, no italic or second-color
  accent word in a headline. Maps use the drawn map look.

## Evidence on Hand

Numbers in personas.md carry their dates; re-check before quoting. Photo
sources and credit rules: system.md section 5. Never invent testimonials,
counts or usage, never cite usage of features that have not launched, and
never show small counts in public copy.

## Product Principles

1. Clear and simple from the first sketch: one job and one next action per
   page, the answer the visitor came for on the first screen.
2. Do the work for them: prefill what we know, preselect the common case.
3. More pictures than text, and looks made by people, not by a template.
4. No totem-pole pages: long pages get in-page navigation.

## Accessibility & Inclusion

Text on dark navy at least `text-white/75` for body, `/70` for column
headers, `/60` for placeholders. Type at least 15px body / 14px secondary /
13px fine print. Language is a named barrier to prioritize (personas.md,
Barriers); guides exist in Spanish and Portuguese.
