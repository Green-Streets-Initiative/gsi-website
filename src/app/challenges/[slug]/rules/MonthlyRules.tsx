import Link from 'next/link'
import { callKind, fullDay, teenOpen, type ChallengeView } from '../_lib/api'
import { siteTime, translator, type SiteLocale } from '@/lib/site-i18n'
import { creativeRulesStrings, rich } from '@/lib/site-strings/challenges'
import { callRulesStrings } from '@/lib/site-strings/creative-calls'

const ET = 'America/New_York'

/**
 * Official rules for a monthly call (Photo, Art and Meme of the Month):
 * the contest rules' eligibility, privacy and liability, with what differs
 * for an open call: a staff pick each month, the CC BY-NC 4.0 license plus
 * GSI's own license, photo, art
 * and people requirements, and three picks per person a year. From 9:55 AM
 * ET on Mar 1, 2027 (teenOpen) they also cover 13 to 17 with a parent's OK.
 */
export default function MonthlyRules({ c, locale }: { c: ChallengeView; locale: SiteLocale }) {
  const t = translator(callRulesStrings, locale)
  const kind = callKind(c.slug)
  const px = (c.min_long_side ?? 2000).toLocaleString('en-US')
  const at = (iso: string) => locale === 'en'
    ? `${new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: ET })} Eastern Time on ${fullDay(iso)}`
    : translator(creativeRulesStrings, locale)('at', { time: siteTime(locale, iso, { hour: 'numeric', minute: '2-digit', timeZone: ET }), date: fullDay(iso, locale) })
  const end = new Date(new Date(c.entries_close_at).getTime() - 60_000).toISOString()
  const amount = c.prizes[0]?.amount ?? '$50'
  const teen = teenOpen(c.slug)

  return (
    <>
      <S n={1} title={t('s1.title')}><P>{t('s1.p1', { title: c.title })}</P></S>
      <S n={2} title={t('s2.title')}>
        <P>{t(teen ? 's2.p1_open' : 's2.p1')}</P>
        {teen && <P>{t('s2.teen')}</P>}
      </S>
      <S n={3} title={t('s3.title')}><P>{t('s3.p1', { open: at(c.opens_at), close: at(end) })}</P></S>
      <S n={4} title={t('s4.title')}>
        <Ul items={[
          t('s4.make', { what: t(kind === 'meme' ? 'what.meme' : kind === 'art' ? 'what.art' : 'what.photo') }),
          t('s4.limit', { n: c.max_entries_per_person }),
          t('s4.made'),
          kind === 'meme' ? t('s4.template') : t(kind === 'art' ? 's4.art' : 's4.photo', { px }),
          t('s4.people'),
          t('s4.positive'),
        ]} />
        <P>{t('s4.check')}</P>
      </S>
      <S n={5} title={t('s5.title')}>
        <P>{t('s5.p1')}</P>
        <P>{t('s5.gsi')}</P>
        <P>{t('s5.p2')}</P>
        <P>{t('s5.p3')}</P>
      </S>
      <S n={6} title={t('s6.title')}>
        <P>{t('s6.p1')}</P>
        <P>{t('s6.p2')}</P>
      </S>
      <S n={7} title={t('s7.title')}>
        <P>{t('s7.p1', { amount })}</P>
        <P>{t('s7.p2')}</P>
        {teen && <P>{t('s7.teen')}</P>}
      </S>
      <S n={8} title={t('s8.title')}>
        <P>{t('s8.p1')}</P>
        <P>{t('s8.p2')}</P>
      </S>
      <S n={9} title={t('s9.title')}>
        <P>{rich(t('s9.p1'), { link: <Link href="/privacy" className="font-bold text-forest underline underline-offset-4">{t('s9.link')}</Link> })}</P>
        {teen && <P>{t('s9.teen')}</P>}
      </S>
      <S n={10} title={t('s10.title')}><P>{t('s10.p1')}</P></S>
      <S n={11} title={t('s11.title')}>
        <P>{rich(t('s11.p1'), { email: <a href="mailto:info@gogreenstreets.org" className="font-bold text-forest underline underline-offset-4 [overflow-wrap:anywhere]">info@gogreenstreets.org</a> })}</P>
      </S>
    </>
  )
}

function S({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="font-headline text-[1.375rem] font-extrabold leading-tight text-navy">{n}. {title}</h2>
      {children}
    </section>
  )
}

function P({ children }: { children: React.ReactNode }) {
  return <p className="mt-3 text-[16px] leading-[1.65] text-navy">{children}</p>
}

function Ul({ items }: { items: string[] }) {
  return (
    <ul className="mt-3 space-y-2">
      {items.map((t, i) => (
        <li key={i} className="flex gap-3 text-[16px] leading-[1.65] text-navy">
          <span aria-hidden className="mt-[0.7em] h-1.5 w-1.5 shrink-0 rounded-full bg-forest" />
          <span>{t}</span>
        </li>
      ))}
    </ul>
  )
}
