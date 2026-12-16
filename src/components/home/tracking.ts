// Home-page CTA tracking vocabulary. Every call to action on the home page
// fires `home_cta_clicked` with these three props so a web → install funnel
// can be built in PostHog (same project as the Shift app).
export type Placement =
  | 'hero'
  | 'ledger'
  | 'product'
  | 'audience_index'
  | 'mission'
  | 'closing'
  | 'nav'
  | 'nav_promo'
  | 'challenges_hub'
  | 'challenges_empty'
  | 'event_page'
  | 'semester_hub'
  | 'semester_school'
  | 'town_page'
  | 'towns_hub'
  | 'roam_top'
  // 2026-10-15: the roam page's app box moved from above the facts to below
  // the map; a new tag so the before/after is readable in PostHog.
  | 'roam_after_map'
  | 'roam_bottom'
  // /trails/<id>: the app box under "Roams on this trail"
  | 'trail_roams'
  // /trails/<id>: the Directions button, each parking spot's directions, and
  // the roam button at the top (product item 42, 2026-11-30)
  | 'trail_directions'
  | 'trail_parking_directions'
  | 'trail_roam_top'
  | 'event_detail'
  // /programs: one placement per button (product item 42, 2026-11-30)
  | 'programs_wrd'
  | 'programs_wmu_past'
  | 'programs_wmu_commission'
  | 'programs_corporate'
  | 'programs_schools'
  | 'programs_bridge'
  | 'programs_bring'
  | 'programs_join'
  // The home page, "the line" (2026-12-10): one placement per stop
  | 'home_top'
  | 'home_week'
  | 'home_lessons'
  | 'home_plan'
  | 'home_trails'
  | 'home_contest'
  | 'home_orgs'
  | 'home_shift'
  | 'home_about'

export type Audience =
  | 'individual'
  | 'employer'
  | 'school'
  | 'town'
  | 'business'
  | 'partner'
  | 'donor'
  | 'volunteer'
  | 'general'

export const HOME_CTA_EVENT = 'home_cta_clicked'
