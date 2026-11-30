'use client'

import { useEffect, useState } from 'react'
import ShortlistProgress from '@/components/shortlist/ShortlistProgress'

/**
 * Volunteer Field Guide — unlisted, password-gated (see middleware.ts).
 * Structured as the volunteer's actual workflow: Setup, then each project
 * as steps shown one at a time. Every step carries the links it needs.
 * Update links here:
 */
const LINKS = {
  shortlist: '/volunteer/guide/shortlist',
  program: 'https://www.gogreenstreets.org/shift/schools',
  streetview: 'https://www.google.com/maps',
  contact: 'info@gogreenstreets.org',
}

const NAVY = '#191A2E'

/* ── Types ── */
interface Chip {
  label: string
  href?: string
}
interface Step {
  key: string
  title: string
  need: Chip[]
  body: React.ReactNode
  done: string
}

/* ── Small pieces ── */
function NeedChips({ need }: { need: Chip[] }) {
  if (need.length === 0) return null
  return (
    <div className="flex flex-wrap items-center gap-2 mb-3">
      <span className="font-[family-name:var(--font-dm-mono)] text-[11px] uppercase tracking-[0.07em] text-[#6B7280]">
        You need
      </span>
      {need.map(c =>
        c.href ? (
          <a
            key={c.label}
            href={c.href}
            target={c.href.startsWith('http') ? '_blank' : undefined}
            rel="noopener"
            className="rounded-full bg-[#DEE9FC] text-[#1D4FB0] px-3 py-1 text-[13px] font-semibold no-underline hover:bg-[#cfdffb]"
          >
            {c.label} {c.href.startsWith('http') ? '↗' : '→'}
          </a>
        ) : (
          <span
            key={c.label}
            className="rounded-full bg-[#EDEBE2] text-[#4A4D68] px-3 py-1 text-[13px] font-medium"
          >
            {c.label}
          </span>
        ),
      )}
    </div>
  )
}

function readDone(key: string): boolean {
  try {
    return localStorage.getItem('sfs-step-' + key) === '1'
  } catch {
    return false
  }
}
function writeDone(key: string, v: boolean) {
  try {
    if (v) localStorage.setItem('sfs-step-' + key, '1')
    else localStorage.removeItem('sfs-step-' + key)
  } catch {}
}

