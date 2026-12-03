'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Route as RouteIcon, Shuffle, Trash2, Undo2, Upload, X } from 'lucide-react'
import AddressAutocomplete from '@/components/AddressAutocomplete'
import { errorText, importRideWithGps, planRoute, scoreRoute, type PlannedRoute } from '@/lib/organizers/api'
import { comfortRatingOf, routeFromPlan } from '@/lib/organizers/route-plan'
import { comfortableShare } from '@/components/commute/calm-route'
import { elevationOf, haversineM, parseGpx, simplify, stopsAlong, toWaypoints } from '@/lib/organizers/route-geo'
import type { LatLng, RouteDraft, RoutePin } from '@/lib/organizers/types'
import RouteMap, { type MapFocus } from './RouteMap'
import RouteChoices, { calmestWay, distinctWays } from './RouteChoices'
import RouteReview, { readRoute } from './RouteReview'
import { Button, Field, Input, Notice, cx } from './ui'
import { track } from '@/lib/organizers/track'
import { MAX_AVOIDS_PER_LEG, avoidKey, avoidStreetsOn, findAvoidingOption, legRides, streetOnly, streetPolylines, type Avoided } from '@/lib/organizers/avoid-street'

type Mode = 'draw' | 'rwgps' | 'gpx'

/** Everything Undo puts back after an avoid, a drag or a moved stop. */
type AvoidSnapshot = { plan: PlannedRoute; planPins: Stop[]; chosen: number[]; avoided: Record<number, Avoided[]>; stops?: Stop[] }

/** A stop on the planner's list; `via` marks a point the route was dragged through (riders never see it). */
type Stop = LatLng & { label?: string; placeId?: string; via?: boolean }

const samePoint = (a: LatLng, b: LatLng) => Math.abs(a.lat - b.lat) < 1e-5 && Math.abs(a.lng - b.lng) < 1e-5

/**
 * "Start to stop 1", "Stop 1 to stop 2", "Stop 3 to the end", "Stop 3 back to the start".
 * Stops are counted without the points the route was dragged through, which read as "the bend".
 */
function legLabel(i: number, legs: number, pins: Stop[]): string {
  const name = (k: number) => {
    if (k === 0) return 'start'
    if (pins[k].via) return 'the bend'
    return `stop ${pins.slice(1, k + 1).filter((p) => !p.via).length}`
  }
  const last = pins[pins.length - 1]
  const loop = i === legs - 1 && !!last && samePoint(last, pins[0])
  const from = name(i)
  return `${from.charAt(0).toUpperCase()}${from.slice(1)} ${loop ? 'back to the start' : i === legs - 1 && !pins[i + 1]?.via ? 'to the end' : `to ${name(i + 1)}`}:`
}

/** Which leg of the route on screen runs nearest a point: the one a drag grabbed. */
function nearestLeg(plan: PlannedRoute, chosen: number[], p: LatLng): number {
  let best = 0
  let bestM = Infinity
  plan.legs.forEach((leg, i) => {
    for (const w of leg.options[chosen[i] ?? 0]?.waypoints ?? []) {
      const m = haversineM(w, p)
      if (m < bestM) { bestM = m; best = i }
    }
  })
  return best
}

const legKey = (a: LatLng, b: LatLng) => `${a.lat.toFixed(6)},${a.lng.toFixed(6)}>${b.lat.toFixed(6)},${b.lng.toFixed(6)}`

/** Calm share of a stretch or route, as a whole percent. */
const calmPct = (segs: Parameters<typeof comfortableShare>[0]) => Math.round(comfortableShare(segs) * 100)

const MODES: { key: Mode; label: string }[] = [
  { key: 'draw', label: 'Plan with stops' },
  { key: 'rwgps', label: 'Ride with GPS link' },
  { key: 'gpx', label: 'GPX file' },
]

