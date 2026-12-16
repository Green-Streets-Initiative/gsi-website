import { NextRequest } from 'next/server'
import { autocompletePlaces, searchPlaces, validNear } from '@/lib/server/places'

/** "Hancock St and Elm St", "Hancock & Elm", "Hancock at Elm", "Hancock/Elm". */
const CORNER = /\S\s*(?:&|\/|\band\b|\bat\b)\s*\S/i
/** "Hancock St Quincy": a street name with no house number. */
const BARE_STREET = /^[^\d&]*\b(?:st|street|ave|avenue|rd|road|blvd|boulevard|way|pl|place|dr|drive|ln|lane|ct|court|pkwy|parkway|sq|square|ter|terrace|hwy|highway|row|pike)\b/i

/**
 * Address box suggestions. `near` ({ lat, lng }) is where the map is, so a
 * search on a map of Worcester finds Worcester's Main Street first; without
 * it, Greater Boston (src/lib/server/places.ts, the one search path).
 *
 * A typed street corner: autocomplete answers nothing or nearby shops for
 * "Hancock St and Elm St, Quincy" (gate 12-16, /shift/commute), so a text
 * search finds the corner itself and it leads the list. A street name with
 * no number ("Hancock St Quincy") listed shops on that street; the street
 * itself now leads (gate 12-16 r3).
 */
export async function POST(req: NextRequest) {
  const { input, types, near } = (await req.json().catch(() => ({}))) as { input?: string; types?: string[]; near?: unknown }

  if (!input || input.trim().length < 3) {
    return Response.json({ predictions: [] })
  }

  const bias = validNear(near)
  const corner = CORNER.test(input) && input.trim().length >= 8
  const bareStreet = !corner && !types && BARE_STREET.test(input.trim())
  const [predictions, cornerHit, streets] = await Promise.all([
    autocompletePlaces(input, {
      types: Array.isArray(types) ? types.filter((t) => typeof t === 'string').slice(0, 5) : undefined,
      near: bias,
    }),
    corner
      ? searchPlaces(input.replace(/\band\b|\bat\b|\//gi, '&'), { near: bias, max: 1 }).catch(() => [])
      : Promise.resolve([]),
    bareStreet ? autocompletePlaces(input, { types: ['route'], near: bias }) : Promise.resolve([]),
  ])
  if (predictions === null && cornerHit.length === 0) return Response.json({ predictions: [] }, { status: 502 })

  const hit = cornerHit[0]
  const lead = hit?.placeId && hit.address && /&/.test(hit.address)
    ? [{ placeId: hit.placeId, text: hit.address }]
    : (streets ?? []).slice(0, 1)
  const rest = (predictions ?? []).filter((p) => !lead.some((l) => l.placeId === p.placeId))
  return Response.json({ predictions: [...lead, ...rest].slice(0, 5) })
}
