// The links page at gogreenstreets.org/links (the link in our Instagram bio).
//
// HOW TO ADD A LINK: copy one entry below and change it.
//   slug     short, lowercase, words joined with dashes (e.g. 'fallrailride').
//            It also makes a short address: gogreenstreets.org/links/<slug>
//            sends people straight to `url`, even after the link leaves the page.
//   label    the button text. Plain words. Say "unlock", never "earn".
//   sublabel optional second line (date, place, one detail).
//   url      where the button goes.
//   until    when the link disappears from the page, with the Boston offset:
//            -04:00 through the first Sunday of November, -05:00 after that.
//            Dated links show under "This week", soonest first.
//   pinned   true = always shown under "Always here" (no `until` needed).
// Expired links drop off by themselves within five minutes; no redeploy needed.
// Old entries can be deleted any time, but keep a slug if it was printed on a
// post, so the short address keeps working.

import { withUtm } from '@/lib/utm'

export type BioLink = {
  slug: string
  label: string
  sublabel?: string
  url: string
  until?: string
  pinned?: boolean
}

export const BIO_LINKS: BioLink[] = [
  // ── This week (dated) ──
  {
    slug: 'commercialbreak',
    label: 'Commercial Break: make an ad for walking, biking or transit',
    sublabel: 'A 30 to 60 second video or one image ad. $500 for the best video. Enter by January 17',
    url: 'https://www.gogreenstreets.org/challenges/commercial-break?utm_source=instagram&utm_campaign=commercial-break',
    until: '2027-01-17T23:59:00-05:00',
  },
  {
    slug: 'illuminations',
    label: 'Illuminations Bike Tour: see the holiday lights by bike',
    sublabel: 'Sat Dec 19, meet 4 PM at Prospect Hill Park, Somerville. Somerville Arts Council and Somerville Bicycle Committee. Free, no sign-up, bike lights required',
    url: 'https://somervilleartscouncil.org/events/biketour/',
    until: '2026-12-20T18:30:00-05:00',
  },
  {
    slug: 'bagelride',
    label: "Boston Cafe Bikers' bagel ride to Kupel's: RSVP",
    sublabel: "Sat Dec 19, 10 AM, Assembly station to Kupel's on Elm St, Somerville. No one dropped",
    url: 'https://partiful.com/e/SG7eWCqT6ePJt0ErFKTW',
    until: '2026-12-19T10:00:00-05:00',
  },
  {
    slug: 'winterriding',
    label: "MassBike's Winter Riding Workshop, Worcester: RSVP",
    sublabel: 'Sat Dec 19, 10 AM to noon, Worcester Public Library, 3 Salem St. Winter riding skills, a gear raffle, hot chocolate',
    url: 'https://www.massbike.org/the_winter_riding_workshop',
    until: '2026-12-19T10:00:00-05:00',
  },
  {
    slug: 'phinride',
    label: "Boston Cafe Bikers' ride down Comm Ave to Phin Coffee: RSVP",
    sublabel: 'Sun Dec 20, 10 AM, from BU (Babcock St) to the Financial District. No one dropped',
    url: 'https://partiful.com/e/iiuJIEw1XUVI07vmdCbZ',
    until: '2026-12-20T10:00:00-05:00',
  },
  {
    slug: 'beachwalk',
    label: "Walking City Trail's 4.7-mile walk from Revere Beach: sign up",
    sublabel: 'Sun Dec 20, 10 AM, Reinstein Bandstand, Revere Beach. Mostly level, ends at Beachmont station',
    url: 'https://www.gogreenstreets.org/events/the-shortest-section-2026-12-20',
    until: '2026-12-20T10:00:00-05:00',
  },
  {
    slug: 'solsticewalk',
    label: 'Winter Solstice Walk, Turners Falls',
    sublabel: 'Sun Dec 20, 1:30 PM, Great Falls Discovery Center, 2 Avenue A. Free, 2.5 miles on the Canalside Rail Trail, hot cocoa after',
    url: 'https://greatfallsdiscoverycenter.org/calendar/winter-solstice-walk-5/',
    until: '2026-12-20T13:30:00-05:00',
  },
  {
    slug: 'biketowork',
    label: 'Start biking to work with someone who already does',
    sublabel: 'Shift Together: a volunteer who lives near you rides your route with you the first time. Free',
    url: 'https://www.gogreenstreets.org/together/start?utm_source=social&utm_campaign=together-learners',
    until: '2026-12-31T23:59:00-05:00',
  },
  {
    slug: 'newbus',
    label: 'More MBTA buses from Sunday, Dec 13: routes 38, 51, 55, 74, 75, 131, 132',
    sublabel: "The MBTA's page with each route's new hours",
    url: 'https://www.mbta.com/service-changes/winter-2026-better-bus-network-service-changes',
    until: '2026-12-20T23:59:00-05:00',
  },
  {
    slug: '55bus',
    label: 'Ride the 55 on its first day of full service with the 55 Bus Coalition',
    sublabel: 'Sun Dec 13, remarks 4 PM, ride about 4:30, Fenway Community Center (Jersey St entrance)',
    url: 'https://www.gogreenstreets.org/events/the-55-bus-coalition-ride-the-55-on-its-first-day-of-full-se-2026-12-13',
    until: '2026-12-13T16:30:00-05:00',
  },
  {
    slug: 'jingleride',
    label: "Ciclismo Classico's 30th Jingle Ride: tickets",
    sublabel: 'Sun Dec 13, 11 AM, from Kickstand Cafe, 594 Mass Ave, Arlington. A holiday bike parade to Boston with carols',
    url: 'https://www.eventbrite.com/e/30th-annual-ciclismo-classico-jingle-ride-tickets-2004530741408',
    until: '2026-12-13T11:00:00-05:00',
  },
  {
    slug: 'hotchocolate',
    label: "Boston Cafe Bikers' Hot Chocolate Crawl",
    sublabel: 'Sat Dec 12, 10 AM, Boston Common. Four hot chocolate stops, easy pace, no one dropped. Free',
    url: 'https://www.gogreenstreets.org/events/hot-chocolate-crawl-2026-12-12-2',
    until: '2026-12-12T10:00:00-05:00',
  },
  {
    slug: 'charlesgate',
    label: 'Walking tour of Charlesgate: sign up',
    sublabel: 'Sat Dec 12, 2 to 4 PM, The Grove at Charlesgate. Emerald Necklace Conservancy and Charlesgate Alliance',
    url: 'https://www.emeraldnecklace.org/calendar/tour-of-charlesgate-261212',
    until: '2026-12-12T14:00:00-05:00',
  },
  {
    slug: 'sunsetwalk',
    label: 'Sunday sunset walk around Fresh Pond',
    sublabel: 'Sun Dec 13, 3:15 PM, Aberdeen Ave and Huron Ave, Cambridge. Boston Walking Meetup Group',
    url: 'https://www.meetup.com/boston-walking/events/pgbtbvyjcqbrb/',
    until: '2026-12-13T15:15:00-05:00',
  },
  {
    slug: 'give',
    label: 'Give to Green Streets on Giving Tuesday',
    sublabel: 'Help more people start walking, biking and taking transit. Gifts of any size are tax-deductible',
    url: 'https://www.gogreenstreets.org/donate?utm_source=social&utm_campaign=giving-tuesday-2026',
    until: '2026-12-08T23:59:00-05:00',
  },
  {
    slug: 'centralsq',
    label: "Cambridge's Central Square bike lane plans: open house",
    sublabel: 'Wed Dec 2, drop in 5:30 to 7:30 PM, Citywide Senior Center, 806 Mass Ave. Comment form on the project page',
    url: 'https://www.cambridgema.gov/streetsandtransportation/projectsandprograms/centralsquaresafetyimprovementproject',
    until: '2026-12-02T19:30:00-05:00',
  },
  {
    slug: 'arbfamily',
    label: 'Arnold Arboretum family walk: sign up',
    sublabel: 'Sat Dec 5, 8 AM. About a mile, for families with school-age kids. Free. In front of the Hunnewell Building, 125 Arborway',
    url: 'https://arboretum.harvard.edu/event/family-wellness-walk-3/',
    until: '2026-12-05T08:00:00-05:00',
  },
  {
    slug: 'arbwalks',
    label: 'Arnold Arboretum late-autumn walk: sign up',
    sublabel: 'Sat Dec 5, 11:30 AM. Free. In front of the Hunnewell Building, 125 Arborway',
    url: 'https://arboretum.harvard.edu/event/late-autumn-in-the-arboretum/',
    until: '2026-12-05T11:30:00-05:00',
  },
  {
    slug: 'holidaytrolley',
    label: "Boston Cyclists Union's Holiday Bike Trolley Tour",
    sublabel: 'Sat Dec 5, 2:30 PM. Starts in Jamaica Plain, ends at Nubian Square. Party pace, no-drop, decorations provided. RSVP on Partiful for the meeting spot',
    url: 'https://partiful.com/e/16geS4EMtfmE0CABrKw8',
    until: '2026-12-05T14:30:00-05:00',
  },
  {
    slug: 'newbury',
    label: 'Open Newbury Holiday Stroll',
    sublabel: 'Sun Dec 6 from 10 AM. Newbury Street from Berkeley St to Mass Ave, open to people on foot',
    url: 'https://www.boston.gov/departments/transportation/open-newbury-street',
    until: '2026-12-06T17:00:00-05:00',
  },
  {
    slug: 'meetandride',
    label: 'Meet & Ride on the Minuteman',
    sublabel: 'Wed Nov 25, 6 PM, Revolution Hall, 3 Maguire Rd, Lexington. A led ride, with walkers and runners welcome',
    url: 'https://www.meetup.com/meet-and-ride/events/ztpbltyjcpbhc/',
    until: '2026-11-25T18:00:00-05:00',
  },
  {
    slug: 'turkeyburner',
    label: "Charles River Wheelers' Turkey Burner",
    sublabel: 'Fri Nov 27, 9 AM, from Craft Food Hall, 200 5th Ave, Waltham',
    url: 'https://crw.org/event-6824250/Registration',
    until: '2026-11-27T09:00:00-05:00',
  },
  {
    slug: 'criticalmass',
    label: 'Critical Mass Boston',
    sublabel: 'Fri Nov 27, 6:30 PM, Copley Square. A feeder ride leaves Adams Park at 5:45 PM',
    url: 'https://www.gogreenstreets.org/events/critical-mass-boston-group-ride-2026-11-27',
    until: '2026-11-27T18:30:00-05:00',
  },
  {
    slug: 'chillride',
    label: "Third Wheel Cycle Club's Post-Turkey Chill Ride",
    sublabel: 'Sat Nov 28, meet 10:45 AM at the Salem Common gazebo, rolling at 11. 10 to 12 miles at party pace',
    url: 'https://www.gogreenstreets.org/events/twcc-post-turkey-chill-ride-2026-11-28',
    until: '2026-11-28T10:45:00-05:00',
  },
  {
    slug: 'gravywalk',
    label: 'Gratitude After Gravy walk, Turners Falls',
    sublabel: 'Fri Nov 27, 1 PM. 3 flat, paved miles on the Canalside Rail Trail, then hot chocolate',
    url: 'https://greatfallsdiscoverycenter.org/calendar/gratitude-after-gravy-hike/',
    until: '2026-11-27T13:00:00-05:00',
  },
  {
    slug: 'polarexpress',
    label: "Landry's Polar Express ride, Rutland",
    sublabel: 'Sun Nov 29, 9 AM. An easy rail trail cruise or 20 miles of gravel, for The Home for Little Wanderers. Register',
    url: 'https://www.landrys.com/events/6ae371a2de27900a48e5a2a0',
    until: '2026-11-29T09:00:00-05:00',
  },
  {
    slug: 'turkeyafterburner',
    label: "Southeast MA NEMBA's Turkey Afterburner",
    sublabel: 'Sun Nov 29, 8 AM to 4 PM, Westwood. A mountain bike festival, $30 members, $40 others. Register by Sat 6 PM',
    url: 'https://www.eventbrite.com/e/nemba-adventure-series-11th-annual-turkey-afterburner-mtb-festival-tickets-1986914313197',
    until: '2026-11-28T18:00:00-05:00',
  },
  {
    slug: 'easyrides',
    label: 'Easy group rides near you',
    sublabel: 'Beginner-friendly rides at an easy pace, with people who know the way',
    url: 'https://www.gogreenstreets.org/bike-lessons#group-rides',
    until: '2026-12-06T23:59:00-05:00',
  },
  {
    slug: 'dec18',
    label: 'Walk/Ride Day: Fri Dec 18',
    sublabel: 'One trip on foot, by bike or on transit that day. 21 people won gift cards in November',
    url: 'https://www.gogreenstreets.org/programs/walk-ride-days',
    until: '2026-12-18T23:59:00-05:00',
  },
  {
    slug: 'thanksgiving',
    label: 'The T Thanksgiving week',
    sublabel: 'Thu Nov 26: subway and bus on a Sunday schedule, Commuter Rail on a weekend schedule, no ferries. Sat and Sun: more Silver Line trips to Logan',
    url: 'https://www.mbta.com/holidays',
    until: '2026-11-27T23:59:00-05:00',
  },
  {
    slug: 'amalfiride',
    label: "Boston Cafe Bikers' ride to Cafe Amalfi",
    sublabel: 'Sun Nov 29, 11 AM. A social ride along the waterfront to Battery Wharf. RSVP on Partiful',
    url: 'https://partiful.com/e/glsMhcGCWNton1GhrKrb',
    until: '2026-11-29T11:00:00-05:00',
  },
  {
    slug: 'walkma',
    label: 'Join Team Green Streets',
    sublabel: "Walk with us in WalkMassachusetts's Beat the Bay State, Nov 1 to 30. Your $20 entry supports WalkMassachusetts.",
    url: 'https://www.gogreenstreets.org/walkma',
    until: '2026-11-30T23:59:00-05:00',
  },
  {
    slug: 'bikerepair',
    label: 'Free bike repair this week',
    sublabel: 'Boston: BCYF Blackstone Wed, Bikes Not Bombs Thu, Fixit Clinic Hyde Park Sat',
    url: 'https://www.gogreenstreets.org/events?q=bike+repair&when=week',
    until: '2026-11-07T13:00:00-05:00',
  },
  {
    slug: 'wdor',
    label: 'Volunteers needed: World Day of Remembrance',
    sublabel: 'Mon Nov 9 packing night or Tue Nov 10 at the State House. MassBike and the Vision Zero Coalition',
    url: 'https://tinyurl.com/WDOR2026',
    until: '2026-11-10T15:00:00-05:00',
  },
  {
    slug: 'lessons',
    label: 'Take a free bike lesson on your own streets',
    sublabel: 'A local instructor rides with you, at your pace. Green Streets Initiative pays for it.',
    url: 'https://www.gogreenstreets.org/bike-lessons?utm_source=social&utm_medium=instagram&utm_campaign=lessons-nov#street-lesson',
    until: '2026-11-30T23:59:00-05:00',
  },
  {
    slug: 'together',
    label: 'Shift Together: start biking or taking the T with someone nearby',
    sublabel: 'We introduce people who want to start to someone nearby who already does, and they go together the first time. Free.',
    url: 'https://www.gogreenstreets.org/together?utm_source=social&utm_medium=instagram&utm_campaign=together-launch',
    until: '2026-11-30T23:59:00-05:00',
  },
  {
    slug: 'tfares',
    label: 'How to pay for the T: the one-page cheat sheet',
    sublabel: 'Tap, CharlieCard or a pass, and who rides free or pays less',
    url: 'https://www.gogreenstreets.org/guides/how-to-pay-for-the-t?utm_source=social&utm_medium=instagram&utm_campaign=t-trips-count',
    until: '2026-11-30T23:59:00-05:00',
  },
  {
    slug: 'bikepicnic',
    label: "Boston Pedals' Fall Bike Picnic",
    sublabel: 'Sat Nov 21, 11 AM to 2 PM, Blackstone Square, South End. DIY bike repair and a food and clothing drive',
    url: 'https://partiful.com/e/cQEDO2ZuuTNT5wVTPQaH',
    until: '2026-11-21T14:00:00-05:00',
  },
  {
    slug: 'cso',
    label: "Cambridge Bicycle Safety's petition: expand the Cycling Safety Ordinance",
    sublabel: 'At least 15 more miles of safer bike routes in five years. City Council takes it up Mon Nov 16, 5:30 PM',
    url: 'https://actionnetwork.org/petitions/support-for-expanding-the-cycling-safety-ordinance',
    until: '2026-11-30T23:59:00-05:00',
  },
  {
    slug: 'blueline',
    label: 'Blue Line shuttle stops and the free ferry',
    sublabel: 'No trains Orient Heights to Bowdoin through Sun, Dec 20',
    url: 'https://www.mbta.com/schedules/Blue/alerts',
    until: '2026-12-21T03:00:00-05:00',
  },
  {
    slug: 'photo',
    label: 'Photo of the Month: win a $50 gift card',
    sublabel: 'December: people biking with their lights on after dark, or waiting for the train or bus in winter coats. 18+, no cost to enter',
    url: 'https://www.gogreenstreets.org/challenges/photo-of-the-month?utm_source=instagram&utm_campaign=photo-of-the-month',
    until: '2027-01-01T00:00:00-05:00',
  },
  {
    slug: 'logan',
    label: 'Flying home for winter break? Get to Logan for $3 or less',
    sublabel: 'The Red Line to the Silver Line, or the Logan Express from Back Bay, with every fare',
    url: 'https://www.gogreenstreets.org/parking/logan-airport?from=social#transit',
    until: '2027-01-04T23:59:00-05:00',
  },
  {
    slug: 'arbwalk',
    label: 'Saturday nature walk in the Arnold Arboretum',
    sublabel: 'Sat 10 AM, Forest Hills Gate on the Arborway. Nature Walking Group, about 2 hours, free',
    url: 'https://www.meetup.com/nature-walking-group/events/313185199/',
    until: '2026-11-21T12:00:00-05:00',
  },
  {
    slug: 'freshpond',
    label: 'Sunday sunset walk around Fresh Pond',
    sublabel: 'Sun 3:15 PM, Aberdeen Ave and Huron Ave, Cambridge. Boston Walking Meetup Group',
    url: 'https://www.meetup.com/boston-walking/events/pgbtbvyjcpbdc/',
    until: '2026-11-29T15:15:00-05:00',
  },
  {
    slug: 'butternut',
    label: "Boston Cafe Bikers' Butternut Bake House Ride",
    sublabel: 'Sat Nov 21, 10 AM, Union Square, Somerville, to Arlington',
    url: 'https://partiful.com/e/S8mvZKn72jgFCGbGtvol',
    until: '2026-11-21T10:00:00-05:00',
  },
  {
    slug: 'gracenote',
    label: "Boston Cafe Bikers' Thankful for Gracenote ride",
    sublabel: 'Sun Nov 22, 10 AM, Ruggles Station, to Gracenote on High St',
    url: 'https://partiful.com/e/dewW2oqtzVSTzNxUkOV4',
    until: '2026-11-22T10:00:00-05:00',
  },
  {
    slug: 'weekend',
    label: 'Group rides this weekend, and a Thursday email of what is on',
    sublabel: 'Every walk and ride on our events calendar',
    url: 'https://www.gogreenstreets.org/events#event-alerts',
    until: '2026-11-22T23:59:00-05:00',
  },
  {
    slug: 'ramenride',
    label: "All Bodies on Bikes' Ramen Ride",
    sublabel: 'Sat Nov 14, 11 AM, Sheldon Field, Northampton. 11 miles, 5 to 7 mph',
    url: 'https://luma.com/o911kzgd',
    until: '2026-11-14T11:00:00-05:00',
  },
  {
    slug: 'figgyride',
    label: "Boston Cafe Bikers' figgy ride",
    sublabel: 'Sun Nov 15, 10 AM, Arsenal Yards Bluebikes, Watertown',
    url: 'https://partiful.com/e/IboWQuNbHt9ZeKFBKcJl',
    until: '2026-11-15T10:00:00-05:00',
  },
  {
    slug: 'walkridedaynov',
    label: 'Walk/Ride Day: Fri Nov 20',
    sublabel: 'A week early this month, for Thanksgiving. One trip on foot, bike or transit',
    url: 'https://www.gogreenstreets.org/programs/walk-ride-days',
    until: '2026-11-20T23:59:00-05:00',
  },
  {
    slug: 'elmbeacon',
    label: 'Elm-Beacon Connector mini-ride',
    sublabel: 'Sat Nov 14, 10:15 AM, Lou Ann David Park, Somerville. About 1.5 miles, lunch after. No RSVP needed',
    url: 'https://www.davissquarenc.org/community#h.g9qnv8btcrlg',
    until: '2026-11-14T10:15:00-05:00',
  },
  {
    slug: 'cranksgiving',
    label: 'Bike to the Sea Cranksgiving food drive',
    sublabel: 'Sun Nov 15, 10 AM, Bread of Life, 54 Eastern Ave, Malden. Bike, scoot or walk',
    url: 'https://biketothesea.org/event/cranks2026/',
    until: '2026-11-15T10:00:00-05:00',
  },
  {
    slug: 'statehouse',
    label: 'Volunteer: State House folders for road safety',
    sublabel: 'Mon Nov 9, 5:30 to 7 PM packing at MassBike, or Tue Nov 10 from 10 AM at the State House',
    url: 'https://forms.gle/RBE3NmUAf7n1PAw46',
    until: '2026-11-10T10:00:00-05:00',
  },
  {
    slug: 'nightlights',
    label: 'Volunteer: hand out free bike lights on Comm Ave',
    sublabel: 'Tue Nov 10, 5 to 7 PM, with BU Cycle Kitchen',
    url: 'https://www.signupgenius.com/go/5080A45A8A728A4FF2-67323041-tuesday#/',
    until: '2026-11-10T19:00:00-05:00',
  },
  {
    slug: 'fenway',
    label: "Sign the Fenway Missing Link Coalition's petition",
    sublabel: 'Their ask: build the 1,000 feet joining the Fenway path to the Muddy River path',
    url: 'https://actionnetwork.org/petitions/complete-the-fenway-path-missing-link/',
    until: '2026-11-30T23:59:00-05:00',
  },
  {
    slug: 'remember',
    label: 'World Day of Remembrance gatherings near you',
    sublabel: 'Boston, Holyoke, Pittsfield, Worcester, New Bedford and Brockton, Nov 10 to 16',
    url: 'https://www.gogreenstreets.org/events?utm_source=social&utm_medium=instagram&utm_campaign=wdor',
    until: '2026-11-16T16:00:00-05:00',
  },
  {
    slug: 'tourdestreets',
    label: 'Tour de Streets: register',
    sublabel: "Sat Oct 24, Cambridge. LivableStreets' walking tour or guided bike ride",
    url: 'https://secure.qgiv.com/event/tourdestreets2026',
    until: '2026-10-24T14:30:00-04:00',
  },
  {
    slug: 'rideforyourlife',
    label: 'Ride For Your Life: register (free)',
    sublabel: 'Sun Oct 25, Boston Common to the State House',
    url: 'https://register.hakuapp.com/?event=c3f750069b59c4734efa',
    until: '2026-10-25T13:00:00-04:00',
  },
  {
    slug: 'fallcolors',
    label: 'Fall Colors Ride: register (free)',
    sublabel: 'Sun Oct 25, Everett. Bike to the Sea, about 15 miles',
    url: 'https://forms.gle/j2bxXt2BAMJF3Heo9',
    until: '2026-10-25T11:00:00-04:00',
  },
  {
    slug: 'winthrop-parade',
    label: "Kids' Costume Bike Parade, Winthrop",
    sublabel: 'Sat Oct 24, 10 AM to 1 PM, Ingleside Park',
    url: 'https://www.gogreenstreets.org/events/bike-winthrop-halloween-kids-costume-bike-parade-2026-10-24',
    until: '2026-10-24T13:00:00-04:00',
  },
  {
    slug: 'fallrailride',
    label: 'MBTA Fall Rail Ride: get tickets',
    sublabel: 'Sat Nov 7, train and bike to Newburyport, $20 in the mTicket app',
    url: 'https://www.mbta.com/destinations/fall-rail-ride',
    until: '2026-11-07T11:00:00-05:00',
  },
  {
    slug: 'linkbus',
    label: "Boston's five free Link Bus routes",
    sublabel: 'Coming early 2027',
    url: 'https://www.boston.gov/news/city-boston-prepares-launch-five-free-bus-routes-across-city',
    until: '2026-11-01T00:00:00-04:00',
  },
  {
    slug: 'walkrideday',
    label: 'Walk/Ride Day: Fri Oct 30',
    sublabel: 'Walk, bike or ride transit for a chance at a gift card',
    url: 'https://www.gogreenstreets.org/programs/walk-ride-days',
    until: '2026-10-30T23:59:00-04:00',
  },
  // Halloween week (Social Lead W44). The card prints /links/halloween, which is
  // not a slug on purpose: unknown slugs land on this page, where these five show.
  {
    slug: 'trekortreat',
    label: 'Trek or Treat Ride, Concord',
    sublabel: 'Tue Oct 27, 4 PM. Minuteman Bike Share, 2 miles of rail trail',
    url: 'https://www.gogreenstreets.org/events/trek-or-treat-ride-bruce-freeman-rail-trail-2026-10-27',
    until: '2026-10-27T16:00:00-04:00',
  },
  {
    slug: 'halloweenwalk',
    label: 'Halloween walk, Beacon Hill',
    sublabel: 'Wed Oct 28, 6 PM. Boston Women over 40 Walking Group',
    url: 'https://www.meetup.com/women-over-40-walk/events/317037706/',
    until: '2026-10-28T18:00:00-04:00',
  },
  {
    slug: 'familyhalloweenride',
    label: 'NEMBA Family Halloween Ride: sign up',
    sublabel: 'Sat Oct 31, 10 AM, Waltham. Free, for kids and families',
    url: 'https://www.eventbrite.com/e/gbnemba-2026-family-halloween-ride-tickets-2003420132547',
    until: '2026-10-31T10:00:00-04:00',
  },
  {
    slug: 'commuterchallenge',
    label: 'Great Commuter Challenge: RSVP',
    sublabel: 'Sat Oct 31, 10 AM, Jamaica Plain. Bikes Not Bombs',
    url: 'https://docs.google.com/forms/d/e/1FAIpQLScqEab8MwWgLvjKZkSnaE0_QUOL_CPoQoN6arhOKS16Rz5qlA/viewform',
    until: '2026-10-31T10:00:00-04:00',
  },
  {
    slug: 'scarierthanmassave',
    label: "Costume ride: What's Scarier Than Mass Ave?",
    sublabel: 'Sat Oct 31, 11 AM, Central Square. Boston Cafe Bikers',
    url: 'https://partiful.com/e/2lujnt4TCoLinzEYBvVC',
    until: '2026-10-31T11:00:00-04:00',
  },
  {
    slug: 'halloweenbikeride',
    label: 'Boston Halloween Bike Ride',
    sublabel: 'Sat Oct 31, meet 7:30 PM, Green Street station, JP',
    url: 'https://www.gogreenstreets.org/events/boston-halloween-bike-ride-2026-10-31',
    until: '2026-10-31T20:00:00-04:00',
  },
  {
    slug: 'hallowheels',
    label: 'SCUL Hallowheels',
    sublabel: 'Sat Oct 31, 8:30 PM, Allston Pump Track',
    url: 'https://www.gogreenstreets.org/events/scul-hallowheels-2026-10-31',
    until: '2026-10-31T20:30:00-04:00',
  },
  {
    slug: 'lights',
    label: 'Free bike lights in Everett',
    sublabel: 'Mon Nov 2, 5 to 7 PM, Northern Strand at West and Wellington',
    url: 'https://www.gogreenstreets.org/events/light-up-your-ride-free-bike-lights-in-everett-2026-11-02',
    until: '2026-11-02T19:00:00-05:00',
  },
  {
    slug: 'smartnav',
    label: 'Smart Navigation class: register',
    sublabel: 'Wed Nov 4, 6:30 PM, Wellesley Free Library or online',
    url: 'https://wellesleyfreelibrary.libcal.com/event/16890530',
    until: '2026-11-04T18:30:00-05:00',
  },
  {
    slug: 'semester',
    label: 'Students: Shift Your Semester, unlock $15',
    sublabel: 'Code SEMESTER and your school email, through Dec 15',
    url: 'https://shift.gogreenstreets.org/go/semester',
    until: '2026-12-15T23:59:00-05:00',
  },

  // ── Always here (pinned) ──
  {
    slug: 'newroutes',
    label: 'New in town? New Routes: unlock $15',
    sublabel: 'New Shift members, code NEWROUTES',
    url: 'https://shift.gogreenstreets.org/go/newroutes',
    pinned: true,
  },
  {
    slug: 'shift',
    label: 'Get the Shift app',
    url: 'https://www.gogreenstreets.org/shift',
    pinned: true,
  },
  {
    slug: 'events',
    label: 'Events calendar',
    url: 'https://www.gogreenstreets.org/events',
    pinned: true,
  },
  {
    slug: 'newsletter',
    label: 'Newsletter',
    url: 'https://www.gogreenstreets.org/newsletter',
    pinned: true,
  },
]

