import Image from 'next/image'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { KIT_MAP_FROM, kitTown, type KitMap } from '@/lib/towns/kit'
import TownKit from './TownKit'
import KitOrderMap from './KitOrderMap'

/**
 * "A free getting-around kit for your <town> home" on a town page (PLG L-31).
 * Shown only for the towns in lib/towns/kit.ts. The picture is the kit
 * itself: a real Nearby sheet and lesson card as printed. The count and the
 * map of streets that ordered appear from KIT_MAP_FROM homes.
 */
async function loadKitMap(town: string): Promise<KitMap> {
  try {
    const { data } = await createServerSupabaseClient().rpc('get_town_kit_map', { p_town: town })
    const d = (data ?? {}) as Partial<KitMap>
    return { homes: Number(d.homes ?? 0), streets: Array.isArray(d.streets) ? d.streets : [] }
  } catch {
    return { homes: 0, streets: [] }
  }
}

export default async function TownKitSection({ townSlug, townName }: { townSlug: string; townName: string }) {
  if (!kitTown(townSlug)) return null
  const map = await loadKitMap(townSlug)
  const showMap = map.homes >= KIT_MAP_FROM
  return (
    <section id="kit" aria-labelledby="kit-h" className="scroll-mt-28 bg-white px-6 py-12 lg:px-8 lg:py-16">
      <div className="mx-auto grid max-w-[1120px] gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:gap-12">
        <figure>
          {showMap ? (
            <>
              <KitOrderMap map={map} />
              <figcaption className="mt-2 text-[0.9375rem] font-semibold text-navy">
                {map.homes} homes in {townName} have their kit
              </figcaption>
            </>
          ) : (
            <>
              <Image
                src="/images/towns/kit-boston.jpg"
                alt={`The kit: a map of the T stops, buses, Bluebikes docks and bike routes near one ${townName} home, and a card with the free lesson offer`}
                width={1200}
                height={900}
                sizes="(min-width: 1024px) 540px, 100vw"
                className="h-auto w-full rounded-[16px] border border-navy/10"
              />
              <figcaption className="mt-2 text-[0.875rem] text-ink-soft">A real kit, made for an address in Jamaica Plain.</figcaption>
            </>
          )}
        </figure>
        <div>
          <h2 id="kit-h" className="font-serif text-[clamp(1.75rem,3.2vw,2.375rem)] font-normal leading-[1.1] text-navy">
            A free getting-around kit for your {townName} home
          </h2>
          <p className="mt-3 max-w-[52ch] text-[1.0625rem] leading-relaxed text-ink-soft">
            A printed map of the T stops, buses and Bluebikes docks nearest your door, with the walk to each, plus the bike routes nearby and a free bike lesson.
          </p>
          <div className="mt-6">
            <TownKit townSlug={townSlug} townName={townName} />
          </div>
        </div>
      </div>
    </section>
  )
}
