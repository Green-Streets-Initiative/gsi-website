import { randomBytes } from 'crypto'
import type { SupabaseClient } from '@supabase/supabase-js'

/**
 * Shift Ambassadors (2026-12-07): someone who ticks "Shift Ambassador" on
 * /get-involved gets their training link on the thank-you screen, made here
 * with the service role. One volunteer profile per email (no school, role
 * shift_ambassador, Shift 01948) and one training assignment on track 5
 * (Shift 01949); a second sign-up with the same email gets the same link back.
 *
 * training-reminders (Shift edge function) would email a nudge after 10 days
 * and a refresher quiz 14 days after finishing. Ambassadors get neither until
 * Keith decides: the assignment is made with both marked as already sent.
 */

export const AMBASSADOR_ROLE = 'Shift Ambassador'
const TRACK_NUMBER = 5
const LINK_DAYS = 180

export async function ambassadorTrainingPath(
  supabase: SupabaseClient,
  name: string,
  email: string,
): Promise<string | null> {
  const addr = email.trim().toLowerCase()

  const { data: track } = await supabase
    .from('training_tracks')
    .select('id')
    .eq('track_number', TRACK_NUMBER)
    .maybeSingle()
  if (!track) return null

  let volunteerId: string | null = null
  const { data: found } = await supabase
    .from('volunteer_profiles')
    .select('id')
    .eq('role', 'shift_ambassador')
    .eq('email', addr)
    .limit(1)
    .maybeSingle()
  volunteerId = found?.id ?? null

  if (!volunteerId) {
    const { data: made, error } = await supabase
      .from('volunteer_profiles')
      .insert({ role: 'shift_ambassador', school_id: null, display_name: name.trim(), email: addr })
      .select('id')
      .single()
    if (error || !made) {
      console.error('ambassador profile error:', error)
      return null
    }
    volunteerId = made.id
  }

  const { data: existing } = await supabase
    .from('training_assignments')
    .select('token, token_expires_at')
    .eq('volunteer_id', volunteerId)
    .eq('track_id', track.id)
    .order('assigned_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  const weekAhead = Date.now() + 7 * 86400_000
  if (existing && new Date(existing.token_expires_at).getTime() > weekAhead) {
    return `/volunteer/training/${existing.token}`
  }

  const now = new Date().toISOString()
  const token = randomBytes(32).toString('hex')
  const { error } = await supabase.from('training_assignments').insert({
    volunteer_id: volunteerId,
    track_id: track.id,
    token,
    token_expires_at: new Date(Date.now() + LINK_DAYS * 86400_000).toISOString(),
    incomplete_nudge_sent_at: now,
    booster_sent_at: now,
  })
  if (error) {
    console.error('ambassador training link error:', error)
    return null
  }
  return `/volunteer/training/${token}`
}
