// Development only (?preview=partner on /data): a made-up signed-in view so
// the portal can be reviewed without sending a real sign-in email. Never
// imported into what production renders (DataPortal checks NODE_ENV first).
import type { PortalWalk } from '@/lib/data-portal/walkmass'

export const PREVIEW_WALKS: PortalWalk[] = [
  {
    id: '00000000-0000-0000-0000-000000000001',
    title: 'Preview: Highland Ave walk audit',
    city: 'Somerville',
    area_label: 'Highland Ave from Davis Square',
    org_name: 'Preview neighbors group',
    facilitator: 'Green Streets Initiative',
    walked_on: '2026-11-14',
    route: [{ lat: 42.3967, lng: -71.1226 }, { lat: 42.3925, lng: -71.1105 }],
    walkers: 9,
    stops: [
      { name: 'Highland Ave at Cedar St', lat: 42.3961, lng: -71.1205, answers: { sidewalk_condition: { yes: 3, no: 6 }, sidewalk_ramps: { yes: 0, no: 9 }, signal_time: { yes: 4, no: 5 } } },
      { name: 'Highland Ave at Lowell St', lat: 42.3942, lng: -71.1149, answers: { street_crosswalks: { yes: 2, no: 7 }, street_lit: { yes: 8, no: 1 } } },
    ],
    spots: [
      { lat: 42.3955, lng: -71.1189, valence: 'problem', category: 'sidewalk', severity: 3, repair: 'sidewalk_broken', photo_url: null, seen_at: '2026-11-14T15:10:00Z' },
      { lat: 42.3948, lng: -71.1166, valence: 'good', category: 'shade', severity: null, repair: null, photo_url: null, seen_at: '2026-11-14T15:22:00Z' },
    ],
    repairs: [
      { source: 'stop', kind: 'curb_ramp', detail: 'missing', place: 'Highland Ave at Cedar St', lat: 42.3961, lng: -71.1205, nos: 9, answered: 9, town: 'Somerville', status: 'fixed', external_url: null },
      { source: 'stop', kind: 'crosswalk_faded', detail: null, place: 'Highland Ave at Lowell St', lat: 42.3942, lng: -71.1149, nos: 7, answered: 9, town: 'Somerville', status: 'sent', external_url: null },
    ],
    fix_first: { crossings: 5, lighting: 2 },
  },
]
