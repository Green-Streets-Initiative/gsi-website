'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { preconnect } from 'react-dom'
import 'maplibre-gl/dist/maplibre-gl.css'
import { loadMaplibre } from '@/lib/map/loadMaplibre'
import type { ProblemPin } from './formModel'
import { escapeHtml } from '@/lib/html'
import { gsiMapStyle } from '@/lib/maps/drawn/style'

interface Props {
  /** GeoJSON-order [lng, lat] coordinates for the route line */
  routeCoordinates: [number, number][]
  /** Flagged spots to draw (amber by default; per-pin color override). */
  pins?: (ProblemPin & { color?: string; unnumbered?: boolean })[]
  /** When set, tapping the map reports a location (pin-placing mode). */
  onMapClick?: (lat: number, lng: number) => void
  /** Optional center override, e.g. the walker's current position. */
  center?: { lat: number; lng: number } | null
  heightClass?: string
  /** Popup label for the route's end marker (default 'End'). */
  endLabel?: string
  /** Planned stops along the route: numbered navy squares, green once done. */
  stops?: { lat: number; lng: number; name: string; done?: boolean }[]
  onStopClick?: (index: number) => void
  /** The walker's live position: a blue you-are-here dot. */
  me?: { lat: number; lng: number } | null
  /** Plain dots instead of numbered spot pins, so spots never read as the
   *  numbered stops (walk audits, gate review 10). Default numbered. */
  plainSpots?: boolean
}