function Project({
  id,
  eyebrow,
  title,
  intro,
  steps,
}: {
  id: string
  eyebrow: string
  title: string
  intro: React.ReactNode
  steps: Step[]
}) {
  const [done, setDone] = useState<Record<string, boolean>>({})
  const [open, setOpen] = useState<string | null>(null)

  useEffect(() => {
    const d: Record<string, boolean> = {}
    for (const s of steps) d[s.key] = readDone(s.key)
    setDone(d)
    // Open the first not-done step
    const first = steps.find(s => !d[s.key])
    setOpen(first ? first.key : null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function toggleDone(key: string) {
    const v = !done[key]
    writeDone(key, v)
    const next = { ...done, [key]: v }
    setDone(next)
    if (v) {
      const idx = steps.findIndex(s => s.key === key)
      const nextStep = steps.slice(idx + 1).find(s => !next[s.key])
      setOpen(nextStep ? nextStep.key : null)
    }
  }

  const doneCount = steps.filter(s => done[s.key]).length

  return (
    <section id={id} className="pt-12">
      <div className="flex items-baseline justify-between gap-3 flex-wrap">
        <div>
          <span className="inline-block font-[family-name:var(--font-dm-mono)] text-[11.5px] font-medium uppercase tracking-[0.09em] bg-[#191A2E] text-[#BAF14D] px-2.5 py-1 rounded">
            {eyebrow}
          </span>
          <h2 className="font-[family-name:var(--font-bricolage)] text-[clamp(23px,4vw,28px)] font-extrabold tracking-tight text-[#191A2E] mt-3 mb-1">
            {title}
          </h2>
        </div>
        <span className="font-[family-name:var(--font-dm-mono)] text-[13px] text-[#6B7280]">
          {doneCount} / {steps.length} done
        </span>
      </div>
      <div className="text-[15.5px] text-[#374151] mb-4 max-w-[68ch]">{intro}</div>

      <div className="grid gap-2">
        {steps.map((s, i) => {
          const isOpen = open === s.key
          const isDone = !!done[s.key]
          return (
            <div
              key={s.key}
              className={`rounded-xl border bg-white overflow-hidden ${
                isOpen ? 'border-[#2966E5]' : 'border-[#E4E2D9]'
              }`}
            >
              <button
                onClick={() => setOpen(isOpen ? null : s.key)}
                className="w-full flex items-center gap-3 px-4 py-3 text-left cursor-pointer"
                aria-expanded={isOpen}
              >
                <span
                  className="w-7 h-7 shrink-0 rounded-full flex items-center justify-center font-[family-name:var(--font-dm-mono)] text-[13px] font-bold"
                  style={
                    isDone
                      ? { background: '#DCF3E6', color: '#1F6B45' }
                      : { background: NAVY, color: '#BAF14D' }
                  }
                >
                  {isDone ? '✓' : i + 1}
                </span>
                <span
                  className={`flex-1 text-[15.5px] font-semibold ${
                    isDone ? 'text-[#6B7280] line-through' : 'text-[#191A2E]'
                  }`}
                >
                  {s.title}
                </span>
                <span className="text-[#9CA3AF] text-sm">{isOpen ? '−' : '+'}</span>
              </button>
              {isOpen && (
                <div className="px-4 pb-4 pl-[3.75rem]">
                  <NeedChips need={s.need} />
                  <div className="text-[15px] text-[#374151] leading-relaxed [&_ul]:pl-5 [&_ul]:list-disc [&_li]:mt-1">
                    {s.body}
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-3 flex-wrap">
                    <p className="m-0 text-[13.5px] text-[#6B7280]">
                      <span className="font-semibold text-[#4A4D68]">Done when: </span>
                      {s.done}
                    </p>
                    <button
                      onClick={() => toggleDone(s.key)}
                      className={`rounded-lg px-4 py-1.5 text-[13px] font-semibold transition-colors ${
                        isDone
                          ? 'bg-[#EDEBE2] text-[#4A4D68]'
                          : 'bg-[#2966E5] text-white hover:bg-[#2159c7]'
                      }`}
                    >
                      {isDone ? 'Undo' : 'Mark done'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}

/* ── Step content ── */

const PROJECT_1: Step[] = [
  {
    key: 'p1-skim',
    title: 'Skim the shortlist',
    need: [{ label: 'Shortlist workspace', href: LINKS.shortlist }],
    body: (
      <ul className="m-0">
        <li>The workspace lists 20 candidate schools with the public data already filled in — enrollment, Title I status, low-income percentage, Safe Routes to School status — and the sources under &ldquo;Desk research&rdquo; on each school&rsquo;s page. Open a few and read them through.</li>
        <li>Don&rsquo;t re-verify every number; spot-check when something smells off, and tell Keith about anything that looks wrong.</li>
        <li>One known wrinkle: Winter Hill (Somerville) is in temporary space after its building closed and has no route analysis — confirm where students actually report before trusting its address.</li>
      </ul>
    ),
    done: 'You know what’s in the workspace and how the six criteria add up.',
  },
  {
    key: 'p1-pto',
    title: 'Check PTO activity',
    need: [{ label: 'Shortlist workspace', href: LINKS.shortlist }],
    body: (
      <ul className="m-0">
        <li>Look for each school&rsquo;s PTO/PTA online: a website, Facebook page, recent event posts or fundraisers.</li>
        <li>On the school&rsquo;s page, score it 0–2 in the PTO row — no trace online = 0, exists but quiet = 1, visibly active = 2 — and note what you found under &ldquo;PTO activity&rdquo;. Everything saves as you type.</li>
      </ul>
    ),
    done: 'Every school has a PTO score, and the totals give you a first ranking.',
  },
  {
    key: 'p1-contacts',
    title: 'Find contacts for the top 8',
    need: [{ label: 'Shortlist workspace', href: LINKS.shortlist }],
    body: (
      <ul className="m-0">
        <li>For the 8 highest-scoring schools, find the principal&rsquo;s name and email (school website staff pages) and enter them in the school&rsquo;s Contacts card.</li>
        <li>Where you can, also find the PE or wellness teacher and a PTO contact.</li>
      </ul>
    ),
    done: 'The top 8 schools have at least a named principal with an email.',
  },
  {
    key: 'p1-routes',
    title: 'Review each school’s route analysis',
    need: [
      { label: 'Workspace → school → Route analysis', href: LINKS.shortlist },
      { label: 'Google Maps / Street View', href: LINKS.streetview },
    ],
    body: (
      <div>
        <p className="mt-0">
          We ran our route analyzer on every school: it maps ~5 walking routes per
          school, checks them against state crash data, and scores each one 1–10
          from Street View imagery. The Sidewalks and Walkshed criteria come
          straight from those scores, so correcting a route corrects the school.
        </p>
        <ul className="m-0">
          <li>On each school&rsquo;s page, the <strong>Route analysis</strong> card shows every candidate route on one map. Open each route for its Street View gallery, scores, and flagged concerns.</li>
          <li>If the scores look right, say so. If not, suggest a corrected score and say why — Keith reviews every suggestion, and when he applies one the school&rsquo;s Sidewalks and Walkshed scores update automatically.</li>
          <li>Be most skeptical of generous scores on busy multi-lane roads — that&rsquo;s the tool&rsquo;s suspected weak spot. Spot-check those in <a href={LINKS.streetview} target="_blank" rel="noopener" className="text-[#2966E5] underline underline-offset-2">Street View</a> yourself.</li>
        </ul>
      </div>
    ),
    done: 'Every route on every analyzed school has your verdict: agreed, or a suggestion with a reason.',
  },
  {
    key: 'p1-rank',
    title: 'Finalize the ranking and submit',
    need: [{ label: 'Shortlist workspace', href: LINKS.shortlist }],
    body: (
      <ul className="m-0">
        <li>On the workspace home, use <strong>Set the ranking</strong> to put the schools in your order — the totals are a starting point, not a verdict.</li>
        <li>For the top 5, write one short paragraph each in &ldquo;Why this school&rdquo; on the school&rsquo;s page.</li>
        <li>Press <strong>Submit to Keith</strong> on each school as you finish it. That&rsquo;s the hand-off; no email needed.</li>
      </ul>
    ),
    done: 'Every school is submitted and Keith has a ranked list he can start outreach from.',
  },
]

const PROJECT_2: Step[] = [
  {
    key: 'p2-training',
    title: 'Complete the Route Planning training',
    need: [{ label: 'Training link (arrives by email)' }],
    body: (
      <p className="m-0">
        Your training arrives by email as a personal link — no account needed.
        It&rsquo;s four short reading modules, each with a quick quiz, and it&rsquo;s
        required before route fieldwork. If anything in it is unclear or looks out
        of date, tell Keith — you&rsquo;re its first real reader.
      </p>
    ),
    done: 'The portal shows your certification complete.',
  },
  {
    key: 'p2-assign',
    title: 'Get your route assignments',
    need: [{ label: 'Corridor links (arrive by email)' }],
    body: (
      <p className="m-0">
        Once the shortlist settles, Keith assigns you the routes for the 2–3
        finalist schools. You&rsquo;ll get an email per school with a personal link
        for each route (&ldquo;corridor&rdquo;) — that link is where you&rsquo;ll
        record everything.
      </p>
    ),
    done: 'You have corridor links for 2–3 schools.',
  },
  {
    key: 'p2-desk',
    title: 'Review each route from your desk',
    need: [
      { label: 'Corridor links (email)' },
      { label: 'Google Maps / Street View', href: LINKS.streetview },
    ],
    body: (
      <ul className="m-0">
        <li>You judged these schools at a glance in Project 1 — now go route by route for the finalists.</li>
        <li>First ask: is this actually how families would walk to this school? Is there an obvious better route missing?</li>
        <li>Score each corridor 1–10 for walking and for biking from Street View —<strong> before </strong>looking at the system&rsquo;s scores. Note every case where you and the system disagree by more than 2 points.</li>
        <li>Each corridor also carries a recommendation — Walk &amp; Bike, Walk Only, Bike with Caution, or Bike Not Recommended. Flag any you&rsquo;d change.</li>
      </ul>
    ),
    done: 'Every finalist corridor has your own scores noted next to the system’s.',
  },
  {
    key: 'p2-walk',
    title: 'Walk one set of routes',
    need: [{ label: 'Corridor links (email, on your phone)' }],
    body: (
      <ul className="m-0">
        <li>Pick one school and walk its corridors at school-arrival time if you can (7:30–8:30am) — traffic then is the truth. Start at the far end and walk toward the school.</li>
        <li>Open your corridor link on your phone. As things catch your eye, tap <strong>Flag this spot</strong>: a photo, works-well or problem, and a word or two. Good things count. Then a two-minute wrap-up at the end.</li>
        <li>You&rsquo;re also testing the tool itself — if anything is awkward on a phone or fails, say so in the wrap-up notes.</li>
      </ul>
    ),
    done: 'One school’s corridors are submitted through the links.',
  },
  {
    key: 'p2-verdict',
    title: 'Send Keith your verdict',
    need: [],
    body: (
      <div>
        <p className="mt-0">One short email per school, four parts:</p>
        <ul>
          <li>Each route: keep, adjust, or reject — and why.</li>
          <li>Your scores vs the system&rsquo;s, and where they split.</li>
          <li>Anything broken or awkward in the tool.</li>
          <li>The bottom line: would you hand this map to a parent?</li>
        </ul>
      </div>
    ),
    done: 'Keith has a verdict for each school you reviewed.',
  },
]

/* ── Page ── */

export default function VolunteerGuidePage() {
  return (
    <main className="min-h-screen bg-[#F4F8EE] text-[#374151] text-[16px] leading-[1.6]">
      {/* Header */}
      <header className="px-6 pt-9 pb-8" style={{ background: NAVY }}>
        <div className="max-w-[720px] mx-auto">
          <div className="font-[family-name:var(--font-bricolage)] font-extrabold text-[24px] tracking-tight text-white">
            Shift<span className="text-[#BAF14D] tracking-[-0.12em]">&#8250;&#8250;</span>
            <span className="ml-2.5 text-[14px] font-medium text-white/75 tracking-normal">
              for Schools
            </span>
          </div>
          <h1 className="font-[family-name:var(--font-bricolage)] text-[clamp(26px,4.5vw,36px)] font-extrabold leading-[1.1] tracking-tight text-white mt-4 mb-2.5 text-balance">
            Volunteer Guide
          </h1>
          <p className="max-w-[58ch] text-[16px] text-white/85 m-0 leading-relaxed">
            We&rsquo;re signing our first school this fall. Your work decides which
            schools we approach, and whether our walking-route maps are good enough
            to hand to families. Research and data pulls are handled by Claude, our
            AI — your part is checking facts, local judgment, and finding the right
            people.
          </p>
          <p className="max-w-[58ch] text-[13.5px] text-white/60 mt-3 mb-0">
            New to the program? Read the{' '}
            <a href={LINKS.program} target="_blank" rel="noopener" className="text-[#BAF14D] underline underline-offset-2">
              public program page
            </a>{' '}
            first — it&rsquo;s the same page principals see.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <a
              href={LINKS.shortlist}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#BAF14D] px-4 py-2 text-[14px] font-semibold text-[#191A2E] no-underline hover:bg-[#c9f56b]"
            >
              Open the Shortlist workspace →
            </a>
            <ShortlistProgress className="font-[family-name:var(--font-dm-mono)] text-[12.5px] text-white/75" />
          </div>
        </div>
      </header>
      <div className="h-[3px] bg-[#52B788]" />

      <div className="max-w-[720px] mx-auto px-6 pb-24">
        {/* ── Setup ── */}
        <section id="setup" className="pt-10">
          <span className="inline-block font-[family-name:var(--font-dm-mono)] text-[11.5px] font-medium uppercase tracking-[0.09em] bg-[#191A2E] text-[#BAF14D] px-2.5 py-1 rounded">
            Setup
          </span>
          <h2 className="font-[family-name:var(--font-bricolage)] text-[clamp(23px,4vw,28px)] font-extrabold tracking-tight text-[#191A2E] mt-3 mb-3">
            Your three things
          </h2>
          <div className="grid gap-2">
            {[
              {
                label: 'Shortlist workspace',
                desc: 'Everything in Project 1 lives here — scores, contacts, ranking, and every school’s route analysis. Same password as this guide.',
                href: LINKS.shortlist,
                cta: 'Open workspace',
              },
              {
                label: 'Training',
                desc: 'Arrives by email when Project 2 starts. Four short modules, no account needed.',
              },
              {
                label: 'Questions',
                desc: 'Keith Anderson — ask early, ask often.',
                href: `mailto:${LINKS.contact}`,
                cta: LINKS.contact,
              },
            ].map(row => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-4 bg-white border border-[#E4E2D9] rounded-xl px-4 py-3"
              >
                <div>
                  <div className="text-[15px] font-semibold text-[#191A2E]">{row.label}</div>
                  <div className="text-[13.5px] text-[#6B7280]">{row.desc}</div>
                </div>
                {row.href && (
                  <a
                    href={row.href}
                    target={row.href.startsWith('http') ? '_blank' : undefined}
                    rel="noopener"
                    className="shrink-0 rounded-lg bg-[#DEE9FC] text-[#1D4FB0] px-3.5 py-2 text-[13px] font-semibold no-underline hover:bg-[#cfdffb]"
                  >
                    {row.cta}
                  </a>
                )}
              </div>
            ))}
          </div>

          <div className="border-l-4 border-[#2966E5] bg-[#DEE9FC] rounded-r-xl px-5 py-3.5 mt-4">
            <p className="m-0 text-[14.5px] leading-relaxed text-[#1D4FB0]">
              <strong>Everything you enter reaches Keith. </strong>The workspace saves as
              you type, and &ldquo;Submit to Keith&rdquo; on a school puts it on his
              review list. When something confuses you, write it down and tell Keith.
              That feedback is part of the job.
            </p>
          </div>
        </section>

        {/* ── Project 1 ── */}
        <Project
          id="project-1"
          eyebrow="Project 1 · A few days"
          title="Build the school shortlist"
          intro={
            <p className="m-0">
              Goal: a ranked list of schools, with the top 5 ready for Keith to
              approach — named contacts and a short case for each. The data pulls
              are done, so this is a few focused days of people-finding and
              judgment, not weeks. All of it happens in the Shortlist workspace,
              school by school. Need more research at any point? Ask Keith — Claude
              turns that around in minutes.
            </p>
          }
          steps={PROJECT_1}
        />

        {/* ── Project 2 ── */}
        <Project
          id="project-2"
          eyebrow="Project 2 · After the shortlist"
          title="Check our route maps"
          intro={
            <p className="m-0">
              Goal: answer one question — would you hand our walking-route maps to a
              parent? You review the system&rsquo;s proposed routes on screen and on
              foot; your review also produces the finished maps we bring to the top
              schools.
            </p>
          }
          steps={PROJECT_2}
        />
      </div>

      <footer className="border-t border-[#E4E2D9] px-6 py-6 pb-14 text-center text-[13px] text-[#6B7280]">
        Shift for Schools · Green Streets Initiative ·{' '}
        <a href={`mailto:${LINKS.contact}`} className="text-[#2966E5]">
          {LINKS.contact}
        </a>
      </footer>
    </main>
  )
}
