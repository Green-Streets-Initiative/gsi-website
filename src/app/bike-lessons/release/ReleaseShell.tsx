import type { ReactNode } from 'react'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import HtmlLang from '@/components/HtmlLang'
import { GSI_FONT } from '@/app/move-in/sign'
import type { SiteLocale } from '@/lib/site-i18n'

/** The release pages wear the lesson page's street-sign type (gate 2026-12-09, must-fix 6). */
export default function ReleaseShell({ locale, children }: { locale: SiteLocale; children: ReactNode }) {
  return (
    <div className="street min-h-screen bg-cream text-navy" style={{ fontFamily: GSI_FONT }}>
      <HtmlLang locale={locale} />
      <Nav variant="light" street locale={locale} />
      <main className="pb-16" style={{ paddingTop: '68px' }}>
        <div className="mx-auto max-w-[680px] px-[20px] pt-8 sm:px-6">{children}</div>
      </main>
      <Footer variant="light" locale={locale} />
    </div>
  )
}
