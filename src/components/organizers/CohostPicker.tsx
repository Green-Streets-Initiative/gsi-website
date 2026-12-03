'use client'

import { useEffect, useState } from 'react'
import { Check, Copy, Plus, X } from 'lucide-react'
import { searchOrgs, type OrgMatch } from '@/lib/organizers/api'
import { cohostAskUrl, type Cohost } from '@/lib/organizers/cohosts'
import { Button, Field, Input } from './ui'

export interface CohostPick { id: string; name: string }

const MAX = 4

/**
 * Other groups putting on the ride (Zachary Yaro 2026-12-02: "only one host
 * organization per ride"). Picked here, saved with the ride. Each group shows
 * on the ride page once someone verified for it says yes; until then the
 * organizer gets the link to send them.
 */
/** Calendar rows that list several groups at once ("A, B, C", "A / B"): a co-host is one group. */
const JOINED = /,\s|\s\/\s/

export default function CohostPicker({ leadId, value, saved, onChange }: {
  /** The ride's own organization, left out of the choices. */
  leadId: string
  value: CohostPick[]
  /** What the server has for this ride (statuses and ask links); empty for a new ride. */
  saved: Cohost[]
  onChange: (next: CohostPick[]) => void
}) {
  const [finding, setFinding] = useState(false)
  const [q, setQ] = useState('')
  const [hits, setHits] = useState<OrgMatch[] | null>(null)
  const [copied, setCopied] = useState<string | null>(null)

  useEffect(() => {
    if (!finding || q.trim().length < 2) { setHits(null); return }
    let live = true
    const t = setTimeout(() => {
      searchOrgs(q).then((r) => { if (live) setHits(r.filter((o) => !JOINED.test(o.name))) }).catch(() => { if (live) setHits([]) })
    }, 300)
    return () => { live = false; clearTimeout(t) }
  }, [q, finding])

  const taken = new Set([leadId, ...value.map((v) => v.id)])
  const choices = (hits ?? []).filter((h) => !taken.has(h.id))

  async function copy(token: string) {
    try {
      await navigator.clipboard.writeText(cohostAskUrl(token))
      setCopied(token)
      setTimeout(() => setCopied((c) => (c === token ? null : c)), 2500)
    } catch { /* the link is shown to copy by hand */ }
  }

  return (
    <Field label="Co-hosts" optional hint="Other groups putting on this ride with you. Your ride goes up right away, and each group joins the ride page once someone on its team says yes.">
      <div className="grid gap-2">
        {value.length > 0 && (
          <ul className="grid gap-2" aria-label="Co-hosts">
            {value.map((v) => {
              const s = saved.find((x) => x.organizer_id === v.id)
              return (
                <li key={v.id} className="grid gap-1.5 rounded-[10px] border border-(--ev-line-mid) bg-white px-3 py-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-[15px] font-semibold text-(--ev-ink)">{v.name}</span>
                    <button type="button" onClick={() => onChange(value.filter((x) => x.id !== v.id))} aria-label={`Take ${v.name} off`}
                      className="-mr-1 rounded-md p-1 text-(--ev-ink-75) hover:bg-(--ev-panel) hover:text-(--ev-ink)">
                      <X className="h-4 w-4" aria-hidden />
                    </button>
                  </div>
                  <p className="text-[14px] text-(--ev-ink-75)">
                    {!s ? 'Save the ride to get a link to send them.'
                      : s.status === 'yes' ? <span className="inline-flex items-center gap-1 text-(--ev-ink)"><Check className="h-4 w-4 text-(--ev-accent)" aria-hidden />Said yes. They show on the ride page.</span>
                      : s.status === 'no' ? 'Said no, so they don’t show on the ride page.'
                      : `Waiting for ${v.name} to say yes. Send this link to someone on its team:`}
                  </p>
                  {s?.status === 'asked' && (
                    <div className="flex flex-wrap items-center gap-2">
                      <code className="max-w-full truncate rounded-md bg-(--ev-panel) px-2 py-1 text-[13px] text-(--ev-ink-85)">{cohostAskUrl(s.token)}</code>
                      <Button size="sm" onClick={() => void copy(s.token)}>
                        {copied === s.token ? <><Check className="h-4 w-4" aria-hidden />Copied</> : <><Copy className="h-4 w-4" aria-hidden />Copy the link</>}
                      </Button>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        )}

        {value.length < MAX && (!finding ? (
          <div>
            <Button size="sm" variant="ghost" onClick={() => setFinding(true)}><Plus className="h-4 w-4" aria-hidden />Add a co-host</Button>
          </div>
        ) : (
          <div className="grid gap-2 rounded-xl border border-(--ev-line-mid) bg-(--ev-panel-faint) p-3">
            <label htmlFor="cohost-search" className="text-[15px] font-semibold text-(--ev-ink-85)">Find the group</label>
            <Input id="cohost-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cambridge Bicycle Safety" autoComplete="off" autoFocus />
            {choices.length > 0 && (
              <ul className="grid gap-1.5" aria-label="Matching groups">
                {choices.map((h) => (
                  <li key={h.id}>
                    <button type="button" onClick={() => { onChange([...value, { id: h.id, name: h.name }]); setQ(''); setHits(null); setFinding(false) }}
                      className="flex min-h-[44px] w-full items-center rounded-[10px] border border-(--ev-line-strong) bg-white px-3 text-left text-[15px] font-semibold text-(--ev-ink) hover:bg-(--ev-panel)">
                      {h.name}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {hits && choices.length === 0 && (
              <p className="text-[14px] text-(--ev-ink-75)">That group isn’t listed yet. You can name them in the description for now.</p>
            )}
            <div><Button size="sm" variant="ghost" onClick={() => { setFinding(false); setQ('') }}>Done</Button></div>
          </div>
        ))}
      </div>
    </Field>
  )
}
