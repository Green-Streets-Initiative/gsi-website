'use client'

import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import Link from 'next/link'
import { PILL } from '@/components/org/Section'
import { useRef, useState } from 'react'
import { useTurnstile } from '@/lib/useTurnstile'
import posthog from 'posthog-js'

/* ── Role data ── */

const ROLES = [
  {
    name: 'Shift Ambassador',
    program: 'Shift App',
    programColor: 'bg-navy text-white',
    description:
      'Help people in your community discover the Shift app and log their first trip.',
    timeAsk: '2–4 hours/month',
    session:
      'You meet people where they are \u2014 school pickup lines, community events, farmers markets, neighborhood meetings \u2014 and start a different kind of conversation: which of their short trips could they walk, bike, or take transit for? You help people download the app, pick one trip to try a new way, and see what those trips add up to. The best moment is when someone tells you they walked to the coffee shop for the first time, and liked it.\n\nRight after you sign up, you get a 15-minute online training. Keith Anderson, our executive director, emails you to set up a call and plan your first time out, and you get a handout with your own QR code.',
  },
  {
    name: 'Story Collector',
    program: 'What Moves Us',
    programColor: 'bg-[#EDB93C] text-navy',
    description:
      'Help commuters share their stories at community events and farmers markets during active campaigns.',
    timeAsk: '2–4 hours per event, occasional',
    session:
      'You show up at a local event with your phone and a brief script. Inspire warm, short stories or audio snapshots about how people get around, how they got started, how it makes them feel. Then hand over the file \u2014 we do the rest.',
  },
  {
    name: 'Rewards Partner Scout',
    program: 'Shift App',
    programColor: 'bg-navy text-white',
    description:
      'Help recruit local businesses to offer rewards for Shift app users in your neighborhood.',
    timeAsk: '2–3 hours/month',
    session:
      'You know the coffee shop owner, the bike shop, the bookstore on the corner. We need people who can walk in, explain why offering a small discount to active commuters is good for their business, and make an introduction. You don\u2019t close the deal \u2014 you open the door. We\u2019ll give you a one-pager and a simple script. You bring the relationships.',
  },
  {
    name: 'Neighborhood Lead',
    program: 'Shift App',
    programColor: 'bg-navy text-white',
    description:
      'Be the face of Shift in your neighborhood \u2014 drive adoption, organize challenges, and climb the leaderboard.',
    timeAsk: '3–5 hours/month',
    session:
      'Every neighborhood on the Shift leaderboard needs someone behind it. You recruit neighbors to join, organize informal challenges (\u201cCan we beat Porter Square this month?\u201d), share results on local listservs and group chats, and keep the energy going. You\u2019re the reason your neighborhood shows up \u2014 and stays on the board.',
  },
  {
    name: 'School Coordinator',
    program: 'School Program',
    programColor: 'bg-[#2966E5] text-white',
    description:
      'Be the point person who brings the Shift school program to a school you\u2019re connected to.',
    timeAsk: 'Sufficient to get started: three one-hour check-ins',
    session:
      'You\u2019re a parent, neighbor, or community member with a connection to a target school. You introduce the program to the right stakeholders, make the connection to GSI, help smooth the launch. You don\u2019t run the program \u2014 you open the door and help it get started.\n\nTraining included.',
  },
  {
    name: 'Safe Route Mapper',
    program: 'School Program',
    programColor: 'bg-[#2966E5] text-white',
    description:
      'Scout and document safe walking and biking routes near target schools.',
    timeAsk: 'One Saturday morning per school',
    session:
      'You walk or ride the routes students would actually use, note conditions, flag anything that needs attention, and submit a simple report. GSI uses this to build route guides for families and teachers. Best done in pairs.',
  },
  {
    name: 'Walk/Bike Bus Guide',
    program: 'School Program',
    programColor: 'bg-[#2966E5] text-white',
    description:
      'Lead a regular group walk or bike ride to school for students and families.',
    timeAsk: '1–2 mornings per week during the school year',
    session:
      'You meet a group of students and parents at a neighborhood meeting point and walk or ride together to school. You\u2019re the guide — you know the route, you keep the group together, and you make it fun. Training provided.',
  },
  {
    name: 'Beta Tester',
    program: 'Shift App',
    programColor: 'bg-navy text-white',
    description:
      'Get early access to Shift and help us find what needs fixing before we launch.',
    timeAsk: '1–2 hours/week during the beta period',
    session:
      'You use the app for your real commute, report bugs and friction points, and answer occasional follow-up questions from the team. You get early access and a founding badge when the app launches.',
  },
  {
    name: 'Content Contributor',
    program: 'GSI',
    programColor: 'bg-navy/[0.08] text-navy',
    description:
      'Share your own active commuting moments so GSI can show what real behavior change looks like.',
    timeAsk: 'As much or as little as you want',
    session:
      'When you have a good Shift moment — a great bike commute, a streak milestone, a Walk/Ride Day photo — you share it with GSI. We handle the posting. Optionally, join a small content working group that meets monthly to propose ideas and review upcoming posts.',
  },
  {
    name: 'Grant Researcher',
    program: 'GSI',
    programColor: 'bg-navy/[0.08] text-navy',
    description:
      'Help identify and summarize grant opportunities that fit GSI\u2019s mission.',
    timeAsk: '2–4 hours/month',
    session:
      'You scan grant databases and foundation websites, flag opportunities that fit GSI\u2019s work, and write a short summary of each (funder, amount, deadline, fit). GSI reviews and decides which to pursue. No grant writing required — just research and synthesis.',
  },
]

