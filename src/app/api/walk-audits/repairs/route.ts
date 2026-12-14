import { NextRequest, NextResponse } from 'next/server'

// Walk audit filing (Shift 01979): the organizer sends a walk's repairs to
// the town in one step. The organizer token (from their results link) picks
// the walk; Shift's walk-audit-file does the filing with Green Streets'
// SeeClickFix account, only in towns that have switched it on.
export const maxDuration = 120

const TOKEN = /^[0-9a-f]{32}$/

export async function POST(req: NextRequest) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!base || !key) return NextResponse.json({ error: 'unavailable' }, { status: 503 })

  let body: { token?: unknown; items?: unknown }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'bad_body' }, { status: 400 })
  }
  const token = typeof body.token === 'string' ? body.token : ''
  if (!TOKEN.test(token)) return NextResponse.json({ error: 'bad_token' }, { status: 400 })
  const items = Array.isArray(body.items)
    ? body.items.filter((i): i is string => typeof i === 'string' && i.length <= 120).slice(0, 100)
    : undefined

  try {
    const res = await fetch(`${base}/functions/v1/walk-audit-file`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`,
        'x-advisor-key': key,
      },
      body: JSON.stringify({ organizer_token: token, items }),
      signal: AbortSignal.timeout(110_000),
    })
    const out = await res.json().catch(() => ({}))
    return NextResponse.json(out, { status: res.status })
  } catch {
    return NextResponse.json({ error: 'unavailable' }, { status: 503 })
  }
}
