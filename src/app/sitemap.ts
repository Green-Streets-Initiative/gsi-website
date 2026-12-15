import type { MetadataRoute } from 'next'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getQualifyingTowns } from '@/lib/towns/queries'
import { getActiveRoams } from '@/lib/roams/queries'
import { getTrails } from '@/lib/trails/queries'
import { getTourTrails } from '@/lib/trails/tours'
import { SCHOOLS } from '@/lib/semester/schools'
import { loganSchools } from '@/lib/server/logan-campus'
import { PAIRS } from '@/lib/getting-around/places'
import { loadEventsForSearch } from '@/app/events/_lib/load'
import { listQualifiedHosts, hostPath } from '@/lib/hosts'
import { SITE_URL } from '@/lib/seo'
import { listNoteStreets, readNotesSwitch, streetPath } from '@/lib/route-notes'

export const revalidate = 3600 // re-fetch dynamic guide list at most hourly

type ChangeFreq = NonNullable<MetadataRoute.Sitemap[number]['changeFrequency']>

// Every public, indexable page. Dynamic pages (towns, roams, guides) are
// appended below from the database. Authenticated portals, magic-link
// dashboards, and utility pages are intentionally absent — they're also
// disallowed in robots.ts.
const STATIC_PAGES: { path: string; changeFrequency: ChangeFreq; priority: number }[] = [
  { path: '/', changeFrequency: 'weekly', priority: 1.0 },
  { path: '/challenges', changeFrequency: 'weekly', priority: 0.9 },
  // Public campaign wrap — donor-facing, safe to index.
  { path: '/sponsors/shift-your-summer-2026', changeFrequency: 'monthly', priority: 0.7 },
  // Shift app + audience landing pages
  { path: '/shift', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/shift/towns', changeFrequency: 'daily', priority: 0.9 },
  { path: '/shift/whats-new', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/shift/roams', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/shift/employers', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/shift/schools', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/shift/rewards-partners', changeFrequency: 'monthly', priority: 0.8 },
  // Tools + resources
  { path: '/guides', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/commute-advisor', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/nearby', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/trip', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/bike-lessons', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/walk-audits', changeFrequency: 'weekly', priority: 0.5 },
  { path: '/together', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/together/practice', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/parking/td-garden', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/parking/fenway-park', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/parking/gillette-stadium', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/parking/white-stadium', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/parking/logan-airport', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/move-in', changeFrequency: 'monthly', priority: 0.5 },
  // Programs
  { path: '/programs', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/programs/walk-ride-days', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/programs/corporate-challenge', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/programs/what-moves-us', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/programs/what-moves-us/frisoli-youth-center', changeFrequency: 'yearly', priority: 0.4 },
  { path: '/programs/what-moves-us/everett-schools', changeFrequency: 'yearly', priority: 0.4 },
  { path: '/programs/what-moves-us/everett-community-fair', changeFrequency: 'yearly', priority: 0.4 },
  { path: '/programs/what-moves-us/cambridge-shop-by-bike', changeFrequency: 'yearly', priority: 0.4 },
  { path: '/programs/what-moves-us/mgh-ihp', changeFrequency: 'yearly', priority: 0.4 },
  { path: '/programs/what-moves-us/boston-area-active-commuters', changeFrequency: 'yearly', priority: 0.4 },
  { path: '/programs/what-moves-us/participant-voices', changeFrequency: 'yearly', priority: 0.4 },
  // Events
  { path: '/events', changeFrequency: 'daily', priority: 0.7 },
  { path: '/events/shift-your-summer', changeFrequency: 'weekly', priority: 0.7 },
  // Kind pages (calendar growth plan bet 4, exp-2026-11-7)
  { path: '/events/group-rides', changeFrequency: 'daily', priority: 0.7 },
  { path: '/events/walking-groups', changeFrequency: 'daily', priority: 0.7 },
  { path: '/events/bike-repair', changeFrequency: 'daily', priority: 0.7 },
  { path: '/events/this-weekend', changeFrequency: 'daily', priority: 0.7 },
  // Campaigns
  { path: '/shift-your-semester', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/newsletter', changeFrequency: 'monthly', priority: 0.5 },
  // Org / trust pages
  { path: '/about', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/get-involved', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/donate', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/help', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/press', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/contact', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/privacy', changeFrequency: 'yearly', priority: 0.3 },
  { path: '/terms', changeFrequency: 'yearly', priority: 0.3 },
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // lastModified appears only where we know when a page really changed
  // (guides' review date). Stamping every page with "now" on each rebuild
  // taught Google to ignore the field site-wide (Search Console, 2026-11-12).
  const staticEntries: MetadataRoute.Sitemap = STATIC_PAGES.map((p) => ({
    url: `${SITE_URL}${p.path}`,
    changeFrequency: p.changeFrequency,
    priority: p.priority,
  }))

  // Town pages — only towns above the publication gate are emitted.
  let townEntries: MetadataRoute.Sitemap = []
  try {
    const towns = await getQualifyingTowns()
    townEntries = towns.map((t) => ({
      url: `${SITE_URL}/shift/towns/${t.slug}`,
      changeFrequency: 'daily' as const,
      priority: 0.8,
    }))
  } catch {
    // DB unreachable at regeneration time — ship the rest of the sitemap.
  }

  // Roam pages — evergreen curated routes.
  // A roam that tours a whole trail forwards to its trail page (2026-11-04),
  // so the trail page is listed instead.
  let roamEntries: MetadataRoute.Sitemap = []
  try {
    const [roams, tours] = await Promise.all([getActiveRoams(), getTourTrails()])
    roamEntries = roams.filter((r) => !tours.has(r.id)).map((r) => ({
      url: `${SITE_URL}/shift/roams/${encodeURIComponent(r.id)}`,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    }))
  } catch {
    // DB unreachable — ship the rest.
  }

  // Trail pages (launched 2026-11-04): the index, the snow conditions map, each trail.
  let trailEntries: MetadataRoute.Sitemap = []
  try {
    const trails = await getTrails()
    if (trails.length > 0) {
      trailEntries = [
        { url: `${SITE_URL}/trails`, changeFrequency: 'weekly' as const, priority: 0.8 },
        { url: `${SITE_URL}/trails/conditions`, changeFrequency: 'daily' as const, priority: 0.6 },
        ...trails.map((t) => ({
          url: `${SITE_URL}/trails/${t.id}`,
          changeFrequency: 'weekly' as const,
          priority: 0.8,
        })),
      ]
    }
  } catch {
    // DB unreachable — ship the rest.
  }

  let guideEntries: MetadataRoute.Sitemap = []
  try {
    const supabase = createServerSupabaseClient()
    const { data } = await supabase
      .from('content_items')
      .select('id, slug, last_reviewed_at')
      .eq('content_type', 'micro_guide')
      .eq('status', 'approved')
      .contains('surfaces', ['guide_library'])
      .not('slug', 'is', null)
    // Only these guides' translations (as llms.txt reads them). The whole
    // table passed the API's 1,000-row cap once Roam translations were
    // added, and 81 of 84 translated guides fell out of the sitemap
    // (2026-11-15).
    const guideIds = (data ?? []).map((row) => row.id)
    const { data: translations } = guideIds.length
      ? await supabase
          .from('content_item_translations')
          .select('content_item_id, locale, updated_at')
          .in('content_item_id', guideIds)
      : { data: [] }

    // Each guide and its translations list one another, so search engines
    // show a reader the version in their language (seo/answer-pages.md §10).
    const byGuide = new Map<string, { locale: string; updated_at: string }[]>()
    for (const t of (translations ?? []) as { content_item_id: string; locale: string; updated_at: string }[]) {
      byGuide.set(t.content_item_id, [...(byGuide.get(t.content_item_id) ?? []), t])
    }
    guideEntries = (data ?? []).flatMap((row) => {
      const path = `/guides/${row.slug}`
      const others = byGuide.get(row.id) ?? []
      const languages = others.length
        ? Object.fromEntries([['en', `${SITE_URL}${path}`], ...others.map((t) => [t.locale, `${SITE_URL}/${t.locale}${path}`])])
        : undefined
      return [
        {
          url: `${SITE_URL}${path}`,
          ...(row.last_reviewed_at ? { lastModified: new Date(row.last_reviewed_at) } : {}),
          changeFrequency: 'monthly' as const,
          priority: 0.7,
          ...(languages ? { alternates: { languages } } : {}),
        },
        ...others.map((t) => ({
          url: `${SITE_URL}/${t.locale}${path}`,
          lastModified: new Date(t.updated_at),
          changeFrequency: 'monthly' as const,
          priority: 0.6,
          alternates: { languages },
        })),
      ]
    })
  } catch {
    // If the DB is unreachable at build/regeneration time, return static entries
    // rather than failing the whole sitemap.
  }

  const schoolEntries: MetadataRoute.Sitemap = SCHOOLS.map((s) => ({
    url: `${SITE_URL}/shift-your-semester/${s.slug}`,
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }))

  // The T from Logan to each campus (/logan/<school>, 2026-12-02).
  const loganEntries: MetadataRoute.Sitemap = (await loganSchools().catch(() => [])).map((s) => ({
    url: `${SITE_URL}/logan/${s.slug}`,
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }))

  // Town to town by bike, T or on foot (/getting-around/<pair>, 2026-12-14).
  const pairEntries: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/getting-around`, changeFrequency: 'monthly' as const, priority: 0.6 },
    ...PAIRS.map((p) => ({ url: `${SITE_URL}/getting-around/${p.slug}`, changeFrequency: 'weekly' as const, priority: 0.7 })),
  ]

  // Individual event pages. Only /events and /events/shift-your-summer were
  // listed here, yet Search Console shows 33 event URLs earning impressions at
  // positions 3.6-7.7 — Google found them through internal links and share
  // cards. They are the best-converting class on the site (299 impressions, 7
  // clicks, 2.34% CTR in the week to 2026-09-18, against a 1.03% site average).
  // loadEventsListing() returns approved UPCOMING events only, so a page leaves
  // the sitemap the day after it happens without any expiry logic here.
  //
  // A repeating event lists only its next date. Every date of a weekly series
  // was listed (187 of 370 event URLs on 2026-11-12, 22 for one workshop), and
  // Google left 175 pages "Discovered, not indexed", guides among them, while
  // it worked through near-identical dates. Later dates stay reachable from
  // the next date's page and the host page.
  // A series with enough dates is listed at its lasting page
  // (/events/series/..., calendar plan bet 4), which always shows the next
  // date; the dated pages name it as their canonical.
  let eventEntries: MetadataRoute.Sitemap = []
  try {
    eventEntries = (await loadEventsForSearch()).map((e) => ({
      url: e.url,
      changeFrequency: 'weekly' as const,
      priority: e.series ? 0.7 : 0.6,
    }))
  } catch {
    // DB unreachable — ship the rest.
  }

  // Host pages: groups that run walks and rides often enough to follow
  // (lib/hosts.ts). People search for a group's name plus "rides".
  let hostEntries: MetadataRoute.Sitemap = []
  try {
    hostEntries = (await listQualifiedHosts()).map((id) => ({
      url: `${SITE_URL}${hostPath(id)}`,
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    }))
  } catch {
    // DB unreachable — ship the rest.
  }

  // Street pages (route notes, Shift 01763): one per street with bike notes,
  // listed once the route_notes switch is on for everyone.
  let streetEntries: MetadataRoute.Sitemap = []
  try {
    if (await readNotesSwitch()) {
      streetEntries = (await listNoteStreets()).map((s) => ({
        url: `${SITE_URL}${streetPath(s.town, s.street)}`,
        ...(s.latest_at ? { lastModified: new Date(s.latest_at) } : {}),
        changeFrequency: 'weekly' as const,
        priority: 0.5,
      }))
    }
  } catch {
    // DB unreachable — ship the rest.
  }

  return [
    ...staticEntries,
    ...townEntries,
    ...roamEntries,
    ...trailEntries,
    ...guideEntries,
    ...schoolEntries,
    ...loganEntries,
    ...pairEntries,
    ...eventEntries,
    ...hostEntries,
    ...streetEntries,
  ]
}
