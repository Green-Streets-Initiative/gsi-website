import type { ReactNode } from 'react'
import { StreetHeading, StreetSection } from './street'

/**
 * A short FAQ at the foot of a contest page (Keith 2026-11-30): every answer
 * shows, two columns on wide screens, so nobody has to open anything to read it.
 */
export default function Faq({ title, items, tone, flow = false }: {
  title: string
  items: { q: string; a: ReactNode }[]
  tone: 'white' | 'cream'
  /** Commercial Break: the heading at the page's section size, and the questions flowing down two columns with a rule above each, so short answers leave no holes. Every answer still shows. */
  flow?: boolean
}) {
  if (flow) {
    return (
      <StreetSection tone={tone} id="faq" roomy className="scroll-mt-[112px]">
        <h2 className="text-balance font-headline text-[clamp(2rem,4.4vw,3.25rem)] font-extrabold leading-[1.02] tracking-[-0.02em] text-navy">{title}</h2>
        <dl className="mt-8 md:columns-2 md:gap-x-12">
          {items.map((x) => (
            <div key={x.q} className="mb-6 break-inside-avoid border-t-2 border-navy/[0.1] pt-5">
              <dt className="font-headline text-[1.1875rem] font-extrabold leading-snug text-navy">{x.q}</dt>
              <dd className="mt-1.5 whitespace-pre-line text-pretty text-[1.0625rem] leading-relaxed text-navy [overflow-wrap:break-word]">{x.a}</dd>
            </div>
          ))}
        </dl>
      </StreetSection>
    )
  }
  return (
    <StreetSection tone={tone} id="faq" className="scroll-mt-[112px]">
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
