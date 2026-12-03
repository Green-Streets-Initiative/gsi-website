'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { answerCohostAsk, getCohostAsk, type CohostAsk } from '@/lib/organizers/cohosts'
import { claimOrgFull, errorText } from '@/lib/organizers/api'
import { useConsole } from './ConsoleContext'
import { Button, Card, Notice } from './ui'
import GroupCheck from './GroupCheck'
import { CalendarDays, MapPin } from 'lucide-react'

/**
 * The link an organizer sends a group to co-host their ride (Shift 01928).
 * Someone verified for the group says yes or no here; anyone else is told
 * how to get verified first, right here, so a group's name only goes on
 * a ride when the group stands behind it.
 */
export default function CohostAskView() {
  const { token } = useParams<{ token: string }>()
  const [ask, setAsk] = useState<CohostAsk | null | undefined>(undefined)
  const [busy, setBusy] = useState<'yes' | 'no' | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const { refreshMe } = useConsole()

  useEffect(() => {
    let live = true
    getCohostAsk(token).then((a) => { if (live) setAsk(a) }).catch((e) => { if (live) { setAsk(null); setErr(errorText(e)) } })
    return () => { live = false }
  }, [token])

  // "I'm part of this group": the same claim the ride form makes. Verified on the
  // spot when the sign-in email is at the group's website, else the code check below.
  async function claim() {
    if (!ask) return
    setBusy('yes')
    setErr(null)
    try {
      await claimOrgFull(ask.group.id)
      await refreshMe()
      setAsk(await getCohostAsk(token))
    } catch (e) { setErr(errorText(e)) } finally { setBusy(null) }
  }

  async function answer(yes: boolean) {
    setBusy(yes ? 'yes' : 'no')
    setErr(null)
    try { setAsk(await answerCohostAsk(token, yes)) } catch (e) { setErr(errorText(e)) } finally { setBusy(null) }
  }

  if (ask === undefined) return <p className="text-[15px] text-(--ev-ink-75)">Loading…</p>
  if (!ask) return <Notice tone="off">{err ?? 'This link doesn’t match a ride anymore. The organizer may have taken the group off.'}</Notice>

  const who = ask.asked_by && ask.asked_by !== 'Shift member' ? `${ask.asked_by}, who organizes this ride,` : 'The organizer of this ride'
  const when = ask.ride.next_date
    ? new Date(`${ask.ride.next_date}T12:00:00`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
    : null
  const time = (() => {
    const m = /^(\d{1,2}):(\d{2})/.exec(ask.ride.start_time ?? '')
    if (!m) return null
    const h = Number(m[1])
    return `${h % 12 || 12}${m[2] === '00' ? '' : `:${m[2]}`} ${h < 12 ? 'AM' : 'PM'}`
  })()
  const domain = (() => { try { return ask.group.url ? new URL(ask.group.url).hostname.replace(/^www\./, '') : null } catch { return null } })()
  const ownSite = domain && !/instagram|facebook|linktr|meetup|x\.com|twitter/.test(domain) ? domain : null
  return (
    <div className="mx-auto grid max-w-[640px] gap-5">
      <h1 className="font-display text-[clamp(26px,3.4vw,34px)] font-extrabold leading-tight text-(--ev-ink)">
        List {ask.group.name} as a co-host of {ask.ride.name}?
      </h1>
      {/* The ride itself, so the group sees what its name would go on (polish 2026-12-03). */}
      <div className="flex items-center gap-4">
        {ask.ride.flyer_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={ask.ride.flyer_url} alt={`${ask.ride.name} flyer`} className="h-28 w-28 shrink-0 rounded-xl border border-(--ev-line) bg-white object-cover" />
        )}
        <ul className="grid gap-1.5 text-[15px] text-(--ev-ink)">
          {when && <li className="flex items-center gap-2"><CalendarDays className="h-4 w-4" aria-hidden />{when}{time ? ` \u00b7 ${time}` : ''}</li>}
          {ask.ride.meetup_name && <li className="flex items-center gap-2"><MapPin className="h-4 w-4" aria-hidden />{ask.ride.meetup_name}</li>}
        </ul>
      </div>
      <Card>
        <div className="flex items-start gap-4">
          {ask.group.logo_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={ask.group.logo_url} alt="" className="h-14 w-14 shrink-0 rounded-xl border border-(--ev-line) bg-white object-contain p-1" />
          )}
          <div className="grid gap-1.5 text-[15px] text-(--ev-ink-85)">
            <p>Shift is a free group-ride app from Green Streets Initiative, a Massachusetts nonprofit.</p>
            <p>{who} asked {ask.group.name} to co-host it{ask.lead ? ` with ${ask.lead.name}` : ''}.</p>
            <p>Yes puts {ask.group.name}&rsquo;s name and logo on the ride&rsquo;s page, for every date. That&rsquo;s all it changes, and you can take it off here any time.</p>
            {ask.ride.code && <p><Link href={`/rides/${ask.ride.code}`} className="font-semibold text-(--ev-accent) underline">See the ride page first</Link></p>}
          </div>
        </div>
      </Card>

      {ask.can_answer ? (
        <div className="grid gap-3">
          {ask.status !== 'asked' && (
            <Notice tone="good">{ask.status === 'yes' ? `${ask.group.name}\u2019s name and logo are on the ride page.` : `${ask.group.name} isn\u2019t on the ride page.`}</Notice>
          )}
          <div className="flex flex-wrap gap-2">
            {ask.status !== 'yes' && <Button variant="primary" busy={busy === 'yes'} disabled={!!busy} onClick={() => void answer(true)}>Yes, list us as co-host</Button>}
            {ask.status !== 'no' && <Button busy={busy === 'no'} disabled={!!busy} onClick={() => void answer(false)}>{ask.status === 'yes' ? 'Take our name off' : 'No thanks'}</Button>}
          </div>
        </div>
      ) : ask.claim === 'pending' ? (
        // The code check sits here, not on the Host page: someone who doesn't run
        // rides can't open the rest of the console.
        <div className="grid gap-3">
          <p className="text-[15px] text-(--ev-ink-85)">{`Before you answer, confirm you\u2019re on ${ask.group.name}\u2019s team.`}</p>
          <GroupCheck organizerId={ask.group.id} name={ask.group.name} url={ask.group.url}
            onVerified={() => { void refreshMe(); getCohostAsk(token).then(setAsk).catch(() => {}) }} />
        </div>
      ) : (
        <div className="grid gap-2">
          <p className="text-[15px] text-(--ev-ink-85)">
            {`Only someone on ${ask.group.name}\u2019s team can answer. `}
            {ownSite ? `If the email you signed in with ends in @${ownSite}, tapping below confirms you right away.` : 'Tap below, and we\u2019ll show you how to confirm it.'}
          </p>
          <div><Button variant="primary" busy={busy === 'yes'} onClick={() => void claim()}>I&rsquo;m on {ask.group.name}&rsquo;s team</Button></div>
        </div>
      )}
      {err && <Notice tone="off">{err}</Notice>}
    </div>
  )
}
