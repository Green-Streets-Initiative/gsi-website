/**
 * The web organizer console's view of a Shift group ride.
 *
 * Every shape here comes back from a Shift database function (migration
 * 01377, plus the app's own ride functions), called in the browser with the
 * organizer's own sign-in. The console never reads or writes a ride table
 * directly.
 */

export type ConsoleRole = 'organizer' | 'leader' | 'admin'
export type Pace = 'kids' | 'relaxed' | 'moderate' | 'brisk' | 'fast'
export type Frequency = 'daily' | 'weekly' | 'biweekly' | 'monthly'

export interface OrgClaim {
  id: string
  name: string
  claim: 'verified' | 'pending'
  url: string | null
  description: string | null
  social_links: Record<string, string>
  ride_tags: string[]
  rides_no_drop: boolean
  logo_url: string | null
}

/** Proving a group is yours with a code (api/organizers/group-check). */
export interface GroupCheckPlace { kind: 'website' | 'instagram' | 'facebook' | 'linktree' | 'other'; label: string; url: string; where: string }
export interface GroupCheck {
  organizer_id: string
  name: string
  status: 'pending' | 'verified'
  code: string | null
  places: GroupCheckPlace[]
  can_add_link: boolean
}
/** Right after saying you run a group (lib/organizers/group-claim.ts). */
export type ClaimOutcome =
  | { status: 'verified'; how: 'already' | 'own_group' | 'first_claim'; told: string | null }
  | { status: 'pending'; why: 'someone_runs_it' | 'no_public_email' | 'said_not_us' | 'no_claim' }

export type GroupCheckResult =
  | { verified: true; name: string; found_at: string; already?: boolean }
  | { verified: false; name: string; code: string; places: GroupCheckPlace[]; results: { url: string; label: string; found: boolean; problem?: 'not_found' | 'unreadable' }[] }

export interface ConsoleMe {
  signed_in: boolean
  allowed: boolean
  can_create?: boolean
  is_admin?: boolean
  email?: string | null
  first_name?: string | null
  orgs?: OrgClaim[]
  invites_claimed?: number
}

export interface NextDate {
  id: string
  date: string
  status: 'scheduled' | 'canceled' | 'completed'
  confirmed: boolean
  moved: boolean
  start_time: string
  going: number
  maybe: number
}

export interface LatestUpdate {
  kind: string
  title: string
  note: string | null
  created_at: string
  recipients: number
}

export interface DashboardRide {
  id: string
  name: string
  /** Walk and bike buses show here too (Shift 01871); older servers leave it out. */
  kind?: 'group_ride' | 'bike_bus' | 'walk_bus'
  status: 'draft' | 'active' | 'paused' | 'archived'
  visibility: 'public' | 'invite' | 'school'
  calendar_status: 'pending' | 'approved' | 'rejected'
  invite_code: string
  slug: string
  ride_date: string | null
  frequency: Frequency
  days: number[]
  week_of_month: number | null
  start_time: string
  meetup_name: string | null
  /** For the card's square (Shift 01862); absent until that migration is applied. */
  meetup_lat?: number | null
  meetup_lng?: number | null
  flyer_url?: string | null
  break_until: string | null
  my_role: ConsoleRole
  organizer_name: string | null
  organizer_person: string | null
  members: number
  open_requests: number
  next_dates: NextDate[]
  latest_update: LatestUpdate | null
}