/** Dated links still in the future, soonest first. */
export function currentDatedLinks(now: Date = new Date()): BioLink[] {
  return BIO_LINKS.filter((l) => !l.pinned && l.until && new Date(l.until).getTime() > now.getTime()).sort(
    (a, b) => new Date(a.until!).getTime() - new Date(b.until!).getTime(),
  )
}

export function pinnedLinks(): BioLink[] {
  return BIO_LINKS.filter((l) => l.pinned)
}

export function findBioLink(slug: string): BioLink | undefined {
  const s = slug.toLowerCase()
  return BIO_LINKS.find((l) => l.slug === s)
}

// UTM tags for links that leave gogreenstreets.org, so partners (and our own
// Shift web/app split on shift.gogreenstreets.org) can see the traffic came
// from the bio links. Internal gogreenstreets.org links stay untagged: UTMs on
// an internal link restart the GA4 session and wipe its real source.
const INTERNAL_HOSTS = new Set(['gogreenstreets.org', 'www.gogreenstreets.org'])

export const BIO_LINKS_UTM = { source: 'gsi_links', medium: 'social', campaign: 'bio_links' } as const

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const

function isInternal(url: string): boolean {
  try {
    return INTERNAL_HOSTS.has(new URL(url).hostname.toLowerCase())
  } catch {
    return true
  }
}

/** Where a button on /links sends people, with our UTM tags when it leaves the site. */
export function taggedBioLinkUrl(link: BioLink): string {
  if (isInternal(link.url)) return link.url
  return withUtm(link.url, { ...BIO_LINKS_UTM, content: link.slug }) ?? link.url
}

/**
 * Where /links/<slug> redirects. If the incoming request carries its own utm_*
 * (e.g. a Facebook post tagged utm_source=facebook), those pass through in
 * place of our defaults so the channel survives the redirect. That applies to
 * internal destinations too, since the destination page is the first hit GA4
 * sees. With no incoming utm_*, internal destinations stay untagged.
 * Tags already on the destination url are never overwritten.
 */
export function bioLinkRedirectUrl(link: BioLink, incoming: URLSearchParams): string {
  const passed = UTM_KEYS.filter((k) => incoming.get(k))
  if (passed.length === 0) return taggedBioLinkUrl(link)
  let dest: URL
  try {
    dest = new URL(link.url)
  } catch {
    return link.url
  }
  if (UTM_KEYS.some((k) => dest.searchParams.has(k))) return link.url
  for (const k of passed) dest.searchParams.set(k, incoming.get(k)!)
  return dest.toString()
}
