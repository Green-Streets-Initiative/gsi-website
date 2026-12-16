import Image from 'next/image'
import TrackedLink from '@/components/TrackedLink'
import StoreBadges from '@/components/StoreBadges'
import { ArrowRight, Heart } from 'lucide-react'
import type { HomeData } from '@/lib/home/load'
import { addDays } from '@/lib/home/load'
import { SITE_LOCALE_TAG, siteDate, translator, withLang, type SiteLocale } from '@/lib/site-i18n'
import { homeLineStrings } from '@/lib/site-strings/home-line'
import ThisWeek from './ThisWeek'
import PlanRoute from './PlanRoute'
import NearMeButton from './NearMeButton'
import './home-line.css'

/**
 * The home page (Keith picked it 2026-12-15 from the mockups in
 * docs/mockups-2026-12-home-v2): the mission over a photo of a path people
 * walk and bike, then this week's rides and walks on the Events Calendar's
 * own cards, then the doors people come to us for. About three screens.
 */

const Arrow = () => <ArrowRight size={18} className="hl-arrow" aria-hidden="true" />



export default function HomeLine({
  data, locale, iosUrl, androidUrl,
}: { data: HomeData; locale: SiteLocale; iosUrl: string; androidUrl: string }) {
  const t = translator(homeLineStrings, locale)
  const L = (href: string) => withLang(href, locale)
  const { week, today } = data

  // The weekend days still ahead in the next seven, for the day filters.
  const weekend = Array.from({ length: 7 }, (_, i) => addDays(today, i))
    .filter((d) => [0, 6].includes(new Date(`${d}T12:00:00Z`).getUTCDay()))
    .filter((d) => week.some((e) => e.date === d))

  const longDay = (ymd: string) =>
    siteDate(locale, `${ymd}T12:00:00Z`, { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' })
  const closeDay = data.contest
    ? siteDate(locale, data.contest.closes, { month: 'long', day: 'numeric', timeZone: 'America/New_York' })
    : ''

  const contest = data.contest && (
    <TrackedLink placement="home_contest" audience="individual" className="hl-cbx" href={L(data.contest.href)} key="contest">
      <span className="hl-cbx-ph">
        <Image className="hl-fill" src="/challenges/commercial-break/hero-medford-tufts.jpg" alt={t('hl.cb_alt')} fill sizes="(max-width: 760px) 90vw, 300px" />
      </span>
      <h3>{t('hl.cb_name')}</h3>
      <p>{t('hl.cb_ours')}. <b>$500</b> {t('hl.cb_prize1')}.</p>
      <p>{t('hl.cb_close', { date: closeDay })}</p>
      <span className="hl-cbx-go">{t('hl.cb_cta')} <Arrow /></span>
      <small>{t('hl.cb_photo')}</small>
    </TrackedLink>
  )

  return (
    <main className="hl" lang={SITE_LOCALE_TAG[locale]}>
      <section className="hl-hero">
        <Image className="hl-fill hl-hero-ph" src="/images/together/charles-river-path.jpg" alt={t('hl.hero_alt')} fill priority sizes="100vw" />
        <div className="hl-wrap hl-hero-tx">
          <h1>{t('hl.h1')}</h1>
          <p className="hl-lede">{t('hl.lede')}</p>
          <div className="hl-acts">
            <NearMeButton label={t('hl.top_cta')} />
            <TrackedLink placement="home_top" audience="individual" className="hl-btn ghost" href={L('/bike-lessons')}>{t('hl.top_lesson_cta')}</TrackedLink>
          </div>
        </div>
      </section>
      <p className="hl-wrap hl-hero-cr">{t('hl.photo', { who: '4300streetcar, CC BY 4.0' })}</p>

      <section className="hl-stop" id="this-week" aria-labelledby="hl-week-h">
        <div className="hl-wrap">
          <div className="hl-sh">
            <h2 id="hl-week-h">{t('hl.week_title')}</h2>
            {week.length > 0 && <span className="hl-ct">{t('hl.week_count', { n: week.length })}</span>}
            <span className="hl-sp" />
            <TrackedLink placement="home_week" audience="individual" className="hl-more" href={L('/events')}>{t('hl.week_all')} <Arrow /></TrackedLink>
          </div>
          <ThisWeek
            events={week}
            weekend={weekend}
            locale={locale}
            aside={contest}
            s={{
              all: t('hl.f_all'), easy: t('hl.f_easy'), rides: t('hl.f_rides'), walks: t('hl.f_walks'), near: t('hl.f_near'), away: t('hl.away'), miles: t('hl.miles'),
              nearWait: t('hl.f_near_wait'), nearFail: t('hl.f_near_fail'), empty: t('hl.empty'), waits: t('hl.waits'),
              lvl_easy: t('hl.lvl_easy'), lvl_moderate: t('hl.lvl_moderate'), lvl_rec: t('hl.lvl_rec'),
              k_walk: t('hl.k_walk'), k_ride: t('hl.k_ride'), k_transit: t('hl.k_transit'), k_class: t('hl.k_class'),
              photo: t('hl.from'), reset: t('hl.f_reset'), more: t('hl.week_more', { n: week.length }), moreHref: L('/events'),
            }}
          />
        </div>
      </section>

      <section className="hl-stop flush" id="lessons" aria-labelledby="hl-lesson-h">
        <div className="hl-wrap hl-two">
          <TrackedLink placement="home_lessons" audience="individual" className="hl-lesson" href={L('/bike-lessons')}>
            <Image className="hl-fill" src="/home/hero-washington-st.jpg" alt={t('hl.lesson_alt')} fill sizes="(max-width: 760px) 100vw, 600px" />
            <span className="hl-cr">{t('hl.photo', { who: '4300streetcar, CC BY 4.0' })}</span>
            <div className="hl-lesson-tx">
              <h2 id="hl-lesson-h">{t('hl.lesson_title')}</h2>
              <p>{t('hl.lesson_body')}</p>
              <span className="hl-btn">{t('hl.lesson_cta')} <Arrow /></span>
              <small>{t('hl.lesson_note')}</small>
            </div>
          </TrackedLink>
          <div className="hl-panel" id="plan">
            <h2>{t('hl.plan_title')}</h2>
            <p>{t('hl.plan_sub')}</p>
            <PlanRoute
              locale={locale}
              s={{ from: t('hl.plan_from'), to: t('hl.plan_to'), fromPh: t('hl.plan_from_ph'), toPh: t('hl.plan_to_ph'), go: t('hl.plan_go'), busy: t('hl.plan_busy'), need: t('hl.plan_need') }}
            />
          </div>
        </div>
      </section>

      <section className="hl-app" aria-labelledby="hl-app-h">
        <div className="hl-wrap hl-app-in">
          <div className="hl-app-tx">
            <h2 id="hl-app-h">{t('hl.shift_title')}</h2>
            <p>{t('hl.shift_body')}</p>
            <StoreBadges iosUrl={iosUrl} androidUrl={androidUrl} placement="home_shift" audience="individual" className="hl-store" />
            {data.wrd && (
              <p className="hl-app-wrd">
                <TrackedLink placement="home_shift" audience="individual" href={L('/programs/walk-ride-days')}>
                  <b>{t('hl.wrd_title', { date: longDay(data.wrd.date) })}</b>
                </TrackedLink>{' '}
                {t('hl.wrd_body')}
              </p>
            )}
          </div>
          <div className="hl-phones">
            <div className="hl-phone">
              <Image src="/images/shift-app/roam-charles-loop.png" alt={t('hl.shift_alt')} width={560} height={1214} sizes="(max-width: 760px) 200px, 280px" />
            </div>
            <div className="hl-phone">
              <Image src="/home/app-prize-won.png" alt={t('hl.shift_alt2')} width={1170} height={2232} sizes="(max-width: 760px) 200px, 280px" />
            </div>
          </div>
        </div>
      </section>

      <section className="hl-stop" id="organizations" aria-labelledby="hl-orgs-h">
        <div className="hl-wrap">
          <h2 id="hl-orgs-h" className="hl-h2">{t('hl.orgs_title')}</h2>
          <p className="hl-sub">{t('hl.orgs_sub')}</p>
          {/* Each door uses its own page's opening line; a picture only where we have a real one (Keith 2026-12-15). */}
          <div className="hl-doors">
            <TrackedLink placement="home_orgs" audience="employer" className="hl-door wide" href={L('/shift/employers')}>
              <div className="hl-door-tx"><h3>{t('hl.org_emp')} <Arrow /></h3><p>{t('hl.org_emp_d')}</p></div>
              <span className="hl-door-fig"><span className="hl-door-pic team"><Image className="hl-fill" src="/home/door-employers-stats.jpg" alt={t('hl.org_emp_alt')} fill sizes="(max-width: 760px) 90vw, 420px" /></span><span className="hl-door-cap">{t('hl.sample_team')}</span></span>
            </TrackedLink>
            <TrackedLink placement="home_orgs" audience="school" className="hl-door" href={L('/shift/schools')}>
              <div className="hl-door-tx"><h3>{t('hl.org_sch')} <Arrow /></h3><p>{t('hl.org_sch_d')}</p></div>
            </TrackedLink>
            <TrackedLink placement="home_orgs" audience="partner" className="hl-door" href={L('/events/submit')}>
              <div className="hl-door-tx"><h3>{t('hl.org_host')} <Arrow /></h3><p>{t('hl.org_host_d')}</p></div>
            </TrackedLink>
            <TrackedLink placement="home_orgs" audience="town" className="hl-door wide" href={L('/shift/towns')}>
              <div className="hl-door-tx"><h3>{t('hl.org_town')} <Arrow /></h3><p>{t('hl.org_town_d')}</p></div>
              <span className="hl-door-fig"><span className="hl-door-pic map"><Image className="hl-fill" src="/home/door-towns-map.png" alt={t('hl.org_town_alt')} fill sizes="(max-width: 760px) 90vw, 420px" /></span><span className="hl-door-cap">{t('hl.town_cap')}</span></span>
            </TrackedLink>
          </div>
        </div>
      </section>

      <section className="hl-who-band" id="about" aria-labelledby="hl-about-h">
        <div className="hl-wrap hl-who">
          <figure>
            <div className="hl-wp">
              <Image className="hl-fill" src="/home/walk-ride-day-2014.jpg" alt={t('hl.about_alt')} fill sizes="(max-width: 760px) 100vw, 560px" />
            </div>
            <figcaption>{t('hl.about_photo')}</figcaption>
          </figure>
          <div className="hl-who-tx">
            <h2 id="hl-about-h">{t('hl.about_title')}</h2>
            <p>{t('hl.about_body')}</p>
            <div className="hl-wl">
              <TrackedLink placement="home_about" audience="donor" className="hl-btn don" href={L('/donate')}><Heart size={17} aria-hidden="true" />{t('hl.donate')}</TrackedLink>
              <TrackedLink placement="home_about" audience="individual" className="hl-btn line" href={L('/about')}>{t('hl.story')}</TrackedLink>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
