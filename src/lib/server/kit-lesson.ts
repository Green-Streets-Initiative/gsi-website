import 'server-only'

/**
 * Whether a free road lesson reaches this home (Shift's free-lessons
 * function, action "match": an instructor rides there and codes are left).
 * The getting-around kit (PLG L-31) offers the lesson only then.
 */
export async function lessonReaches(lat: number, lng: number): Promise<boolean> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/free-lessons`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'match', lat, lng }),
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    })
    const d = (await res.json()) as { state?: string; left?: number }
    return d.state === 'ok' && (d.left ?? 0) > 0
  } catch {
    return false
  }
}
