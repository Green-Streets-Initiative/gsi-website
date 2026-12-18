/*
 * The towns of the December 2026 Meta ads (JP added 12-18, by bike). Numbers: the live commute
 * tool (/api/commute/recommend) on 2026-12-15 for Wed 12-16, arriving 9 AM,
 * from a named street near each station (see the Shift repo's copy-r8.md), parking at the median
 * weekday garage price booked for that day (SpotHero and posted rates, seen
 * 12-15): Downtown Crossing $34 (15 garages), Back Bay $40 (11 garages).
 */
export type TownKey = 'quincy' | 'malden' | 'davis' | 'jp' | 'any'

export interface Town {
  headline: string
  line: string
  color: string
  tMin: number
  driveMin: number
  driveMax: number
  parking: number
  basis: string
  photo: string
  photoH: number
  objectPosition: string
  alt: string
  station: string
  /** Where the example gets off, for the trip strip. */
  getOff: string
  credit: string
  creditUrl: string
  /** Where the parking price comes from, for the result line. */
  garageArea: string
  /** The sum the ad shows: gas both ways, the car total, the daily saving. */
  gas: string
  car: string
  save: number
  /** A colour fix for the photo (Quincy's pink cast, gate 12-16). */
  photoFilter?: string
  /** The example's walk to the station, in minutes. */
  walk: number
  /** Where the example's garage price holds: work within 1.2 km of here. */
  dest: { lat: number; lng: number }
  /** The page with no town: no example numbers. */
  generic?: boolean
  /** Shift's answer is the bike, not the train (Keith 12-18: Shift isn't only transit). */
  bike?: { upkeep: string; miles: number; via: string }
}

