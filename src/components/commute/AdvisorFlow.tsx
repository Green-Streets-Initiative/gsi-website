'use client'

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import Link from 'next/link'
import posthog from 'posthog-js'
import { ArrowSquareOut, BookmarkSimple, CaretDown, Check, CloudRain, CloudSun, Copy, DeviceMobile, FilePdf, MapPin, PencilSimple, Snowflake, ThermometerCold, ThermometerHot, Warning } from '@phosphor-icons/react'
import AddressAutocomplete from '@/components/AddressAutocomplete'
import ArriveBy from '@/components/commute/ArriveBy'
import MotivationChips from '@/components/commute/MotivationChips'
import AdjustCosts from '@/components/commute/AdjustCosts'
import PlanGrid, { PlanGridSkeleton, type PlanGridRow } from '@/components/commute/PlanGrid'
import { BikeDrawer, ComboDrawer, DriveDrawer, EmployerShuttleDrawer, ShuttleDrawer, ShuttleTransferDrawer, TransitDrawer, WalkDrawer } from '@/components/commute/PlanDrawer'
import AdvisorMap, { asLiveDock, corridorForRow } from '@/components/commute/AdvisorMap'
import NearbySheet from '@/components/nearby/NearbySheet'
import { DetailContent } from '@/components/nearby/DetailPanel'
import type { FitPadding } from '@/components/nearby/NearbyMap'
import type { SheetSnap } from '@/lib/wayfinding/types'
import { useIsWide } from '@/components/commute/useIsWide'
import LoadingMessages from '@/components/commute/LoadingMessages'
import CommutePlanPrint from '@/components/commute/CommutePlanPrint'
import TagAlong from '@/components/commute/TagAlong'
import StoreBadges from '@/components/StoreBadges'
import { setHandoffPlan } from '@/lib/app-handoff'
import type { AskTrip } from '@/components/commute/AskAboutTrip'
import { haversineMeters } from '@/lib/geo/measure'
import { COMFORT_COLORS, comfortLabel, comfortPieces, fetchCalmRoute, formatStretchMiles, legPhotoSpec, type CalmRoute } from '@/components/commute/calm-route'
import { ReportRouteLink, type RouteIssueStretch, type RouteIssueSurface } from '@/components/commute/ReportRouteSheet'
import RouteNotes from '@/components/notes/RouteNotes'
import PathConditionsAlong from '@/components/trails/PathConditionsAlong'
import { SpotCautionsList } from '@/components/spot/useSpotCautions'
import { useNotesSwitch } from '@/components/notes/useNotesSwitch'
import { contentModeFor, guidesByStage, guidesMoreLabel } from '@/components/commute/guide-topics'
import { eventKindLine, eventModeForRow, eventWhenLine, eventWhereLine, walkRideDayWhen } from '@/components/commute/event-card'
import {
  directionsUrl,
  employerListsShuttle,
  fetchLegLive,
  fetchOfficeBikeParking,
  fetchShuttleLines,
  fillLeaveBy,
  isPublicShuttle,
  type LegLive,
  type ShuttleLine,
} from '@/components/commute/plan-data'
import { stagesFor } from '@/components/commute/trip-stages'
import { CAR_MODES, WORKDAYS, asCarChoice, asVehicle, formatClock, headlineFor, isComboKey, modeName, modeOrderFor, withCalmRide, withoutCar } from '@/lib/employer/commute-costs'
import { chipFor, flagsForMode, morningWeather, summaryFor, type MorningWeather, type WeatherHour } from '@/lib/commute/weather'
import { employerNearbyUrl, locationAsOffice } from '@/lib/employer/office-links'
import { eventPath } from '@/lib/events-url'
import { NearbyI18nProvider } from '@/components/nearby/NearbyI18n'
import { siteDate, translator, withLang, type SiteLocale, type T } from '@/lib/site-i18n'
import { advisorStrings } from '@/lib/site-strings/advisor'
import type {
  AdvisorResult,
  BikeParkingSpot,
  CarChoice,
  CurrentCommuteMode,
  EmployerBenefits,
  EmployerGroup,
  Motivation,
  TryItCard,
} from '@/lib/types/commute'

/*
 * Commute Advisor v2: the one flow both pages share (contracts, section 4).
 *  1. Home address (and the work address or the office picker), arrive by,
 *     and the costs collapsed under them (the car, parking, days a week).
 *  2. The plan: a headline, then a decision grid (one row per way in, the
 *     same columns for every row: leave by, door to door, a day, emissions
 *     shifted) with the six-stage strip inside the open row's drawer and
 *     ONE drawer for the tapped row; eligible shuttles as their own rows;
 *     the map beside the grid on wide screens; one row of next steps.
 *     Nothing stacks below that (feedback_no_totem_pole_pages). "What
 *     matters most" lives on the plan ("Put first:"), where its effect is
 *     visible. The old step 2 ("How do you get there today?") only painted
 *     a badge and was cut on Keith's call (journey pass, 2026-10-15); the
 *     commuteMode state stays so saved sessions still restore.
 *
 * Every number comes from the AdvisorResult the recommend route built with
 * src/lib/employer/commute-costs.ts. The page computes nothing of its own
 * except the leave-by fallback (arrive-by minus minutes) until the engine
 * routes by arrival time. Live departures, the calm bike route, shuttles
 * and bike parking load after the plan and never block it.
 */

export interface AdvisorLocation {
  id: string
  name: string | null
  address: string
  lat: number
  lng: number
  /** "HH:MM" the office usually starts; the plan's default arrive-by. */
  typical_start_time?: string | null
}

type PlaceData = { placeId: string; lat: number; lng: number }

export interface AdvisorFlowProps {
  variant: 'public' | 'employer'
  group?: EmployerGroup | null
  benefits?: EmployerBenefits
  locations?: AdvisorLocation[]
  /** From ?location=<id>: a per-location link opens at that location. */
  initialLocationId?: string | null
  isDemo?: boolean
  /** Portal preview of unsaved benefits: nothing is logged. */
  isDraft?: boolean
  /** Properties on every advisor_* event (variant, employer slug). */
  trackProps?: Record<string, unknown>
  /** Keep the inputs and the plan across reloads (the public page; also how /nearby hands a trip over). */
  persistSession?: boolean
  /** Rendered under the addresses on step 1 (the employer's benefits list). */
  step1Extra?: ReactNode
  /** Anything after the plan (the HR contact line), or a function of the plan on screen. */
  afterPlan?: ReactNode | ((ctx: PlanContext) => ReactNode)
  /** Above the plan's headline, given the plan on screen (/january's "Your January" numbers). */
  planTop?: (ctx: PlanContext) => ReactNode
  /** Right under the plan's headline and its Save / Change buttons (/shift/commute's app offer). Replaces the "Your plan" label on a phone. */
  underHeadline?: (ctx: PlanContext) => ReactNode
  /** Host content between the result headline and its buttons (the ad page's parking line and app row). */
  beforeActions?: (ctx: PlanContext) => ReactNode
  /** Parking a day for a picked work place; null keeps the default. Wins over presetParking once work is picked. */
  presetParkingFor?: (work: { lat: number; lng: number }) => number | null
  /** Leave out the app card under the grid (a host page that offers the app under the headline). */
  hideAppCard?: boolean
  /** Leave out the "Try it with others" card (an ad landing page about one trip). */
  hideTryIt?: boolean
  /** At the top of step 1's card, above the addresses (/january's goal chips). */
  step1Top?: ReactNode
  /** Set by the host page (/january's first goal): wins over a restored session and follows the page. */
  presetMotivation?: Motivation | null
  /** A host page's own parking question: dollars a day (0 = free); null or left out leaves the costs box's value alone. */
  presetParking?: number | null
  /** Step 1 opens with the car, parking and days a week showing (/january: the dollars depend on them). */
  costsOpenAtStart?: boolean
  /** Step 1's labels and button, when the host page words them its own way. */
  labels?: { title?: string; home?: string; homePlaceholder?: string; work?: string; workPlaceholder?: string; button?: string; pick?: string; emissions?: string; way?: string; pickFromList?: string; privacy?: string }
  /** Ad landing pages: no step dots or title, the button right under the two addresses (arrive-by, costs and the privacy line move below it), and the button always looks live (gate 12-16). */
  compactStep1?: boolean
  /** On the printed sheet under the recommendation, given the plan on screen (/january: the January numbers). */
  printTop?: (ctx: PlanContext) => ReactNode
  /** Winter trips (/january): the Wear stage says winter wear. */
  winter?: boolean
  /** The way in the plan's headline measures against (/january: 'drive'), in place of the fastest. */
  compareWith?: string | null
  /** Under the plan's next steps, given the trip on screen: the public page's "Ask about this trip" box. */
  askAboutTrip?: (trip: AskTrip) => ReactNode
  companyName?: string | null
  /** The host page hears each step change, so its hero can get out of the plan's way on step 3. */
  onStepChange?: (step: number) => void
  /** The page's language (the public page, the employer pages and the demo pass it). */
  locale?: SiteLocale
}

/** What a host page's planTop and afterPlan get: the plan as shown (no car rows when there is no car) and the row picked. */
export interface PlanContext {
  plan: AdvisorResult
  pick: string
  daysPerWeek: number
  motivation: Motivation | null
  noCar: boolean
  /** Dollars a day the plan counts for parking. */
  parkingPerDay?: number
  /** Minutes of riding on the calm bike route once it has loaded (the plan's bike text says the same). */
  bikeRideMinutes: number | null
}

const SESSION_KEY = 'commute-advisor-state'
/** Two steps: the addresses (with costs collapsed under them), then the plan. */
export const PLAN_STEP = 2
const DEFAULT_ARRIVE_BY = '09:00'
/** Play Store link that tells Play the install came from the advisor. */
const ADVISOR_PLAY_URL = 'https://play.google.com/store/apps/details?id=org.greenstreets.shift&referrer=utm_source%3Dgogreenstreets%26utm_medium%3Dwebsite%26utm_campaign%3Dadvisor'
const JOIN_MODES: { value: CurrentCommuteMode; label: string }[] = [
  { value: 'new', label: "I'm new here, just compare" },
  { value: 'drive', label: 'Drive' },
  { value: 'carpool', label: 'Carpool' },
  { value: 'rideshare', label: 'Rideshare' },
  { value: 'transit', label: 'Bus or train' },
  { value: 'bike', label: 'Bike' },
  { value: 'walk', label: 'Walk' },
]
const PUBLIC_GROUP: EmployerGroup = {
  id: 'public', name: 'Green Streets Initiative', slug: 'commute-advisor', logo_url: null, tier: 'basic', employer_benefits: {},
}

type AdvisorT = T<keyof (typeof advisorStrings)['en'] & string>

/** A translated sentence with one slot filled by a node (a link), so word order stays the language's own. */
function withNode(text: string, slot: string, node: ReactNode): ReactNode {
  const at = text.indexOf(`{${slot}}`)
  if (at < 0) return text
  return <>{text.slice(0, at)}{node}{text.slice(at + slot.length + 2)}</>
}

const clockRe = /^([01]\d|2[0-3]):[0-5]\d$/
const asClock = (v: unknown): string | null => (typeof v === 'string' && clockRe.test(v.slice(0, 5)) ? v.slice(0, 5) : null)

