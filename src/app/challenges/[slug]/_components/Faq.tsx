import { StreetHeading, StreetSection } from './street'

/**
 * A short FAQ at the foot of a contest page (Keith 2026-11-30): every answer
 * shows, two columns on wide screens, so nobody has to open anything to read it.
 */
export default function Faq({ title, items, tone }: { title: string; items: { q: string; a: string }[]; tone: 'white' | 'cream' }) {
  return (
    <StreetSection tone={tone} id="faq">
      <StreetHeading title={title} />
      <dl className="grid max-w-[1000px] gap-x-12 gap-y-8 md:grid-cols-2">
        {items.map((x) => (
          <div key={x.q}>
            <dt className="font-headline text-[1.1875rem] font-extrabold leading-snug text-navy">{x.q}</dt>
            <dd className="mt-1.5 text-[16px] leading-relaxed text-navy">{x.a}</dd>
          </div>
        ))}
      </dl>
    </StreetSection>
  )
}
