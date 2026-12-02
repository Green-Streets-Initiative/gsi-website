import type { ReachStep } from '@/components/nearby/types'

/**
 * Photos for /logan/<school> (Keith 2026-12-02: "use the Wikimedia photos"):
 * each campus near where the route ends, and the bus that leaves the
 * terminal, so a tired arrival knows what to look for. All from Wikimedia
 * Commons, credited as their licenses ask, resized to 1400 wide (portraits
 * 1600 tall) in public/images/logan/campus. Chosen by looking at each one:
 * the BU photo shows the George Sherman Union banners, BC is Gasson Hall,
 * Suffolk is 73 Tremont St, Tufts is the Green near the Mayer Campus Center.
 */

export type LoganPhoto = { src: string; width: number; height: number; credit: string; url: string }

const PHOTOS: Record<string, LoganPhoto> = {
  'berklee': {
    src: '/images/logan/campus/berklee.jpg', width: 1400, height: 884,
    credit: 'Jhillis / Wikimedia Commons, public domain',
    url: 'https://commons.wikimedia.org/wiki/File:Berklee.JPG',
  },
  'boston-college': {
    src: '/images/logan/campus/boston-college.jpg', width: 1400, height: 788,
    credit: 'Amandajunyue / Wikimedia Commons, CC BY-SA 4.0',
    url: 'https://commons.wikimedia.org/wiki/File:Gasson_Hall_in_Boston_College.jpg',
  },
  'boston-university': {
    src: '/images/logan/campus/boston-university.jpg', width: 1063, height: 1600,
    credit: 'Fletcher6 / Wikimedia Commons, CC BY-SA 3.0',
    url: 'https://commons.wikimedia.org/wiki/File:George_Sherman_Union.JPG',
  },
  'brandeis': {
    src: '/images/logan/campus/brandeis.jpg', width: 1400, height: 934,
    credit: 'Kenneth C. Zirkel / Wikimedia Commons, CC BY-SA 4.0',
    url: 'https://commons.wikimedia.org/wiki/File:Shapiro_Campus_Center,_Brandeis_University.jpg',
  },
  'bus-logan-express': {
    src: '/images/logan/campus/bus-logan-express.jpg', width: 1400, height: 788,
    credit: '4300streetcar / Wikimedia Commons, CC BY 4.0',
    url: 'https://commons.wikimedia.org/wiki/File:Logan_Express_bus_at_Back_Bay_October_2025.jpg',
  },
  'bus-massport': {
    src: '/images/logan/campus/bus-massport.jpg', width: 1400, height: 932,
    credit: '4300streetcar / Wikimedia Commons, CC BY 4.0',
    url: 'https://commons.wikimedia.org/wiki/File:Logan_Airport_shuttles_at_Terminal_B_July_2026.jpg',
  },
  'bus-sl1': {
    src: '/images/logan/campus/bus-sl1.jpg', width: 1400, height: 1050,
    credit: 'King TransitMA / Wikimedia Commons, CC BY-SA 4.0',
    url: 'https://commons.wikimedia.org/wiki/File:MBTA_route_SL1_bus_at_Terminal_E,_October_2016.jpg',
  },
  'emerson': {
    src: '/images/logan/campus/emerson.jpg', width: 1400, height: 1050,
    credit: 'John Phelan / Wikimedia Commons, CC BY 3.0',
    url: 'https://commons.wikimedia.org/wiki/File:Emerson_College,_Boston_MA.jpg',
  },
  'harvard': {
    src: '/images/logan/campus/harvard.jpg', width: 1400, height: 932,
    credit: 'ajay_suresh / Wikimedia Commons, CC BY 4.0',
    url: 'https://commons.wikimedia.org/wiki/File:Smith_Campus_Center_-_Harvard_University_(54939978992).jpg',
  },
  'lesley': {
    src: '/images/logan/campus/lesley.jpg', width: 1400, height: 988,
    credit: 'Rhododendrites / Wikimedia Commons, CC BY-SA 4.0',
    url: 'https://commons.wikimedia.org/wiki/File:University_Hall_(90035p).jpg',
  },
  'mit': {
    src: '/images/logan/campus/mit.jpg', width: 1400, height: 936,
    credit: 'Madcoverboy / Wikimedia Commons, CC BY-SA 3.0',
    url: 'https://commons.wikimedia.org/wiki/File:MIT_Stratton_Student_Center.jpg',
  },
  'northeastern': {
    src: '/images/logan/campus/northeastern.jpg', width: 1400, height: 1050,
    credit: 'Edward Orde / Wikimedia Commons, CC BY-SA 4.0',
    url: 'https://commons.wikimedia.org/wiki/File:Curry_Student_Center_West_Entrance.jpg',
  },
  'simmons': {
    src: '/images/logan/campus/simmons.jpg', width: 1400, height: 942,
    credit: 'Beyond My Ken / Wikimedia Commons, CC BY-SA 4.0',
    url: 'https://commons.wikimedia.org/wiki/File:2018_Simmons_University,_Boston.jpg',
  },
  'suffolk': {
    src: '/images/logan/campus/suffolk.jpg', width: 1168, height: 1600,
    credit: 'Beyond My Ken / Wikimedia Commons, CC BY-SA 4.0',
    url: 'https://commons.wikimedia.org/wiki/File:Suffolk_University,_Stahl_Center,_73_Tremont_Street,_Boston,_Massachusetts.jpg',
  },
  'tufts': {
    src: '/images/logan/campus/tufts.jpg', width: 1400, height: 1050,
    credit: 'John Phelan / Wikimedia Commons, CC BY 3.0',
    url: 'https://commons.wikimedia.org/wiki/File:The_Green,_Tufts_University,_Medford_MA.jpg',
  },
  'umass-boston': {
    src: '/images/logan/campus/umass-boston.jpg', width: 1400, height: 1050,
    credit: 'Sintakso / Wikimedia Commons, CC BY-SA 4.0',
    url: 'https://commons.wikimedia.org/wiki/File:Campus-Center-UMass-01.jpg',
  },
}

/** The campus photo for a school slug, if we have one. */
export function campusPhoto(slug: string): LoganPhoto | null {
  return PHOTOS[slug] ?? null
}

/** The bus a route leaves the terminal on: the SL1, a Massport bus or the Logan Express. */
export function busPhoto(step: ReachStep | undefined): LoganPhoto | null {
  const l = step?.label.trim() ?? ''
  if (/^SL1\b/.test(l)) return PHOTOS['bus-sl1']
  if (/^Airport shuttle/i.test(l)) return PHOTOS['bus-massport']
  if (/^Logan Express/i.test(l)) return PHOTOS['bus-logan-express']
  return null
}