const CLUSTERS = [
  { label: 'In your community', start: 0, end: 4 },
  { label: 'For schools', start: 4, end: 7 },
  { label: 'Behind the scenes', start: 7, end: 10 },
]

/* ── Page component ── */

export default function GetInvolvedPage() {
  const formRef = useRef<HTMLDivElement>(null)
  const [selectedRoles, setSelectedRoles] = useState<Set<string>>(new Set())

  // Form state
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [about, setAbout] = useState('')
  const [referral, setReferral] = useState('')
  const [honeypot, setHoneypot] = useState('')
  const { boxRef: turnstileRef, prime: primeTurnstile, token: turnstileToken } = useTurnstile()
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  // Shift Ambassadors: the training link the API made (lib/server/ambassador.ts).
  const [trainingPath, setTrainingPath] = useState<string | null>(null)

  function handleRoleClick(roleName: string) {
    setSelectedRoles((prev) => {
      const next = new Set(prev)
      next.add(roleName)
      return next
    })
    formRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  function toggleRole(roleName: string) {
    setSelectedRoles((prev) => {
      const next = new Set(prev)
      if (next.has(roleName)) {
        next.delete(roleName)
      } else {
        next.add(roleName)
      }
      return next
    })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (!name.trim() || !email.trim()) {
      setError('Name and email are required.')
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address.')
      return
    }

    if (selectedRoles.size === 0) {
      setError('Please select at least one role.')
      return
    }

    setSubmitting(true)

    try {
      const res = await fetch('/api/volunteer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          roles: Array.from(selectedRoles),
          about: about.trim() || undefined,
          referral: referral.trim() || undefined,
          website: honeypot || undefined,
          turnstile: await turnstileToken(),
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error || 'Something went wrong — please try again.')
        setSubmitting(false)
        return
      }

      const data = await res.json().catch(() => ({}))
      if (typeof data.trainingPath === 'string') {
        setTrainingPath(data.trainingPath)
        try { posthog.capture('ambassador_signed_up', { surface: 'web' }) } catch { /* analytics never blocks */ }
      }
      setSubmitted(true)
    } catch {
      setError('Something went wrong — please try again or email us at info@gogreenstreets.org')
      setSubmitting(false)
    }
  }

  const firstName = name.trim().split(' ')[0]

  return (
    <>
      <Nav variant="light" />
      <main className="bg-cream pt-[60px]">
        {/* ── Hero ── */}
        <section className="mx-auto max-w-[1120px] px-6 pt-10 pb-8 lg:px-8 lg:pt-14 lg:pb-10">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-forest">
            Get involved
          </p>
          <h1 className="font-serif text-[clamp(2.5rem,6vw,4.25rem)] font-normal leading-[1.02] tracking-[-0.01em] text-navy">
            Move Massachusetts with us.
          </h1>
          <p className="mt-5 max-w-[640px] text-[17px] leading-relaxed text-ink-soft">
            Green Streets Initiative runs on community energy. Whether you have two hours a
            month or two days a week, there&apos;s a role that fits — and real work that
            needs doing.
          </p>
        </section>

        {/* ── Role cards ── */}
        <section className="mx-auto max-w-[1120px] px-6 pb-10 lg:px-8 lg:pb-14">
          {CLUSTERS.map((cluster) => (
            <div key={cluster.label} className="mb-14">
              <p className="mb-5 text-[11px] font-semibold uppercase tracking-[0.14em] text-forest">
                {cluster.label}
              </p>
              <div className="grid gap-5 sm:grid-cols-2">
                {ROLES.slice(cluster.start, cluster.end).map((role) => (
                  <div
                    key={role.name}
                    className="flex flex-col rounded-[14px] border border-navy/10 bg-white p-6"
                  >
                    <div className="mb-3 flex items-start justify-between gap-3">
                      <h3 className="font-serif text-[1.375rem] leading-tight text-navy">
                        {role.name}
                      </h3>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[0.6875rem] font-semibold ${role.programColor}`}
                      >
                        {role.program}
                      </span>
                    </div>
                    <p className="text-[15px] leading-relaxed text-navy">
                      {role.description}
                    </p>
                    <p className="mt-3 text-sm text-ink-soft">
                      <ClockIcon /> {role.timeAsk}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                      {role.session}
                    </p>
                    <button
                      onClick={() => handleRoleClick(role.name)}
                      className="mt-auto pt-5 text-left text-sm font-semibold text-forest transition-opacity hover:opacity-80"
                    >
                      I&apos;m interested &rarr;
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>

        {/* ── Volunteer intake form ── */}
        <section
          ref={formRef}
          className="border-t border-navy/10 bg-cream"
        >
          <div className="mx-auto max-w-[640px] px-6 py-10 lg:px-8 lg:py-14">
            {submitted ? (
              <div className="animate-in text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-forest/10">
                  <svg width="24" height="24" fill="none" viewBox="0 0 24 24">
                    <path stroke="#2D6A4F" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h2 className="font-serif text-[clamp(1.75rem,3.5vw,2.5rem)] font-normal leading-[1.1] text-navy">
                  Thanks{firstName ? `, ${firstName}` : ''}.
                </h2>
                {trainingPath ? (
                  <>
                    <p className="mt-3 text-[17px] font-semibold text-navy">Your training is ready</p>
                    <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
                      It takes about 15 minutes and saves as you go. Keith will email you to set up a
                      call and plan your first time out.
                    </p>
                    <Link href={trainingPath} className={`${PILL} mt-6`}>
                      Start your training &rarr;
                    </Link>
                  </>
                ) : (
                  <>
                    <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">
                      We&apos;ll be in touch within a week. In the meantime, download the
                      Shift app and take your first active trip.
                    </p>
                    <Link
                      href="/shift"
                      className={`${PILL} mt-6`}
                    >
                      Download the app &rarr;
                    </Link>
                  </>
                )}
              </div>
            ) : (
              <>
                <h2 className="font-serif text-[clamp(1.75rem,3.5vw,2.5rem)] font-normal leading-[1.1] text-navy">
                  Tell us you&apos;re interested
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">
                  Fill out the short form below and we&apos;ll be in touch within a week with
                  next steps.
                </p>

                <form onSubmit={handleSubmit} onFocus={primeTurnstile} className="mt-10 space-y-6">
                  {/* Honeypot */}
                  <div className="absolute -left-[9999px]" aria-hidden="true">
                    <input
                      type="text"
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </div>

                  {/* Name */}
                  <div>
                    <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-navy">
                      Your name <span className="text-forest">*</span>
                    </label>
                    <input
                      id="name"
                      type="text"
                      required
                      className="block w-full rounded-lg border border-navy/15 bg-white px-3.5 py-2.5 text-sm text-navy outline-none transition-colors placeholder:text-ink-soft focus:border-forest disabled:cursor-not-allowed disabled:opacity-50"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-navy">
                      Email address <span className="text-forest">*</span>
                    </label>
                    <input
                      id="email"
                      type="email"
                      required
                      className="block w-full rounded-lg border border-navy/15 bg-white px-3.5 py-2.5 text-sm text-navy outline-none transition-colors placeholder:text-ink-soft focus:border-forest disabled:cursor-not-allowed disabled:opacity-50"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>

                  {/* Roles */}
                  <fieldset>
                    <legend className="mb-1.5 text-sm font-medium text-navy">
                      Which roles interest you? <span className="text-forest">*</span>
                    </legend>
                    <p className="mb-3 text-[13px] text-ink-soft">
                      Select all that apply. We&apos;ll follow up based on your selections.
                    </p>
                    <div className="space-y-2.5">
                      {ROLES.map((role) => (
                        <label
                          key={role.name}
                          className="flex cursor-pointer items-center gap-3 rounded-lg border border-navy/10 bg-white px-4 py-3 transition-colors hover:border-navy/25"
                        >
                          <input
                            type="checkbox"
                            checked={selectedRoles.has(role.name)}
                            onChange={() => toggleRole(role.name)}
                            className="h-4 w-4 shrink-0 rounded border-navy/25 accent-forest"
                          />
                          <span className="text-sm text-navy">{role.name}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  {/* About */}
                  <div>
                    <label htmlFor="about" className="mb-1.5 block text-sm font-medium text-navy">
                      A little about you
                    </label>
                    <textarea
                      id="about"
                      rows={3}
                      className="block w-full rounded-lg border border-navy/15 bg-white px-3.5 py-2.5 text-sm text-navy outline-none transition-colors placeholder:text-ink-soft focus:border-forest disabled:cursor-not-allowed disabled:opacity-50"
                      placeholder="Anything that would help us match you to the right role — your neighborhood, your connection to GSI, your commute situation, skills you'd like to use."
                      value={about}
                      onChange={(e) => setAbout(e.target.value)}
                    />
                  </div>

                  {/* Referral */}
                  <div>
                    <label htmlFor="referral" className="mb-1.5 block text-sm font-medium text-navy">
                      How did you hear about volunteering with GSI?
                    </label>
                    <input
                      id="referral"
                      type="text"
                      className="block w-full rounded-lg border border-navy/15 bg-white px-3.5 py-2.5 text-sm text-navy outline-none transition-colors placeholder:text-ink-soft focus:border-forest disabled:cursor-not-allowed disabled:opacity-50"
                      value={referral}
                      onChange={(e) => setReferral(e.target.value)}
                    />
                  </div>

                  {/* Error */}
                  {error && (
                    <p className="text-sm font-medium text-[#B3361F]">{error}</p>
                  )}

                  {/* Cloudflare's person check: invisible unless it needs a click */}
                  <div ref={turnstileRef} />

                  {/* Submit */}
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={submitting}
                      className={`${PILL} w-full disabled:opacity-50 sm:w-auto`}
                    >
                      {submitting ? (
                        <span className="flex items-center justify-center gap-2">
                          <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" />
                            <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="opacity-75" />
                          </svg>
                          Sending…
                        </span>
                      ) : (
                        'Send my interest'
                      )}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </section>

        {/* ── Closing strip ── */}
        <section className="border-t border-navy/10 bg-white">
          <div className="mx-auto max-w-[640px] px-6 py-10 text-center lg:px-8 lg:py-14">
            <h2 className="font-serif text-[clamp(1.75rem,3.5vw,2.5rem)] font-normal leading-[1.1] text-navy">
              Not ready to commit? Start with the app.
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">
              The best way to understand what GSI does is to try it yourself. Download
              the Shift app and take your first active trip.
            </p>
            <Link
              href="/shift"
              className={`${PILL} mt-6`}
            >
              Download the app &rarr;
            </Link>
          </div>
        </section>
      </main>
      <Footer variant="light" />
    </>
  )
}

/* ── Inline clock icon ── */

function ClockIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 256 256"
      fill="currentColor"
      className="-mt-0.5 mr-1 inline-block"
    >
      <path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm64-88a8,8,0,0,1-8,8H128a8,8,0,0,1-8-8V72a8,8,0,0,1,16,0v48h48A8,8,0,0,1,192,128Z" />
    </svg>
  )
}
