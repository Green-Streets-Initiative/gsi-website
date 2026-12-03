/**
 * The organizer's stops as riders see them: route_pins after the start, never
 * a point the route was dragged through (Shift 01927 keeps those out of
 * route_pins; the check here is belt and braces) and not the loop's return to
 * the start. Server-safe: no client imports.
 */

type LL = { lat: number; lng: number }

/** A stop on the route, as riders see it. */
export interface RouteStop { lat: number; lng: number; label: string | null }

function metres(a: LL, b: LL): number {
  const k = Math.PI / 180
  const x = (b.lng - a.lng) * k * Math.cos(((a.lat + b.lat) / 2) * k)
  return Math.hypot(x, (b.lat - a.lat) * k) * 6371000
}

/** The stops a rider sees: route_pins after the start, without drag points or the loop's return to the start. */
export function routeStopsOf(pins: unknown): RouteStop[] {
  if (!Array.isArray(pins) || pins.length < 2) return []
  const ok = pins.filter((p): p is { lat: number; lng: number; label?: unknown; via?: unknown } =>
    !!p && typeof p === 'object' && Number.isFinite((p as LL).lat) && Number.isFinite((p as LL).lng))
  if (ok.length < 2) return []
  const start = ok[0]
  return ok.slice(1)
    .filter((p) => p.via !== true)
    .filter((p, i, all) => !(i === all.length - 1 && metres(p, start) < 60))
    .slice(0, 20)
    .map((p) => ({ lat: p.lat, lng: p.lng, label: typeof p.label === 'string' && p.label.trim() ? p.label.trim().slice(0, 80) : null }))
}