/** The parking figure an employer's benefits imply, per day. Never a guess: 0 when nothing is known. */
function parkingFromBenefits(b: EmployerBenefits, t: AdvisorT): { perDay: number; hint: string | null } {
  if (b.free_parking) return { perDay: 0, hint: t('flow.parking_hint_free') }
  if (b.parking_cost_monthly && b.parking_cost_monthly > 0) {
    return { perDay: Math.round(b.parking_cost_monthly / (WORKDAYS / 12)), hint: t('flow.parking_hint_monthly', { amount: `$${b.parking_cost_monthly}` }) }
  }
  return { perDay: 0, hint: null }
}

type Session = {
  homeAddress?: string
  homePlaceData?: PlaceData | null
  workAddress?: string
  workPlaceData?: PlaceData | null
  /** The employer office picked; before 2026-10-21 it was not kept and a reload named the first office. */
  locationId?: string | null
  step?: number
  arriveBy?: string
  motivation?: Motivation | null
  /** The car the drive is priced for, or 'none' (no car: the car rows are hidden). */
  vehicle?: CarChoice
  parkingPerDay?: number
  daysPerWeek?: number
  commuteMode?: CurrentCommuteMode
  result?: AdvisorResult | null
}

/**
 * A plan survives leaving the page (Keith 2026-10-15: "when I clicked Back,
 * I had to start over"). The tab's sessionStorage carries it across
 * navigation inside the tab (and is how /nearby hands a trip over);
 * localStorage keeps it for a week, so coming back tomorrow lands on the
 * same plan. The employer page stores under its own key, so two employers
 * in one browser never see each other's plan. Nothing leaves the browser.
 */
const PLAN_KEEP_MS = 7 * 24 * 60 * 60 * 1000

function storageKey(variant: 'public' | 'employer', slug: string | null | undefined): string {
  return variant === 'employer' && slug ? `${SESSION_KEY}:${slug}` : SESSION_KEY
}

function readSession(key: string): Session | null {
  try {
    const live = sessionStorage.getItem(key)
    if (live) return JSON.parse(live) as Session
    const kept = localStorage.getItem(key)
    if (!kept) return null
    const s = JSON.parse(kept) as Session & { saved_at?: number }
    if (!s.saved_at || Date.now() - s.saved_at > PLAN_KEEP_MS) return null
    return s
  } catch {
    return null
  }
}

function writeSession(key: string, s: Session) {
  const raw = JSON.stringify({ ...s, saved_at: Date.now() })
  try { sessionStorage.setItem(key, raw) } catch { /* storage full or blocked */ }
  try { localStorage.setItem(key, raw) } catch { /* storage full or blocked */ }
}

/**
 * Put an element's top just under the site nav, instantly. The nav is
 * fixed (60px on every page that hosts the flow), so scrolling an element
 * to the viewport's top would tuck it underneath; measured, not assumed,
 * in case a host page's nav differs. 'instant', not 'auto': auto defers to
 * the site's CSS scroll-behavior (smooth), and a smooth scroll started
 * while the plan is still laying out gets cancelled or lands elsewhere.
 */
function scrollUnderNav(el: HTMLElement | null, extra = 12) {
  if (!el || typeof window === 'undefined') return
  const nav = document.querySelector('nav')
  const navH = nav && ['fixed', 'sticky'].includes(getComputedStyle(nav).position) ? nav.getBoundingClientRect().height : 0
  const top = el.getBoundingClientRect().top + window.scrollY - navH - extra
  window.scrollTo({ top: Math.max(0, top), behavior: 'instant' })
}

