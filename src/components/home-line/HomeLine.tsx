import Image from 'next/image'
import TrackedLink from '@/components/TrackedLink'
import StoreBadges from '@/components/StoreBadges'
import { ArrowRight, Heart } from 'lucide-react'
import type { HomeData } from '@/lib/home/load'
import { addDays } from '@/lib/home/load'
import { SITE_LOCALE_TAG, siteDate, translator, withLang, type SiteLocale } from '@/lib/site-i18n'
import { homeLineStrings } from '@/lib/site-strings/home-line'
import LineNav from './LineNav'
import ThisWeek from './ThisWeek'
import PlanRoute from './PlanRoute'
import NearMeButton from './NearMeButton'
import WeekMap from './WeekMap'
import './home-line.css'

/**
 * The home page, "the line" (Keith picked it 2026-12-10 from three mockups in
 * docs/mockups-2026-12-home). Who we are and what's on this week first, then
 * a stop for each thing people come to us for. A transit line across the top
 * is the page's own menu.
 */

const Arrow = () => <ArrowRight size={18} className="hl-arrow" aria-hidden="true" />

/** Four trails people near Boston know, with photos credited where they're shown. */
const TRAILS = [
  { id: 'somerville-community-path', name: 'Somerville Community Path', kind: 'hl.k_rail', miles: '3.2', img: '/home/community-path.jpg', credit: '4300streetcar, CC BY 4.0' },
  { id: 'minuteman-bikeway', name: 'Minuteman Bikeway', kind: 'hl.k_rail', miles: '10', img: '/home/minuteman-bikeway.jpg', credit: 'Daderot, public domain', pd: true },
  { id: 'charles-river-paths', name: 'Charles River paths', kind: 'hl.k_river', miles: '17', img: '/home/charles-river-path.jpg', credit: '4300streetcar, CC BY 4.0' },
  {
    id: 'independence-greenway', name: 'Independence Greenway', kind: 'hl.k_woods', miles: '4.6',
    img: 'https://xyqcpgwbqrhykpgpqbdi.supabase.co/storage/v1/object/public/roam-images/trails/independence-greenway.jpg',
    credit: 'John Phelan, CC BY-SA 4.0',
  },
] as const

