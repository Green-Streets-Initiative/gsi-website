import type { LoganPhoto } from '@/lib/logan-campus-photos'
import { campusPhoto } from '@/lib/logan-campus-photos'

/**
 * A photo of each place a /getting-around trip ends at, so the reader sees
 * where they're going (Keith 2026-11-08: a page that names a place shows it).
 * Wikimedia Commons, credited as their licences ask, resized to 1200 wide in
 * public/images/getting-around and shown uncropped. Chosen by looking at each
 * (2026-12-14). Harvard Square, Medford/Tufts and Boston College reuse the
 * /logan campus photos: the Smith Campus Center on Harvard Square, the Green
 * at Tufts, Gasson Hall.
 */

export type PlacePhoto = LoganPhoto & { alt: string }

const PHOTOS: Record<string, PlacePhoto> = {
  allston: {
    src: '/images/getting-around/allston.jpg', width: 1200, height: 900,
    credit: "Chang at Boston Korea / Wikimedia Commons, CC BY 4.0",
    url: "https://commons.wikimedia.org/wiki/File:Boston_Korea_newspaper_office_building,_Harvard_Avenue,_Allston.jpg",
    alt: "Harvard Avenue in Allston",
  },
  assembly: {
    src: '/images/getting-around/assembly.jpg', width: 1200, height: 900,
    credit: "John Phelan / Wikimedia Commons, CC BY 4.0",
    url: "https://commons.wikimedia.org/wiki/File:Assembly_Row,_Somerville_MA.jpg",
    alt: "Assembly Row in Assembly Square",
  },
  copley: {
    src: '/images/getting-around/copley.jpg', width: 1200, height: 800,
    credit: "Gregg Squeglia / Wikimedia Commons, CC BY-SA 4.0",
    url: "https://commons.wikimedia.org/wiki/File:Copley_Square_with_Trinity_Church_and_Hancock_Tower.jpg",
    alt: "Copley Square, with Trinity Church and the Hancock Tower",
  },
  davis: {
    src: '/images/getting-around/davis.jpg', width: 1200, height: 800,
    credit: "4300streetcar / Wikimedia Commons, CC BY 4.0",
    url: "https://commons.wikimedia.org/wiki/File:Davis_Square_looking_south_down_Holland_St.jpg",
    alt: "Davis Square, looking down Holland Street",
  },
  dtx: {
    src: '/images/getting-around/dtx.jpg', width: 1200, height: 800,
    credit: "4300streetcar / Wikimedia Commons, CC BY 4.0",
    url: "https://commons.wikimedia.org/wiki/File:Downtown_Crossing_%22Franklin_Steps%22_entrance_April_2025.jpg",
    alt: "The Franklin Street entrance to Downtown Crossing station",
  },
  govctr: {
    src: '/images/getting-around/govctr.jpg', width: 1200, height: 800,
    credit: "NewtonCourt / Wikimedia Commons, CC BY-SA 4.0",
    url: "https://commons.wikimedia.org/wiki/File:Boston_City_Hall_Plaza_and_Faneuil_Hall_P1000479.JPG",
    alt: "City Hall Plaza at Government Center, looking toward Faneuil Hall",
  },
  kendall: {
    src: '/images/getting-around/kendall.jpg', width: 1200, height: 909,
    credit: "Spaghettifier / Wikimedia Commons, CC BY-SA 4.0",
    url: "https://commons.wikimedia.org/wiki/File:Bluebike_Kendall_Square_rider.jpg",
    alt: "A rider taking a Bluebike from the dock in Kendall Square",
  },
  kenmore: {
    src: '/images/getting-around/kenmore.jpg', width: 1200, height: 628,
    credit: "Henry Han / Wikimedia Commons, CC BY-SA 3.0",
    url: "https://commons.wikimedia.org/wiki/File:Kenmore.jpg",
    alt: "Kenmore Square and the Citgo sign from above",
  },
  longwood: {
    src: '/images/getting-around/longwood.jpg', width: 1200, height: 900,
    credit: "Pi.1415926535 / Wikimedia Commons, CC BY-SA 3.0",
    url: "https://commons.wikimedia.org/wiki/File:MBTA_3706_at_Longwood_Medical_Area_station,_September_2012.JPG",
    alt: "A Green Line train at Longwood Medical Area station",
  },
  newtoncentre: {
    src: '/images/getting-around/newtoncentre.jpg', width: 1200, height: 675,
    credit: "4300streetcar / Wikimedia Commons, CC BY 4.0",
    url: "https://commons.wikimedia.org/wiki/File:Beacon_and_Centre_St_intersection_Newton_Center_March_2025_1.jpg",
    alt: "Beacon Street and Centre Street in Newton Centre",
  },
  seaport: {
    src: '/images/getting-around/seaport.jpg', width: 1200, height: 900,
    credit: "Sergey Galyonkin / Wikimedia Commons, CC BY-SA 2.0",
    url: "https://commons.wikimedia.org/wiki/File:Twilight_in_the_Seaport_District,_March_2019.jpg",
    alt: "A street in the Seaport at dusk",
  },
  southstation: {
    src: '/images/getting-around/southstation.jpg', width: 1200, height: 801,
    credit: "Billie Grace Ward / Wikimedia Commons, CC BY 2.0",
    url: "https://commons.wikimedia.org/wiki/File:South_Station,_Boston_front_entrance.jpg",
    alt: "The front entrance of South Station",
  },
  union: {
    src: '/images/getting-around/union.jpg', width: 1200, height: 800,
    credit: "4300streetcar / Wikimedia Commons, CC BY 4.0",
    url: "https://commons.wikimedia.org/wiki/File:Union_Square_Somerville_Oct_2024_2.jpg",
    alt: "Union Square in Somerville, with the bike lane on Somerville Avenue",
  },
}

const FROM_LOGAN: Record<string, { school: string; alt: string }> = {
  harvard: { school: 'harvard', alt: 'The Smith Campus Center on Harvard Square' },
  tufts: { school: 'tufts', alt: 'The Green at Tufts University, a short walk from Medford/Tufts station' },
  bc: { school: 'boston-college', alt: 'Gasson Hall at Boston College' },
}

export function placePhoto(id: string): PlacePhoto | null {
  if (PHOTOS[id]) return PHOTOS[id]
  const l = FROM_LOGAN[id]
  const p = l ? campusPhoto(l.school) : null
  return p && l ? { ...p, alt: l.alt } : null
}
