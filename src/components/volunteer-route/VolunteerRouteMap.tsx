'use client'

import { useEffect, useRef, useState } from 'react'
import 'maplibre-gl/dist/maplibre-gl.css'
import { loadMaplibre } from '@/lib/map/loadMaplibre'
import type { ProblemPin } from './formModel'
import { escapeHtml } from '@/lib/html'
import { gsiMapStyle } from '@/lib/maps/drawn/style'

interface Props {
  /** GeoJSON-order [lng, lat] coordinates for the route line */
  routeCoordinates: [number, number][]
  /** Flagged spots to draw (amber by default; per-pin color override). */
  pins?: (ProblemPin & { color?: string })[]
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
  onStopClick,
}: Props) {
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
                fitBoundsOptions: { padding: { top: 48, bottom: 40, left: 40, right: 64 } },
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

      const endpoints: { label: string; popup: string; bg: string; coord: [number, number] }[] = hasRoute ? [
        { label: 'A', popup: 'Start', bg: '#BAF14D', coord: routeCoordinates[0] },
        { label: 'B', popup: endLabel, bg: '#2966E5', coord: routeCoordinates[routeCoordinates.length - 1] },
      ] : []
      for (const p of endpoints) {
        const el = document.createElement('div')
        el.style.cssText =
          `width:26px;height:26px;border-radius:50%;background:${p.bg};border:2px solid #191A2E;display:flex;align-items:center;justify-content:center;font:700 12px system-ui;color:${p.bg === '#2966E5' ? '#fff' : '#191A2E'};box-shadow:0 1px 4px rgba(0,0,0,0.5)`
        el.textContent = p.label
        new maplibregl.Marker({ element: el })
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
    pinMarkersRef.current = (pins ?? []).map((pin) => {
      const el = document.createElement('div')
      if (pin.hazard) {
        // Context only: a small plain dot, never numbered.
        el.style.cssText = `width:14px;height:14px;border-radius:50%;background:${pin.color ?? '#DC2626'};border:2px solid #fff;box-shadow:0 1px 3px rgba(0,0,0,0.45)`
      } else {
        spot += 1
        el.style.cssText =
          `width:24px;height:24px;border-radius:50%;background:${pin.color ?? '#D97706'};border:2px solid #fff;display:flex;align-items:center;justify-content:center;font:700 13px system-ui;color:${pin.color === '#BAF14D' ? '#191A2E' : '#fff'};box-shadow:0 1px 4px rgba(0,0,0,0.5)`
        el.textContent = String(spot)
      }
      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([pin.lng, pin.lat])
      if (pin.note) {
        marker.setPopup(
          new maplibregl.Popup({ offset: 16, closeButton: false }).setHTML(
            `<div style="font-size:14px;color:#191A2E;padding:2px 4px;max-width:200px">${escapeHtml(pin.note)}</div>`,
          ),
        )
      }
      marker.addTo(map)
      return marker
    })
  }, [pins, mapReady])

  // Planned-stop markers: square so they read apart from the round flags.
  useEffect(() => {
    const map = mapRef.current
    const maplibregl = maplibreRef.current
    if (!map || !maplibregl) return
    for (const m of stopMarkersRef.current) m.remove()
    stopMarkersRef.current = (stops ?? []).map((stop, i) => {
      const el = document.createElement('button')
      el.type = 'button'
      el.setAttribute('aria-label', `Stop ${i + 1}: ${stop.name}`)
      el.style.cssText =
        `width:30px;height:30px;border-radius:8px;background:${stop.done ? '#52B788' : '#191A2E'};border:2px solid #fff;display:flex;align-items:center;justify-content:center;font:800 13px system-ui;color:#fff;box-shadow:0 1px 5px rgba(0,0,0,0.55);cursor:pointer;padding:0`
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
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-xl bg-[#EEF0EA]" role="status">
          <span className="rounded-full bg-white px-3.5 py-1.5 text-[14px] font-semibold text-[#374151] shadow-sm">Loading the map…</span>
        </div>
      )}
    </div>
  )
}