export const TOWNS: Record<Exclude<TownKey, 'any'>, Town> = {
  quincy: {
    headline: 'From Quincy, the Red Line is $34 a day cheaper',
    line: 'Red Line',
    color: '#DA291C',
    tMin: 35,
    driveMin: 40,
    driveMax: 58,
    parking: 34,
    garageArea: 'downtown Boston',
    gas: '4.38',
    car: '38.38',
    save: 34,
    walk: 12,
    dest: { lat: 42.3555, lng: -71.0605 },
    photoFilter: 'saturate(.45)',
    basis: 'Our estimate for a weekday 9 AM arrival at Downtown Crossing, from a 12-minute walk to Quincy Center station: parking $34 (a typical downtown garage), a $90 monthly pass and gas both ways.',
    photo: '/images/shift-commute/quincy-platform.jpg',
    photoH: 900,
    objectPosition: '30% 55%',
    alt: 'A Red Line train pulling into Quincy Center, people waiting on the platform benches',
    station: 'Quincy Center station',
    getOff: 'Downtown Crossing',
    credit: 'Photo: IliketrainsR211T / Wikimedia Commons, CC BY 4.0, cropped',
    creditUrl: 'https://commons.wikimedia.org/wiki/File:Quincy_Center_MBTA_Red_Line_Platform,_June_2025.jpg',
  },
  malden: {
    headline: 'From Malden, the Orange Line is $39 a day cheaper',
    line: 'Orange Line',
    color: '#ED8B00',
    tMin: 33,
    driveMin: 43,
    driveMax: 63,
    parking: 40,
    garageArea: 'Back Bay',
    gas: '3.48',
    car: '43.48',
    save: 39,
    walk: 8,
    dest: { lat: 42.3503, lng: -71.0790 },
    basis: 'Our estimate for a weekday 9 AM arrival in Back Bay, from an 8-minute walk to Malden Center station: parking $40 (a typical Back Bay garage), a $90 monthly pass and gas both ways.',
    photo: '/images/shift-commute/malden-southbound.jpg',
    photoH: 1066,
    objectPosition: '55% 50%',
    alt: 'An Orange Line train heading toward Boston at the Malden Center platform, a rider waiting',
    station: 'Malden Center station',
    getOff: 'Back Bay',
    credit: 'Photo: Pi.1415926535 / Wikimedia Commons, CC BY-SA 4.0, cropped',
    creditUrl: 'https://commons.wikimedia.org/wiki/File:Southbound_Orange_Line_train_at_Malden_Center_station_(2),_October_2026.jpg',
  },
  davis: {
    headline: 'From Davis, the Red Line is $33 a day cheaper',
    line: 'Red Line',
    color: '#DA291C',
    tMin: 31,
    driveMin: 36,
    driveMax: 52,
    parking: 34,
    garageArea: 'downtown Boston',
    gas: '2.96',
    car: '36.96',
    save: 33,
    walk: 11,
    dest: { lat: 42.3555, lng: -71.0605 },
    basis: 'Our estimate for a weekday 9 AM arrival at Downtown Crossing, from an 11-minute walk to Davis station: parking $34 (a typical downtown garage), a $90 monthly pass and gas both ways.',
    photo: '/images/shift-commute/davis.jpg',
    photoH: 899,
    objectPosition: '50% 62%',
    alt: 'A Red Line train pulling into Davis station, people waiting on the platform',
    station: 'Davis station',
    getOff: 'Downtown Crossing',
    credit: 'Photo: IliketrainsR211T / Wikimedia Commons, CC BY 4.0, cropped',
    creditUrl: 'https://commons.wikimedia.org/wiki/File:Davis_MBTA_Red_Line_Station,_November_2025.jpg',
  },
  jp: {
    headline: 'From JP, biking to Back Bay is $41 a day cheaper',
    line: 'Bike',
    color: '#2D6A4F',
    tMin: 28,
    driveMin: 29,
    driveMax: 42,
    parking: 40,
    garageArea: 'Back Bay',
    gas: '2.36',
    car: '42.36',
    save: 41,
    walk: 0,
    dest: { lat: 42.3503, lng: -71.0790 },
    bike: { upkeep: '0.92', miles: 4.6, via: 'Jamaica Pond and Riverway paths, then the Comm Ave bike lane' },
    basis: 'Our estimate for a weekday 9 AM arrival in Back Bay, from a home near Centre Street in Jamaica Plain: 4.6 miles by bike at a moderate pace, parking $40 (a typical Back Bay garage), gas both ways, and about 92 cents a day for tires and tune-ups.',
    photo: '/images/shift-commute/jp-pond.jpg',
    photoH: 933,
    objectPosition: '55% 60%',
    alt: 'People on bikes on the path by the Jamaica Pond boathouse',
    station: 'The Jamaica Pond path',
    getOff: 'Back Bay',
    credit: 'Photo: NewtonCourt / Wikimedia Commons, CC BY-SA 4.0, cropped',
    creditUrl: 'https://commons.wikimedia.org/wiki/File:Jamaica_Pond_P1030840a.jpg',
  },
}

/** /shift/commute with no town (gate 12-16: it showed Davis to everyone). */
export const ANY_TOWN: Town = {
  ...TOWNS.davis,
  headline: 'Your bus or train and your drive, side by side',
  parking: 0,
  generic: true,
  // Not one town's station (gate 12-16 r3): South Station, where many trips end.
  photo: '/images/shift-commute/any-southstation.jpg',
  photoH: 801,
  objectPosition: '50% 55%',
  photoFilter: undefined,
  alt: 'People walking into South Station in Boston',
  credit: 'Photo: Billie Grace Ward / Wikimedia Commons, CC BY 2.0',
  creditUrl: 'https://commons.wikimedia.org/wiki/File:South_Station,_Boston_front_entrance.jpg',
}

export function townOf(key: TownKey): Town {
  return key === 'any' ? ANY_TOWN : TOWNS[key]
}

export function townFrom(v: string | string[] | undefined): TownKey {
  const s = Array.isArray(v) ? v[0] : v
  return s === 'quincy' || s === 'malden' || s === 'davis' || s === 'jp' ? s : 'any'
}
