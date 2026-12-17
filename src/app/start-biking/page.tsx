import type { Metadata } from 'next'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import HtmlLang from '@/components/HtmlLang'
import { PHOTOS } from '@/components/together/photos'
import { GSI_FONT } from '@/app/move-in/sign'
import { translator, withLang } from '@/lib/site-i18n'
import { siteLocale } from '@/lib/site-locale'
import { startBikingStrings } from '@/lib/site-strings/start-biking'

type Props = { searchParams: Promise<{ lang?: string | string[] }> }

const URL = 'https://www.gogreenstreets.org/start-biking'

/** The bike lessons page's own street photo (Unsplash License), for the lesson answer. */
const LESSON_PHOTO = {
  src: '/bike-lessons/washington-st-boston.jpg', width: 1400, height: 934,
  credit: 'Aaron Doucett / Unsplash', url: 'https://unsplash.com/@adoucett', position: '55% 35%',
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const t = translator(startBikingStrings, await siteLocale((await searchParams).lang))
  const image = { url: PHOTOS.gilman.src, width: PHOTOS.gilman.width, height: PHOTOS.gilman.height, alt: t('neighbor_alt') }
  return {
    title: t('meta.title'),
    description: t('meta.description'),
    alternates: { canonical: URL },
    openGraph: { title: t('title'), description: t('meta.description'), url: URL, siteName: 'Green Streets Initiative', type: 'website', images: [image] },
    twitter: { card: 'summary_large_image', title: t('title'), description: t('meta.description'), images: [image.url] },
  }
}

/**
 * gogreenstreets.org/start-biking (Keith 2026-12-17, mockup direction B):
 * one question, two pictured answers. Never ridden or wobbly: the free
 * lesson form (/bike-lessons#street-lesson, 17 of 17 matched Nov 13 to
 * Dec 11). Can ride but traffic worries them: a neighbor who rides the
 * first trip with them (/together/start, three questions, no account).
 */
export default async function Page({ searchParams }: Props) {
  const locale = await siteLocale((await searchParams).lang)
  const t = translator(startBikingStrings, locale)
  const answers = [
    {
      href: withLang('/bike-lessons?utm_source=start-biking#street-lesson', locale),
      photo: { ...LESSON_PHOTO, alt: t('lesson_alt') },
      answer: t('lesson_answer'),
      what: t('lesson_what'),
    },
    {
      href: withLang('/together/start?utm_source=start-biking', locale),
      photo: { ...PHOTOS.gilman, position: '50% 50%', alt: t('neighbor_alt') },
      answer: t('neighbor_answer'),
      what: t('neighbor_what'),
    },
  ]
  return (
    <>
      <HtmlLang locale={locale} />
      <Nav variant="light" locale={locale} />
      <main className="street min-h-[80dvh] bg-cream pb-16 text-navy" style={{ paddingTop: '60px', fontFamily: GSI_FONT }}>
        <div className="mx-auto grid w-full max-w-[1200px] gap-6 px-4 pt-6 sm:px-6 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)] md:items-center md:gap-12 md:pt-14">
          <div className="grid gap-4">
            <h1 className="font-display text-[clamp(32px,4.6vw,52px)] font-extrabold leading-[1.05] text-balance">{t('title')}</h1>
            <div className="flex flex-wrap gap-2">
              {[t('tag_free'), t('tag_minute')].map((x) => (
                <span key={x} className="inline-flex min-h-[30px] items-center rounded-full bg-forest/10 px-3 text-[14px] font-bold text-forest">{x}</span>
              ))}
            </div>
            <h2 className="mt-1 text-[clamp(19px,2vw,22px)] font-bold leading-snug">{t('question')}</h2>
            <Link href={withLang('/events?level=easy', locale)} className="order-last hidden min-h-[44px] items-center text-[16px] font-bold text-forest underline underline-offset-4 md:flex">
              {t('group')}
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-6">
            {answers.map((a) => (
              <Link key={a.href} href={a.href} className="group block overflow-hidden rounded-[18px] border-[1.5px] border-navy/15 bg-white transition-colors hover:border-forest focus-visible:outline-2 focus-visible:outline-forest">
                <figure className="relative h-[150px] overflow-hidden bg-navy/10 sm:h-[260px] md:h-[300px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={a.photo.src} alt={a.photo.alt} width={a.photo.width} height={a.photo.height} loading="eager"
                    className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: a.photo.position }} />
                  <figcaption className="absolute bottom-2 right-2 rounded-md bg-[rgba(25,26,46,.6)] px-2 py-0.5 text-[13px] leading-snug text-white">
                    {/* Text only: the card is already a link. */}
                    {a.photo.credit.endsWith('/ Unsplash') ? `Photo: ${a.photo.credit.replace(' / Unsplash', '')} on Unsplash` : a.photo.credit}
                  </figcaption>
                </figure>
                <span className="flex items-center gap-3 px-4 py-3 sm:px-5 sm:py-4">
                  <span className="flex-1">
                    <span className="block text-[17px] font-bold leading-snug sm:text-[20px]">{a.answer}</span>
                    <span className="block text-[15px] leading-snug text-navy/80 sm:text-[16px]">{a.what}</span>
                  </span>
                  <ChevronRight className="h-6 w-6 shrink-0 text-forest transition-transform group-hover:translate-x-0.5" aria-hidden />
                </span>
              </Link>
            ))}
          </div>
          <Link href={withLang('/events?level=easy', locale)} className="flex min-h-[44px] items-center text-[16px] font-bold text-forest underline underline-offset-4 md:hidden">
            {t('group')}
          </Link>
        </div>
      </main>
      <Footer variant="light" locale={locale} />
    </>
  )
}
