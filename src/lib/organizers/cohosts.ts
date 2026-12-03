import { supabase } from '@/lib/supabase'

/**
 * Co-host groups on a ride (Shift 01928, Zachary Yaro 2026-12-02: "only one
 * host organization per ride"). The ride's own organization stays the lead
 * (ride_series.event_organizer_id); up to four more groups are asked, and
 * each shows on the ride once someone verified for that group says yes.
 * A group the organizer is verified for says yes on the spot.
 */

export type CohostStatus = 'asked' | 'yes' | 'no'

export interface Cohost {
  organizer_id: string
  name: string
  logo_url: string | null
  url: string | null
  status: CohostStatus
  /** The ask link's key (/organizers/cohost/<token>). */
  token: string
  answered_at: string | null
}

export interface CohostAsk {
  token: string
  status: CohostStatus
  answered_at: string | null
  group: { id: string; name: string; logo_url: string | null; url: string | null }
  lead: { id: string; name: string } | null
  ride: { id: string; name: string; code: string | null; status: string; visibility: string; next_date: string | null; flyer_url?: string | null; meetup_name?: string | null; start_time?: string | null }
  asked_by: string | null
  /** The signed-in person is verified for the group and can answer. */
  can_answer: boolean
  /** Their claim on the group, when they have one ('pending' | 'verified'). */
  claim: string | null
}

export interface CohostAskForMe { token: string; group: string; ride: string; asked_by: string | null; asked_at: string }

async function rpc<T>(fn: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.rpc(fn, args)
  if (error) throw new Error(friendly(error.message))
  return data as T
}

function friendly(msg: string): string {
  if (/too_many_hosts/.test(msg)) return 'A ride can have up to four co-hosts.'
  if (/unknown_group/.test(msg)) return "One of those groups isn't on our list anymore. Take it off and try again."
  if (/not_your_ride/.test(msg)) return 'Only the ride’s organizer can change its co-hosts.'
  if (/not_verified_for_group/.test(msg)) return 'Only someone verified for this group can answer.'
  return msg
}

export const getRideCohosts = (seriesId: string) => rpc<Cohost[]>('get_ride_cohosts', { p_series_id: seriesId }).then((r) => r ?? [])
export const setRideCohosts = (seriesId: string, ids: string[]) => rpc<Cohost[]>('set_ride_cohosts', { p_series_id: seriesId, p_organizer_ids: ids }).then((r) => r ?? [])
export const getCohostAsk = (token: string) => rpc<CohostAsk | null>('get_cohost_ask', { p_token: token })
export const answerCohostAsk = (token: string, yes: boolean) => rpc<CohostAsk>('answer_cohost_ask', { p_token: token, p_yes: yes })
export const getMyCohostAsks = () => rpc<CohostAskForMe[]>('get_my_cohost_asks').then((r) => r ?? [])

/** The link an organizer sends a group to say yes. */
export const cohostAskUrl = (token: string) =>
  `${typeof window !== 'undefined' ? window.location.origin : 'https://www.gogreenstreets.org'}/organizers/cohost/${token}`