/** One ride_series row, as organizer_ride_detail returns it. */
export interface RideRow {
  id: string
  slug: string
  kind: 'group_ride' | 'bike_bus' | 'walk_bus'
  /** A bike ride or a group walk (Shift 01660); older rows read as a bike ride. */
  activity?: 'bike' | 'walk'
  name: string
  description: string | null
  organizer_user_id: string
  meetup_name: string | null
  meetup_address: string | null
  meetup_lat: number | null
  meetup_lng: number | null
  route_waypoints: LatLng[]
  route_pins: RoutePin[] | null
  /** The editor's full pin list, stops and drag points, when the route was bent by hand (Shift 01927). */
  route_shape?: RoutePin[] | null
  route_flags: unknown[] | null
  route_google_maps_url: string | null
  days: number[]
  start_time: string
  end_time: string | null
  season_start: string | null
  season_end: string | null
  skip_dates: string[]
  /** Dates added one at a time (Shift 01868): off the usual days, or every date of a ride with no pattern. */
  extra_dates?: string[]
  /** The main route's name when the ride offers more than one (Shift 01868); null names it by distance. */
  route_name?: string | null
  /** Up to two more routes on the same ride (Shift 01868). */
  route_options?: RouteOption[] | null
  visibility: 'public' | 'invite' | 'school'
  invite_code: string
  status: 'draft' | 'active' | 'paused' | 'archived'
  organizer_name: string | null
  organizer_url: string | null
  tags: string[]
  /** Language codes it's led in (Shift 01697); missing before then. */
  languages?: string[]
  ride_date: string | null
  frequency: Frequency
  week_of_month: number | null
  org_verification_status: 'verified' | 'pending_verification' | null
  /** When the ride was made; an every-other-week ride counts its weeks from it when no season start is set. */
  created_at?: string
  flyer_url: string | null
  comfort_segments: ComfortSegment[] | null
  comfort_rating: string | null
  comfort_summary: string | null
  event_organizer_id: string | null
  calendar_status: 'pending' | 'approved' | 'rejected'
  registration_url: string | null
  contact_url: string | null
  /** Update emails carry Reply-To with the organizer's address (Shift 01598). */
  replies_to_organizer?: boolean
  route_risk: 'high' | null
  live_sharing: 'off' | 'members' | 'link'
  pace: Pace | null
  no_drop: boolean | null
  route_elevation: RouteElevation | null
  route_miles: number | null
  break_until: string | null
  stopped_at: string | null
  stopped_note: string | null
  /** The shop the ride ends at, for the Ride Fund's coffee (Shift 01596). */
  end_location_id?: string | null
  /** Helpers the ride asks for on each date (Shift 01744); null when it isn't asking. */
  helper_jobs?: HelperJobs | null
}

export type HelperJob = 'front' | 'sweep' | 'corner'
export type HelperJobs = Record<HelperJob, number>

/** A route pin. Pins after the first (the meeting point) marked `join` are places people can join (Shift 01744). */
/** placeId: the Google place a named stop was picked from, so the planner routes to the place itself (its door on the right street) rather than its centre point. */
/** via: a point the organizer dragged the route through (Shift 01927). The database keeps these in route_shape, never in route_pins, so riders never see them as stops. */
export type RoutePin = LatLng & { label?: string; join?: boolean; id?: string; wait_min?: number; placeId?: string; via?: boolean }

/** organizer_date_helpers_stops (Shift 01744): one date's helpers and who joins where. */
export interface DateHelpersStops {
  help: {
    wanted: HelperJobs
    open: HelperJobs
    filled: HelperJobs
    front_is_organizer: boolean
    organizer_name: string | null
    helpers: { member_id: string; job: HelperJob; name: string; every_date: boolean; is_you: boolean; spot?: { label: string; time: string | null } | null }[]
    /** The route's busy crossings in order, each with its guard once someone has it (Shift 01745). */
    crossings?: { id: string; label: string; time: string | null; guarded: boolean; guard?: string }[]
  } | null
  helper_jobs: HelperJobs | null
  stops: { id: string; label: string; time: string | null; minutes: number; going: number; names: string[] }[]
}

export interface DetailDate {
  id: string
  date: string
  status: 'scheduled' | 'canceled' | 'completed'
  confirmed: boolean
  start_time: string
  end_time: string | null
  meetup_name: string | null
  meetup_address: string | null
  meetup_lat: number | null
  meetup_lng: number | null
  time_moved: boolean
  place_moved: boolean
  canceled_by_stop: boolean
  going: number
  maybe: number
  cant: number
  /** Came: the head count when there is one, never less than Shift's count (Shift 01725). */
  attended: number
  /** People Shift saw: matched trips, approved requests, "yes, I made it". */
  shift_counted: number
  /** How many came, as the organizer counted them; null = not counted. */
  headcount: number | null
  headcount_new: number | null
  requests: number
  /** This date's own details (Shift 01432); null means the ride's own. */
  title: string | null
  description: string | null
  flyer_url: string | null
  own_route: boolean
  /** The date's route when it has one; otherwise it rides the ride's route. */
  route: DateRoute | null
}

