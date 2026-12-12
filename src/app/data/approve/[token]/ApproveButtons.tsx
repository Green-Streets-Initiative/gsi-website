'use client'

import { useState } from 'react'

export default function ApproveButtons({ token, status, org }: { token: string; status: string; org: string }) {
  const [state, setState] = useState(status)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  async function decide(decision: 'approve' | 'decline') {
    setBusy(true)
    setFailed(false)
    const res = await fetch('/api/data/approve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, decision }),
    }).catch(() => null)
    const out = await res?.json().catch(() => null)
    setBusy(false)
    if (!res?.ok || !out?.status) return setFailed(true)
    setState(out.status)
  }

  if (state === 'approved') {
    return <p className="mt-6 rounded-[14px] bg-[#E6F4EA] p-4 text-[17px] font-semibold text-[#1E6B34]">{org} is in. We emailed them the link.</p>
  }
  if (state === 'declined') {
    return <p className="mt-6 rounded-[14px] bg-white p-4 text-[17px] text-navy">Declined. They won&apos;t get access.</p>
  }
  return (
    <div className="mt-6">
      <div className="flex flex-wrap gap-3">
        <button
          onClick={() => decide('approve')}
          disabled={busy}
          className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-navy px-7 text-[16px] font-bold text-white hover:opacity-90 disabled:opacity-60"
        >
          {busy ? 'Saving…' : 'Approve'}
        </button>
        <button
          onClick={() => decide('decline')}
          disabled={busy}
          className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-navy/25 bg-white px-6 text-[16px] font-semibold text-navy hover:border-navy/50"
        >
          Decline
        </button>
      </div>
      {failed && <p className="mt-3 text-[15px] text-[#B42318]">That didn&apos;t save. Try again.</p>}
    </div>
  )
}
