'use client'

import { useState } from 'react'

export default function OsmDecision({ token, status, changeset }: { token: string; status: string; changeset: number | null }) {
  const [state, setState] = useState(status)
  const [cs, setCs] = useState(changeset)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  async function decide(decision: 'approve' | 'decline') {
    setBusy(true)
    setErr(null)
    const res = await fetch('/api/data/osm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, decision }),
    }).catch(() => null)
    const out = await res?.json().catch(() => null)
    setBusy(false)
    if (res?.status === 409) return setErr('Uploads start once the OpenStreetMap account and its wiki page are set up.')
    if (!res?.ok || !out?.status) return setErr("That didn't go through. Try again in a minute.")
    setState(out.status)
    if (out.changeset) setCs(out.changeset)
  }

  if (state === 'uploaded') {
    return (
      <p className="mt-6 rounded-[14px] bg-[#E6F4EA] p-4 text-[17px] font-semibold text-[#1E6B34]">
        Uploaded.{' '}
        {cs && <a href={`https://www.openstreetmap.org/changeset/${cs}`} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">See the changeset</a>}
      </p>
    )
  }
  if (state === 'declined') return <p className="mt-6 rounded-[14px] bg-white p-4 text-[17px] text-navy">Declined. None of these will be uploaded.</p>
  return (
    <div className="mt-6">
      <div className="flex flex-wrap gap-3">
        <button onClick={() => decide('approve')} disabled={busy} className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-navy px-7 text-[16px] font-bold text-white hover:opacity-90 disabled:opacity-60">
          {busy ? 'Uploading…' : 'Upload to OpenStreetMap'}
        </button>
        <button onClick={() => decide('decline')} disabled={busy} className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-navy/25 bg-white px-6 text-[16px] font-semibold text-navy hover:border-navy/50">
          Decline
        </button>
      </div>
      {state === 'failed' && <p className="mt-3 text-[15px] text-[#B42318]">The last upload stopped partway. Try again.</p>}
      {err && <p className="mt-3 text-[15px] text-[#B42318]">{err}</p>}
    </div>
  )
}