/** One date's own route (Shift 01432), the same fields the ride carries. */
export interface DateRoute {
  route_waypoints: LatLng[]
  route_google_maps_url: string | null
  route_pins: RoutePin[] | null
  route_shape?: RoutePin[] | null
  route_flags: unknown[] | null
  route_miles: number | null
  route_elevation: RouteElevation | null
  comfort_segments: ComfortSegment[] | null
  comfort_rating: string | null
  comfort_summary: string | null
  route_risk: 'high' | null
  route_risk_reasons: string[] | null
  /** The date's main route name and its other options (Shift 01868). */
  route_name?: string | null
  route_options?: RouteOption[] | null
}

/** Another route on the same ride or date (Shift 01868): a 34-mile option beside the 25. The main route keeps the live map and the street colors. */
export interface RouteOption {
  name: string | null
  route_waypoints: LatLng[]
  route_miles: number | null
  route_elevation: RouteElevation | null
  route_google_maps_url?: string | null
}

export interface DetailUpdate {
  id: string
  occurrence_id: string | null
  kind: string
  title: string
  body: string | null
  note: string | null
  created_at: string
  recipients: number
  push_sent: number
  email_sent: number
  by: string | null
}

export interface Leader {
  member_id: string
  user_id: string
  role: 'organizer' | 'leader'
  name: string
  is_you: boolean
}

export interface RideDetail {
  ride: RideRow
  my_role: ConsoleRole
  can_edit: boolean
  can_manage: boolean
  organizer_person: string | null
  event_organizer: { id: string; name: string; claim: 'verified' | 'pending' | null } | null
  occurrences: DetailDate[]
  updates: DetailUpdate[]
  leaders: Leader[]
  leader_invites: { id: string; email: string; created_at: string }[]
  members: number
}

export interface RosterRow {
  member_id: string
  /** Their profile photo, unless their profile is private (Shift 01872). */
  avatar_url?: string | null
  is_guest: boolean
  role: 'organizer' | 'leader' | 'rider'
  display_name: string
  is_you: boolean
  rsvp_status: 'going' | 'maybe' | 'not_going' | null
  attended: boolean | null
  credit_source: 'auto' | 'organizer' | 'self_checkin' | 'guest' | null
  pending_state: 'proposed' | 'claimed' | 'rejected' | null
  kids_count: number
  first_time: boolean
  joined_at: string
  /** Going on every date until they stop (Shift 01598). */
  every_date?: boolean
}

export interface CreditRequest {
  member_id: string
  user_id: string | null
  display_name: string
  avatar_url: string | null
  requested_at: string | null
  here_at_start: boolean
  rides_attended: number
  declined: boolean
}

export interface TurnoutDate {
  id: string
  date: string
  status: string
  going: number
  maybe: number
  /** Came: the head count when there is one, never less than Shift's count. */
  attended: number
  shift_counted: number
  headcount: number | null
  headcount_new: number | null
  kids: number
  first_timers: number
  came_back: number
}

export interface TurnoutMonth {
  month: string
  dates_run: number
  dates_canceled: number
  going: number
  attended: number
  shift_counted: number
  people: number
  first_timers: number
  came_back: number
}

export interface Turnout {
  dates: TurnoutDate[]
  months: TurnoutMonth[]
}

export interface LatLng {
  lat: number
  lng: number
}

export interface ComfortSegment {
  label: string
  rating: string
  distance_mi: number
  /** Where the stretch runs in the route's waypoints, when the planner says. */
  startIdx?: number
  endIdx?: number
}

export interface RouteElevation {
  ascent_ft: number
  descent_ft: number
  max_grade_pct: number
  steepest: { lat: number; lng: number; mi: number; grade_pct: number } | null
  profile: [number, number][]
}

/** A route as the editor holds it: drawn with the planner, or imported. */
export interface RouteDraft {
  waypoints: LatLng[]
  pins: RoutePin[]
  flags: unknown[]
  comfortSegments: ComfortSegment[] | null
  comfortRating: string | null
  comfortSummary: string | null
  elevation: RouteElevation | null
  /** Where it came from, for the editor's own label. Not saved. */
  source: 'drawn' | 'ridewithgps' | 'gpx' | 'saved' | null
  sourceName?: string | null
}

/** organizer_ride_promo (Shift 01415): what each Promote link brought in. */
export interface PromoStats {
  channels: {
    channel: import('@/lib/rides/promo').PromoChannel
    visits: number
    visits_week: number
    people: number
    people_week: number
  }[]
  direct_people: number
}