export default function AdvisorFlow({
  variant,
  group = null,
  benefits = {},
  locations = [],
  initialLocationId = null,
  isDemo = false,
  isDraft = false,
  trackProps = {},
  persistSession = false,
  step1Extra,
  afterPlan,
  planTop,
  underHeadline,
  beforeActions,
  presetParkingFor,
  hideAppCard = false,
  hideTryIt = false,
  step1Top,
  compactStep1,
  presetMotivation,
  presetParking,
  printTop,
  winter = false,
  compareWith = null,
  costsOpenAtStart = false,
  labels,
  askAboutTrip,
  companyName = null,
  onStepChange,
  locale = 'en',
}: AdvisorFlowProps) {
  const t = translator(advisorStrings, locale)
  const track = useCallback((event: string, props?: Record<string, unknown>) => {
    try { posthog.capture(event, { advisor_variant: variant, ...trackProps, ...props }) } catch { /* analytics never blocks */ }
  }, [variant, trackProps])
  // Route notes (Shift 01763): while on, the bike row's "Report a problem
  // with this route" becomes "From people who bike here" and "Add a note".
  const notesOn = useNotesSwitch()

  /* ── Offices (employer) ── */
  const officeOptions = useMemo<AdvisorLocation[]>(() => {
    if (locations.length > 0) return locations
    if (benefits.destination_address && benefits.destination_lat != null && benefits.destination_lng != null) {
      return [{ id: 'main', name: null, address: benefits.destination_address, lat: benefits.destination_lat, lng: benefits.destination_lng, typical_start_time: null }]
    }
    return []
  }, [locations, benefits.destination_address, benefits.destination_lat, benefits.destination_lng])
  const startOffice = officeOptions.find((l) => l.id === initialLocationId) ?? officeOptions[0] ?? null
  // Every demo shares the slug 'demo', so its saved plan is keyed by the office
  // too: opening a second company's preview must never show the first
  // company's office and plan.
  const planKey = storageKey(variant, group?.slug) + (isDemo && startOffice ? `:${startOffice.lat.toFixed(5)},${startOffice.lng.toFixed(5)}` : '')

  /* ── Inputs ── */
  const [step, setStep] = useState(1)
  const [homeAddress, setHomeAddress] = useState('')
  const [homePlaceData, setHomePlaceData] = useState<PlaceData | null>(null)
  const [workAddress, setWorkAddress] = useState(startOffice?.address ?? '')
  const [workPlaceData, setWorkPlaceData] = useState<PlaceData | null>(startOffice ? { placeId: '', lat: startOffice.lat, lng: startOffice.lng } : null)
  const [locationId, setLocationId] = useState<string | null>(startOffice?.id ?? null)
  const [arriveBy, setArriveBy] = useState(asClock(startOffice?.typical_start_time) ?? DEFAULT_ARRIVE_BY)
  const arriveTouched = useRef(false)
  const [commuteMode, setCommuteMode] = useState<CurrentCommuteMode>('new')
  const [motivation, setMotivation] = useState<Motivation | null>(null)
  const [vehicle, setVehicle] = useState<CarChoice>('gas')
  const noCar = vehicle === 'none'
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const parkingDefault = useMemo(() => parkingFromBenefits(benefits, t), [benefits, locale])
  const [parkingPerDay, setParkingPerDay] = useState(presetParking ?? parkingDefault.perDay)
  const [daysPerWeek, setDaysPerWeek] = useState(5)

  /* ── The plan ── */
  const [result, setResult] = useState<AdvisorResult | null>(null)
  const [engineLeaveBy, setEngineLeaveBy] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [outsideArea, setOutsideArea] = useState(false)
  const [expanded, setExpanded] = useState<string | null>(null)
  /** A leg chip tapped in the open drawer ("transit:0", "bike:2"), or a stretch tapped on the map. */
  const [highlightedLeg, setHighlightedLeg] = useState<string | null>(null)
  /** The Bluebikes dock whose card is open under the map (station_id). */
  const [selectedDock, setSelectedDock] = useState<string | null>(null)
  /* ── Phone shell: the map is the stage, the plan rides a bottom sheet (Nearby's) ── */
  const wide = useIsWide()
  const [snap, setSnap] = useState<SheetSnap>('half')
  const stageRef = useRef<HTMLDivElement>(null)
  const [stageH, setStageH] = useState(0)
  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const measure = () => setStageH(el.clientHeight)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  // The stage mounts with the phone plan; re-attach when it appears.
  }, [wide, step, result])
  /** Camera fits land in the window above the half sheet. */
  const stagePadding = useMemo<FitPadding | undefined>(
    () => (stageH ? { top: 116, bottom: Math.round(stageH * 0.45) + 24, left: 32, right: 32 } : undefined),
    [stageH],
  )
  /** "Add a parking cost" on the plan sends people to step 2 with the costs open. */
  const [costsOpen, setCostsOpen] = useState(costsOpenAtStart)
  const [legsLive, setLegsLive] = useState<(LegLive | null)[]>([])
  /** Live data per transit leg of each combo row (park_ride, bike_ride), by row key. */
  const [comboLegsLive, setComboLegsLive] = useState<Record<string, (LegLive | null)[]>>({})
  const [calm, setCalm] = useState<CalmRoute | null>(null)
  const [calmLoading, setCalmLoading] = useState(false)
  const [shuttleLines, setShuttleLines] = useState<ShuttleLine[]>([])
  const [bikeParking, setBikeParking] = useState<BikeParkingSpot[]>([])
  const flowRef = useRef<HTMLDivElement>(null)
  const headlineRef = useRef<HTMLHeadingElement>(null)
  /** What a host page puts above the plan (planTop); a new plan opens there when there is one. */
  const planTopRef = useRef<HTMLDivElement>(null)
  const restoredRef = useRef(false)

  /* ── Scroll: every step opens at its top, the plan at its headline ──
   * Without this the page keeps the offset it had when the button was
   * pressed, so pressing Next from the foot of step 1 lands partway down
   * step 2 ("why does it jump me to the bottom of the next screen?"), and
   * the old scrollIntoView put the plan's headline under the fixed nav.
   * The first render is left alone so the page opens on its hero. */
  const prevStepRef = useRef<number | null>(null)
  useEffect(() => {
    if (prevStepRef.current !== null && prevStepRef.current !== step) scrollUnderNav(flowRef.current)
    prevStepRef.current = step
  }, [step])
  useEffect(() => { onStepChange?.(step) }, [step, onStepChange])
  const hadPlanRef = useRef(false)
  useEffect(() => {
    const has = !!result
    if (has && !hadPlanRef.current && step === PLAN_STEP) {
      scrollUnderNav(planTopRef.current ?? headlineRef.current)
      // Screen readers hear the new plan; preventScroll keeps the position
      // just set. Nothing lower on the page ever takes focus on its own.
      headlineRef.current?.focus({ preventScroll: true })
    }
    hadPlanRef.current = has
  }, [result, step])

  /* ── Session: restore once, then keep in step ── */
  useEffect(() => {
    if (!persistSession || restoredRef.current) return
    restoredRef.current = true
    const s = readSession(planKey)
    if (!s) return
    if (typeof s.homeAddress === 'string') setHomeAddress(s.homeAddress)
    if (s.homePlaceData && typeof s.homePlaceData.lat === 'number') setHomePlaceData(s.homePlaceData)
    if (typeof s.workAddress === 'string') setWorkAddress(s.workAddress)
    if (s.workPlaceData && typeof s.workPlaceData.lat === 'number') setWorkPlaceData(s.workPlaceData)
    // The office at the saved spot is the one (a plan saved before the id
    // was kept can carry the first office's id); the id is the fallback.
    const savedOffice = (s.workPlaceData ? officeOptions.find((l) => Math.abs(l.lat - s.workPlaceData!.lat) < 1e-5 && Math.abs(l.lng - s.workPlaceData!.lng) < 1e-5) : undefined)
      ?? officeOptions.find((l) => l.id === s.locationId)
    if (savedOffice) setLocationId(savedOffice.id)
    const clock = asClock(s.arriveBy)
    if (clock) { setArriveBy(clock); arriveTouched.current = true }
    if (s.motivation === 'time' || s.motivation === 'money' || s.motivation === 'health' || s.motivation === 'climate') setMotivation(s.motivation)
    const car = asCarChoice(s.vehicle)
    if (car) setVehicle(car)
    if (typeof s.parkingPerDay === 'number' && s.parkingPerDay >= 0) setParkingPerDay(s.parkingPerDay)
    if (typeof s.daysPerWeek === 'number' && s.daysPerWeek >= 1 && s.daysPerWeek <= 7) setDaysPerWeek(s.daysPerWeek)
    if (s.commuteMode && JOIN_MODES.some((m) => m.value === s.commuteMode)) setCommuteMode(s.commuteMode)
    if (s.result && s.result.modes && s.result.mode_order) {
      // A plan stored before the engine filled leave-by still gets one.
      const restored = fillLeaveBy(s.result, clock ?? DEFAULT_ARRIVE_BY)
      setResult(restored)
      setExpanded((car === 'none' ? withoutCar(restored) : restored).recommended_mode)
    }
    // Sessions saved by the three-step flow stored 3 for the plan.
    if (s.result && (s.step === 2 || s.step === 3)) setStep(PLAN_STEP)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [persistSession])

  // The host page's goal wins over a restored one, and follows the page's chips.
  useEffect(() => {
    if (presetMotivation !== undefined) setMotivation(presetMotivation)
  }, [presetMotivation])
  useEffect(() => {
    if (presetParking != null) setParkingPerDay(presetParking)
  }, [presetParking])
  useEffect(() => {
    if (!presetParkingFor || !workPlaceData) return
    const v = presetParkingFor({ lat: workPlaceData.lat, lng: workPlaceData.lng })
    setParkingPerDay(v ?? parkingDefault.perDay)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [presetParkingFor, workPlaceData])

  useEffect(() => {
    if (!persistSession || !restoredRef.current) return
    // The first run after mount still sees the empty initial state (the
    // restore's setState calls land on the next render); an empty form must
    // never overwrite a saved plan.
    if (!result && !homePlaceData && step === 1) return
    writeSession(planKey, {
      homeAddress, homePlaceData, workAddress, workPlaceData, locationId, step, arriveBy, motivation, vehicle, parkingPerDay, daysPerWeek, commuteMode, result,
    } satisfies Session)
  }, [persistSession, planKey, homeAddress, homePlaceData, workAddress, workPlaceData, locationId, step, arriveBy, motivation, vehicle, parkingPerDay, daysPerWeek, commuteMode, result])

  const pickLocation = (id: string) => {
    const l = officeOptions.find((x) => x.id === id)
    if (!l) return
    setLocationId(l.id)
    setWorkAddress(l.address)
    setWorkPlaceData({ placeId: '', lat: l.lat, lng: l.lng })
    if (!arriveTouched.current) setArriveBy(asClock(l.typical_start_time) ?? DEFAULT_ARRIVE_BY)
    track('advisor_location_selected', { location_id: l.id })
  }

  const changeArriveBy = (hhmm: string, source: 'step1' | 'plan') => {
    if (hhmm === arriveBy) return
    arriveTouched.current = true
    setArriveBy(hhmm)
    track('advisor_arrive_by_changed', { arrive_by: hhmm, source })
  }

  /** The car choice, from the costs on step 1 or "I don't have a car" in the drive drawer. */
  const chooseCar = (v: CarChoice, source: 'step1' | 'plan') => {
    if (v === vehicle) return
    if ((v === 'none') !== (vehicle === 'none')) track('advisor_no_car_toggled', { no_car: v === 'none', source })
    setVehicle(v)
  }

  /* ── The main call ── */
  const run = useCallback(async (opts: { arriveBy: string; motivation: Motivation | null }) => {
    if (!homePlaceData || !workPlaceData) return
    setLoading(true)
    setError(null)
    setOutsideArea(false)
    try {
      const params = new URLSearchParams({
        origin_lat: String(homePlaceData.lat), origin_lng: String(homePlaceData.lng),
        dest_lat: String(workPlaceData.lat), dest_lng: String(workPlaceData.lng),
        arrive_by: opts.arriveBy,
        // No car prices as gas; the car rows are hidden on the page, not repriced.
        vehicle: asVehicle(vehicle),
        days_per_week: String(daysPerWeek),
        parking_daily: String(parkingPerDay),
      })
      if (opts.motivation) params.set('motivation', opts.motivation)
      // Usage log (Shift 01048): the employer and office, never the
      // addresses. A demo and a portal draft preview send no group, so
      // nothing is written for them.
      if (variant === 'employer' && group?.slug && !isDemo && !isDraft) {
        params.set('group', group.slug)
        if (locationId && locationId !== 'main') params.set('location', locationId)
      }
      const res = await fetch(`/api/commute/recommend?${params}`)
      const data = await res.json()
      if (data.error === 'outside_ma') {
        setOutsideArea(true)
        setResult(null)
        track('advisor_results_failed', { reason: 'outside_ma' })
        return
      }
      if (!res.ok || data.error || !data.modes) {
        setError('failed')
        track('advisor_results_failed', { reason: 'error' })
        return
      }
      const raw = data as AdvisorResult
      const hadLeaveBy = Object.values(raw.modes).some((m) => !!m.leave_by)
      const plan = fillLeaveBy(raw, opts.arriveBy)
      const shown = vehicle === 'none' ? withoutCar(plan) : plan
      setEngineLeaveBy(hadLeaveBy)
      setResult(plan)
      setExpanded(shown.recommended_mode)
      setHighlightedLeg(null)
      setSelectedDock(null)
      track('advisor_results_shown', {
        recommended_mode: shown.recommended_mode,
        leave_by: shown.modes[shown.recommended_mode]?.leave_by ?? null,
        no_car: vehicle === 'none',
        arrive_by: opts.arriveBy,
        motivation: opts.motivation,
        distance_miles: plan.distance_miles,
        commute_mode: commuteMode,
        has_addresses: true,
        // The two-leg rows that earned a place (park_ride, bike_ride), if any
        combos_shown: Object.keys(shown.modes).filter(isComboKey),
      })
    } catch {
      setError('failed')
      track('advisor_results_failed', { reason: 'error' })
    } finally {
      setLoading(false)
    }
  }, [homePlaceData, workPlaceData, vehicle, daysPerWeek, parkingPerDay, variant, group?.slug, isDemo, isDraft, locationId, track, commuteMode])

  const [pickNudge, setPickNudge] = useState(false)
  const seePlan = () => {
    if (!homePlaceData || !workPlaceData) { setPickNudge(true); return }
    track('advisor_step_completed', { step: 1, has_addresses: !!(homePlaceData && workPlaceData), arrive_by: arriveBy, motivation })
    setCostsOpen(costsOpenAtStart)
    setStep(PLAN_STEP)
    setResult(null)
    run({ arriveBy, motivation })
  }

  /* ── After the plan: departures, the calm route, shuttles, bike parking ── */
  const home = homePlaceData
  const office = workPlaceData
  // While a plan is on screen, a store badge tap hands its two ends to the
  // app, so setup opens on these options instead of asking for the
  // addresses again (lib/app-handoff).
  useEffect(() => {
    setHandoffPlan(result && home && office ? { from: { lat: home.lat, lng: home.lng }, to: { lat: office.lat, lng: office.lng } } : null)
    return () => setHandoffPlan(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result, home?.lat, home?.lng, office?.lat, office?.lng])
  // The free 1:1 street lesson (launch confidence-path, 2026-11-03): offered
  // in the bike plan when Home is within the program's 5 miles of the
  // Bicycle Riding School (Shift free_lesson_programs.brs_road).
  const lessonNearby = home ? haversineMeters(home.lat, home.lng, 42.39929, -71.12049) <= 5 * 1609.34 : false
  useEffect(() => {
    if (!result || !home || !office) return
    const ctrl = new AbortController()
    setLegsLive(result.transit_legs.map(() => null))
    setComboLegsLive({})
    setCalm(null)
    setShuttleLines([])
    setBikeParking([])
    result.transit_legs.slice(0, 3).forEach((leg, i) => {
      fetchLegLive(leg, result.nearby.stops, ctrl.signal)
        .then((live) => { if (!ctrl.signal.aborted) setLegsLive((prev) => { const next = [...prev]; next[i] = live; return next }) })
        .catch(() => { /* optional */ })
    })
    // The combo rows' transit legs: next departures from the station and
    // the line shapes, by the same path as the transit row.
    for (const key of Object.keys(result.modes).filter(isComboKey)) {
      const combo = result.modes[key]?.combo
      if (!combo) continue
      setComboLegsLive((prev) => ({ ...prev, [key]: combo.transit_legs.map(() => null) }))
      combo.transit_legs.slice(0, 3).forEach((leg, i) => {
        fetchLegLive(leg, result.nearby.stops, ctrl.signal)
          .then((live) => {
            if (ctrl.signal.aborted) return
            setComboLegsLive((prev) => { const next = [...(prev[key] ?? combo.transit_legs.map(() => null))]; next[i] = live; return { ...prev, [key]: next } })
          })
          .catch(() => { /* optional */ })
      })
    }
    if (result.modes.bike || result.modes.ebike) {
      setCalmLoading(true)
      fetchCalmRoute(home, office, ctrl.signal, locale)
        .then((c) => { if (!ctrl.signal.aborted) setCalm(c) })
        .catch(() => { /* optional */ })
        .finally(() => { if (!ctrl.signal.aborted) setCalmLoading(false) })
      fetchOfficeBikeParking(office, locale)
        .then((spots) => { if (!ctrl.signal.aborted) setBikeParking(spots) })
        .catch(() => { /* optional */ })
    }
    // Only shuttles the reader may board (the public operators, plus any
    // the employer lists among its benefits) AND could ride from this
    // home: a stop within 0.6 mi of home and 0.4 mi of the office.
    const listed = benefits.shuttle_routes ?? []
    fetchShuttleLines(home, office, ctrl.signal, (line) => isPublicShuttle(line) || employerListsShuttle(line, listed), locale)
      .then((lines) => { if (!ctrl.signal.aborted) setShuttleLines(lines) })
      .catch(() => { /* optional */ })
    return () => ctrl.abort()
  }, [result, home, office, benefits.shuttle_routes, locale])

  /* ── The forecast near home for the plan's morning (product item 17) ──
   * The point is rounded to about 1 km before it is sent. Optional: without
   * it the rows carry no weather chip and the Wear stage falls back. */
  const [weatherHours, setWeatherHours] = useState<WeatherHour[]>([])
  const weatherLat = home ? Math.round(home.lat * 100) / 100 : null
  const weatherLng = home ? Math.round(home.lng * 100) / 100 : null
  const hasPlan = !!result
  useEffect(() => {
    if (!hasPlan || weatherLat == null || weatherLng == null) return
    const ctrl = new AbortController()
    fetch(`/api/commute/weather?lat=${weatherLat}&lng=${weatherLng}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { hours?: WeatherHour[] } | null) => { if (!ctrl.signal.aborted) setWeatherHours(d?.hours ?? []) })
      .catch(() => { /* optional */ })
    return () => ctrl.abort()
  }, [hasPlan, weatherLat, weatherLng])

  /* ── Derived ── */
  // With no car the rows that need one go and the headline is rebuilt
  // without them (withoutCar); the engine's answer is kept whole, so
  // switching back needs no new request.
  // Once the calm route lands, the bike rows and the headline take its
  // extra minutes, so they match the drawer and the route on the map.
  const plan = useMemo(() => {
    const base = result && noCar ? withoutCar(result) : result
    return base && calm ? withCalmRide(base, calm.slowerBy) : base
  }, [result, noCar, calm])
  // No car switched on with a car row open: open the new pick instead.
  useEffect(() => {
    if (plan && noCar && expanded && CAR_MODES.includes(expanded)) setExpanded(plan.recommended_mode)
  }, [plan, noCar, expanded])
  const order = useMemo(() => (plan ? modeOrderFor(motivation, plan.modes) : []), [plan, motivation])
  /** The forecast for a leave-by on the plan's morning; rows without one (a shuttle) use the pick's. */
  const pickLeave = plan ? plan.modes[plan.recommended_mode]?.leave_by ?? null : null
  const weatherAt = useCallback(
    (leaveBy: string | null | undefined): MorningWeather | null => (plan && weatherHours.length > 0 ? morningWeather(weatherHours, leaveBy ?? pickLeave ?? arriveBy, plan.route_date) : null),
    [plan, weatherHours, pickLeave, arriveBy],
  )
  const headline = useMemo(() => {
    if (!plan) return ''
    // The route built its headline for the motivation it was sent; it is
    // reused as long as nothing changed since. The leave-by fallback and a
    // chip tapped on the plan re-run the same function the route uses.
    // The route's headline is English; other languages always rebuild it here.
    if (!compareWith && locale === 'en' && plan.motivation === motivation && engineLeaveBy && plan.headline) return plan.headline
    return headlineFor(plan, motivation, locale, compareWith)
  }, [plan, motivation, engineLeaveBy, locale, compareWith])
  const office4Links = office && workAddress ? { lat: office.lat, lng: office.lng, label: officeOptions.find((l) => l.id === locationId)?.name ?? workAddress.split(',')[0] } : null
  const nearbyUrl = plan?.nearby_url
    ?? (variant === 'employer' && group?.slug && office4Links ? employerNearbyUrl(group.slug, locationAsOffice({ address: workAddress, lat: office4Links.lat, lng: office4Links.lng })) : null)
  const employerShuttles = useMemo(() => {
    const fromPlan = plan?.nearby.shuttles ?? []
    if (fromPlan.length > 0) return fromPlan
    return (benefits.shuttle_routes ?? []).filter((r) => r.name || r.from_stop)
  }, [plan, benefits.shuttle_routes])

  const legTitle = (p: AdvisorResult) => {
    const names = p.transit_legs.map((l) => l.route_name).filter(Boolean)
    if (names.length === 0) return p.transit_summary || modeName('transit', locale)
    return names.map((n) => (/^\d+$/.test(n) ? t('flow.bus_n', { n }) : n)).join(t('flow.then_sep'))
  }

  /** The app's pitch in the words of the way they're looking at: the line's next train or bus, the calm bike route, the walk. */
  const appPitch = (p: AdvisorResult, mode: string | null) => {
    const m = mode ?? ''
    if (m.includes('bike')) return t('flow.app_bike')
    if (m === 'walk') return t('flow.app_walk')
    if (m.includes('transit') || m === 'bus' || m === 'park_ride') {
      const n = p.transit_legs.map((l) => l.route_name).find(Boolean)
      if (n) return t('flow.app_transit', { line: /^\d+$/.test(n) ? t('flow.bus_n', { n }) : n })
    }
    return t('flow.app_any')
  }

  const toggleRow = (key: string) => {
    setHighlightedLeg(null)
    setSelectedDock(null)
    setExpanded((cur) => {
      const next = cur === key ? null : key
      if (next) track('advisor_plan_row_expanded', { mode: key })
      return next
    })
  }
  const tapLeg = (mode: string, leg: string) => {
    setHighlightedLeg((cur) => (cur === leg ? null : leg))
    // On a phone a stretch lit under a full sheet shows nothing; drop to half.
    setSnap('half')
    track('advisor_leg_tapped', { mode, leg })
  }
  /** A stretch tapped on the map (the Nearby pattern, the other way round):
   *  open its row if another is open, light its chip, and the bike drawer
   *  shows that stretch in Street View. */
  const tapMapLeg = (owner: string, corridorId: string) => {
    const row = rows.find((r) => corridorForRow(r.key) === corridorId)
    if (!row) return
    setSelectedDock(null)
    setExpanded((cur) => {
      if (cur !== row.key) track('advisor_plan_row_expanded', { mode: row.key, source: 'map' })
      return row.key
    })
    setHighlightedLeg(owner)
    setSnap('half')
    track('advisor_leg_tapped', { mode: row.key, leg: owner, source: 'map' })
  }
  const tapDock = (stationId: string | null) => {
    setSelectedDock(stationId)
    if (stationId) {
      setSnap('half')
      track('advisor_dock_tapped', { station_id: stationId })
    }
  }

  // The phone shell is position:fixed; the page behind must not scroll
  // (the same belt-and-suspenders /nearby uses against iOS rubber-banding).
  const phoneStage = !wide && step === PLAN_STEP && !!result
  useEffect(() => {
    if (!phoneStage) return
    const html = document.documentElement
    const prevOverflow = html.style.overflow
    const prevOverscroll = html.style.overscrollBehavior
    html.style.overflow = 'hidden'
    html.style.overscrollBehavior = 'none'
    return () => {
      html.style.overflow = prevOverflow
      html.style.overscrollBehavior = prevOverscroll
    }
  }, [phoneStage])
  const openCosts = () => {
    setCostsOpen(true)
    setStep(1)
    track('advisor_add_parking_clicked')
  }
  /** Clear the plan and the addresses from this browser and go back to an empty step 1. */
  const startOver = () => {
    const key = planKey
    try { sessionStorage.removeItem(key) } catch { /* blocked */ }
    try { localStorage.removeItem(key) } catch { /* blocked */ }
    setResult(null)
    setExpanded(null)
    setHighlightedLeg(null)
    setSelectedDock(null)
    setHomeAddress('')
    setHomePlaceData(null)
    if (variant === 'public' || officeOptions.length === 0) {
      setWorkAddress('')
      setWorkPlaceData(null)
    }
    // A host page's own goal (its chips stay lit) stays in force.
    setMotivation(presetMotivation ?? null)
    setStep(1)
    track('advisor_start_over')
  }

  const printGroup = group ?? PUBLIC_GROUP
  const joinLink = group?.invite_code ? `https://shift.gogreenstreets.org/join/${group.invite_code}` : null
  const [codeCopied, setCodeCopied] = useState(false)
  const [saveOpen, setSaveOpen] = useState(false)
  const copyCode = () => {
    if (!group?.invite_code) return
    navigator.clipboard?.writeText(group.invite_code).catch(() => {})
    setCodeCopied(true)
    setTimeout(() => setCodeCopied(false), 2000)
    track('advisor_team_code_copied')
  }

  /* ── The grid's rows ── */
  const rows = useMemo<PlanGridRow[]>(() => {
    if (!plan || !home || !office || !office4Links) return []
    // Each way in's guides open from the stages of its strip (StageStrip).
    const stageGuidesFor = (mode: string): Pick<PlanGridRow, 'stageGuides' | 'guidesMore'> => {
      const cm = contentModeFor(mode)
      if (!cm || !plan.guides) return {}
      return { stageGuides: guidesByStage(plan.guides, cm), guidesMore: { href: withLang(`/guides?mode=${cm}`, locale), label: guidesMoreLabel(cm, locale) } }
    }
    // "Report a problem with this route" under each way in we route (product
    // item 15). The bike row names the stretch the reader picked. Not on a
    // portal preview of unsaved benefits, and not on the shuttles, whose
    // problems are times, not streets.
    const reportFor = (mode: string, station: string | null, transitLabel: string | null): ReactNode => {
      if (isDraft) return null
      const surface: RouteIssueSurface | null =
        mode === 'bike' || mode === 'ebike' ? 'advisor_bike'
        : mode === 'transit' ? 'advisor_transit'
        : mode === 'drive' ? 'advisor_drive'
        : mode === 'walk' ? 'advisor_walk'
        : mode === 'park_ride' ? 'advisor_park_ride'
        : mode === 'bike_ride' ? 'advisor_bike_transit'
        : null
      if (!surface) return null
      let stretch: RouteIssueStretch | null = null
      let sources: string[] = []
      if (surface === 'advisor_bike' && calm) {
        const pieces = comfortPieces(calm.calm, locale)
        // The saved report keeps English labels ("Path"); the sheet shows the reader's.
        const enPieces = locale === 'en' ? pieces : comfortPieces(calm.calm)
        const index = highlightedLeg?.startsWith('bike:') ? Number(highlightedLeg.slice(5)) : null
        const piece = index != null ? pieces.find((p) => p.index === index) : undefined
        if (piece) {
          const mid = legPhotoSpec(calm.calm, piece.index)
          // The first and last stretches start or end at home or work: their
          // point goes in rounded to about 100 m, so a report never pins an address.
          const atEnd = piece.index === 0 || piece.index === pieces.length - 1
          const round = (v: number | undefined) => (v == null ? null : Number(v.toFixed(atEnd ? 3 : 5)))
          const shown = (comfortLabel(piece.rating, locale) ?? piece.rating).toLowerCase()
          stretch = {
            index: piece.index,
            label: piece.label,
            ...(locale === 'en' ? {} : { sentLabel: enPieces.find((p) => p.index === piece.index)?.label ?? piece.label }),
            miles: piece.distanceMi,
            lat: round(mid?.lat),
            lng: round(mid?.lng),
            rating: piece.rating,
            phrase: t('flow.stretch_phrase', { label: piece.label, miles: formatStretchMiles(piece.distanceMi, locale), rating: shown }),
            color: COMFORT_COLORS[piece.rating] ?? COMFORT_COLORS.shared_road,
            dashed: piece.rating === 'bike_lane',
            detail: t('flow.stretch_detail', { miles: formatStretchMiles(piece.distanceMi, locale), rating: shown }),
          }
          sources = piece.sources
        } else {
          sources = [...new Set(pieces.flatMap((p) => p.sources))]
        }
      }
      // Route notes: the box takes the report link's place on the bike row.
      if (surface === 'advisor_bike' && calm && notesOn) {
        return (
          <RouteNotes
            key={`notes-${calm.calm.waypoints.length}`}
            points={calm.calm.waypoints}
            mode="bike"
            surface="advisor_bike"
            spot={stretch?.lat != null && stretch.lng != null ? { lat: stretch.lat, lng: stretch.lng } : null}
            locale={locale}
            track={track}
            tone="light"
          />
        )
      }
      const routeLabel = surface === 'advisor_transit' ? transitLabel : station ? `via ${station}` : null
      return (
        <ReportRouteLink
          key={`report-${surface}-${stretch?.index ?? 'all'}`}
          surface={surface}
          stretch={stretch}
          routeLabel={routeLabel}
          sources={sources}
          routePoints={surface === 'advisor_bike' && calm ? calm.calm.waypoints : null}
          employerSlug={variant === 'employer' ? group?.slug ?? null : null}
          track={track}
          locale={locale}
        />
      )
    }
    const officeLabel = office4Links.label
    const out: PlanGridRow[] = []
    for (const mode of order) {
      const m = plan.modes[mode]
      if (!m) continue
      const via = (mode === 'bike' || mode === 'ebike') && calm ? calm.calm.viaWaypoints : undefined
      // A two-leg row's directions go to the station, by car or by bike
      const href = m.combo
        ? directionsUrl(home, { lat: m.combo.station.lat, lng: m.combo.station.lng }, m.combo.first_leg.mode)
        : directionsUrl(home, office, mode, via)
      const onDirections = () => track('advisor_directions_clicked', { mode, source: 'plan_row', via_waypoints: !!via })
      const today = commuteMode !== 'new' && (commuteMode === mode || (commuteMode === 'bus' && mode === 'transit') || (commuteMode === 'commuter_rail' && mode === 'transit'))
      const lineName = mode === 'transit' ? legTitle(plan) : null
      const first = plan.transit_legs[0]
      const last = plan.transit_legs[plan.transit_legs.length - 1]
      const sub = m.combo
        ? mode === 'park_ride' ? t('flow.sub_park_at', { station: m.combo.station.name }) : t('flow.sub_bike_to', { station: m.combo.station.name })
        : mode === 'transit'
        ? first && last ? `${first.departure_stop_name} → ${last.arrival_stop_name}` : plan.transit_summary
        : mode === 'bike' || mode === 'ebike'
          ? calm ? t('flow.sub_quiet_miles', { miles: calm.calm.distanceMiles.toFixed(1) }) : m.miles != null ? t('flow.sub_miles', { miles: m.miles.toFixed(1) }) : t('flow.sub_quiet')
          : mode === 'drive'
            ? m.miles != null ? t('flow.sub_drive_miles', { miles: m.miles.toFixed(1) }) : t('flow.sub_with_parking')
            : m.miles != null ? t('flow.sub_walk_miles', { miles: m.miles.toFixed(1) }) : null
      const drawer = (mode === 'park_ride' || mode === 'bike_ride') && m.combo ? (
        <ComboDrawer plan={plan} mode={mode} legsLive={comboLegsLive[mode] ?? []} officeName={officeLabel} benefits={benefits} companyName={companyName} highlightedLeg={highlightedLeg} onLegTap={(leg) => tapLeg(mode, leg)} directionsHref={href} onDirections={onDirections} locale={locale} />
      ) : mode === 'transit' ? (
        <TransitDrawer plan={plan} legsLive={legsLive} home={home} office={office} officeName={officeLabel} benefits={benefits} companyName={companyName} highlightedLeg={highlightedLeg} onLegTap={(leg) => tapLeg(mode, leg)} directionsHref={href} onDirections={onDirections} locale={locale} />
      ) : mode === 'bike' || mode === 'ebike' ? (
        <BikeDrawer plan={plan} calm={calm} calmLoading={calmLoading} bikeParking={bikeParking} benefits={benefits} companyName={companyName} highlightedLeg={highlightedLeg} onLegTap={(leg) => tapLeg(mode, leg)} directionsHref={href} onDirections={onDirections} lessonNearby={lessonNearby} onLesson={() => track('advisor_lesson_tapped', { mode })} locale={locale} />
      ) : mode === 'drive' ? (
        <DriveDrawer plan={plan} benefits={benefits} onAddParking={openCosts} onNoCar={() => chooseCar('none', 'plan')} directionsHref={href} onDirections={onDirections} locale={locale} />
      ) : (
        <WalkDrawer plan={plan} benefits={benefits} directionsHref={href} onDirections={onDirections} locale={locale} />
      )
      const report = reportFor(mode, m.combo?.station.name ?? null, first && last ? `${first.departure_stop_name} to ${last.arrival_stop_name}` : null)
      const w = weatherAt(m.leave_by)
      out.push({
        key: mode,
        mode,
        name: mode === 'transit' ? lineName ?? modeName(mode, locale) : modeName(mode, locale),
        sub,
        recommended: mode === plan.recommended_mode,
        today,
        leaveBy: m.leave_by ? formatClock(m.leave_by, locale) : null,
        leaveByTraffic: mode === 'drive' && m.leave_by_traffic ? formatClock(m.leave_by_traffic, locale) : null,
        minutes: m.minutes,
        minutesMax: mode === 'drive' ? m.minutes_max ?? null : null,
        costPerDay: m.cost_per_day,
        emissionsPct: m.emissions_share_pct,
        weather: chipFor(w, mode, locale),
        stages: stagesFor(mode, plan, benefits, { calm, bikeParking, lineName, combo: m.combo ?? null, weather: w, winter }, locale),
        ...stageGuidesFor(mode),
        // Path conditions: how the trails and protected lanes on the bike route are today (01784).
        // Report a spot: open reports along the walking route, as the app's walk preview and Nearby's walk legs show them.
        drawer: <>{drawer}{(mode === 'bike' || mode === 'ebike') && calm ? <PathConditionsAlong points={calm.calm.waypoints} locale={locale} tone="light" /> : null}{mode === 'walk' && m.polyline ? <div className="nearby-tone-light"><SpotCautionsList segments={[{ mode: 'walk', polyline: m.polyline }]} /></div> : null}{report}</>,
      })
    }
    // Shuttles: the employer's own, then the public operators with a stop at the office.
    // Their morning times aren't known here, so they take the pick's leave-by forecast.
    const shuttleWeather = weatherAt(null)
    employerShuttles.forEach((s, i) => {
      const key = `employer-shuttle-${i}`
      out.push({
        key,
        mode: 'shuttle',
        name: s.name ? t('flow.shuttle_named', { name: s.name }) : t('flow.shuttle_from', { stop: s.from_stop }),
        sub: s.from_stop ? t('flow.from_stop', { stop: s.from_stop }) : s.schedule || null,
        leaveBy: null,
        minutes: null,
        costPerDay: 0,
        emissionsPct: null,
        weather: chipFor(shuttleWeather, 'shuttle', locale),
        stages: stagesFor('shuttle', plan, benefits, { shuttle: s.from_stop ? { stopName: s.from_stop, distanceMiles: 0 } : null, weather: shuttleWeather, winter }, locale),
        drawer: <EmployerShuttleDrawer route={s} companyName={companyName} locale={locale} />,
      })
    })
    for (const s of shuttleLines) {
      out.push({
        key: s.key,
        mode: 'shuttle',
        name: s.routeName.toLowerCase().startsWith(s.agencyLabel.toLowerCase()) ? s.routeName : `${s.agencyLabel} ${s.routeName}`.trim(),
        sub: t('flow.from_to', { from: s.homeStopName, to: s.stopName }),
        leaveBy: s.nextTimes.length > 0 && !s.nextDay ? s.nextTimes[0] : null,
        minutes: s.totalMinutes,
        costPerDay: s.access === 'public-fare' ? null : 0,
        costLabel: s.access === 'public-fare' ? t('flow.fare') : null,
        emissionsPct: null,
        weather: chipFor(shuttleWeather, 'shuttle', locale),
        stages: stagesFor('shuttle', plan, benefits, { shuttle: { stopName: s.stopName, distanceMiles: s.distanceMiles }, weather: shuttleWeather, winter }, locale),
        drawer: <ShuttleDrawer line={s} officeName={officeLabel} highlightedLeg={highlightedLeg} onLegTap={(leg) => tapLeg(s.key, leg)} locale={locale} />,
      })
    }
    // The T plus a shuttle Google leaves out, when about as quick as the T
    // alone (within 5 minutes) and open to this reader (the engine's call:
    // Shift advisor-shuttle.ts). Placed by minutes after the pick, so a
    // slower seat sits under the faster ways, never above them.
    for (const s of plan.shuttle_transfers ?? []) {
      const w = weatherAt(s.leave_by)
      const at = out.findIndex((r, i) => i > 0 && r.minutes != null && r.minutes > s.minutes_total)
      out.splice(at < 0 ? out.length : at, 0, {
        key: `shuttle-transfer-${s.route_id}-${s.shape}`,
        mode: 'shuttle',
        // The shuttle is the name ("The Grid A5"); the T part is the line under it.
        name: (s.legs.find((l) => l.operator)?.line ?? s.route_name).replace(/:.*$/, ''),
        sub: s.shape === 'transit_then_shuttle'
          ? s.legs[0]?.route_name != null ? t('flow.transfer_first', { line: s.legs[0].route_name, stop: s.board_stop.name }) : t('flow.transfer_first_t', { stop: s.board_stop.name })
          : s.legs[s.legs.length - 1]?.route_name != null ? t('flow.transfer_then', { line: s.legs[s.legs.length - 1].route_name, stop: s.alight_stop.name }) : t('flow.transfer_then_t', { stop: s.alight_stop.name }),
        leaveBy: s.leave_by ? formatClock(s.leave_by, locale) : null,
        minutes: s.minutes_total,
        costPerDay: Math.round(s.fare_per_trip * 2 * 100) / 100,
        emissionsPct: null,
        weather: chipFor(w, 'shuttle', locale),
        stages: stagesFor('shuttle', plan, benefits, { shuttle: { stopName: s.board_stop.name, distanceMiles: 0 }, weather: w, winter }, locale),
        drawer: <ShuttleTransferDrawer s={s} plan={plan} officeName={officeLabel} companyName={companyName} locale={locale} />,
      })
    }
    return out
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plan, home, office, office4Links, order, calm, calmLoading, legsLive, comboLegsLive, bikeParking, benefits, companyName, highlightedLeg, commuteMode, employerShuttles, shuttleLines, weatherAt, isDraft, variant, group?.slug, locale, notesOn, track])

  /* ── The picked way in: the open row, else our pick ── */
  const pickedKey = expanded ?? plan?.recommended_mode ?? null
  const planCtx = (p: AdvisorResult): PlanContext => ({ plan: p, pick: pickedKey && p.modes[pickedKey] ? pickedKey : p.recommended_mode, daysPerWeek, motivation, noCar, parkingPerDay, bikeRideMinutes: calm?.calm.durationMinutes ?? null })
  const pickedMode = pickedKey?.startsWith('shuttle:') || pickedKey?.startsWith('employer-shuttle-') ? 'shuttle' : pickedKey

  // The Shift app card under the plan (public pages; an employer's page offers its invite code instead).
  const appShownRef = useRef<string | null>(null)
  useEffect(() => {
    if (!plan || joinLink) return
    const key = `${plan.route_date}|${plan.distance_miles}|${plan.recommended_mode}`
    if (appShownRef.current === key) return
    appShownRef.current = key
    track('advisor_app_card_shown', { mode: plan.recommended_mode })
  }, [plan, joinLink, track])

  /* ── The morning's weather under the headline, for the picked way in's leave-by ── */
  const headWeather = plan && pickedKey ? weatherAt(plan.modes[pickedKey]?.leave_by) : null
  // Logged once per plan and forecast: the flags and the rows they touch, never a place.
  const weatherLoggedRef = useRef<string | null>(null)
  useEffect(() => {
    if (!plan || !headWeather) return
    const key = `${plan.route_date}|${plan.distance_miles}|${weatherHours[0]?.start}|${noCar}`
    if (weatherLoggedRef.current === key) return
    weatherLoggedRef.current = key
    const flagged = rows.filter((r) => r.weather).map((r) => r.mode)
    track('advisor_weather_shown', {
      day: headWeather.dayLabel,
      temp_f: headWeather.hour.tempF,
      precip_pct: headWeather.hour.precipPct,
      flags: headWeather.flags,
      pick_flags: flagsForMode(headWeather, pickedMode ?? plan.recommended_mode),
      flagged_modes: [...new Set(flagged)],
    })
  }, [plan, headWeather, weatherHours, noCar, rows, pickedMode, track])

  /* ── "Try it with others" follows the OPEN row's way in (Keith 2026-10-06:
   * a walker or a transit rider was being shown a bike ride). The plan
   * carries the card for the recommended way in; opening a row for another
   * way in fetches that one's card once and keeps it. With driving open the
   * card follows our best other row, as the guides do. ── */
  const eventMode = useMemo(() => {
    if (!plan) return null
    return eventModeForRow(pickedMode) ?? [plan.recommended_mode, ...order].map(eventModeForRow).find(Boolean) ?? null
  }, [plan, pickedMode, order])
  const [tryIt, setTryIt] = useState<TryItCard | null>(null)
  const tryItCache = useRef<Map<string, TryItCard>>(new Map())
  useEffect(() => {
    if (!plan || !office || !eventMode || eventMode === (plan.event_mode ?? null)) { setTryIt(null); return }
    const key = `${eventMode}:${office.lat},${office.lng}`
    const hit = tryItCache.current.get(key)
    if (hit) { setTryIt(hit); return }
    setTryIt(null)
    const ctrl = new AbortController()
    fetch(`/api/commute/event?mode=${eventMode}&lat=${office.lat}&lng=${office.lng}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: TryItCard | null) => {
        if (!d || ctrl.signal.aborted) return
        const card: TryItCard = { mode: eventMode, event: d.event ?? null, walk_ride_day: d.walk_ride_day ?? null }
        tryItCache.current.set(key, card)
        setTryIt(card)
      })
      .catch(() => { /* the card falls back to the calendar line */ })
    return () => ctrl.abort()
  }, [plan, office, eventMode])
  /** What the card shows: the plan's own pick, the open row's, or nothing yet while it loads. */
  const tryItCard: TryItCard | 'loading' | null = !plan || !eventMode
    ? null
    : eventMode === (plan.event_mode ?? null)
      ? { mode: eventMode, event: plan.event, walk_ride_day: plan.walk_ride_day ?? null }
      : tryIt && tryIt.mode === eventMode ? tryIt : 'loading'
  const tagAlongLocationId = locationId && /^[0-9a-f-]{36}$/i.test(locationId) ? locationId : null

  /* ── The plan body, shared by the wide page and the phone sheet ── */
  const renderPlan = (inSheet: boolean) => {
    if (!plan || !home || !office || !office4Links) return null
    return (
      <>
              {planTop && <div ref={planTopRef}>{planTop(planCtx(plan))}</div>}
              {/* Headline: the winner and the tradeoff, arrive-by, the chips */}
              <div className="mb-3">
                {/* The host page's header already names the company on the plan; this says what the block is. */}
                <h2 ref={headlineRef} tabIndex={-1} className="text-[1.25rem] font-extrabold leading-snug tracking-tight text-[#191A2E] outline-none sm:text-[1.5rem]">{headline}</h2>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[0.875rem] text-[#191A2E]">
                  <ArriveBy value={arriveBy} onChange={(v) => { changeArriveBy(v, 'plan'); run({ arriveBy: v, motivation }) }} locale={locale} />
                  {loading && <span className="text-[#4A4D68]">{t('flow.updating')}</span>}
                  {/* The rows that need a car are off the plan; say so, with the way back. */}
                  {noCar && (
                    <span className="text-[#191A2E]">
                      <span aria-hidden className="mr-3 text-[#4A4D68]">·</span>{t('flow.no_car')}{' '}
                      <button type="button" onClick={() => chooseCar('gas', 'plan')} className="font-semibold text-[#2D6A4F] hover:underline">{t('flow.show_driving')}</button>
                    </span>
                  )}
                </div>
                {headWeather && <WeatherLine weather={headWeather} leaveBy={pickedKey ? plan.modes[pickedKey]?.leave_by ?? pickLeave : pickLeave} locale={locale} />}
                {/* The plan's own miles live on each row (the crow-flies figure contradicted them). */}
                {/* A host page with its own goal chips (/january, several goals at
                    once) owns the order; a second one-goal row there disagreed
                    with it (gate 12-15). */}
                {presetMotivation === undefined && (
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                    <span className="text-[0.9375rem] font-semibold text-[#191A2E]">{t('flow.put_first')}</span>
                    <MotivationChips value={motivation} onChange={(m) => { setMotivation(m); track('advisor_motivation_changed', { motivation: m }) }} compact locale={locale} />
                  </div>
                )}
                {/* What a reader wants once the plan is up: keep it, or change
                    something (Keith 2026-10-21: "Keep this plan" sat under the
                    grid and was easy to miss). */}
                {beforeActions && <div className="mt-2.5">{beforeActions(planCtx(plan))}</div>}
                <div className="mt-3.5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    aria-expanded={saveOpen}
                    aria-controls="advisor-save-panel"
                    onClick={() => { setSaveOpen((v) => !v); if (!saveOpen) track('advisor_save_opened') }}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#2D6A4F] px-5 text-[1rem] font-bold text-white transition-colors hover:bg-[#1F4D3A]"
                  >
                    <BookmarkSimple size={18} weight="bold" aria-hidden />
                    {t('flow.save_plan')}
                    <CaretDown size={14} weight="bold" className={`transition-transform ${saveOpen ? 'rotate-180' : ''}`} aria-hidden />
                  </button>
                  <button
                    type="button"
                    onClick={() => { track('advisor_change_clicked'); setStep(1) }}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#2D6A4F] bg-white px-5 text-[1rem] font-bold text-[#2D6A4F] transition-colors hover:bg-[#E7F0EA]"
                  >
                    <PencilSimple size={18} weight="bold" aria-hidden />
                    {t('flow.change')}
                  </button>
                </div>
                {saveOpen && (
                  <div id="advisor-save-panel" className="mt-2.5 grid gap-2.5 rounded-[12px] border border-[rgba(25,26,46,0.12)] bg-white p-3.5 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => { track('advisor_plan_printed', { primary_mode: plan.recommended_mode }); window.print() }}
                      className="flex items-start gap-3 rounded-[10px] border border-[rgba(25,26,46,0.12)] px-3.5 py-3 text-left transition-colors hover:border-[#2D6A4F] hover:bg-[#F4F8EE]"
                    >
                      <FilePdf size={26} weight="regular" className="mt-0.5 shrink-0 text-[#2D6A4F]" aria-hidden />
                      <span>
                        <span className="block text-[1rem] font-bold text-[#191A2E]">{t('flow.save_pdf')}</span>
                        <span className="block text-[0.9375rem] leading-snug text-[#4A4D68]">{t('flow.save_pdf_sub')}</span>
                      </span>
                    </button>
                    <div className="flex items-start gap-3 rounded-[10px] border border-[rgba(25,26,46,0.12)] px-3.5 py-3">
                      <DeviceMobile size={26} weight="regular" className="mt-0.5 shrink-0 text-[#2D6A4F]" aria-hidden />
                      <div className="min-w-0 text-[0.9375rem] leading-snug text-[#191A2E]">
                        {joinLink && group ? (
                          <>
                            <a href={joinLink} target="_blank" rel="noopener" onClick={() => track('advisor_app_cta_clicked', { has_invite_code: true })} className="block text-[1rem] font-bold text-[#2D6A4F] hover:underline">{t('flow.join_group', { name: group.name })}</a>
                            <span className="text-[#4A4D68]">{t('flow.free_with_code')}</span>
                            <button type="button" onClick={copyCode} aria-label={t('flow.copy_code')} className="inline-flex items-center gap-1 rounded border border-[rgba(25,26,46,0.15)] bg-[#FAFBF8] px-1.5 py-px font-mono text-[0.9375rem] font-bold tracking-wide text-[#191A2E]">
                              {group.invite_code}
                              {codeCopied ? <Check size={14} weight="bold" className="text-[#2D6A4F]" aria-hidden /> : <Copy size={14} weight="bold" aria-hidden />}
                            </button>
                          </>
                        ) : (
                          <div onClickCapture={(ev) => { const a = (ev.target as HTMLElement).closest('a'); if (a) track('advisor_app_cta_clicked', { has_invite_code: false, where: 'save_menu', store: a.href.includes('apple.com') ? 'ios' : 'android', mode: pickedMode ?? plan.recommended_mode }) }}>
                            <span className="block text-[1rem] font-bold text-[#191A2E]">{t('flow.app_title')}</span>
                            <StoreBadges height={40} androidUrl={ADVISOR_PLAY_URL} className="mt-2" />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {underHeadline && <div className="mb-3.5">{underHeadline(planCtx(plan))}</div>}

              {/* The grid; on a wide screen the map beside it, on a phone the map is the stage behind this sheet */}
              {inSheet ? (
                <PlanGrid rows={rows} expanded={expanded} onToggle={toggleRow} stickyTopClass="top-0" onGuideEvent={track} locale={locale} labels={{ pick: labels?.pick, emissions: labels?.emissions, way: labels?.way }} />
              ) : (
              <div className="grid items-start gap-3.5 min-[900px]:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
                  <PlanGrid rows={rows} expanded={expanded} onToggle={toggleRow} onGuideEvent={track} locale={locale} labels={{ pick: labels?.pick, emissions: labels?.emissions, way: labels?.way }} />
                  <div className="min-w-0 min-[900px]:sticky min-[900px]:top-[72px]">
                    <AdvisorMap
                      key={`${home.lat},${home.lng}-${office.lat},${office.lng}`}
                      home={{ lat: home.lat, lng: home.lng, label: t('flow.home') }}
                      office={office4Links}
                      plan={plan}
                      legs={legsLive}
                      comboLegs={comboLegsLive}
                      calm={calm}
                      bikeParking={bikeParking}
                      shuttles={shuttleLines}
                      selectedRow={expanded}
                      highlightedLeg={highlightedLeg}
                      onLegTap={tapMapLeg}
                      selectedDock={selectedDock}
                      onDockTap={tapDock}
                      locale={locale}
                    />
                  </div>
                </div>
              )}

              {/* The Shift app, said for the way in they're looking at (Keith
                  2026-11-08: the pitch sat inside the Save menu and nobody
                  opened it). An employer's page offers its invite instead. */}
              {!joinLink && !hideAppCard && (
                <div
                  className="mt-3.5 rounded-[12px] border border-[rgba(45,106,79,0.25)] bg-[#F4F8EE] px-3.5 py-3"
                  onClickCapture={(ev) => { const a = (ev.target as HTMLElement).closest('a'); if (a) track('advisor_app_cta_clicked', { has_invite_code: false, where: 'card', store: a.href.includes('apple.com') ? 'ios' : 'android', mode: pickedMode ?? plan.recommended_mode }) }}
                >
                  <div className="text-[1rem] font-bold text-[#191A2E]">{t('flow.app_title')}</div>
                  <p className="mt-0.5 text-[0.9375rem] leading-snug text-[#191A2E]">{appPitch(plan, pickedMode ?? plan.recommended_mode)}</p>
                  <StoreBadges height={40} androidUrl={ADVISOR_PLAY_URL} className="mt-2.5" />
                </div>
              )}

              {/* After the plan: trying it with others. Saving and changing the
                  plan sit under the headline; the guides open from each row's
                  stages. */}
              {!hideTryIt && <div className="mt-3.5">
                <div className="min-w-0 rounded-[12px] border border-[rgba(25,26,46,0.12)] bg-white px-3.5 py-3">
                  <h3 className="mb-1 text-[1.0625rem] font-extrabold leading-snug text-[#191A2E]">{t('flow.try_others')}</h3>
                  {tryItCard === 'loading' ? (
                    <p className="text-[0.9375rem] leading-snug text-[#4A4D68]" aria-live="polite">{t('flow.finding_event')}</p>
                  ) : tryItCard?.event ? (
                    <>
                      {/* The plan is the work in progress; everything that leaves it opens in a new tab. */}
                      <Link href={withLang(eventPath(tryItCard.event), locale)} target="_blank" rel="noopener" className="block text-[1rem] font-bold leading-snug text-[#191A2E] hover:text-[#2D6A4F]">{tryItCard.event.content_items.title}</Link>
                      {tryItCard.event.organizer_name && <p className="mt-0.5 text-[0.9375rem] leading-snug text-[#4A4D68]">{tryItCard.event.organizer_name}</p>}
                      <p className="mt-1 text-[0.9375rem] leading-snug text-[#191A2E]">{eventKindLine(tryItCard.event, locale)}</p>
                      <p className="text-[0.9375rem] leading-snug text-[#191A2E]">{eventWhenLine(tryItCard.event, locale)}</p>
                      {eventWhereLine(tryItCard.event, locale) && <p className="text-[0.9375rem] leading-snug text-[#191A2E]">{eventWhereLine(tryItCard.event, locale)}</p>}
                      {tryItCard.event.excerpt && <p className="mt-1 text-[0.9375rem] leading-snug text-[#4A4D68]">{tryItCard.event.excerpt}</p>}
                      <Link href={withLang(eventPath(tryItCard.event), locale)} target="_blank" rel="noopener" onClick={() => track('advisor_event_clicked', { event_id: tryItCard.event?.id, event_mode: tryItCard.mode })} className="mt-1 inline-block text-[0.9375rem] font-semibold text-[#2D6A4F] hover:underline">{t('flow.event_details')}</Link>
                    </>
                  ) : tryItCard?.walk_ride_day ? (
                    <>
                      <Link href={withLang(tryItCard.walk_ride_day.href, locale)} target="_blank" rel="noopener" className="block text-[1rem] font-bold leading-snug text-[#191A2E] hover:text-[#2D6A4F]">{tryItCard.walk_ride_day.title}</Link>
                      <p className="mt-1 text-[0.9375rem] leading-snug text-[#191A2E]">{walkRideDayWhen(tryItCard.walk_ride_day.date, locale)}</p>
                      <p className="mt-1 text-[0.9375rem] leading-snug text-[#4A4D68]">{tryItCard.walk_ride_day.blurb}</p>
                      <Link href={withLang(tryItCard.walk_ride_day.href, locale)} target="_blank" rel="noopener" onClick={() => track('advisor_event_clicked', { event_id: 'walk-ride-day', event_mode: tryItCard.mode })} className="mt-1 inline-block text-[0.9375rem] font-semibold text-[#2D6A4F] hover:underline">{t('flow.about_wrd')}</Link>
                    </>
                  ) : (
                    <p className="text-[0.9375rem] leading-snug text-[#4A4D68]">
                      {withNode(t('flow.events_line'), 'link', <Link href={withLang('/events', locale)} target="_blank" rel="noopener" className="font-semibold text-[#2D6A4F]">{t('flow.events_calendar')}</Link>)}
                    </p>
                  )}
                  <TagAlong
                    groupId={group?.id && group.id !== 'public' ? group.id : null}
                    locationId={tagAlongLocationId}
                    mode={pickedMode ?? plan.recommended_mode}
                    distanceCategory={plan.distance_category}
                    variant={variant}
                    companyName={companyName}
                    disabled={isDemo || isDraft}
                    onTrack={track}
                    locale={locale}
                  />
                </div>
              </div>}

              {askAboutTrip?.({
                from: { lat: home.lat, lng: home.lng },
                to: { lat: office.lat, lng: office.lng, name: office4Links.label },
                arrive_by: arriveBy,
                route_date: plan.route_date,
                miles: plan.distance_miles,
                recommended: plan.recommended_mode,
                no_car: noCar,
                transit: plan.modes.transit ? legTitle(plan) : null,
                ways: order.filter((k) => plan.modes[k]).map((k) => ({ way: k, minutes: plan.modes[k].minutes, cost_per_day: plan.modes[k].cost_per_day, leave_by: plan.modes[k].leave_by })),
              })}

              {afterPlan && <div className="mt-3">{typeof afterPlan === 'function' ? afterPlan(planCtx(plan)) : afterPlan}</div>}

              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[0.9375rem]">
                {nearbyUrl && (
                  <a href={nearbyUrl} target="_blank" rel="noopener noreferrer" onClick={() => track('advisor_nearby_clicked')} className="inline-flex items-center gap-1 font-semibold text-[#2D6A4F] hover:underline">
                    {t('flow.nearby_office')} <ArrowSquareOut size={15} weight="bold" aria-hidden />
                  </a>
                )}
                {/* The plan is kept in this browser for a week; on a shared computer this is the way to leave nothing behind. */}
                <button type="button" onClick={startOver} className="font-semibold text-[#4A4D68] hover:underline">{t('flow.start_over')}</button>
              </div>
      </>
    )
  }

  /* ── Render ── */
  return (
    <NearbyI18nProvider locale={locale}>
    <div ref={flowRef} className="advisor-flow">
      {/* Step indicator */}
      <div className={compactStep1 ? 'hidden' : undefined}>
      <div className="mx-auto mb-4 flex max-w-[480px] items-center justify-center gap-2 px-4 sm:px-8">
        {[1, PLAN_STEP].map((s) => (
          <div key={s} className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => s < step && setStep(s)}
              disabled={s > step}
              aria-label={t('flow.step_n', { n: s })}
              className={`flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold transition-colors ${
                s === step ? 'bg-[#2D6A4F] text-white' : s < step ? 'bg-[#E7F0EA] text-[#2D6A4F] hover:bg-[#d5e5d9]' : 'bg-[rgba(25,26,46,0.06)] text-[#5A5C6E]'
              }`}
            >
              {s < step ? <Check size={14} weight="bold" /> : s}
            </button>
            {s < PLAN_STEP && <div className={`h-px w-12 ${s < step ? 'bg-[#2D6A4F]/30' : 'bg-[rgba(25,26,46,0.12)]'}`} />}
          </div>
        ))}
      </div>
      </div>

      {/* ── Step 1 ── */}
      {step === 1 && (
        <div className="mx-auto max-w-[520px] px-4 sm:px-8">
          <div className={compactStep1 ? 'rounded-[18px] bg-white p-4 shadow-[0_8px_24px_rgba(25,26,46,0.10)] sm:p-7' : 'rounded-[14px] border border-[rgba(25,26,46,0.09)] bg-white p-5 shadow-[0_1px_2px_rgba(25,26,46,0.05)] sm:p-8'}>
            {step1Top}
            {!compactStep1 && <div className="mb-6 text-[1.125rem] font-bold text-[#191A2E]">{labels?.title ?? t('flow.where_commute')}</div>}
            {compactStep1 && labels?.privacy && <p className="mb-3 text-[0.9375rem] font-semibold leading-snug text-[#2D6A4F]">{labels.privacy}</p>}
            <div className={compactStep1 ? 'space-y-3' : 'mb-5 space-y-4'}>
              <AddressAutocomplete
                value={homeAddress}
                onChange={(val) => { setHomeAddress(val); setHomePlaceData(null) /* new text: the old spot never rides along (gate 12-15) */ }}
                onPlaceSelected={(p) => setHomePlaceData({ placeId: p.placeId, lat: p.lat, lng: p.lng })}
                label={labels?.home ?? t('flow.home_address')}
                variant="light"
                placeholder={labels?.homePlaceholder ?? t('flow.home_placeholder')}
              />

              {variant === 'employer' && officeOptions.length > 1 && (
                <div>
                  <label htmlFor="advisor-location" className="mb-1.5 block text-[0.9375rem] font-semibold text-[#191A2E]">
                    {companyName ? t('flow.which_company_location', { company: companyName }) : t('flow.which_office_location')}
                  </label>
                  <select
                    id="advisor-location"
                    value={locationId ?? ''}
                    onChange={(e) => pickLocation(e.target.value)}
                    className="w-full rounded-[10px] border border-[rgba(25,26,46,0.15)] bg-white px-3.5 py-3 text-[0.9375rem] text-[#191A2E] outline-none focus:border-[#2D6A4F]"
                  >
                    {officeOptions.map((l) => (
                      <option key={l.id} value={l.id}>{l.name ? `${l.name} · ${l.address.split(',')[0]}` : l.address}</option>
                    ))}
                  </select>
                </div>
              )}

              {variant === 'employer' && officeOptions.length === 1 && (
                <div className="flex items-start gap-2.5 rounded-[10px] border border-[rgba(25,26,46,0.09)] bg-[#FAFBF8] px-3.5 py-3">
                  <MapPin size={18} weight="fill" className="mt-0.5 shrink-0 text-[#2D6A4F]" aria-hidden />
                  <div>
                    <div className="text-[0.8125rem] font-semibold uppercase tracking-wider text-[#5A5C6E]">{t('flow.work')}</div>
                    <div className="text-[0.9375rem] text-[#191A2E]">{officeOptions[0].name ? `${officeOptions[0].name}, ` : ''}{officeOptions[0].address}</div>
                  </div>
                </div>
              )}

              {(variant === 'public' || officeOptions.length === 0) && (
                <AddressAutocomplete
                  value={workAddress}
                  onChange={(val) => { setWorkAddress(val); setWorkPlaceData(null) /* new text: the old spot never rides along (gate 12-15) */ }}
                  onPlaceSelected={(p) => setWorkPlaceData({ placeId: p.placeId, lat: p.lat, lng: p.lng })}
                  label={labels?.work ?? t('flow.work_address')}
                  variant="light"
                  placeholder={labels?.workPlaceholder ?? t('flow.work_placeholder')}
                />
              )}

              {!compactStep1 && (<>
              <ArriveBy value={arriveBy} onChange={(v) => changeArriveBy(v, 'step1')} locale={locale} />

              {/* Collapsed: the car, parking and days a week, prefilled from
                  the employer's benefits. "Add a parking cost" on the plan
                  reopens it here. */}
              <AdjustCosts
                key={costsOpen ? 'open' : 'closed'}
                defaultOpen={costsOpen}
                vehicle={vehicle}
                onVehicle={(v) => chooseCar(v, 'step1')}
                parkingPerDay={parkingPerDay}
                onParkingPerDay={setParkingPerDay}
                parkingHint={parkingDefault.hint}
                parkingFree={!!benefits.free_parking || presetParking === 0}
                daysPerWeek={daysPerWeek}
                onDaysPerWeek={setDaysPerWeek}
                locale={locale}
              />

              <p className={compactStep1 ? 'text-[0.9375rem] leading-snug text-[#4A4D68]' : 'text-[0.875rem] leading-snug text-[#5A5C6E]'}>
                {labels?.privacy ?? t('flow.privacy')}
              </p>
              </>)}
            </div>

            <button
              type="button"
              onClick={seePlan}
              disabled={!compactStep1 && (!homePlaceData || !workPlaceData)}
              className="mt-6 w-full rounded-[10px] bg-[#2D6A4F] py-3 text-[0.9375rem] font-bold text-white transition-colors hover:bg-[#1F4D3A] disabled:opacity-30"
            >
              {labels?.button ?? t('flow.see_plan')}
            </button>
            {/* A typed address that wasn't picked leaves the button off; say why (gate 12-15). */}
            {labels?.pickFromList && (compactStep1 ? pickNudge : ((homeAddress && !homePlaceData) || (workAddress && !workPlaceData))) && (!homePlaceData || !workPlaceData) && (
              <p className="mt-2 text-center text-[0.9375rem] leading-snug text-[#4A4D68]" aria-live="polite">{labels.pickFromList}</p>
            )}

            {compactStep1 && <div className="mt-5 space-y-4">              <ArriveBy value={arriveBy} onChange={(v) => changeArriveBy(v, 'step1')} locale={locale} />

              {/* Collapsed: the car, parking and days a week, prefilled from
                  the employer's benefits. "Add a parking cost" on the plan
                  reopens it here. */}
              <AdjustCosts
                key={costsOpen ? 'open' : 'closed'}
                defaultOpen={costsOpen}
                vehicle={vehicle}
                onVehicle={(v) => chooseCar(v, 'step1')}
                parkingPerDay={parkingPerDay}
                onParkingPerDay={setParkingPerDay}
                parkingHint={parkingDefault.hint}
                parkingFree={!!benefits.free_parking || presetParking === 0}
                daysPerWeek={daysPerWeek}
                onDaysPerWeek={setDaysPerWeek}
                locale={locale}
              />

</div>}
            {/* The employer's benefits list reads under the button, never between the fields and it. */}
            {step1Extra}
          </div>
        </div>
      )}

      {/* ── Step 2: the plan ── */}
      {step === PLAN_STEP && (
        <div className="mx-auto max-w-[1080px] px-4 sm:px-8">
          {outsideArea && (
            <div className="mx-auto max-w-[680px] rounded-[14px] border border-[rgba(25,26,46,0.09)] bg-white p-6 shadow-[0_1px_2px_rgba(25,26,46,0.05)]">
              <p className="text-[0.9375rem] text-[#191A2E]">
                {withNode(t('flow.outside_ma'), 'maps', <a href="https://www.google.com/maps" target="_blank" rel="noopener noreferrer" className="text-[#2D6A4F] underline">Google Maps</a>)}
              </p>
              <button type="button" onClick={() => setStep(1)} className="mt-4 text-sm font-semibold text-[#2D6A4F]">{t('flow.change_addresses')}</button>
            </div>
          )}

          {error && (
            <div className="mx-auto max-w-[680px] rounded-[14px] border border-[rgba(25,26,46,0.09)] bg-white p-6 shadow-[0_1px_2px_rgba(25,26,46,0.05)]">
              <p className="text-[0.9375rem] text-[#191A2E]">{t('flow.error')}</p>
              <button type="button" onClick={() => run({ arriveBy, motivation })} className="mt-3 text-sm font-semibold text-[#2D6A4F]">{t('flow.try_again')}</button>
            </div>
          )}

          {!loading && !plan && !error && !outsideArea && (
            <div className="mx-auto max-w-[680px] rounded-[14px] border border-[rgba(25,26,46,0.09)] bg-white p-6 text-center shadow-[0_1px_2px_rgba(25,26,46,0.05)]">
              <p className="text-[0.9375rem] text-[#191A2E]">{t('flow.need_addresses')}</p>
              <button type="button" onClick={() => setStep(1)} className="mt-4 text-sm font-semibold text-[#2D6A4F]">{t('flow.back_step1')}</button>
            </div>
          )}

          {loading && !plan && (
            <div className="space-y-3" aria-busy="true">
              <div className="h-7 w-3/4 max-w-[520px] animate-pulse rounded bg-[rgba(25,26,46,0.08)]" />
              <div className="flex items-center gap-3">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-[rgba(25,26,46,0.12)] border-t-[#2D6A4F]" />
                <LoadingMessages theme="light" locale={locale} />
              </div>
              <PlanGridSkeleton />
            </div>
          )}

          {wide && plan && home && office && office4Links && (
            <div className="animate-in">{renderPlan(false)}</div>
          )}
        </div>
      )}

      {/* ── Phone: the map is the stage, the plan is the sheet ── */}
      {phoneStage && plan && home && office && office4Links && (
        <div className="nearby-tone nearby-tone-light fixed inset-x-0 bottom-0 top-[60px] z-30 flex flex-col overflow-hidden bg-[#F4F8EE]">
          <div ref={stageRef} className="relative min-h-0 flex-1">
            <AdvisorMap
              key={`stage-${home.lat},${home.lng}-${office.lat},${office.lng}`}
              layout="stage"
              home={{ lat: home.lat, lng: home.lng, label: t('flow.home') }}
              office={office4Links}
              plan={plan}
              legs={legsLive}
              comboLegs={comboLegsLive}
              calm={calm}
              bikeParking={bikeParking}
              shuttles={shuttleLines}
              selectedRow={expanded}
              highlightedLeg={highlightedLeg}
              onLegTap={tapMapLeg}
              selectedDock={selectedDock}
              onDockTap={tapDock}
              fitPadding={stagePadding}
              locale={locale}
            />
            <NearbySheet
              snap={snap}
              onSnapChange={(next, source) => { setSnap(next); track('advisor_sheet_snap', { snap: next, source }) }}
              header={(() => {
                const pick = rows.find((r) => r.key === pickedKey) ?? rows[0]
                // Open on the recommended pick, the headline right under it
                // says the same thing: the title line shows only when the
                // sheet is down or another way in is picked.
                const repeatsHeadline = snap !== 'peek' && pick?.key === plan.recommended_mode
                return (
                  <div className="px-4 pb-2.5">
                    {/* A host page's own card (planTop) heads the sheet instead. */}
                    {!planTop && !underHeadline && <div className="text-[0.9375rem] font-bold text-[#2D6A4F]">{t('flow.your_plan')}</div>}
                    {!repeatsHeadline && (
                      <div className="truncate text-[1.0625rem] font-extrabold leading-snug text-[#191A2E]">
                        {pick ? (pick.leaveBy ? t('flow.sheet_pick_leave', { name: pick.name, time: pick.leaveBy }) : pick.name) : headline}
                      </div>
                    )}
                  </div>
                )
              })()}
            >
              {/* A tapped dock's detail, as Nearby's sheet shows it, with the way back. */}
              {selectedDock && (() => {
                const liveDocks = [...plan.nearby.docks_home.slice(0, 3), ...plan.nearby.docks.slice(0, 3)].map(asLiveDock)
                if (!liveDocks.some((d) => d.station_id === selectedDock)) return null
                return (
                  <div className="mb-3 rounded-xl border border-[rgba(25,26,46,0.12)] bg-white px-3.5 py-3">
                    <button type="button" onClick={() => tapDock(null)} className="mb-1.5 text-[0.9375rem] font-semibold text-[#2D6A4F]">{t('flow.back_plan')}</button>
                    <DetailContent
                      selection={{ type: 'dock', id: selectedDock }}
                      stationByKey={new Map()}
                      corridorById={new Map()}
                      docks={liveDocks}
                      borrowRent={[]}
                      repairPlaces={[]}
                      center={home}
                      onSelectCorridor={() => {}}
                    />
                  </div>
                )
              })()}
              {renderPlan(true)}
            </NearbySheet>
          </div>
        </div>
      )}

      {/* Print-only: the one-page plan (its own @media print rules show only this block) */}
      {step === PLAN_STEP && plan && home && office && (
        <CommutePlanPrint
          group={printGroup}
          benefits={benefits}
          recommendation={plan}
          homeAddress={homeAddress}
          workAddress={workAddress}
          locationName={officeOptions.find((l) => l.id === locationId)?.name ?? null}
          driveDays={daysPerWeek}
          joinLink={joinLink}
          motivation={motivation}
          locale={locale}
          printTop={printTop?.(planCtx(plan))}
          compareWith={compareWith}
        />
      )}
    </div>
    </NearbyI18nProvider>
  )
}

/** "Tomorrow at 8:12 AM: 41°F, light rain" with an icon for the worst of it. */
function WeatherLine({ weather, leaveBy, locale = 'en' }: { weather: MorningWeather; leaveBy: string | null; locale?: SiteLocale }) {
  const f = weather.flags
  const I = f.includes('severe') ? Warning : f.includes('snow') ? Snowflake : f.includes('rain') ? CloudRain : f.includes('cold') ? ThermometerCold : f.includes('heat') ? ThermometerHot : CloudSun
  return (
    <p className="mt-2 flex items-center gap-2 text-[0.9375rem] leading-snug text-[#191A2E]">
      <I size={20} weight="regular" className="shrink-0 text-[#2D6A4F]" aria-hidden />
      {locale === 'en' ? (
        <span><span className="font-bold">{leaveBy ? `${weather.dayLabel === 'This morning' ? 'Today' : weather.dayLabel.replace(/ morning$/, '')} at ${formatClock(leaveBy)}` : weather.dayLabel}:</span> {summaryFor(weather)}</span>
      ) : (
        <span><span className="font-bold">{weatherDayLabel(weather, leaveBy, locale)}</span> {summaryFor(weather, locale)}</span>
      )}
    </p>
  )
}

/**
 * The bold lead of the weather line in another language. weather.dayLabel is
 * English ("This morning", "Tomorrow morning", "Monday morning"); it says
 * which kind of day, and the weekday comes from weather.date.
 */
function weatherDayLabel(weather: MorningWeather, leaveBy: string | null, locale: SiteLocale): string {
  const t = translator(advisorStrings, locale)
  const kind = weather.dayLabel === 'This morning' ? 'today' : weather.dayLabel === 'Tomorrow morning' ? 'tomorrow' : 'day'
  const weekday = siteDate(locale, `${weather.date}T12:00:00Z`, { weekday: 'long', timeZone: 'UTC' })
  const label = leaveBy
    ? kind === 'today' ? t('flow.wx_today_at', { time: formatClock(leaveBy, locale) })
      : kind === 'tomorrow' ? t('flow.wx_tomorrow_at', { time: formatClock(leaveBy, locale) })
      : t('flow.wx_day_at', { day: weekday, time: formatClock(leaveBy, locale) })
    : kind === 'today' ? t('flow.wx_this_morning') : kind === 'tomorrow' ? t('flow.wx_tomorrow_morning') : t('flow.wx_day_morning', { day: weekday })
  return t('flow.wx_label', { label: label.charAt(0).toLocaleUpperCase(locale) + label.slice(1) })
}
