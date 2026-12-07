'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { Lock, Confetti, Check, File, NotePencil, FilmSlate } from '@phosphor-icons/react'
import type { TrainingPortalProps } from './page'

type ModuleWithState = TrainingPortalProps['modules'][number]
type QuestionData = ModuleWithState['questions'][number]

// ── Booster (spaced-retention refresher) ───────────────────────
// Reached via ?booster=<result_id> from the training-reminders email.
// Non-gating: no pass threshold, every explanation shown, score recorded
// via the token-scoped complete_training_booster RPC.

export function BoosterClient({
  token,
  resultId,
  volunteerName,
  trackTitle,
  questions,
  alreadyCompleted,
  priorScore,
}: {
  token: string
  resultId: string
  volunteerName: string
  trackTitle: string
  questions: QuestionData[]
  alreadyCompleted: boolean
  priorScore: number | null
}) {
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [showResult, setShowResult] = useState(false)
  const [score, setScore] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)

  const allAnswered = questions.every((q) => answers[q.id])

  async function handleSubmit() {
    const correct = questions.filter((q) => answers[q.id] === q.correctOptionId).length
    const pct = questions.length > 0 ? Math.round((correct / questions.length) * 100) : 0
    setScore(pct)
    setShowResult(true)
    setSaving(true)
    await supabase.rpc('complete_training_booster', {
      p_token: token,
      p_result_id: resultId,
      p_score: pct,
    })
    setSaving(false)
  }

  return (
    <main className="min-h-screen bg-[#F4F8EE]">
      <div className="bg-[#191A2E] px-6 py-6 text-center">
        <span className="font-display text-xl font-extrabold text-white">Shift</span>
        <span className="ml-2 text-sm text-white/50">for Schools</span>
        <p className="mt-1 text-sm text-white/70">
          {trackTitle} — 2-minute refresher
        </p>
      </div>
      <div className="h-[3px] bg-[#52B788]" />

      <div className="mx-auto max-w-[640px] space-y-4 px-6 py-8">
        {alreadyCompleted ? (
          <div className="rounded-xl bg-white p-8 text-center shadow-sm">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
              <Check size={22} weight="bold" />
            </div>
            <h1 className="text-lg font-bold text-[#191A2E]">Refresher already done</h1>
            <p className="mt-2 text-sm text-[#6B7280]">
              You scored {priorScore ?? 0}% — thanks for keeping it fresh,{' '}
              {volunteerName}. Nothing else to do here.
            </p>
          </div>
        ) : (
          <>
            <div className="rounded-xl bg-white p-5 shadow-sm">
              <p className="text-sm text-[#374151] leading-relaxed">
                Hi {volunteerName} — five quick questions from your{' '}
                <strong>{trackTitle}</strong>. There&apos;s no pass or fail;
                every answer shows its explanation so the key points stay fresh.
              </p>
            </div>

            {questions.map((q, i) => (
              <QuestionCard
                key={q.id}
                question={q}
                questionNumber={i + 1}
                selectedAnswer={answers[q.id] ?? null}
                onSelect={(optionId) =>
                  !showResult && setAnswers((a) => ({ ...a, [q.id]: optionId }))
                }
                showResult={showResult}
              />
            ))}

            {!showResult ? (
              <button
                onClick={handleSubmit}
                disabled={!allAnswered || saving}
                className="w-full rounded-lg bg-[#2966E5] py-3 text-sm font-semibold text-white transition hover:bg-[#2966E5]/90 disabled:opacity-50"
              >
                See How You Did
              </button>
            ) : (
              <div className="rounded-xl bg-white p-6 text-center shadow-sm">
                <p className="font-display text-3xl font-extrabold text-[#191A2E]">
                  {score}%
                </p>
                <p className="mt-2 text-sm text-[#6B7280]">
                  {score !== null && score >= 80
                    ? 'Still sharp — thanks for taking two minutes.'
                    : 'The explanations above cover anything that slipped — that recall is exactly what makes it stick.'}
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  )
}

// ── Main Component ─────────────────────────────────────────────

export default function TrainingPortalClient(props: TrainingPortalProps) {
  const { track, modules, volunteerName, schoolName, prerequisiteMet, isAmbassador } = props
  const brand = isAmbassador ? 'Shift Ambassadors' : 'Shift for Schools'

  const [activeModuleIndex, setActiveModuleIndex] = useState<number | null>(null)
  const [completions, setCompletions] = useState<Map<string, { completedAt: string; quizPassed: boolean | null; quizScore: number | null }>>(
    () => {
      const map = new Map()
      for (const m of modules) {
        if (m.completion?.completedAt) {
          map.set(m.id, {
            completedAt: m.completion.completedAt,
            quizPassed: m.completion.quizPassed,
            quizScore: m.completion.quizScore,
          })
        }
      }
      return map
    }
  )
  const [certified, setCertified] = useState(false)

  // Scroll to top when opening/closing a module
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [activeModuleIndex])

  // Determine which modules are unlocked (sequential)
  const isModuleUnlocked = useCallback((index: number) => {
    if (index === 0) return true
    const prevModule = modules[index - 1]
    return completions.has(prevModule.id)
  }, [modules, completions])

  const completedCount = completions.size
  const totalCount = modules.length
  const allComplete = completedCount === totalCount

  async function handleModuleComplete(moduleId: string, quizPassed: boolean | null, quizScore: number | null) {
    setCompletions((prev) => {
      const next = new Map(prev)
      next.set(moduleId, { completedAt: new Date().toISOString(), quizPassed, quizScore })
      return next
    })

    // Check if all modules now complete → certify
    const newCompleted = completions.size + 1
    if (newCompleted >= totalCount) {
      await certifyTrack()
    }
  }

  async function certifyTrack() {
    // Track completion + profile cache, through the token-checked RPC (the
    // tables are not writable by anon). The server re-checks every module is
    // complete and sets the same expiry.
    await supabase.rpc('volunteer_training_certify', { p_token: props.token })
    if (isAmbassador) {
      try { (await import('posthog-js')).default.capture('ambassador_training_done', { surface: 'web' }) } catch { /* analytics never blocks */ }
    }

    // Notify GSI admin of completion (fire-and-forget)
    supabase.functions.invoke('training-complete-notify', {
      body: {
        volunteer_id: props.volunteerId,
        track_title: track.title,
        volunteer_name: volunteerName,
        school_name: isAmbassador ? null : schoolName,
      },
    }).catch(() => {})

    setCertified(true)
  }

  // ── Prerequisite not met ──
  if (!prerequisiteMet) {
    return (
      <main className="min-h-screen bg-[#F4F8EE] flex items-center justify-center p-6">
        <div className="max-w-md text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-100">
            <Lock size={28} weight="regular" />
          </div>
          <h1 className="text-xl font-bold text-[#191A2E]">Prerequisite Required</h1>
          <p className="mt-2 text-sm text-[#6B7280]">
            You need to complete the Parent Volunteer Certification before starting the {track.title}.
            Please check your email for a training link, or contact your Green Streets coordinator.
          </p>
        </div>
      </main>
    )
  }

  // ── Certified: an ambassador goes on to make their handout ──
  if (certified && isAmbassador) {
    const firstName = volunteerName.trim().split(/\s+/)[0]
    // /ambassadors/me fills in the sign-in email from here (this device only, never in a URL).
    try { if (props.volunteerEmail) localStorage.setItem('gsi_ambassador_email', props.volunteerEmail) } catch { /* storage blocked */ }
    return (
      <main className="min-h-screen bg-[#F4F8EE] flex items-center justify-center p-6">
        <div className="max-w-lg text-center">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
            <Confetti size={40} weight="regular" />
          </div>
          <h1 className="text-2xl font-bold text-[#191A2E]">You&apos;re done{firstName ? `, ${firstName}` : ''}</h1>
          <p className="mt-3 text-[17px] leading-relaxed text-[#374151]">
            Next, make your handout. You sign in with the email you use for Shift, so get Shift on
            your phone first if you don&apos;t have it yet.
          </p>
          <a href="/ambassadors/me" className="mt-6 inline-flex min-h-[48px] items-center rounded-full bg-[#191A2E] px-7 text-[15px] font-semibold text-white">
            Make your handout
          </a>
          <p className="mt-4">
            <a href="https://shift.gogreenstreets.org/get" className="text-[15px] font-semibold text-[#2D6A4F] underline underline-offset-2">
              Get Shift
            </a>
          </p>
        </div>
      </main>
    )
  }

  // ── Certified ──
  if (certified) {
    const needsCori = props.coriRequired && props.backgroundCheckStatus !== 'approved'
    return (
      <main className="min-h-screen bg-[#F4F8EE] flex items-center justify-center p-6">
        <div className="max-w-lg text-center">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
            <Confetti size={40} weight="regular" />
          </div>
          <h1 className="text-2xl font-bold text-[#191A2E]">Certification Complete!</h1>
          <p className="mt-3 text-[#6B7280]">
            Congratulations, {volunteerName}! You&apos;ve completed
            <br /><strong>{track.title}</strong>
            <br />for {schoolName}.
          </p>
          {track.recertificationMonths && (
            <p className="mt-2 text-sm text-[#6B7280]">
              Your certification is valid for {track.recertificationMonths}{" "}months. You&apos;ll receive a reminder before it expires.
            </p>
          )}

          {/* CORI upload section */}
          {needsCori && (
            <CoriUploadSection
              token={props.token}
              volunteerId={props.volunteerId}
            />
          )}

          <p className="mt-4 text-sm text-[#6B7280]">
            {needsCori
              ? 'Your coordinator will be notified once your background check is reviewed.'
              : 'You can close this page. Your coordinator has been notified.'}
          </p>
        </div>
      </main>
    )
  }

  // ── Active module view ──
  if (activeModuleIndex !== null) {
    const mod = modules[activeModuleIndex]
    return (
      <ModuleView
        module={mod}
        token={props.token}
        trackTitle={track.title}
        moduleIndex={activeModuleIndex}
        totalModules={totalCount}
        onComplete={(quizPassed, quizScore) => {
          handleModuleComplete(mod.id, quizPassed, quizScore)
          setActiveModuleIndex(null)
        }}
        onBack={() => setActiveModuleIndex(null)}
      />
    )
  }

  // ── Track overview ──
  return (
    <main className="min-h-screen bg-[#F4F8EE]">
      {/* Header */}
      <div className="bg-[#191A2E] px-6 py-8">
        <div className="mx-auto max-w-2xl">
          <div className="flex items-center gap-2 text-sm text-[#52B788]">
            <span>{brand}</span>
            <span className="text-[#52B788]/50">·</span>
            <span>Volunteer Training</span>
          </div>
          <h1 className="mt-3 text-2xl font-bold text-white">{track.title}</h1>
          <p className="mt-1 text-sm text-[#8A8DA8]">
            {isAmbassador ? volunteerName : `${volunteerName} · ${schoolName}`}
          </p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="bg-[#191A2E] px-6 pb-6">
        <div className="mx-auto max-w-2xl">
          <div className="flex items-center justify-between text-xs text-[#8A8DA8] mb-2">
            <span>{completedCount} of {totalCount} modules complete</span>
            <span>{Math.round((completedCount / totalCount) * 100)}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-[#242538]">
            <div
              className="h-full rounded-full bg-[#52B788] transition-all duration-500"
              style={{ width: `${(completedCount / totalCount) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Track description + guide download */}
      <div className="mx-auto max-w-2xl px-6 pt-6">
        {track.description && (
          <p className="text-sm text-[#6B7280]">{track.description}</p>
        )}
        {track.guidePdfStoragePath && (
          <GuideDownloadButton storagePath={track.guidePdfStoragePath} />
        )}
      </div>

      {/* CORI banner (Parent Volunteer & Route Volunteer) */}
      {props.coriRequired && (
        <div className="mx-auto max-w-2xl px-6 pt-4">
          <CoriBanner
            token={props.token}
            volunteerId={props.volunteerId}
            status={props.backgroundCheckStatus}
          />
        </div>
      )}

      {/* Module list */}
      <div className="mx-auto max-w-2xl px-6 py-6 space-y-3">
        {modules.map((mod, index) => {
          const isComplete = completions.has(mod.id)
          const unlocked = isModuleUnlocked(index)

          return (
            <button
              key={mod.id}
              onClick={() => unlocked && setActiveModuleIndex(index)}
              disabled={!unlocked}
              className={`w-full rounded-xl p-5 text-left transition-all ${
                isComplete
                  ? 'bg-white shadow-sm ring-1 ring-green-200'
                  : unlocked
                  ? 'bg-white shadow-sm ring-1 ring-[#E5E7EB] hover:ring-[#2966E5] hover:shadow-md cursor-pointer'
                  : 'bg-[#F9FAFB] opacity-60 cursor-not-allowed'
              }`}
            >
              <div className="flex items-start gap-4">
                {/* Status icon */}
                <div className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                  isComplete
                    ? 'bg-green-100 text-green-700'
                    : unlocked
                    ? 'bg-[#2966E5]/10 text-[#2966E5]'
                    : 'bg-[#F3F4F6] text-[#9CA3AF]'
                }`}>
                  {isComplete ? <Check size={16} weight="bold" /> : mod.moduleNumber}
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className={`font-semibold ${
                    isComplete ? 'text-green-800' : unlocked ? 'text-[#191A2E]' : 'text-[#9CA3AF]'
                  }`}>
                    {mod.title}
                  </h3>
                  <div className="mt-1 flex items-center gap-3 text-xs text-[#9CA3AF]">
                    {mod.contentMarkdown && <span>Reading</span>}
                    {mod.screenshots.length > 0 && (
                      <span>{mod.screenshots.length} screenshot{mod.screenshots.length !== 1 ? 's' : ''}</span>
                    )}
                    {mod.videoStoragePath && <span>Video</span>}
                    <span>{mod.quizRequired ? 'Quiz' : 'Acknowledgment'}</span>
                    {isComplete && (
                      <span className="text-green-600">
                        {completions.get(mod.id)?.quizScore != null
                          ? `Score: ${completions.get(mod.id)!.quizScore}%`
                          : 'Complete'}
                      </span>
                    )}
                  </div>
                </div>

                {/* Arrow */}
                {unlocked && !isComplete && (
                  <span className="mt-1 text-[#2966E5] text-lg">→</span>
                )}
              </div>
            </button>
          )
        })}
      </div>

      {/* All complete but not yet certified message */}
      {allComplete && !certified && (
        <div className="mx-auto max-w-2xl px-6 pb-8">
          <div className="rounded-xl bg-green-50 p-6 text-center ring-1 ring-green-200">
            <p className="font-semibold text-green-800">All modules complete!</p>
            <p className="mt-1 text-sm text-green-700">
              Processing your certification...
            </p>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="mx-auto max-w-2xl px-6 pb-12">
        <p className="text-center text-xs text-[#9CA3AF]">
          {brand} · Green Streets Initiative · gogreenstreets.org
        </p>
      </div>
    </main>
  )
}


// ── Module View ────────────────────────────────────────────────

function ModuleView({
  module: mod,
  token,
  trackTitle,
  moduleIndex,
  totalModules,
  onComplete,
  onBack,
}: {
  module: ModuleWithState
  token: string
  trackTitle: string
  moduleIndex: number
  totalModules: number
  onComplete: (quizPassed: boolean | null, quizScore: number | null) => void
  onBack: () => void
}) {
  const [phase, setPhase] = useState<'learn' | 'quiz'>('learn')

  // Scroll to top on phase change (learn → quiz, retake)
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [phase])

  const videoRef = useRef<HTMLVideoElement>(null)
  const [signedUrl, setSignedUrl] = useState<string | null>(null)
  const [urlLoading, setUrlLoading] = useState(false)
  const [videoExpanded, setVideoExpanded] = useState(false)

  // Quiz state
  const [answers, setAnswers] = useState<Map<string, string>>(new Map())
  const [submitted, setSubmitted] = useState(false)
  const [quizScore, setQuizScore] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)

  const hasVideo = !!mod.videoStoragePath
  const hasContent = !!mod.contentMarkdown || mod.screenshots.length > 0

  // Load signed URL for video
  async function loadVideoUrl() {
    if (!mod.videoStoragePath || signedUrl) return
    setUrlLoading(true)
    const { data } = await supabase.storage
      .from('training-videos')
      .createSignedUrl(mod.videoStoragePath, 4 * 60 * 60)
    if (data?.signedUrl) setSignedUrl(data.signedUrl)
    setUrlLoading(false)
  }

  function handleAdvanceToQuiz() {
    if (mod.quizRequired && mod.questions.length > 0) {
      setPhase('quiz')
    } else {
      handleAcknowledge()
    }
  }

  async function handleAcknowledge() {
    setSaving(true)
    await supabase.rpc('volunteer_training_save_module', {
      p_token: token,
      p_module_id: mod.id,
      p_quiz_score: null,
    })
    setSaving(false)
    onComplete(null, null)
  }

  async function handleQuizSubmit() {
    if (answers.size < mod.questions.length) return
    let correct = 0
    for (const q of mod.questions) {
      if (answers.get(q.id) === q.correctOptionId) correct++
    }
    const score = Math.round((correct / mod.questions.length) * 100)
    setQuizScore(score)
    setSubmitted(true)
    setSaving(true)

    // The server counts attempts and marks the module passed at >= 80.
    await supabase.rpc('volunteer_training_save_module', {
      p_token: token,
      p_module_id: mod.id,
      p_quiz_score: score,
    })
    setSaving(false)
    // Stay on quiz phase so volunteer can review answers — they click Continue manually
  }

  function handleRetake() {
    setAnswers(new Map())
    setSubmitted(false)
    setQuizScore(null)
    setPhase('quiz')
  }

  return (
    <main className="min-h-screen bg-[#F4F8EE]">
      {/* Header */}
      <div className="bg-[#191A2E] px-6 py-6">
        <div className="mx-auto max-w-2xl">
          <button
            onClick={onBack}
            className="mb-3 flex items-center gap-1 text-sm text-[#8A8DA8] hover:text-white transition"
          >
            ← Back to {trackTitle}
          </button>
          <div className="flex items-center gap-2 text-xs text-[#52B788]">
            <span>Module {moduleIndex + 1} of {totalModules}</span>
          </div>
          <h1 className="mt-1 text-xl font-bold text-white">{mod.title}</h1>
        </div>
      </div>

      <div className="mx-auto max-w-2xl px-6 py-6">
        {/* ── Learn Phase ── */}
        {phase === 'learn' && (
          <div className="space-y-6">
            {/* Inline content */}
            {mod.contentMarkdown && (
              <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-[#E5E7EB]">
                <MarkdownContent text={mod.contentMarkdown} />
              </div>
            )}

            {/* Screenshots */}
            {mod.screenshots.length > 0 && (
              <div className="space-y-4">
                {mod.screenshots.map((s, i) => (
                  <div key={i} className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-[#E5E7EB]">
                    <img
                      src={s.url}
                      alt={s.caption || `Screenshot ${i + 1}`}
                      className="w-full rounded-lg"
                      loading="lazy"
                    />
                    {s.caption && (
                      <p className="mt-2 text-center text-xs text-[#6B7280] italic">
                        {s.caption}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* No content yet placeholder */}
            {!hasContent && !hasVideo && (
              <div className="rounded-xl bg-white p-8 text-center shadow-sm ring-1 ring-[#E5E7EB]">
                <NotePencil size={32} weight="regular" className="text-[#9CA3AF]" />
                <h2 className="mt-3 font-semibold text-[#191A2E]">Content Coming Soon</h2>
                <p className="mt-2 text-sm text-[#6B7280]">
                  Training material for this module is being prepared.
                  You can proceed to the {mod.quizRequired ? 'quiz' : 'acknowledgment'} now.
                </p>
              </div>
            )}

            {/* Optional video (collapsible) */}
            {hasVideo && (
              <div className="rounded-xl bg-white shadow-sm ring-1 ring-[#E5E7EB] overflow-hidden">
                <button
                  onClick={() => {
                    setVideoExpanded(!videoExpanded)
                    if (!videoExpanded) loadVideoUrl()
                  }}
                  className="flex w-full items-center justify-between px-6 py-4 text-left hover:bg-[#F9FAFB] transition"
                >
                  <div className="flex items-center gap-3">
                    <FilmSlate size={20} weight="regular" className="text-[#191A2E]" />
                    <div>
                      <p className="text-sm font-medium text-[#191A2E]">Watch the video</p>
                      <p className="text-xs text-[#9CA3AF]">
                        {mod.videoDurationSeconds
                          ? `${Math.ceil(mod.videoDurationSeconds / 60)} min · Optional`
                          : 'Optional'}
                      </p>
                    </div>
                  </div>
                  <span className="text-[#9CA3AF]">{videoExpanded ? '▾' : '▸'}</span>
                </button>
                {videoExpanded && (
                  <div className="border-t border-[#E5E7EB] p-4">
                    {urlLoading && (
                      <div className="flex h-48 items-center justify-center">
                        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#52B788] border-t-transparent" />
                      </div>
                    )}
                    {signedUrl && (
                      <video ref={videoRef} src={signedUrl} controls className="w-full rounded-lg" />
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Continue button — always enabled */}
            <button
              onClick={handleAdvanceToQuiz}
              disabled={saving}
              className="w-full rounded-xl bg-[#2966E5] py-3 text-sm font-semibold text-white transition hover:bg-[#2966E5]/90 disabled:opacity-50"
            >
              {saving
                ? 'Saving...'
                : mod.quizRequired
                ? 'Continue to Quiz →'
                : 'I Acknowledge'}
            </button>
          </div>
        )}

        {/* ── Quiz Phase ── */}
        {phase === 'quiz' && (
          <div className="space-y-6">
            <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-[#E5E7EB]">
              <h2 className="font-semibold text-[#191A2E]">
                Quiz — {mod.title}
              </h2>
              <p className="mt-1 text-sm text-[#6B7280]">
                Answer all questions. You need 80% to pass. You can retake the quiz if needed.
              </p>
            </div>

            {mod.questions.map((q, qi) => (
              <QuestionCard
                key={q.id}
                question={q}
                questionNumber={qi + 1}
                selectedAnswer={answers.get(q.id) ?? null}
                onSelect={(optionId) => {
                  if (submitted) return
                  setAnswers((prev) => {
                    const next = new Map(prev)
                    next.set(q.id, optionId)
                    return next
                  })
                }}
                showResult={submitted}
              />
            ))}

            {!submitted ? (
              <button
                onClick={handleQuizSubmit}
                disabled={answers.size < mod.questions.length || saving}
                className={`w-full rounded-xl py-3 text-sm font-semibold transition ${
                  answers.size >= mod.questions.length
                    ? 'bg-[#2966E5] text-white hover:bg-[#2966E5]/90'
                    : 'bg-[#E5E7EB] text-[#9CA3AF] cursor-not-allowed'
                }`}
              >
                {saving ? 'Submitting...' : `Submit Answers (${answers.size}/${mod.questions.length})`}
              </button>
            ) : (
              <div className={`rounded-xl p-6 text-center ${
                quizScore !== null && quizScore >= 80
                  ? 'bg-green-50 ring-1 ring-green-200'
                  : 'bg-red-50 ring-1 ring-red-200'
              }`}>
                <p className="text-2xl font-bold">{quizScore}%</p>
                <p className={`mt-1 font-medium ${
                  quizScore !== null && quizScore >= 80 ? 'text-green-700' : 'text-red-700'
                }`}>
                  {quizScore !== null && quizScore >= 80
                    ? 'You passed!'
                    : 'Not quite — review the explanations above and try again.'}
                </p>
                {quizScore !== null && quizScore >= 80 && (
                  <p className="mt-2 text-sm text-green-600">
                    Scroll up to review your answers. Correct answers are shown in green.
                  </p>
                )}
                <div className="mt-4 flex items-center justify-center gap-3">
                  {quizScore !== null && quizScore >= 80 ? (
                    <button
                      onClick={() => onComplete(true, quizScore)}
                      className="rounded-xl bg-[#2966E5] px-8 py-3 text-sm font-semibold text-white hover:bg-[#2966E5]/90 transition"
                    >
                      Continue →
                    </button>
                  ) : (
                    <button
                      onClick={handleRetake}
                      className="rounded-xl bg-[#191A2E] px-8 py-3 text-sm font-semibold text-white hover:bg-[#191A2E]/90 transition"
                    >
                      Retake Quiz
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </main>
  )
}


// ── Markdown Content Renderer ──────────────────────────────────

function MarkdownContent({ text }: { text: string }) {
  const lines = text.split('\n')
  const elements: React.ReactNode[] = []
  let listItems: string[] = []
  let orderedItems: string[] = []
  let quoteLines: string[] = []
  let key = 0

  function flushList() {
    if (listItems.length > 0) {
      elements.push(
        <ul key={key++} className="list-disc pl-5 space-y-1 text-sm text-[#374151] leading-relaxed">
          {listItems.map((item, i) => (
            <li key={i}>{renderInline(item)}</li>
          ))}
        </ul>
      )
      listItems = []
    }
  }

  function flushOrdered() {
    if (orderedItems.length > 0) {
      elements.push(
        <ol key={key++} className="list-decimal pl-5 space-y-1 text-sm text-[#374151] leading-relaxed">
          {orderedItems.map((item, i) => (
            <li key={i}>{renderInline(item)}</li>
          ))}
        </ol>
      )
      orderedItems = []
    }
  }

  function flushQuote() {
    if (quoteLines.length > 0) {
      elements.push(
        <div
          key={key++}
          className="rounded-r-lg border-l-4 border-[#52B788] bg-[#F4F8EE] px-4 py-3 space-y-1"
        >
          {quoteLines.map((q, i) => (
            <p key={i} className="text-sm text-[#374151] leading-relaxed">
              {renderInline(q)}
            </p>
          ))}
        </div>
      )
      quoteLines = []
    }
  }

  function flushAll() {
    flushList()
    flushOrdered()
    flushQuote()
  }

  for (const line of lines) {
    const trimmed = line.trim()
    const imageMatch = trimmed.match(/^!\[([^\]]*)\]\((https:\/\/[^\s)]+)\)$/)

    // Heading
    if (trimmed.startsWith('## ')) {
      flushAll()
      elements.push(
        <h3 key={key++} className="text-base font-bold text-[#191A2E] mt-4 first:mt-0">
          {renderInline(trimmed.slice(3))}
        </h3>
      )
    } else if (trimmed.startsWith('### ')) {
      flushAll()
      elements.push(
        <h4 key={key++} className="text-sm font-bold text-[#191A2E] mt-3">
          {renderInline(trimmed.slice(4))}
        </h4>
      )
    }
    // Inline image on its own line: ![caption](https://…)
    else if (imageMatch) {
      flushAll()
      elements.push(
        <figure key={key++} className="my-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageMatch[2]}
            alt={imageMatch[1]}
            className="w-full rounded-lg ring-1 ring-[#E5E7EB]"
          />
          {imageMatch[1] && (
            <figcaption className="mt-1 text-xs text-[#6B7280]">
              {imageMatch[1]}
            </figcaption>
          )}
        </figure>
      )
    }
    // Callout / blockquote
    else if (trimmed.startsWith('> ') || trimmed === '>') {
      flushList()
      flushOrdered()
      quoteLines.push(trimmed.replace(/^>\s?/, ''))
    }
    // List item
    else if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      flushOrdered()
      flushQuote()
      listItems.push(trimmed.slice(2))
    }
    // Numbered list
    else if (/^\d+\.\s/.test(trimmed)) {
      flushList()
      flushQuote()
      orderedItems.push(trimmed.replace(/^\d+\.\s/, ''))
    }
    // Empty line
    else if (trimmed === '') {
      flushAll()
    }
    // Paragraph
    else {
      flushAll()
      elements.push(
        <p key={key++} className="text-sm text-[#374151] leading-relaxed">
          {renderInline(trimmed)}
        </p>
      )
    }
  }
  flushAll()

  return <div className="space-y-3">{elements}</div>
}

function renderInline(text: string): React.ReactNode {
  // Bold: **text**
  const parts = text.split(/(\*\*[^*]+\*\*)/g)
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i} className="font-semibold text-[#191A2E]">{part.slice(2, -2)}</strong>
    }
    // Link: [text](url)
    const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g
    const segments: React.ReactNode[] = []
    let lastIndex = 0
    let match
    while ((match = linkRegex.exec(part)) !== null) {
      if (match.index > lastIndex) segments.push(part.slice(lastIndex, match.index))
      segments.push(
        <a key={`${i}-${match.index}`} href={match[2]} className="text-[#2966E5] underline" target="_blank" rel="noopener noreferrer">
          {match[1]}
        </a>
      )
      lastIndex = match.index + match[0].length
    }
    if (segments.length > 0) {
      if (lastIndex < part.length) segments.push(part.slice(lastIndex))
      return <span key={i}>{segments}</span>
    }
    return part
  })
}


// ── Guide Download Button ──────────────────────────────────────

function GuideDownloadButton({ storagePath }: { storagePath: string }) {
  const [loading, setLoading] = useState(false)

  async function handleDownload() {
    setLoading(true)
    const { data } = await supabase.storage
      .from('training-videos') // PDFs stored alongside videos
      .createSignedUrl(storagePath, 60 * 60) // 1 hour
    if (data?.signedUrl) {
      window.open(data.signedUrl, '_blank')
    }
    setLoading(false)
  }

  return (
    <button
      onClick={handleDownload}
      disabled={loading}
      className="mt-3 inline-flex items-center gap-2 rounded-lg bg-[#2966E5] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#2966E5]/90 disabled:opacity-50"
    >
      {loading ? (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
      ) : (
        <File size={16} weight="regular" />
      )}
      Download Reference Guide
    </button>
  )
}


// ── CORI Banner (shown on track overview) ──────────────────────

function CoriBanner({
  token,
  volunteerId,
  status,
}: {
  token: string
  volunteerId: string
  status: string
}) {
  const [localStatus, setLocalStatus] = useState(status)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (!['application/pdf', 'image/jpeg', 'image/png'].includes(file.type)) {
      setError('Please upload a PDF, JPEG, or PNG file.')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('File must be under 10 MB.')
      return
    }
    setUploading(true)
    setError(null)

    const ext = file.name.split('.').pop() ?? 'pdf'
    const storagePath = `${volunteerId}/cori-${Date.now()}.${ext}`
    const { error: uploadErr } = await supabase.storage
      .from('volunteer-documents')
      .upload(storagePath, file, { contentType: file.type })

    if (uploadErr) {
      setError('Upload failed. Please try again.')
      setUploading(false)
      return
    }

    await supabase.rpc('volunteer_training_record_cori', {
      p_token: token,
      p_storage_path: storagePath,
    })

    setUploading(false)
    setLocalStatus('pending')
  }

  if (localStatus === 'approved') {
    return (
      <div className="rounded-xl bg-green-50 px-5 py-3 ring-1 ring-green-200 flex items-center gap-3">
        <Check size={20} weight="bold" className="text-green-600" />
        <div>
          <p className="text-sm font-medium text-green-800">Background check approved</p>
          <p className="text-xs text-green-600">Your CORI clearance is on file.</p>
        </div>
      </div>
    )
  }

  if (localStatus === 'pending') {
    return (
      <div className="rounded-xl bg-blue-50 px-5 py-3 ring-1 ring-blue-200 flex items-center gap-3">
        <File size={20} weight="regular" className="text-blue-600" />
        <div>
          <p className="text-sm font-medium text-blue-800">Background check submitted</p>
          <p className="text-xs text-blue-600">Your CORI document is pending review by your coordinator.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-xl bg-amber-50 px-5 py-4 ring-1 ring-amber-200">
      <input
        ref={fileRef}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png"
        className="hidden"
        onChange={handleUpload}
      />
      <div className="flex items-start gap-3">
        <Lock size={20} weight="regular" className="text-amber-500 mt-0.5" />
        <div className="flex-1">
          <p className="text-sm font-medium text-amber-800">Background check required</p>
          <p className="mt-1 text-xs text-amber-700 leading-relaxed">
            Massachusetts requires a CORI background check for volunteers working with students.
            Contact your School Coordinator to get cleared through your school district,
            then upload your clearance letter here. You can complete training while you wait.
          </p>
          {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
          <button
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="mt-2 rounded-lg bg-amber-600 px-4 py-1.5 text-xs font-medium text-white transition hover:bg-amber-700 disabled:opacity-50"
          >
            {uploading ? 'Uploading...' : 'Upload CORI Clearance'}
          </button>
          <span className="ml-2 text-[10px] text-amber-500">PDF, JPEG, or PNG (max 10 MB)</span>
        </div>
      </div>
    </div>
  )
}

// ── CORI Upload Section (certification complete screen) ────────

function CoriUploadSection({ token, volunteerId }: { token: string; volunteerId: string }) {
  const [uploading, setUploading] = useState(false)
  const [uploaded, setUploaded] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    if (!['application/pdf', 'image/jpeg', 'image/png'].includes(file.type)) {
      setError('Please upload a PDF, JPEG, or PNG file.')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('File must be under 10 MB.')
      return
    }

    setUploading(true)
    setError(null)

    const ext = file.name.split('.').pop() ?? 'pdf'
    const storagePath = `${volunteerId}/cori-${Date.now()}.${ext}`

    const { error: uploadErr } = await supabase.storage
      .from('volunteer-documents')
      .upload(storagePath, file, { contentType: file.type })

    if (uploadErr) {
      setError('Upload failed. Please try again.')
      setUploading(false)
      return
    }

    // Update volunteer profile
    await supabase.rpc('volunteer_training_record_cori', {
      p_token: token,
      p_storage_path: storagePath,
    })

    setUploading(false)
    setUploaded(true)
  }

  if (uploaded) {
    return (
      <div className="mt-6 rounded-xl bg-blue-50 p-5 ring-1 ring-blue-200">
        <p className="font-semibold text-blue-800">Background check submitted</p>
        <p className="mt-1 text-sm text-blue-700">
          Your CORI clearance document has been uploaded and is pending review.
        </p>
      </div>
    )
  }

  return (
    <div className="mt-6 rounded-xl bg-amber-50 p-5 ring-1 ring-amber-200 text-left">
      <input
        ref={fileRef}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png"
        className="hidden"
        onChange={handleUpload}
      />
      <p className="font-semibold text-amber-800">One more step: Background Check</p>
      <p className="mt-1 text-sm text-amber-700">
        Massachusetts requires a CORI background check for volunteers working with students.
        Your school district handles this — contact your School Coordinator to get cleared,
        then upload your clearance letter here.
      </p>
      {error && (
        <p className="mt-2 text-sm text-red-600">{error}</p>
      )}
      <button
        onClick={() => fileRef.current?.click()}
        disabled={uploading}
        className="mt-3 rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-amber-700 disabled:opacity-50"
      >
        {uploading ? 'Uploading...' : 'Upload CORI Clearance'}
      </button>
      <p className="mt-2 text-xs text-amber-600">
        Accepted: PDF, JPEG, or PNG (max 10 MB)
      </p>
    </div>
  )
}


// ── Question Card ──────────────────────────────────────────────

function QuestionCard({
  question,
  questionNumber,
  selectedAnswer,
  onSelect,
  showResult,
}: {
  question: QuestionData
  questionNumber: number
  selectedAnswer: string | null
  onSelect: (optionId: string) => void
  showResult: boolean
}) {
  const isCorrect = selectedAnswer === question.correctOptionId

  return (
    <div className={`rounded-xl bg-white p-6 shadow-sm ring-1 ${
      showResult
        ? isCorrect
          ? 'ring-green-200'
          : 'ring-red-200'
        : 'ring-[#E5E7EB]'
    }`}>
      <p className="font-medium text-[#191A2E]">
        <span className="text-[#9CA3AF] mr-2">{questionNumber}.</span>
        {question.questionText}
      </p>

      <div className="mt-4 space-y-2">
        {question.options.map((option: { id: string; text: string }) => {
          const isSelected = selectedAnswer === option.id
          const isCorrectOption = option.id === question.correctOptionId

          let optionStyle = 'ring-1 ring-[#E5E7EB] hover:ring-[#2966E5] cursor-pointer'
          if (showResult) {
            if (isCorrectOption) {
              optionStyle = 'ring-2 ring-green-500 bg-green-50'
            } else if (isSelected && !isCorrectOption) {
              optionStyle = 'ring-2 ring-red-400 bg-red-50'
            } else {
              optionStyle = 'ring-1 ring-[#E5E7EB] opacity-60'
            }
          } else if (isSelected) {
            optionStyle = 'ring-2 ring-[#2966E5] bg-blue-50'
          }

          return (
            <button
              key={option.id}
              onClick={() => onSelect(option.id)}
              disabled={showResult}
              className={`w-full rounded-lg px-4 py-3 text-left text-sm transition ${optionStyle}`}
            >
              <span className={`font-medium ${
                showResult && isCorrectOption ? 'text-green-700' : 'text-[#191A2E]'
              }`}>
                {option.text}
              </span>
            </button>
          )
        })}
      </div>

      {/* Explanation on every answered question — reinforcement matters even
          (especially) when the learner got it right */}
      {showResult && question.explanation && (
        <div
          className={`mt-3 rounded-lg px-4 py-3 text-sm ${
            isCorrect
              ? 'bg-green-50 text-green-800'
              : 'bg-amber-50 text-amber-800'
          }`}
        >
          {question.explanation}
        </div>
      )}
    </div>
  )
}