export default function RouteSection({ route, onRoute, meetup, pace, activity = 'bike', onMeetAtStart, initialPlan, initialImport }: {
  route: RouteDraft | null
  /** Stops and per-leg choices from the assistant's plan_route, planned on arrival. */
  initialPlan?: { stops: (LatLng & { label?: string })[]; chosen: number[] } | null
  /** A route brought to the assistant: a GPX file's line, or a Ride with GPS link. */
  initialImport?: { kind: 'gpx'; route: { name: string | null; waypoints: LatLng[]; elevation: RouteDraft['elevation'] } } | { kind: 'rwgps'; url: string } | null
  onRoute: (r: RouteDraft | null) => void
  meetup: (LatLng & { label?: string }) | null
  pace: string | null
  /** A walk plans on walking streets and paths and reads in walking words. */
  activity?: 'bike' | 'walk'
  /** Move the meeting point to where an imported route begins. */
  onMeetAtStart?: (p: LatLng) => void
}) {
  const [mode, setMode] = useState<Mode>('draw')
  const [stops, setStops] = useState<Stop[]>([])
  const [stopQuery, setStopQuery] = useState('')
  const [focus, setFocus] = useState<MapFocus>(null)
  const [plan, setPlan] = useState<PlannedRoute | null>(null)
  // The points the plan on screen was built from. Stops can be added, moved or
  // taken out before anyone plans again, so the plan's legs are read against
  // these, never against the list as it is now.
  const [planPins, setPlanPins] = useState<Stop[]>([])
  const [chosen, setChosen] = useState<number[]>([])
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [link, setLink] = useState('')
  const [fitKey, setFitKey] = useState(0)
  const [scoring, setScoring] = useState<'idle' | 'busy' | 'failed'>('idle')
  const fileRef = useRef<HTMLInputElement>(null)
  // The route as it was brought in, kept so a re-planned version can go back to it.
  const original = useRef<RouteDraft | null>(null)
  // Which route change is the latest, so a slow answer (the planner, or the
  // score of an import) never replaces a newer route: re-planning while an
  // import is still being scored used to put the import back on top.
  const routeGen = useRef(0)
  const importShownAt = useRef(-1)
  const boxRef = useRef<HTMLDivElement>(null)

  // "Avoid this street" (the app planner's, behind around_you_v2): each leg
  // keeps the streets it stays off, so the next avoid stays off them too.
  const [avoidOn, setAvoidOn] = useState(false)
  const [avoided, setAvoided] = useState<Record<number, Avoided[]>>({})
  const [avoidBusy, setAvoidBusy] = useState<string | null>(null)
  const [avoidNote, setAvoidNote] = useState<{ text: string; sub?: string; undo?: AvoidSnapshot } | null>(null)
  useEffect(() => {
    let live = true
    void avoidStreetsOn().then((on) => { if (live) setAvoidOn(on) })
    return () => { live = false }
  }, [])

  // A route brought to the assistant, loaded and scored on arrival.
  const tookImport = useRef(false)
  useEffect(() => {
    if (!initialImport || tookImport.current) return
    tookImport.current = true
    if (initialImport.kind === 'gpx') {
      setMode('gpx')
      void takeImported({
        waypoints: initialImport.route.waypoints, pins: [], flags: [], comfortSegments: null, comfortRating: null, comfortSummary: null,
        elevation: initialImport.route.elevation ?? null, source: 'gpx', sourceName: initialImport.route.name ?? 'a GPX file',
      })
    } else {
      setMode('rwgps')
      setLink(initialImport.url)
      void importLink(initialImport.url)
    }
    setTimeout(() => boxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 300)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialImport])

  // The assistant's plan: its stops, re-planned with the options it picked.
  const tookPlan = useRef(false)
  useEffect(() => {
    if (!initialPlan || !meetup || tookPlan.current) return
    tookPlan.current = true
    setMode('draw')
    setStops(initialPlan.stops)
    void findRoutes({ pins: [meetup, ...initialPlan.stops], chosen: initialPlan.chosen })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPlan, meetup])

  // A new meeting point brings the map to it.
  const meetKey = meetup ? `${meetup.lat.toFixed(5)},${meetup.lng.toFixed(5)}` : ''

  // The planner's pins: the meeting point first, then the stops clicked in.
  const pins = useMemo<Stop[]>(() => [...(meetup ? [meetup] : []), ...stops], [meetup, stops])

  // A saved route opens with its stops (and the points it was bent through) back on
  // the list, so a fix is a drag away instead of planning it again from nothing.
  const tookSaved = useRef(false)
  useEffect(() => {
    if (tookSaved.current || !meetup || !route || route.source !== 'saved') return
    tookSaved.current = true
    const saved = route.pins as RoutePin[]
    if (saved.length >= 2 && haversineM(saved[0], meetup) < 60 && stops.length === 0) {
      setStops(saved.slice(1).map((p) => ({ lat: p.lat, lng: p.lng, ...(p.label ? { label: p.label } : {}), ...(p.placeId ? { placeId: p.placeId } : {}), ...(p.via ? { via: true } : {}) })))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route, meetup])

  const reading = useMemo(() => readRoute(route, activity), [route, activity])

  // Bike lanes around the meeting point (Nearby's feed), so organizers can
  // see the lanes they want to use while they plan.
  const [lanes, setLanes] = useState<GeoJSON.FeatureCollection | null>(null)
  const [showLanes, setShowLanes] = useState(true)
  const laneKey = meetup ? `${meetup.lat.toFixed(2)},${meetup.lng.toFixed(2)}` : ''
  useEffect(() => {
    if (!laneKey) return
    let live = true
    const [lat, lng] = laneKey.split(',')
    fetch(`/api/bike-network?lat=${lat}&lng=${lng}&radius=2.5`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { geojson?: GeoJSON.FeatureCollection } | null) => { if (live && d?.geojson) setLanes(d.geojson) })
      .catch(() => {})
    return () => { live = false }
  }, [laneKey])
  // An imported route that begins somewhere else than the meeting point.
  const startGapMi = route && route.waypoints.length && meetup ? haversineM(meetup, route.waypoints[0]) / 1609.344 : 0

  async function findRoutes(over?: { pins: Stop[]; chosen: number[]; stay?: boolean }) {
    const use = over?.pins ?? pins
    if (use.length < 2) return
    const gen = ++routeGen.current
    setBusy(true)
    setErr(null)
    try {
      const p = await planRoute(use, pace, activity)
      if (gen !== routeGen.current) return
      if (!p.legs?.length || p.legs.some((l) => !l.options?.length)) throw new Error("We couldn't find a route between those points. Try moving a stop onto a street.")
      // A way someone picked before (the assistant's plan) stays; otherwise each leg starts on its calmest way.
      const pick = p.legs.map((l, i) => Math.min(over?.chosen[i] ?? calmestWay(l.options), l.options.length - 1))
      setPlan(p)
      setPlanPins(use)
      setChosen(pick)
      setAvoided({})
      setAvoidNote(null)
      setShapeNote(null)
      setFocus(null)
      onRoute(routeFromPlan(p, pick, use))
      setFitKey((k) => k + 1)
      if (over && !over.stay) setTimeout(() => boxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100)
    } catch (e) {
      setErr(errorText(e, "The route planner didn't answer. Try again in a minute."))
    } finally {
      setBusy(false)
    }
  }

  /** The legs of the route on screen that ride this street. */
  const legsOnStreet = (label: string) =>
    plan ? plan.legs.map((l, i) => (legRides(l.options[chosen[i] ?? 0], label) ? i : -1)).filter((i) => i >= 0) : []

  /** A leg already staying off its limit of streets can't take one more. */
  const avoidFull = (label: string) => legsOnStreet(label).some((i) => (avoided[i]?.length ?? 0) >= MAX_AVOIDS_PER_LEG)

  async function avoidStreet(label: string) {
    if (!plan || avoidBusy) return
    const street = streetOnly(label)
    const legIdxs = legsOnStreet(label)
    if (legIdxs.length === 0) return
    if (avoidFull(label)) { setAvoidNote({ text: `You can avoid up to ${MAX_AVOIDS_PER_LEG} streets on this part of the route.` }); return }
    const before: AvoidSnapshot = { plan, planPins, chosen, avoided }
    const shownBefore = plan.legs.reduce((a, l, i) => a + (l.options[chosen[i] ?? 0]?.durationMinutes ?? 0), 0)
    const gen = ++routeGen.current
    setAvoidBusy(avoidKey(label))
    setAvoidNote(null)
    track('organizer_route_avoid_street', { legs: legIdxs.length })
    const answers = await Promise.all(legIdxs.map(async (i) => {
      const opt = plan.legs[i].options[chosen[i] ?? 0]
      const polylines = streetPolylines(opt, label)
      if (polylines.length === 0) return { i, status: 'none' as const }
      // Never past the limit: the button turns off at it, so an earlier
      // street is never quietly dropped to make room.
      const list = [...(avoided[i] ?? []), { key: avoidKey(label), label, polylines }]
      const r = await findAvoidingOption(planPins[i], planPins[i + 1], list, pace)
      return r.status === 'ok' ? { i, status: 'ok' as const, option: r.option, list } : { i, status: r.status }
    }))
    setAvoidBusy(null)
    if (gen !== routeGen.current) return
    if (answers.some((a) => a.status === 'none')) {
      track('organizer_route_avoid_street_none', {})
      setAvoidNote({ text: `No good way around ${street}`, sub: "The ride starts or ends on this street, or there's no safer street nearby. Your route hasn't changed." })
      return
    }
    if (answers.some((a) => a.status === 'failed')) {
      setAvoidNote({ text: `Couldn't find a way around ${street} just now. Try again in a moment.` })
      return
    }
    const next: PlannedRoute = {
      legs: plan.legs.map((leg, i) => {
        const a = answers.find((x) => x.i === i)
        if (!a || a.status !== 'ok') return leg
        const options = [...leg.options]
        options[chosen[i] ?? 0] = a.option
        return { ...leg, options }
      }),
    }
    const nextAvoided = { ...avoided }
    for (const a of answers) if (a.status === 'ok') nextAvoided[a.i] = a.list
    setPlan(next)
    setAvoided(nextAvoided)
    setFocus(null)
    onRoute(routeFromPlan(next, chosen, planPins))
    const after = next.legs.reduce((a, l, i) => a + (l.options[chosen[i] ?? 0]?.durationMinutes ?? 0), 0)
    const delta = Math.round(after - shownBefore)
    setAvoidNote({
      text: `New route that skips ${street}`,
      sub: delta > 0 ? `${delta} min longer` : delta < 0 ? `${-delta} min quicker` : 'About the same time',
      undo: before,
    })
  }

  function undoAvoid(s: AvoidSnapshot) {
    routeGen.current++
    setPlan(s.plan)
    setPlanPins(s.planPins)
    setChosen(s.chosen)
    setAvoided(s.avoided)
    setAvoidNote(null)
    setFocus(null)
    onRoute(routeFromPlan(s.plan, s.chosen, s.planPins))
    track('organizer_route_avoid_undone', {})
  }

  // Drag the line, drag a stop, take a bend out: only the legs whose ends changed
  // are planned again; every other leg keeps its way and the streets it avoids.
  const [shapeBusy, setShapeBusy] = useState(false)
  const [shapeNote, setShapeNote] = useState<{ text: string; undo: AvoidSnapshot } | null>(null)
  const editable = mode === 'draw' && !!plan && route?.source === 'drawn' && !busy && !shapeBusy
  // The line on screen runs through the stops on the list, so a grab on the line
  // can be placed between the right two stops.
  const lined = !!plan && planPins.length === pins.length && plan.legs.length === pins.length - 1 && planPins.every((p, i) => samePoint(p, pins[i]))

  async function replanStops(next: Stop[], text: string) {
    if (!plan || !meetup) return
    const nextPins: Stop[] = [meetup, ...next]
    if (nextPins.length < 2) return
    const before: AvoidSnapshot = { plan, planPins, chosen, avoided, stops }
    const old = new Map<string, { leg: PlannedRoute['legs'][number]; chosen: number; avoided?: Avoided[] }>()
    planPins.slice(1).forEach((to, i) => {
      const leg = plan.legs[i]
      if (leg?.options?.length) old.set(legKey(planPins[i], to), { leg, chosen: Math.min(chosen[i] ?? 0, leg.options.length - 1), avoided: avoided[i] })
    })
    const pairs = nextPins.slice(1).map((to, i) => [nextPins[i], to] as const)
    const gen = ++routeGen.current
    setStops(next)
    setShapeBusy(true)
    setShapeNote(null)
    setAvoidNote(null)
    setErr(null)
    try {
      const legs = await Promise.all(pairs.map(async ([a, b]) => {
        const kept = old.get(legKey(a, b))
        if (kept) return kept
        const p = await planRoute([a, b], pace, activity)
        const leg = p.legs[0]
        if (!leg?.options?.length) throw new Error('no way')
        return { leg, chosen: calmestWay(leg.options), avoided: undefined }
      }))
      if (gen !== routeGen.current) return
      const nextPlan: PlannedRoute = { legs: legs.map((l) => l.leg) }
      const nextChosen = legs.map((l) => l.chosen)
      const nextAvoided: Record<number, Avoided[]> = {}
      legs.forEach((l, i) => { if (l.avoided?.length) nextAvoided[i] = l.avoided })
      setPlan(nextPlan)
      setPlanPins(nextPins)
      setChosen(nextChosen)
      setAvoided(nextAvoided)
      setFocus(null)
      onRoute(routeFromPlan(nextPlan, nextChosen, nextPins))
      setShapeNote({ text, undo: before })
    } catch {
      if (gen !== routeGen.current) return
      setStops(before.stops ?? stops)
      setErr("We couldn't find a street through there. Try dropping it on a street or path.")
    } finally {
      if (gen === routeGen.current) setShapeBusy(false)
    }
  }

  /** The line was grabbed at `from` and let go at `to`: the leg it was on now goes through `to`. */
  function bendLine(from: LatLng, to: LatLng) {
    if (!plan || !editable || !lined) return
    const leg = nearestLeg(plan, chosen, from)
    const next = [...stops]
    next.splice(leg, 0, { lat: to.lat, lng: to.lng, via: true })
    track('organizer_route_bent', { legs: plan.legs.length })
    void replanStops(next, 'The route now goes through the point you dragged it to.')
  }

  /**
   * The line of a saved route (no plan behind it yet) was grabbed: the bend goes
   * in between the stops either side of the grab, and the route is planned again
   * through it, the same as moving a stop (Zachary Yaro edits saved routes).
   */
  function bendSaved(from: LatLng, to: LatLng) {
    if (plan || !meetup || busy || shapeBusy || route?.source !== 'saved' || !route.waypoints.length) return
    const line = route.waypoints
    const at = (p: LatLng) => { let bi = 0; let bm = Infinity; line.forEach((w, i) => { const m = haversineM(w, p); if (m < bm) { bm = m; bi = i } }); return bi }
    const grab = at(from)
    const k = stops.filter((st) => at(st) <= grab).length
    const next = [...stops]
    next.splice(k, 0, { lat: to.lat, lng: to.lng, via: true })
    track('organizer_route_bent', { legs: 0, saved: true })
    editStops(next, 'The route now goes through the point you dragged it to.')
  }

  /** A stop (or a bend) dragged to a new spot; a named stop keeps its name but routes to where it was dropped. */
  function moveStop(i: number, to: LatLng) {
    const st = stops[i]
    if (!st) return
    const moved: Stop = { lat: to.lat, lng: to.lng, ...(st.label ? { label: st.label } : {}), ...(st.via ? { via: true } : {}) }
    const next = stops.map((s, j) => (j === i ? moved : s))
    track('organizer_route_stop_moved', { via: !!st.via })
    editStops(next, st.via ? 'The route now goes through the new spot.' : `${st.label ?? `Stop ${stops.slice(0, i + 1).filter((s) => !s.via).length}`} moved. The route goes to the new spot.`)
  }

  function removeBend(i: number) {
    if (!stops[i]?.via) return
    editStops(stops.filter((_, j) => j !== i), 'That bend is out. The route found its own way again.')
  }

  /** A change to the stops on the map: the route follows it. */
  function editStops(next: Stop[], text: string) {
    if (editable) { void replanStops(next, text); return }
    setStops(next)
    // A saved route opens without a plan behind it: the first change plans it
    // again between the stops on the list, so the line follows the drag.
    if (mode === 'draw' && meetup && !plan && route?.source === 'saved' && !busy && next.length) {
      void findRoutes({ pins: [meetup, ...next], chosen: [], stay: true })
    }
  }

  function undoShape(s: AvoidSnapshot) {
    routeGen.current++
    setPlan(s.plan)
    setPlanPins(s.planPins)
    setChosen(s.chosen)
    setAvoided(s.avoided)
    if (s.stops) setStops(s.stops)
    setShapeNote(null)
    setShapeBusy(false)
    setFocus(null)
    onRoute(routeFromPlan(s.plan, s.chosen, s.planPins))
    track('organizer_route_shape_undone', {})
  }

  function choose(leg: number, opt: number) {
    if (!plan) return
    const next = chosen.map((c, i) => (i === leg ? opt : c))
    routeGen.current++
    setChosen(next)
    setFocus(null)
    onRoute(routeFromPlan(plan, next, planPins))
  }

  /** An imported line gets the planner's comfort score and safety check too. */
  async function takeImported(draft: RouteDraft) {
    track('organizer_route_imported', { source: draft.source, points: draft.waypoints.length })
    original.current = draft
    importShownAt.current = ++routeGen.current
    onRoute(draft)
    setPlan(null)
    setPlanPins([])
    setFitKey((k) => k + 1)
    setScoring('busy')
    try {
      const s = await scoreRoute(draft.waypoints, pace, activity)
      const segs = s.comfort_segments?.length ? s.comfort_segments : null
      const scored: RouteDraft = {
        ...draft,
        flags: s.flags ?? [],
        comfortSegments: segs,
        comfortRating: s.comfort_rating ?? comfortRatingOf(segs),
        comfortSummary: s.comfort_summary ?? null,
        elevation: draft.elevation ?? s.elevation ?? null,
      }
      if (original.current !== draft) return // another import or Remove route since
      original.current = scored
      // Shown only if the import is still the route on screen (it may have been re-planned meanwhile).
      if (importShownAt.current === routeGen.current) onRoute(scored)
      setScoring('idle')
    } catch {
      setScoring('failed')
    }
  }

  async function importLink(url?: string) {
    setBusy(true)
    setErr(null)
    try {
      const r = await importRideWithGps((url ?? link).trim())
      void takeImported({
        waypoints: r.waypoints, pins: [], flags: [], comfortSegments: null, comfortRating: null, comfortSummary: null,
        elevation: r.elevation, source: 'ridewithgps', sourceName: r.name,
      })
    } catch (e) {
      setErr(errorText(e))
    } finally {
      setBusy(false)
    }
  }

  async function importFile(file: File) {
    setErr(null)
    if (file.size > 15 * 1024 * 1024) { setErr('That file is over 15 MB. Export the route without extra data and try again.'); return }
    try {
      const { name, points } = parseGpx(await file.text())
      void takeImported({
        waypoints: toWaypoints(simplify(points, 1500)), pins: [], flags: [], comfortSegments: null, comfortRating: null,
        comfortSummary: null, elevation: elevationOf(points), source: 'gpx', sourceName: name ?? file.name,
      })
    } catch (e) {
      setErr(errorText(e, "That file isn't a GPX route we can read."))
    } finally {
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  /** Turn the imported line into stops along its course and plan comfortable streets between them. */
  function replanImported() {
    if (!route || !meetup) return
    const along = stopsAlong(route.waypoints, meetup)
    if (!along.length) return
    track('organizer_route_replanned', { source: route.source, stops: along.length })
    setMode('draw')
    setStops(along)
    void findRoutes({ pins: [meetup, ...along], chosen: [] })
  }

  /** Back to the route as it was brought in, with its own score. */
  function restoreImported() {
    const o = original.current
    if (!o) return
    importShownAt.current = ++routeGen.current
    setMode(o.source === 'ridewithgps' ? 'rwgps' : 'gpx')
    setStops([])
    setPlan(null)
    setPlanPins([])
    setFocus(null)
    onRoute(o)
    setFitKey((k) => k + 1)
  }

  function clearRoute() {
    routeGen.current++
    setAvoided({})
    setAvoidNote(null)
    setShapeNote(null)
    original.current = null
    setScoring('idle')
    onRoute(null)
    setPlan(null)
    setPlanPins([])
    setStops([])
    setFocus(null)
  }

  const pickOnMap = mode === 'draw' && !!meetup
  const drawnLine = route?.waypoints ?? []
  const bends = stops.filter((s) => s.via).length
  const realStops = stops.map((st, i) => ({ st, i })).filter(({ st }) => !st.via)

  return (
    // Wide (the ride editor's route step on a laptop): the stops and the ways on
    // the left, the map held in view on the right, so picking a way never means
    // scrolling away from the map (Zachary Yaro 2026-12-02). Narrow: stops, map,
    // then the ways, one under the other.
    <div ref={boxRef} className="@container scroll-mt-24">
      <div role="tablist" aria-label="How to add the route" className="mb-4 flex flex-wrap gap-1.5">
        {MODES.map((m) => (
          <button
            key={m.key}
            role="tab"
            type="button"
            aria-selected={mode === m.key}
            onClick={() => { setMode(m.key); setErr(null) }}
            className={cx(
              'min-h-[38px] rounded-full px-3.5 text-[14px] font-semibold',
              mode === m.key ? 'bg-(--ev-accent-fill) text-(--ev-on-accent-fill)' : 'border border-(--ev-line-strong) bg-white text-(--ev-ink-85) hover:bg-(--ev-panel)',
            )}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] @4xl:grid-cols-[minmax(0,380px)_minmax(0,1fr)] @4xl:grid-rows-[auto_1fr] @4xl:gap-x-6">
      <div className="min-w-0 @4xl:col-start-1 @4xl:row-start-1">
      {mode === 'draw' && (
        <div className="mb-3 space-y-3">
          {!meetup ? (
            <Notice tone="info">Set the meeting point above first. The route starts there.</Notice>
          ) : (
            <>
              <p className="text-[14px] leading-snug text-(--ev-ink-80)">
                Add the places you want to pass, in order: {activity === 'walk' ? 'a café, a park, a view' : 'a café, a park, a new bike lane'}. Search by name or click the map.
                The planner keeps to bike lanes, paths and quiet streets between them.
              </p>
              <AddressAutocomplete
                value={stopQuery}
                onChange={setStopQuery}
                onPlaceSelected={(p) => {
                  // The place id goes with it, so the planner routes to the place's own door (organizer plan step 1).
                  setStops((s) => [...s, { lat: p.lat, lng: p.lng, label: p.address.split(',')[0], ...(p.placeId ? { placeId: p.placeId } : {}) }])
                  setStopQuery('')
                }}
                label="Add a stop"
                hideLabel
                includeAreas
                near={pins[pins.length - 1] ?? meetup}
                placeholder="Add a stop: Diesel Cafe, Mystic River path…"
              />
              {realStops.length > 0 && (
                <ol className="flex flex-wrap gap-1.5" aria-label="Stops in order">
                  {realStops.map(({ st, i }, n) => {
                    const home = i === stops.length - 1 && samePoint(st, meetup)
                    return (
                      <li key={i} className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-(--ev-line-strong) bg-white pl-1.5 pr-1 text-[14px] font-semibold text-(--ev-ink)">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#2966E5] text-[13px] text-white">{n + 1}</span>
                        {home ? 'Back to the start' : st.label || `Stop ${n + 1}`}
                        <button type="button" aria-label={`Remove stop ${n + 1}`} onClick={() => setStops((s) => s.filter((_, j) => j !== i))}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-(--ev-ink-75) hover:bg-(--ev-panel)">
                          <X className="h-4 w-4" aria-hidden />
                        </button>
                      </li>
                    )
                  })}
                </ol>
              )}
              {bends > 0 && (
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px] text-(--ev-ink-80)">
                  <span className="inline-block h-3.5 w-3.5 shrink-0 rounded-full border-[3px] border-[#2966E5] bg-white" aria-hidden />
                  <span>You moved the route by dragging it.</span>
                  <button type="button" disabled={shapeBusy || busy}
                    onClick={() => editStops(stops.filter((s) => !s.via), 'Back to the route we planned between your stops.')}
                    className="font-semibold text-(--ev-accent) underline underline-offset-2 disabled:opacity-60">
                    Put it back
                  </button>
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <Button size="sm" onClick={() => setStops((s) => [...s, { lat: meetup.lat, lng: meetup.lng }])} disabled={realStops.length === 0}>
                  Finish back at the start
                </Button>
                <Button size="sm" onClick={() => setStops((s) => s.slice(0, -1))} disabled={stops.length === 0}>
                  <Undo2 className="h-4 w-4" aria-hidden />Undo last stop
                </Button>
                <Button size="sm" variant="primary" onClick={() => void findRoutes()} disabled={pins.length < 2} busy={busy}>
                  <RouteIcon className="h-4 w-4" aria-hidden />{route?.source === 'drawn' ? 'Find the route again' : 'Find the route'}
                </Button>
              </div>
            </>
          )}
        </div>
      )}

      {busy && mode === 'draw' && (
        <p className="mb-3 text-[14px] text-(--ev-ink-80)" role="status">Checking every street between your stops. This takes up to half a minute.</p>
      )}

      {mode === 'rwgps' && (
        <div className="mb-3">
          <Field label="Route link" hint="A public or unlisted route on ridewithgps.com. Private routes: export a GPX file instead." htmlFor="rwgps-link">
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input id="rwgps-link" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://ridewithgps.com/routes/12345678" inputMode="url" />
              <Button variant="primary" onClick={() => void importLink()} busy={busy} disabled={!link.trim()} className="shrink-0">Bring in the route</Button>
            </div>
          </Field>
        </div>
      )}

      {mode === 'gpx' && (
        <div className="mb-3">
          <p className="mb-2 text-[14px] leading-snug text-(--ev-ink-80)">
            From Strava, Komoot, Garmin or any route app: export or download the route as GPX, then add it here.
          </p>
          <input ref={fileRef} type="file" accept=".gpx,application/gpx+xml,application/xml,text/xml" className="sr-only" id="gpx-file"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) void importFile(f) }} />
          <label htmlFor="gpx-file" className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-[10px] border border-(--ev-line-strong) bg-white px-4 text-[15px] font-semibold text-(--ev-ink) hover:bg-(--ev-panel)">
            <Upload className="h-4 w-4" aria-hidden />Choose a GPX file
          </label>
        </div>
      )}

      {err && <div className="mb-3"><Notice tone="off">{err}</Notice></div>}
      </div>

      <div className="min-w-0 @4xl:sticky @4xl:top-[84px] @4xl:col-start-2 @4xl:row-span-2 @4xl:row-start-1 @4xl:self-start">
      {/* The key wraps under the label on a phone instead of squeezing it. */}
      <label className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px] font-semibold text-(--ev-ink-85)">
        <span className="flex items-center gap-2">
          <input type="checkbox" checked={showLanes} onChange={(e) => setShowLanes(e.target.checked)} className="h-4 w-4 accent-(--ev-accent-fill)" />
          {activity === 'walk' ? 'Show paths and bike lanes' : 'Show bike lanes and paths'}
        </span>
        <span className="flex items-center gap-1 whitespace-nowrap font-normal text-(--ev-ink-75)" aria-hidden>
          <span className="ml-1 inline-block h-1 w-4 rounded bg-[#2E8B57] opacity-70" /> path
          <span className="ml-1 inline-block h-1 w-4 rounded bg-[#0E9F8E] opacity-70" /> protected
          <span className="ml-1 inline-block h-0 w-4 border-t-2 border-dashed border-[#2966E5] opacity-70" /> painted
        </span>
      </label>
      <div className="relative">
        <RouteMap
          line={drawnLine}
          lanes={showLanes ? lanes : null}
          pieces={reading?.mapPieces}
          spots={reading?.mapSpots}
          focus={focus}
          onPieceClick={(index) => setFocus({ kind: 'piece', index })}
          onSpotClick={(n) => setFocus({ kind: 'spot', n })}
          stops={mode === 'draw' ? stops : []}
          onStopMove={mode === 'draw' && meetup && !busy && !shapeBusy ? moveStop : undefined}
          onViaRemove={mode === 'draw' && !busy && !shapeBusy ? removeBend : undefined}
          onLineDrag={editable && lined ? bendLine : mode === 'draw' && !plan && route?.source === 'saved' && meetup && !busy && !shapeBusy ? bendSaved : undefined}
          meetup={meetup}
          pick={pickOnMap}
          onPick={(p) => setStops((s) => [...s, p])}
          fitKey={`${fitKey}|${meetKey}|${realStops.length}|${route?.source === 'saved' ? route.waypoints.length : ''}`}
          className="h-[380px] w-full overflow-hidden rounded-xl border border-(--ev-line-mid) @4xl:h-[min(620px,calc(100vh-200px))]"
          label={pickOnMap ? 'Route map. Click to add a stop. Drag the line to change the route.' : 'Route map'}
        />
        {shapeBusy && (
          <p role="status" className="absolute inset-x-3 top-3 rounded-lg bg-white/95 px-3 py-2 text-[14px] font-semibold text-(--ev-ink) shadow">
            Finding a way through there…
          </p>
        )}
      </div>
      {editable && !shapeNote && (
        <p className="mt-2 text-[14px] text-(--ev-ink-75)">Not the way you&rsquo;d go? Drag the line to the street it should take, or drag a stop to move it.</p>
      )}
      {shapeNote && (
        <div className="mt-2 flex flex-wrap items-center gap-2 text-[14px] text-(--ev-ink-85)" role="status">
          <span>{shapeNote.text}</span>
          <Button size="sm" onClick={() => undoShape(shapeNote.undo)}><Undo2 className="h-4 w-4" aria-hidden />Undo</Button>
        </div>
      )}
      </div>

      <div className="min-w-0 @4xl:col-start-1 @4xl:row-start-2">
      {plan && plan.legs.some((l) => distinctWays(l.options, 0).length > 1) && (
        <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-4 @4xl:mt-1">
          {plan.legs.map((leg, i) => (
            <RouteChoices key={i} label={plan.legs.length > 1 ? legLabel(i, plan.legs.length, pins) : null}
              options={leg.options} chosen={chosen[i] ?? 0} onChoose={(j) => choose(i, j)} pace={pace} activity={activity} />
          ))}
        </div>
      )}

      {route && route.waypoints.length >= 2 && (
        <div className="mt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[14px] text-(--ev-ink-75)">
              {route.source === 'ridewithgps' && <>From Ride with GPS{route.sourceName ? `: ${route.sourceName}` : ''}</>}
              {route.source === 'gpx' && <>From {route.sourceName ?? 'a GPX file'}</>}
            </p>
            <Button size="sm" variant="ghost" onClick={clearRoute}><Trash2 className="h-4 w-4" aria-hidden />Remove route</Button>
          </div>
          {(route.source === 'gpx' || route.source === 'ridewithgps') && meetup && (
            <div className="mt-3 rounded-[12px] border border-(--ev-line-strong) bg-(--ev-panel) px-4 py-3">
              <p className="text-[15px] font-semibold text-(--ev-ink)">Want to change part of this route?</p>
              <p className="mt-1 text-[14px] leading-snug text-(--ev-ink-80)">
                Shift turns it into stops along the same course and finds bike lanes, paths and quiet streets between them. Then you can move,
                add or remove any stop.
              </p>
              <div className="mt-2">
                <Button size="sm" variant="primary" onClick={replanImported} busy={busy}>
                  <Shuffle className="h-4 w-4" aria-hidden />Re-plan it on bike lanes and paths
                </Button>
              </div>
            </div>
          )}
          {route.source === 'drawn' && original.current && (
            <div className="mt-2 flex flex-wrap items-center gap-2 text-[14px] text-(--ev-ink-85)">
              <span>
                Re-planned from {original.current.sourceName ?? 'the route you brought in'}
                {route.comfortSegments?.length && original.current.comfortSegments?.length
                  ? `: ${calmPct(route.comfortSegments)}% bike-friendly, was ${calmPct(original.current.comfortSegments)}%.` : '.'}
              </span>
              <Button size="sm" onClick={restoreImported}>Go back to my original route</Button>
            </div>
          )}
          {startGapMi > 0.3 && (
            <div className="mt-2 flex flex-wrap items-center gap-2 text-[14px] text-(--ev-ink-85)">
              <span>This route starts {startGapMi < 10 ? startGapMi.toFixed(1) : Math.round(startGapMi)} miles from your meeting point.</span>
              {onMeetAtStart && <Button size="sm" onClick={() => onMeetAtStart(route.waypoints[0])}>Meet where the route starts</Button>}
            </div>
          )}
          {scoring === 'busy' && route.source !== 'drawn' && <p className="mt-2 text-[14px] text-(--ev-ink-75)" role="status">Checking the streets on this route…</p>}
          {scoring === 'failed' && route.source !== 'drawn' && (
            <p className="mt-2 text-[14px] text-(--ev-ink-75)">We couldn&rsquo;t score this route&rsquo;s streets just now. You can save it as it is.</p>
          )}
        </div>
      )}
      </div>
      </div>

      {/* The street-by-street review spans the full width under both columns. */}
      {route && route.waypoints.length >= 2 && reading && (
        <RouteReview
          route={route}
          reading={reading}
          pace={pace}
          activity={activity}
          focus={focus}
          onFocus={setFocus}
          avoid={avoidOn && activity === 'bike' && route.source === 'drawn' && plan ? {
            busyKey: avoidBusy,
            full: avoidFull,
            onAvoid: (label) => void avoidStreet(label),
            note: avoidNote ? { text: avoidNote.text, sub: avoidNote.sub, onUndo: avoidNote.undo ? () => undoAvoid(avoidNote.undo!) : undefined } : null,
            avoiding: [...new Set(Object.values(avoided).flat().map((a) => streetOnly(a.label)))],
          } : undefined}
        />
      )}
    </div>
  )
}
