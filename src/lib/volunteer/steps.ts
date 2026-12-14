/**
 * Volunteer sign-up (Keith 2026-12-11, Shift docs/programs/volunteers/
 * volunteer-pathways-plan-2026-12-11.md): five questions, then two or three
 * next steps that fit, smallest first, with tabling shown last as the step up.
 *
 * Shared by the page (what to show) and /api/volunteer (what to tell Keith),
 * so the two can never disagree. Pure: no imports, safe on client and server.
 */

export type TimeAnswer = 'minutes' | 'once' | 'monthly'
export type Enjoy = 'talking' | 'organizing' | 'together' | 'behind'

export interface VolunteerAnswers {
  liveTown: string
  workTown: string
  /** Name of a local school their kids attend, or '' for none. */
  school: string
  time: TimeAnswer | null
  enjoy: Enjoy[]
  languages: string[]
}

export type StepId =
  | 'moments'
  | 'together'
  | 'team-challenge'
  | 'safe-route'
  | 'walk-audit'
  | 'stories'

export interface Step {
  id: StepId
  /** Role name Keith sees in his email and in volunteer_inquiries.roles; null = self-serve, no follow-up. */
  role: string | null
}

const STEP_ROLE: Record<StepId, string | null> = {
  moments: null,
  together: 'Shift Together guide',
  'team-challenge': null,
  'safe-route': 'Safe Route Mapper',
  'walk-audit': 'Walk Audit',
  stories: 'Story Collector',
}

/** Tabling is the top step: offered to everyone, sent only when they ask for it. */
export const TABLING_ROLE = 'Shift Ambassador'
/** Every submission carries this, so the old "pick at least one role" rule always holds. */
export const SIGNUP_ROLE = 'Volunteer sign-up'

/** The third step, picked from what they enjoy, in this order of preference. */
function thirdStep(a: VolunteerAnswers): StepId {
  if (a.school.trim()) return 'safe-route'
  if (a.enjoy.includes('together')) return 'together'
  if (a.enjoy.includes('organizing')) return a.workTown.trim() ? 'team-challenge' : 'walk-audit'
  if (a.enjoy.includes('talking')) return 'stories'
  if (a.enjoy.includes('behind')) return 'walk-audit'
  return 'together'
}

/**
 * The step picked from their answers comes first (Keith 2026-12-11, after
 * reader tests), then helping someone at a moment of change (a move, a new
 * job or school) with the free tool that fits. Keith dropped every
 * promotional step (the app invite, posting about a campaign): we promote
 * the tools and teach the approach.
 *
 * Promises the questions make are always kept (gate 2026-12-11): a named
 * school always gets the school-route walk, and a work town always gets the
 * team challenge. Someone with only a few minutes and neither gets just the
 * moments step.
 */
export function matchSteps(a: VolunteerAnswers): Step[] {
  const ids: StepId[] = []
  if (a.school.trim()) ids.push('safe-route')
  else if (a.time !== 'minutes') ids.push(thirdStep(a))
  if (a.workTown.trim() && !ids.includes('team-challenge')) ids.push('team-challenge')
  ids.push('moments')
  return ids.map((id) => ({ id, role: STEP_ROLE[id] }))
}

/** What each step is called on the results screen, for Keith's email. */
export const STEP_TITLE: Record<StepId, string> = {
  moments: 'Help a friend who is moving or starting a new job',
  together: 'Guide someone on Shift Together',
  'team-challenge': 'Start a team challenge at work',
  'safe-route': 'Walk and check a school route',
  'walk-audit': 'Join a walk audit',
  stories: 'Collect stories for What Moves Us',
}

/** What Keith owes the person next for each step, or null when the page does it all. */
export function followUpFor(step: StepId, a: VolunteerAnswers): string | null {
  const town = a.liveTown.trim() || 'their town'
  switch (step) {
    case 'safe-route': return `Email them to pick a Saturday for the walk to ${a.school.trim()}, and send the CORI form.`
    case 'walk-audit': return `Nothing yet: /walk-audits lists walks and lets them ask to be told of one near ${town}.`
    case 'stories': return 'Email them before the next What Moves Us event.'
    default: return null
  }
}

/** Roles for the API: the sign-up marker plus every matched step that needs a follow-up from Keith. */
export function rolesFor(steps: Step[]): string[] {
  return [SIGNUP_ROLE, ...steps.map((s) => s.role).filter((r): r is string => !!r)]
}

export const TIME_LABEL: Record<TimeAnswer, string> = {
  minutes: 'A few minutes',
  once: 'An hour or two, once',
  monthly: 'A few hours a month',
}

export const ENJOY_LABEL: Record<Enjoy, string> = {
  talking: 'Talking with people',
  organizing: 'Organizing',
  together: 'Walking or riding with others',
  behind: 'Working behind the scenes',
}

/** Plain-text summary of the answers, for Keith's email and the `about` column. */
export function answersSummary(a: VolunteerAnswers): string {
  return [
    `Lives in: ${a.liveTown || '-'}`,
    `Works in: ${a.workTown || '-'}`,
    `Kids' school: ${a.school || 'none'}`,
    `Time: ${a.time ? TIME_LABEL[a.time] : '-'}`,
    `Enjoys: ${a.enjoy.map((e) => ENJOY_LABEL[e]).join(', ') || '-'}`,
    `Languages: ${a.languages.join(', ') || '-'}`,
  ].join('\n')
}

const TIMES: TimeAnswer[] = ['minutes', 'once', 'monthly']
const ENJOYS: Enjoy[] = ['talking', 'organizing', 'together', 'behind']

/** Server-side: keep only well-formed answers. Returns null when the shape is wrong. */
export function cleanAnswers(raw: unknown): VolunteerAnswers | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Record<string, unknown>
  const str = (v: unknown, max = 120) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
  const time = TIMES.includes(r.time as TimeAnswer) ? (r.time as TimeAnswer) : null
  const enjoy = Array.isArray(r.enjoy) ? ENJOYS.filter((e) => (r.enjoy as unknown[]).includes(e)) : []
  const languages = Array.isArray(r.languages)
    ? (r.languages as unknown[]).map((l) => str(l, 40)).filter(Boolean).slice(0, 8)
    : []
  const liveTown = str(r.liveTown, 80)
  if (!liveTown || !time) return null
  return { liveTown, workTown: str(r.workTown, 80), school: str(r.school, 120), time, enjoy, languages }
}
