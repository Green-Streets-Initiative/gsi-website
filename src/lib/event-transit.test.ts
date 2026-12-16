// Same cases as the Shift app's lib/event-transit.test.ts. Run with:
//   node --test src/lib/event-transit.test.ts
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { cardTransit, stopTags, streetWalkMinutes, walkMinutes, type LineNames, type NearestTransitStop } from './event-transit.ts'

const stop = (name: string, meters: number, routes: { id: string; name: string }[]): NearestTransitStop => ({ name, meters, routes })

const names: LineNames = {
  green: (b) => (b ? `Green Line ${b}` : 'Green Line'),
  red: 'Red Line',
  orange: 'Orange Line',
  blue: 'Blue Line',
  mattapan: 'Mattapan Line',
  commuterRail: 'Commuter Rail',
}

describe('stopTags', () => {
  it('keeps the station map letters without names', () => {
    const s = stop('Kenmore', 300, [
      { id: 'Green-B', name: 'Green Line B' },
      { id: 'Green-C', name: 'Green Line C' },
    ])
    assert.deepEqual(stopTags(s).map((t) => t.text), ['GL B', 'GL C'])
  })

  it('spells lines out with names, Green Line branches in one tag (Shift gate 2026-12-15)', () => {
    const kenmore = stop('Kenmore', 300, [
      { id: 'Green-B', name: 'Green Line B' },
      { id: 'Green-C', name: 'Green Line C' },
      { id: 'Green-D', name: 'Green Line D' },
      { id: '57', name: '57' },
    ])
    assert.deepEqual(stopTags(kenmore, 3, names).map((t) => t.text), ['Green Line B, C, D', '57'])
    const porter = stop('Porter', 100, [
      { id: 'Red', name: 'Red Line' },
      { id: 'CR-Fitchburg', name: 'Fitchburg' },
    ])
    assert.deepEqual(stopTags(porter, 3, names).map((t) => t.text), ['Red Line', 'Commuter Rail'])
  })
})

describe('walk to the stop', () => {
  it('prints the street estimate (Shift gate 2026-12-15)', () => {
    // 700 m: 0.435 mi x 1.4 + 0.15 = 0.76 street miles at 3 mph, rounded up.
    const t = cardTransit({ lat: 0, lng: 0, rail: stop('Alewife', 700, [{ id: 'Red', name: 'Red Line' }]), bus: null })
    assert.equal(t?.walk, 16)
  })
  it('is never under the straight line', () => {
    assert.equal(streetWalkMinutes(0), 3)
    for (const m of [80, 400, 800, 1200]) assert.ok(streetWalkMinutes(m) >= walkMinutes(m))
  })
})