// The volunteer's map of the route they're walking. Same presentation
// grammar as RoamMap: casing + crisp brand-blue line, A/B endpoint pins.
// Optionally interactive for flagging problem spots.
export default function VolunteerRouteMap({
  routeCoordinates,
  pins,
  onMapClick,
  center,
  heightClass = 'h-56',
  endLabel = 'End',
  stops,
  plainSpots = false,
  onStopClick,
  me,
}: Props) {
  const meMarkerRef = useRef<maplibregl.Marker | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const maplibreRef = useRef<typeof import('maplibre-gl') | null>(null)
  const pinMarkersRef = useRef<maplibregl.Marker[]>([])
  const [mapReady, setMapReady] = useState(false)
  // The street tiles have drawn (not just the map object): hides the loading card.
  const [tilesReady, setTilesReady] = useState(false)
  const onMapClickRef = useRef(onMapClick)
  onMapClickRef.current = onMapClick
  const stopMarkersRef = useRef<maplibregl.Marker[]>([])
  const onStopClickRef = useRef(onStopClick)
  onStopClickRef.current = onStopClick

  const hasRoute = routeCoordinates.length >= 2
  // Start the tile and map-library downloads as early as possible.
  preconnect('https://tiles.openfreemap.org', { crossOrigin: 'anonymous' })
  useEffect(() => { void loadMaplibre() }, [])

  // A still drawing of the route and stops, shown at once while tiles load
  // (gate review 8: the map took 10 to 20 seconds on a phone signal).
  const sketch = useMemo(() => {
    if (!hasRoute) return null
    const lat0 = routeCoordinates[0][1] * (Math.PI / 180)
    const pts = routeCoordinates.map(([lng, lat]) => [lng * Math.cos(lat0), -lat] as [number, number])
    const stopPts = (stops ?? []).map((st) => [st.lng * Math.cos(lat0), -st.lat] as [number, number])
    const all = [...pts, ...stopPts]
    const xs = all.map((p) => p[0]); const ys = all.map((p) => p[1])
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys)
    const span = Math.max(maxX - minX, maxY - minY) || 1
    const W = 100 * ((maxX - minX) / span || 0.2), H = 100 * ((maxY - minY) / span || 0.2)
    const f = (p: [number, number]) => [((p[0] - minX) / span) * 100, ((p[1] - minY) / span) * 100] as [number, number]
    return {
      viewBox: `-12 -12 ${W + 24} ${H + 24}`,
      line: pts.map(f).map((p) => p.map((v) => v.toFixed(2)).join(',')).join(' '),
      start: f(pts[0]),
      end: f(pts[pts.length - 1]),
      stops: stopPts.map(f),
    }
  }, [hasRoute, routeCoordinates, stops])

  useEffect(() => {
    if (!containerRef.current || (!hasRoute && !center)) return
    let cancelled = false

    async function init() {
      const maplibregl = await loadMaplibre()
      if (cancelled || !containerRef.current) return
      maplibreRef.current = maplibregl

      const map = new maplibregl.Map({
        container: containerRef.current,
        style: gsiMapStyle(),
        attributionControl: false,
        cooperativeGestures: !onMapClick,
        ...(hasRoute
          ? (() => {
              let minLng = routeCoordinates[0][0], maxLng = routeCoordinates[0][0]
              let minLat = routeCoordinates[0][1], maxLat = routeCoordinates[0][1]
              for (const [lng, lat] of routeCoordinates) {
                if (lng < minLng) minLng = lng
                if (lng > maxLng) maxLng = lng
                if (lat < minLat) minLat = lat
                if (lat > maxLat) maxLat = lat
              }
              return {
                bounds: [[minLng, minLat], [maxLng, maxLat]] as [[number, number], [number, number]],
                fitBoundsOptions: { padding: { top: 48, bottom: 40, left: 90, right: 120 } },
              }
            })()
          : { center: [center!.lng, center!.lat] as [number, number], zoom: 16 }),
      })
      map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right')
      map.once('idle', () => {
        if (cancelled) return
        setTilesReady(true)
        // The compact credit starts open on load and covers the route on a
        // short map; start it folded (the (i) button opens it).
        containerRef.current?.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show')
      })
      map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right')
      mapRef.current = map
      requestAnimationFrame(() => map.resize())
      // The walk map stays mounted while hidden; redraw when it shows again.
      if (typeof ResizeObserver !== 'undefined' && containerRef.current) {
        const ro = new ResizeObserver(() => { if (!cancelled) map.resize() })
        ro.observe(containerRef.current)
        map.once('remove', () => ro.disconnect())
      }

      map.on('load', () => {
        if (!hasRoute) return
        map.addSource('walk-route', {
          type: 'geojson',
          data: {
            type: 'Feature',
            properties: {},
            geometry: { type: 'LineString', coordinates: routeCoordinates },
          },
        })
        map.addLayer({
          id: 'walk-route-casing',
          type: 'line',
          source: 'walk-route',
          layout: { 'line-join': 'round', 'line-cap': 'round' },
          paint: { 'line-color': '#2966E5', 'line-width': 8, 'line-opacity': 0.2 },
        })
        map.addLayer({
          id: 'walk-route-line',
          type: 'line',
          source: 'walk-route',
          layout: { 'line-join': 'round', 'line-cap': 'round' },
          paint: { 'line-color': '#2966E5', 'line-width': 3 },
        })
      })

      map.on('click', (e) => {
        onMapClickRef.current?.(e.lngLat.lat, e.lngLat.lng)
      })

      const last = routeCoordinates.length - 1
      const endpoints: { label: string; popup: string; bg: string; coord: [number, number]; toward: [number, number] }[] = hasRoute ? [
        { label: 'Start', popup: 'Start', bg: '#BAF14D', coord: routeCoordinates[0], toward: routeCoordinates[Math.min(last, 3)] },
        { label: 'End', popup: endLabel, bg: '#2966E5', coord: routeCoordinates[last], toward: routeCoordinates[Math.max(0, last - 3)] },
      ] : []
      const near = (c: [number, number]) => (stops ?? []).some(
        (st) => Math.hypot((st.lng - c[0]) * 82000, (st.lat - c[1]) * 111000) < 60,
      )
      for (const p of endpoints) {
        // With stops on the map, a stop near the start or end would cover the
        // pill (the first stop is often a few doors from the start): set the
        // pill beside the route's end, on the side away from the route, so
        // neither covers the other (gate review 11 must-fix 1).
        const lifted = near(p.coord)
        const routeGoesRight = p.toward[0] >= p.coord[0]
        const side = routeGoesRight
          ? { anchor: 'right' as const, offset: [-20, 0] as [number, number] }
          : { anchor: 'left' as const, offset: [20, 0] as [number, number] }
        const el = document.createElement('div')
        el.style.cssText =
          `height:24px;padding:0 8px;border-radius:12px;background:${p.bg};border:2px solid #191A2E;display:flex;align-items:center;justify-content:center;font:700 13px system-ui;color:${p.bg === '#2966E5' ? '#fff' : '#191A2E'};box-shadow:0 1px 4px rgba(0,0,0,0.5)`
        el.textContent = p.label
        el.setAttribute('aria-label', p.popup === p.label ? p.label : `${p.label}: ${p.popup}`)
        new maplibregl.Marker({ element: el, ...((lifted || (stops ?? []).length > 0) ? side : {}) })
          .setLngLat(p.coord)
          .setPopup(
            new maplibregl.Popup({ offset: 18, closeButton: false }).setHTML(
              `<div style="font-size:13px;font-weight:600;color:#191A2E;padding:2px 4px">${escapeHtml(p.popup)}</div>`,
            ),
          )
          .addTo(map)
      }

      if (center && hasRoute) {
        map.jumpTo({ center: [center.lng, center.lat], zoom: 16 })
      }
      setMapReady(true)
    }

    init()
    return () => {
      cancelled = true
      mapRef.current?.remove()
      mapRef.current = null
    }
    // Route is static per page load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Problem-pin markers — rebuilt whenever the pin list changes.
  useEffect(() => {
    const map = mapRef.current
    const maplibregl = maplibreRef.current
    if (!map || !maplibregl) return
    for (const m of pinMarkersRef.current) m.remove()
    let spot = 0
    // Pins on the same spot fan out so each one can be seen and tapped.
    const seen = new Map<string, number>()
    pinMarkersRef.current = (pins ?? []).map((pin) => {
      const key = `${pin.lat.toFixed(5)},${pin.lng.toFixed(5)}`
      const nth = seen.get(key) ?? 0
      seen.set(key, nth + 1)
      const fan: [number, number] = nth === 0 ? [0, 0] : [Math.round(Math.cos(nth * 2.4) * (12 + nth * 4)), Math.round(Math.sin(nth * 2.4) * (12 + nth * 4))]
      const el = document.createElement('div')
      if (pin.hazard) {
        // Context only: a small plain dot, never numbered.
        el.style.cssText = `width:14px;height:14px;border-radius:50%;background:${pin.color ?? '#DC2626'};border:2px solid #fff;box-shadow:0 1px 3px rgba(0,0,0,0.45)`
        el.setAttribute('aria-label', pin.note ? `Context: ${pin.note}` : 'Context marker')
      } else if (pin.unnumbered) {
        // The spot being placed right now: a plain pin, not a numbered one.
        el.style.cssText = `width:22px;height:22px;border-radius:50%;background:${pin.color ?? '#B45309'};border:3px solid #fff;box-shadow:0 0 0 2px ${pin.color ?? '#B45309'},0 1px 4px rgba(0,0,0,0.5)`
        el.setAttribute('aria-label', 'This spot')
      } else if (plainSpots) {
        const light = pin.color === '#BAF14D'
        el.style.cssText = `width:18px;height:18px;border-radius:50%;background:${pin.color ?? '#B45309'};border:2px solid ${light ? '#3D5407' : '#fff'};box-shadow:0 1px 4px rgba(0,0,0,0.5)`
        el.setAttribute('aria-label', pin.note ? `Spot: ${pin.note}` : 'Spot')
      } else {
        spot += 1
        const light = pin.color === '#BAF14D'
        el.style.cssText =
          `width:24px;height:24px;border-radius:50%;background:${pin.color ?? '#B45309'};border:2px solid ${light ? '#3D5407' : '#fff'};display:flex;align-items:center;justify-content:center;font:700 13px system-ui;color:${light ? '#191A2E' : '#fff'};box-shadow:0 1px 4px rgba(0,0,0,0.5)`
        el.textContent = String(spot)
        el.setAttribute('aria-label', pin.note ? `Spot ${spot}: ${pin.note}` : `Spot ${spot}`)
      }
      const marker = new maplibregl.Marker({ element: el, offset: fan })
        .setLngLat([pin.lng, pin.lat])
      if (pin.note) {
        marker.setPopup(
          new maplibregl.Popup({ offset: 16, closeButton: false }).setHTML(
            `<div style="font-size:14px;color:#191A2E;padding:2px 4px;max-width:200px">${escapeHtml(pin.note)}</div>`,
          ),
        )
      }
      marker.addTo(map)
      // Context dots stay off the tab order: the spots are listed as text.
      if (pin.hazard) el.tabIndex = -1
      return marker
    })
  }, [pins, mapReady, plainSpots])

  // You-are-here dot.
  useEffect(() => {
    const map = mapRef.current
    const maplibregl = maplibreRef.current
    if (!map || !maplibregl) return
    if (!me) { meMarkerRef.current?.remove(); meMarkerRef.current = null; return }
    if (!meMarkerRef.current) {
      const el = document.createElement('div')
      el.style.cssText = 'width:16px;height:16px;border-radius:50%;background:#2966E5;border:3px solid #fff;box-shadow:0 0 0 6px rgba(41,102,229,0.25),0 1px 3px rgba(0,0,0,0.4)'
      el.setAttribute('aria-label', 'You are here')
      meMarkerRef.current = new maplibregl.Marker({ element: el }).setLngLat([me.lng, me.lat]).addTo(map)
    } else {
      meMarkerRef.current.setLngLat([me.lng, me.lat])
    }
  }, [me, mapReady])

  // Planned-stop markers: square so they read apart from the round flags.
  useEffect(() => {
    const map = mapRef.current
    const maplibregl = maplibreRef.current
    if (!map || !maplibregl) return
    for (const m of stopMarkersRef.current) m.remove()
    stopMarkersRef.current = (stops ?? []).map((stop, i) => {
      const el = document.createElement('button')
      el.type = 'button'
      el.setAttribute('aria-label', `Stop ${i + 1}: ${stop.name}${stop.done ? ', done' : ''}`)
      el.style.cssText =
        `width:30px;height:30px;border-radius:8px;background:${stop.done ? '#2C7A52' : '#191A2E'};border:2px solid #fff;display:flex;align-items:center;justify-content:center;font:800 13px system-ui;color:#fff;box-shadow:0 1px 5px rgba(0,0,0,0.55);cursor:pointer;padding:0`
      el.textContent = String(i + 1)
      const marker = new maplibregl.Marker({ element: el }).setLngLat([stop.lng, stop.lat])
      if (onStopClickRef.current) {
        el.addEventListener('click', (e) => {
          e.stopPropagation()
          onStopClickRef.current?.(i)
        })
      } else {
        marker.setPopup(
          new maplibregl.Popup({ offset: 18, closeButton: false }).setHTML(
            `<div style="font-size:13px;font-weight:600;color:#191A2E;padding:2px 4px">Stop ${i + 1}: ${escapeHtml(stop.name)}</div>`,
          ),
        )
      }
      marker.addTo(map)
      return marker
    })
  }, [stops, mapReady])

  if (!hasRoute && !center) return null
  return (
    <div className={`relative ${heightClass} w-full`}>
      <div ref={containerRef} className="h-full w-full overflow-hidden rounded-xl" />
      {!tilesReady && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden rounded-xl bg-[#EEF0EA]" role="status">
          {sketch && (
            <svg viewBox={sketch.viewBox} preserveAspectRatio="xMidYMid meet" className="absolute inset-0 h-full w-full p-4" aria-hidden="true">
              <polyline points={sketch.line} fill="none" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
              <polyline points={sketch.line} fill="none" stroke="#2966E5" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
              {sketch.stops.map(([x, y], i) => (
                <g key={i}>
                  <rect x={x - 4} y={y - 4} width={8} height={8} rx={1.5} fill="#191A2E" />
                  <text x={x} y={y + 2.2} textAnchor="middle" fontSize={6} fontWeight={800} fill="#FFFFFF">{i + 1}</text>
                </g>
              ))}
              <circle cx={sketch.start[0]} cy={sketch.start[1]} r={2.6} fill="#2C7A52" stroke="#FFFFFF" strokeWidth={1} />
              <circle cx={sketch.end[0]} cy={sketch.end[1]} r={2.6} fill="#191A2E" stroke="#FFFFFF" strokeWidth={1} />
            </svg>
          )}
          <span className="relative mt-auto mb-3 rounded-full bg-white px-3.5 py-1.5 text-[14px] font-semibold text-[#374151] shadow-sm">Loading the street map…</span>
        </div>
      )}
    </div>
  )
}
