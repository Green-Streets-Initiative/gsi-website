'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight } from 'lucide-react'
import posthog from 'posthog-js'
import { gaEvent } from '@/lib/ga'
import { HOME_CTA_EVENT } from '@/components/home/tracking'
import AddressAutocomplete from '@/components/AddressAutocomplete'
import { withLang, type SiteLocale } from '@/lib/site-i18n'

type Spot = { lat: number; lng: number; name: string }

/**
 * From/To on the home page, handing off to /trip with the places picked.
 * From left empty means "where I am now", which /trip asks for itself.
 */
export default function PlanRoute({
  locale, s,
}: { locale: SiteLocale; s: { from: string; to: string; fromPh: string; toPh: string; go: string; busy: string; need: string } }) {
  const router = useRouter()
  const [fromText, setFromText] = useState('')
  const [toText, setToText] = useState('')
  const [from, setFrom] = useState<Spot | null>(null)
  const [to, setTo] = useState<Spot | null>(null)
  const [err, setErr] = useState(false)
  const [busy, setBusy] = useState(false)

  const go = (ev: FormEvent) => {
    ev.preventDefault()
    if (busy) return
    if (!to) { setErr(true); return }
    setBusy(true)
    const p = new URLSearchParams({ to: `${to.lat.toFixed(5)},${to.lng.toFixed(5)}`, toName: to.name })
    if (from) {
      p.set('lat', from.lat.toFixed(5))
      p.set('lng', from.lng.toFixed(5))
      p.set('label', from.name)
    }
    const props = { placement: 'home_plan', destination: '/trip', audience: 'individual' }
    posthog.capture(HOME_CTA_EVENT, props)
    gaEvent(HOME_CTA_EVENT, props)
    router.push(withLang(`/trip?${p.toString()}`, locale))
  }

  const name = (address: string) => address.split(',')[0]?.trim() || address

  return (
    <form className="hl-plan" onSubmit={go} noValidate>
      <div>
        <p className="hl-field-l" aria-hidden="true">{s.from}</p>
        <AddressAutocomplete
          value={fromText}
          onChange={(a) => { setFromText(a); if (from) setFrom(null) }}
          onPlaceSelected={(p) => { setFrom({ lat: p.lat, lng: p.lng, name: name(p.address) }); setFromText(name(p.address)) }}
          label={s.from}
          hideLabel
          variant="light"
          placeholder={s.fromPh}
          includeAreas
        />
      </div>
      <div>
        <p className="hl-field-l" aria-hidden="true">{s.to}</p>
        <AddressAutocomplete
          value={toText}
          onChange={(a) => { setToText(a); if (to) setTo(null) }}
          onPlaceSelected={(p) => { setTo({ lat: p.lat, lng: p.lng, name: name(p.address) }); setToText(name(p.address)); setErr(false) }}
          label={s.to}
          hideLabel
          variant="light"
          placeholder={s.toPh}
          includeAreas
          near={from}
        />
      </div>
      {err && <p className="hl-err" role="alert">{s.need}</p>}
      <button className="hl-btn pri" type="submit" aria-busy={busy} disabled={busy}>
        {busy ? s.busy : s.go}
        {busy ? <span className="hl-spin" aria-hidden="true" /> : <ArrowRight size={18} className="hl-arrow" aria-hidden="true" />}
      </button>
    </form>
  )
}
