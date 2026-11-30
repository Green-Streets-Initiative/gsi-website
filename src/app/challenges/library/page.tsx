import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import HtmlLang from '@/components/HtmlLang'
import { fetchLibrary, LICENSE, withPreview } from '../[slug]/_lib/api'
import { SignHero, StreetSection } from '../[slug]/_components/street'
import { translator, withLang } from '@/lib/site-i18n'
import { siteLocale } from '@/lib/site-locale'
import { callStrings } from '@/lib/site-strings/creative-calls'

/**
 * The open library: every photo, meme and artwork sent to the monthly calls
 * that passed the automatic check, shared under CC BY-NC 4.0 (free to use
 * with credit, not to make money: Keith 2026-11-30), each with
 * its credit line and the original to download. Any town, group or paper can
 * use them. Not-found to the public while the creative_challenges switch is
 * off (a call's preview key opens it).
 */
export const dynamic = 'force-dynamic'

type Search = Promise<{ preview?: string | string[]; lang?: string | string[]; call?: string | string[] }>

export async function generateMetadata({ searchParams }: { searchParams: Search }): Promise<Metadata> {
  const sp = await searchParams
  const t = translator(callStrings, await siteLocale(sp.lang))
  return {
    title: `${t('lib.title')} | Green Streets Initiative`,
    description: t('lib.lede'),
    alternates: { canonical: '/challenges/library' },
    robots: typeof sp.preview === 'string' ? { index: false, follow: false } : undefined,
  }
}

export default async function Page({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams
  const preview = typeof sp.preview === 'string' ? sp.preview.slice(0, 64) : ''
  const call = typeof sp.call === 'string' ? sp.call : ''
  const locale = await siteLocale(sp.lang)
  const t = translator(callStrings, locale)
  const data = await fetchLibrary(preview).catch(() => null)
  if (!data) notFound()
  const link = (path: string) => withLang(withPreview(path, preview), locale)
  const entries = call ? data.entries.filter((e) => e.call === call) : data.entries
  const tabs = [{ slug: '', title: t('lib.all') }, ...data.calls]

  return (
    <div className="street">
      <HtmlLang locale={locale} />
      <Nav variant="light" street locale={locale} />
      <main className="bg-cream">
        <SignHero
          title={t('lib.title')}
          lede={<p>{t('lib.lede')}</p>}
          after={
            <div className="mt-5 flex flex-wrap gap-2" role="tablist">
              {tabs.map((x) => (
                <Link key={x.slug || 'all'} role="tab" aria-selected={call === x.slug}
                  href={link(x.slug ? `/challenges/library?call=${x.slug}` : '/challenges/library')}
                  className={`inline-flex min-h-[44px] items-center rounded-full border-2 px-5 text-[16px] font-bold ${call === x.slug ? 'border-navy bg-navy text-white' : 'border-navy/[0.16] bg-white text-navy hover:border-navy/40'}`}>
                  {x.title}
                </Link>
              ))}
            </div>
          }
        />

        <StreetSection tone="white">
          {entries.length === 0 ? (
            <div className="max-w-[560px]">
              <p className="text-[1.0625rem] leading-relaxed text-navy">{t('lib.empty')}</p>
              <div className="mt-5 flex flex-wrap gap-x-6">
                {data.calls.map((x) => (
                  <Link key={x.slug} href={link(`/challenges/${x.slug}`)} className="inline-flex min-h-[44px] items-center font-bold text-forest underline-offset-4 hover:underline">
                    {x.title} &rarr;
                  </Link>
                ))}
              </div>
            </div>
          ) : (
            <ul className="columns-1 gap-6 sm:columns-2 lg:columns-3">
              {entries.map((e) => (
                <li key={e.id} className="mb-8 break-inside-avoid">
                  <Link href={link(`/challenges/${e.call}/e/${e.id}`)} className="block">
                    {e.image_url && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={e.image_url} alt={e.says} loading="lazy" width={e.image_width ?? undefined} height={e.image_height ?? undefined}
                        className="h-auto w-full rounded-[14px] bg-cream" />
                    )}
                  </Link>
                  <p className="mt-2 font-bold leading-snug text-navy">{e.title}</p>
                  {e.credit_line && <p className="mt-0.5 text-[15px] text-ink-soft">{e.credit_line}</p>}
                  {e.download_url && (
                    <a href={e.download_url} className="mt-1 inline-flex min-h-[44px] items-center text-[15px] font-bold text-forest underline-offset-4 hover:underline">
                      {t('lib.download')}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          )}
        </StreetSection>

        <StreetSection closing>
          <h2 className="font-headline text-[1.375rem] font-extrabold text-navy">{t('lib.how')}</h2>
          <p className="mt-2 max-w-[640px] text-[16px] leading-relaxed text-navy">
            {t('lib.how_d')}{' '}
            <a href={LICENSE.url} target="_blank" rel="noopener noreferrer" className="font-bold text-forest underline underline-offset-4">{LICENSE.name}</a>
          </p>
          <div className="mt-6 flex flex-wrap gap-x-6">
            {data.calls.map((x) => (
              <Link key={x.slug} href={link(`/challenges/${x.slug}`)} className="inline-flex min-h-[44px] items-center font-bold text-navy underline-offset-4 hover:underline">
                {t('lib.send')}: {x.title} &rarr;
              </Link>
            ))}
          </div>
        </StreetSection>
      </main>
      <Footer variant="light" locale={locale} />
    </div>
  )
}
