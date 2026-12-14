import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase-server'

/**
 * Development only (src/lib/dev/filing-test.ts): which choices a town files
 * through Shift, from spot_filing_towns, even while the town is still off.
 * Answers 404 everywhere else.
 */
export async function GET(req: NextRequest) {
  if (process.env.NODE_ENV !== 'development') return NextResponse.json({ error: 'not_found' }, { status: 404 })
  const town = (req.nextUrl.searchParams.get('town') ?? '').slice(0, 80)
  if (!town) return NextResponse.json({ kinds: [] })
  const { data } = await createServerSupabaseClient()
    .from('spot_filing_towns').select('kinds').ilike('town', town).eq('state', 'MA').maybeSingle()
  const kinds = data?.kinds && typeof data.kinds === 'object' ? data.kinds as Record<string, { request_type_id?: unknown }> : {}
  return NextResponse.json({
    kinds: Object.entries(kinds).filter(([, v]) => /^[0-9]+$/.test(String(v?.request_type_id ?? ''))).map(([k]) => k),
  })
}
