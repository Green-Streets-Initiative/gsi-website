---
version: 1
slug: "src-app-page-tsx"
primary_target: "src/app/page.tsx"
related_targets: []
---

# Home page (/)

Mode: Persuade. Personas: event-goer, new-to-biking, employer-buyer, school, town, donor (see Shift docs/programs/personas.md). Keith picked option A "the line" on 2026-12-10; quality bar: Rails to Trails Conservancy home page, compared as pictures.

## Direction contract

THESIS: GSI's home is a line on a map with stops you can get off at: who we are, then what's on this week, then every door people come to us for. It refuses the category default of an app-ad hero with store buttons and a phone mock-up.

OWN-WORLD: Direction A as on /events/[id]: white ground, ink #191A2E, green #2D6A4F and deep #1B4332, lime #BAF14D only on small fills; Overpass 800 headings, Trebuchet body; date tiles; full-bleed host photos with credits under them; one 8px green route line with white-ringed station dots. The Commercial Break slot keeps its own contest look (Archivo, colour bars) as a guest.

STORY: A visitor learns GSI is a Somerville nonprofit helping people try walking, biking and transit since 2006, sees real rides and walks this week, and taps one, or takes a stop: Places, Plan a route, Learn to ride, For organizations, Donate.

FIRST VIEWPORT: Desktop: H1 + one-line lede left, Commercial Break notice right; full-width route line with 7 stations under it; "This week" with day chips and four photo cards (one large) filling the rest. Primary action: the first event card and "See all N this week". Phone: H1, lede, compact contest notice, the line as a sideways-scrolling station strip, then the first photo card.

FORM: agenda/programme on a strip-map spine, #4 + #1 on my ordered list (dealt lead). seed:6cfa99c2b1a34907. Signature interaction: the line's stations are the page's in-page nav; the station for the section in view fills green as you scroll; it sticks under the header.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Sanctioned deviations from comp A (recorded 2026-12-10, at the build)

- Six stations, no Commercial Break station: the contest has its own notice and its own band, and it closes Jan 17; a station would outlive it.
- Section order is This week → Bike lessons + Plan a route → Trails → Commercial Break band → Organizations + Shift → About. Three rounds of blind reader tests (Medford name-searcher, Somerville weekend newcomer, Cambridge HR lead) all said the contest near the top pulled attention from what they came for, and the newcomer looked for lessons before trails; Keith picked the contest for "push now", so it keeps the first-screen notice (desktop) and a full band, after the things people come for. Stations follow page order.
- Phone: the contest notice sits after the week's cards, not above the line, so the first event card shows on the first screen (same reader finding).
- Organizers' event pictures are flyers as often as photos, with no flag to tell them apart: each shows whole over a blurred copy of itself, credited "From <host>", not "Photo:".
- Trails: Norwottuck from the comp is not in our trail list; the fourth card is Independence Greenway (a wooded path, credited).
- The site's shared header stays; the comp's header was a sketch of the line, and the page's own line carries it.
