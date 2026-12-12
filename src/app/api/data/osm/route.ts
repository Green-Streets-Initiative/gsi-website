import { NextResponse } from 'next/server'

// Keith's approve or decline for a batch of walk audit map edits (Shift
// 01981). The review token in his email link picks the batch; Shift's
// osm-walk-audit does the upload.
export const maxDuration = 120

export async function POST(req: Request) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!base || !key) return NextResponse.json({ error: 'unavailable' }, { status: 503 })
  let body: { token?: unknown; decision?: unknown }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'bad_body' }, { status: 400 })
  }
  const token = typeof body.token === 'string' && /^[0-9a-f]{32}$/.test(body.token) ? body.token : null
  const decision = body.decision === 'approve' || body.decision === 'decline' ? body.decision : null
  if (!token || !decision) return NextResponse.json({ error: 'bad_request' }, { status: 400 })
  try {
    const res = await fetch(`${base}/functions/v1/osm-walk-audit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`,
        'x-advisor-key': key,
      },
      body: JSON.stringify({ action: 'decide', review_token: token, decision }),
      signal: AbortSignal.timeout(110_000),
    })
    return NextResponse.json(await res.json().catch(() => ({})), { status: res.status })
  } catch {
    return NextResponse.json({ error: 'unavailable' }, { status: 503 })
  }
}