const Bars = () => <span className="hl-bars" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /></span>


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
    ? siteDate(locale, data.contest.closes, { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'America/New_York' })
    : ''
  const wrdTile = data.wrd ? new Date(`${data.wrd.date}T12:00:00Z`) : null
  const tag = locale === 'zh-Hans' ? 'zh-CN' : locale

  const stops = [
    { id: 'this-week', label: t('hl.stop_week'), sub: t('hl.stop_week_sub', { n: week.length }) },
    { id: 'lessons', label: t('hl.stop_lessons'), sub: t('hl.stop_lessons_sub') },
    { id: 'plan', label: t('hl.stop_plan'), sub: t('hl.stop_plan_sub') },
    { id: 'trails', label: t('hl.stop_trails'), sub: t('hl.stop_trails_sub', { n: data.trails || TRAILS.length }) },
    { id: 'organizations', label: t('hl.stop_orgs'), sub: t('hl.stop_orgs_sub') },
    { id: 'about', label: t('hl.stop_about'), sub: t('hl.stop_about_sub') },
  ]

  return (
    <main className="hl" lang={SITE_LOCALE_TAG[locale]}>
      <section className="hl-top">
        <div className="hl-wrap">
          <div>
            <h1>{t('hl.h1')}</h1>
            <p className="hl-lede">{t('hl.lede')}</p>
            <NearMeButton label={t('hl.top_cta')} />
          </div>
          {week.length > 0 && <WeekMap events={week} label={t('hl.week_count', { n: week.length })} caption={t('hl.map_cap')} />}
        </div>
      </section>

      <LineNav stops={stops} label={t('hl.line_label')} more={t('hl.line_more')} back={t('hl.line_back')} />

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
            s={{
              all: t('hl.f_all'), easy: t('hl.f_easy'), rides: t('hl.f_rides'), walks: t('hl.f_walks'), near: t('hl.f_near'), away: t('hl.away'), miles: t('hl.miles'),
              nearWait: t('hl.f_near_wait'), nearFail: t('hl.f_near_fail'), empty: t('hl.empty'), waits: t('hl.waits'),
              lvl_easy: t('hl.lvl_easy'), lvl_moderate: t('hl.lvl_moderate'), lvl_rec: t('hl.lvl_rec'),
              k_walk: t('hl.k_walk'), k_ride: t('hl.k_ride'), k_transit: t('hl.k_transit'), k_class: t('hl.k_class'),
              photo: t('hl.from'),
            }}
          />
          {/* The kind pages are English only so far. */}
          {locale === 'en' && (
            <p className="hl-kinds">
              <TrackedLink placement="home_week" audience="individual" className="hl-more" href="/events/group-rides">{t('hl.more_rides')} <Arrow /></TrackedLink>
              <TrackedLink placement="home_week" audience="individual" className="hl-more" href="/events/walking-groups">{t('hl.more_walks')} <Arrow /></TrackedLink>
            </p>
          )}
        </div>
      </section>

      {data.contest && (
        <section className="hl-cb" aria-labelledby="hl-cb-h">
          <div className="hl-wrap hl-cbin">
            <div className="hl-cbpic">
              <div className="hl-ph16">
                <Image className="hl-fill" src="/challenges/commercial-break/hero-medford-tufts.jpg" alt={t('hl.cb_alt')} fill sizes="(max-width: 760px) 100vw, 560px" />
                <span className="hl-cr">{t('hl.cb_photo')}</span>
              </div>
              <Bars />
            </div>
            <div>
              <h2 id="hl-cb-h">Commercial Break</h2>
              <p className="hl-cbnow">{t('hl.cb_ours')}<span>{t('hl.cb_close', { date: closeDay })}</span></p>
              <p className="hl-cblede">{t('hl.cb_body')}</p>
              <div className="hl-cbrow">
                <p className="hl-cbprize"><b>$500</b><span>{t('hl.cb_prize1')}</span></p>
                <p className="hl-cbprize"><b>$1,125</b><span>{t('hl.cb_prize2')}</span></p>
              </div>
              <TrackedLink placement="home_contest" audience="individual" className="hl-cbbtn" href={L(data.contest.href)}>{t('hl.cb_cta')} <Arrow /></TrackedLink>
            </div>
          </div>
        </section>
      )}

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

      <section className="hl-stop flush" id="trails" aria-labelledby="hl-trails-h">
        <div className="hl-wrap">
          <div className="hl-sh">
            <h2 id="hl-trails-h">{t('hl.trails_title')}</h2>
            {data.trails > 0 && <span className="hl-ct">{t('hl.trails_sub', { n: data.trails })}</span>}
            <span className="hl-sp" />
            <TrackedLink placement="home_trails" audience="individual" className="hl-more" href={L('/trails')}>{t('hl.trails_all')} <Arrow /></TrackedLink>
          </div>
          <div className="hl-plc">
            {TRAILS.map((tr) => (
              <TrackedLink placement="home_trails" audience="individual" key={tr.id} className="hl-pl" href={L(`/trails/${tr.id}`)}>
                <div className="hl-ph">
                  <Image className="hl-fill" src={tr.img} alt="" fill sizes="(max-width: 760px) 70vw, 290px" />
                  <span className="hl-cr">{t('hl.photo', { who: 'pd' in tr ? `Daderot, ${t('hl.public_domain')}` : tr.credit })}</span>
                </div>
                <h3>{tr.name}</h3>
                <p>{t(tr.kind)}<span className="hl-tag">{tr.miles} {t('hl.miles')}</span></p>
              </TrackedLink>
            ))}
          </div>
        </div>
      </section>


      <section className="hl-stop" id="organizations" aria-labelledby="hl-orgs-h">
        <div className="hl-wrap hl-two">
          <div className="hl-panel">
            <h2 id="hl-orgs-h">{t('hl.orgs_title')}</h2>
            <p>{t('hl.orgs_sub')}</p>
            <div className="hl-orgs">
              <TrackedLink placement="home_orgs" audience="employer" href={L('/shift/employers')}>{t('hl.org_emp')}<small>{t('hl.org_emp_d')}</small></TrackedLink>
              <TrackedLink placement="home_orgs" audience="school" href={L('/shift/schools')}>{t('hl.org_sch')}<small>{t('hl.org_sch_d')}</small></TrackedLink>
              <TrackedLink placement="home_orgs" audience="town" href={L('/shift/towns')}>{t('hl.org_town')}<small>{t('hl.org_town_d')}</small></TrackedLink>
              <TrackedLink placement="home_orgs" audience="partner" href={L('/events/submit')}>{t('hl.org_host')}<small>{t('hl.org_host_d')}</small></TrackedLink>
            </div>
          </div>
          <div className="hl-shift">
            <div className="hl-shift-tx">
              <h2>{t('hl.shift_title')}</h2>
              <p>{t('hl.shift_body')}</p>
              <StoreBadges iosUrl={iosUrl} androidUrl={androidUrl} placement="home_shift" audience="individual" className="hl-store" />
            </div>
            <figure className="hl-shift-shot">
              <Image src="/home/shift-around-you-card.jpg" alt={t('hl.shift_alt')} width={414} height={400} sizes="(max-width: 760px) 90vw, 520px" />
              <figcaption>{t('hl.shift_cap')}</figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section className="hl-stop hl-who-band" id="about" aria-labelledby="hl-about-h">
        <div className="hl-wrap hl-who">
          <figure>
            <div className="hl-wp">
              <Image className="hl-fill" src="/home/walk-ride-day-2014.jpg" alt={t('hl.about_alt')} fill sizes="(max-width: 760px) 100vw, 620px" />
            </div>
            <figcaption>{t('hl.about_photo')}</figcaption>
          </figure>
          <div className="hl-who-tx">
            <h2 id="hl-about-h">{t('hl.about_title')}</h2>
            <p>{t('hl.about_body')}</p>
            {data.wrd && wrdTile && (
              <div className="hl-wrd">
                <span className="hl-dt" aria-hidden="true">
                  <b>{wrdTile.toLocaleDateString(tag, { weekday: 'short', timeZone: 'UTC' })}</b>
                  <i>{wrdTile.getUTCDate()}</i>
                </span>
                <div>
                  <b>{t('hl.wrd_title', { date: longDay(data.wrd.date) })}</b>
                  <span>{t('hl.wrd_body')}</span>
                  <TrackedLink placement="home_about" audience="individual" className="hl-more" href={L('/programs/walk-ride-days')}>{t('hl.wrd_link')} <Arrow /></TrackedLink>
                </div>
              </div>
            )}
            <div className="hl-wl">
              <TrackedLink placement="home_about" audience="individual" className="hl-more" href={L('/about')}>{t('hl.story')} <Arrow /></TrackedLink>
              <TrackedLink placement="home_about" audience="donor" className="hl-btn don" href={L('/donate')}><Heart size={17} aria-hidden="true" />{t('hl.donate')}</TrackedLink>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
