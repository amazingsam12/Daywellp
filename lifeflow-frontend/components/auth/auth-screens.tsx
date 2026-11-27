"use client"

import * as React from "react"
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Compass,
  Moon,
  Plus,
  Sparkles,
  Sun,
  Trash2,
} from "lucide-react"
import { useTheme } from "next-themes"
import { LoginPage } from "@/components/auth/LoginPage"
import { SignupPage } from "@/components/auth/SignupPage"
import { DaywellBrand } from "@/components/daywell-logo"
import { ALL_NICHES, type Niche } from "@/lib/daywell-data"
import { useDaywell } from "@/lib/daywell-store"
import { cn } from "@/lib/utils"

function AppCornerControls() {
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => setMounted(true), [])

  if (!mounted) return null
  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      aria-label="Toggle theme"
      className="grid h-9 w-9 place-items-center rounded-[9px] border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
    >
      {resolvedTheme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  )
}

export { LoginPage, SignupPage }

export function LandingScreen() {
  return <LoginPage />
}

export function LoginScreen() {
  return <LoginPage />
}

export function SignupScreen() {
  return <SignupPage />
}

export function ForgotPasswordScreen() {
  const { navigateRoute } = useDaywell()
  const [email, setEmail] = React.useState("")
  const [error, setError] = React.useState("")
  const [sent, setSent] = React.useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) {
      setError("")
      setSent(true)
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid email or leave blank for test mode.")
      return
    }
    setError("")
    setSent(true)
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-[var(--background)] px-4 py-10 text-[var(--foreground)]">
      <div className="absolute top-5 right-5">
        <AppCornerControls />
      </div>

      <div className="w-full max-w-[400px]">
        <button
          type="button"
          onClick={() => navigateRoute("/login")}
          className="mb-4 inline-flex items-center gap-1.5 border-0 bg-transparent p-0 text-[13px] font-semibold text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
        >
          <ArrowLeft size={15} /> Back to sign in
        </button>

        <div className="rounded-[14px] border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm">
          <h1 className="font-display text-[21px] font-bold tracking-[-0.02em] text-[var(--foreground)]">
            Reset password
          </h1>
          <p className="mt-1 text-[13px] text-[var(--muted-foreground)]">
            Demo mode — simulates a reset email locally.
          </p>

          {sent ? (
            <div className="mt-5 space-y-4">
              <div className="flex items-start gap-2.5 rounded-[8px] border border-[var(--border)] bg-[var(--accent)] p-3.5 text-[13px] text-[var(--accent-foreground)]">
                <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
                <span>Reset link simulated for {email.trim() || "demo@daywell.app"}.</span>
              </div>
              <button
                type="button"
                onClick={() => navigateRoute("/login")}
                className="h-10 w-full rounded-[8px] border-0 bg-[var(--primary)] text-[14px] font-semibold text-white hover:bg-[var(--primary-hover)]"
              >
                Back to sign in
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
              <div>
                <label
                  htmlFor="forgot-email"
                  className="mb-1 block text-[12.5px] font-semibold text-[var(--foreground)]"
                >
                  Email
                </label>
                <input
                  id="forgot-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--background)] px-3 text-[13.5px] text-[var(--foreground)] outline-none focus:border-[var(--ring)]"
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-[8px] border border-[#e8b4b4] bg-[#fdf2f2] px-3 py-2 text-[12px] font-medium text-[#a82c2c] dark:border-[#632929] dark:bg-[#2a1515] dark:text-[#f29b9b]"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="h-10 w-full rounded-[8px] border-0 bg-[var(--primary)] text-[14px] font-semibold text-white hover:bg-[var(--primary-hover)]"
              >
                Send reset link
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

export function OnboardingScreen() {
  const { user, templates, completeOnboarding, navigateRoute } = useDaywell()
  const [step, setStep] = React.useState(1)
  const [niches, setNiches] = React.useState<Niche[]>(["Education"])
  const [goalTitle, setGoalTitle] = React.useState(
    ALL_NICHES[0].sampleGoal
  )
  const [goalCategory, setGoalCategory] = React.useState<Niche>("Education")
  const [templateSlug, setTemplateSlug] = React.useState("complete-study-workspace")
  const [roadmapSteps, setRoadmapSteps] = React.useState<string[]>([
    "Set up core courses, subjects, and weekly study timetable",
    "Upload lecture PDFs and summarize key exam topics",
    "Complete 3 focused deep-study blocks this week",
  ])
  const [newStep, setNewStep] = React.useState("")

  const toggleNiche = (id: Niche) => {
    setNiches((prev) => {
      const next = prev.includes(id)
        ? prev.length > 1
          ? prev.filter((item) => item !== id)
          : prev
        : [...prev, id]
      const primary = next[0]
      setGoalCategory(primary)
      const preset = ALL_NICHES.find((n) => n.id === primary)
      if (preset) setGoalTitle(preset.sampleGoal)
      if (primary === "Education") setTemplateSlug("complete-study-workspace")
      else if (primary === "Trading") setTemplateSlug("consistent-trader-blueprint")
      else if (primary === "Fitness") setTemplateSlug("beginner-strength-programme")
      else if (primary === "Business") setTemplateSlug("small-business-growth-plan")
      return next
    })
  }

  const generateSampleRoadmapDemo = () => {
    if (goalCategory === "Education") {
      setRoadmapSteps([
        "Add semester courses & weekly timetable blocks",
        "Upload course PDFs and review demo AI study summaries",
        "Complete 2 practice quizzes before upcoming exam dates",
      ])
    } else if (goalCategory === "Trading") {
      setRoadmapSteps([
        "Document A+ setup criteria and 1% max risk per trade",
        "Log 20 historical chart studies before live execution",
        "Journal every session outcome in Daywell Journal",
      ])
    } else if (goalCategory === "Fitness") {
      setRoadmapSteps([
        "Schedule 4 weekly strength & cardio blocks",
        "Track 2L hydration and 8,000 daily steps",
        "Run a 4-week consistency check-in in Insights",
      ])
    } else {
      setRoadmapSteps([
        "Define top 3 measurable milestones for the next 30 days",
        "Schedule daily 60-minute deep work focus sessions",
        "Review progress every Sunday evening",
      ])
    }
  }

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <header className="border-b border-[var(--border)] bg-[var(--card)]">
        <div className="mx-auto flex h-16 max-w-[900px] items-center justify-between px-6">
          <DaywellBrand layout="horizontal" />
          <div className="flex items-center gap-4">
            <span className="tabular-nums text-[12px] font-semibold text-[var(--muted-foreground)]">
              Step {step} of 4
            </span>
            <button
              type="button"
              onClick={() => navigateRoute("/login")}
              className="inline-flex items-center gap-1 border-0 bg-transparent text-[12.5px] font-semibold text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            >
              <ArrowLeft size={14} /> Back to sign in
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[900px] px-6 py-10 max-[600px]:px-4">
        {/* Progress bar */}
        <div className="mb-8 grid grid-cols-4 gap-2">
          {[1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className={cn(
                "h-1.5 rounded-full transition-colors",
                idx <= step ? "bg-[var(--primary)]" : "bg-[var(--border)]"
              )}
            />
          ))}
        </div>

        <div className="rounded-[12px] border border-[var(--border)] bg-[var(--card)] p-7 max-[600px]:p-5">
          {step === 1 && (
            <div>
              <p className="text-[12px] font-semibold text-[var(--primary)]">
                Welcome, {user.name}
              </p>
              <h1 className="font-display mt-1 text-[24px] font-bold tracking-[-0.02em] text-[var(--foreground)]">
                Which life areas do you want to manage?
              </h1>
              <p className="mt-1.5 text-[14px] text-[var(--muted-foreground)]">
                Select one or multiple niches. Your dashboard, habits, and templates adapt to what
                you choose.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {ALL_NICHES.map((niche) => {
                  const selected = niches.includes(niche.id)
                  return (
                    <button
                      type="button"
                      key={niche.id}
                      onClick={() => toggleNiche(niche.id)}
                      className={cn(
                        "flex items-start justify-between gap-3 rounded-[10px] border p-4 text-left transition-colors",
                        selected
                          ? "border-[var(--primary)] bg-[var(--accent)]"
                          : "border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-hover)]"
                      )}
                    >
                      <div>
                        <div className="text-[14px] font-semibold text-[var(--foreground)]">
                          {niche.label}
                        </div>
                        <p className="mt-1 text-[12px] text-[var(--muted-foreground)]">
                          {niche.subtitle}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border",
                          selected
                            ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                            : "border-[var(--input)] bg-transparent"
                        )}
                      >
                        {selected && <Check size={12} />}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <p className="text-[12px] font-semibold text-[var(--primary)]">
                Step 2 · Goal definition
              </p>
              <h1 className="font-display mt-1 text-[24px] font-bold tracking-[-0.02em] text-[var(--foreground)]">
                Set your primary goal
              </h1>
              <p className="mt-1.5 text-[14px] text-[var(--muted-foreground)]">
                Pick the focus area and write a concrete goal you want to achieve.
              </p>

              <div className="mt-6 space-y-4">
                <div>
                  <label className="mb-1.5 block text-[13px] font-semibold text-[var(--foreground)]">
                    Life area
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {niches.map((n) => (
                      <button
                        type="button"
                        key={n}
                        onClick={() => {
                          setGoalCategory(n)
                          const preset = ALL_NICHES.find((item) => item.id === n)
                          if (preset) setGoalTitle(preset.sampleGoal)
                        }}
                        className={cn(
                          "rounded-[8px] border px-3.5 py-2 text-[13px] font-semibold transition-colors",
                          goalCategory === n
                            ? "border-[var(--primary)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                            : "border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)]"
                        )}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="onboard-goal"
                    className="mb-1.5 block text-[13px] font-semibold text-[var(--foreground)]"
                  >
                    Goal statement
                  </label>
                  <input
                    id="onboard-goal"
                    type="text"
                    value={goalTitle}
                    onChange={(e) => setGoalTitle(e.target.value)}
                    placeholder="e.g. Ace MAT 111 & CS 204 this semester"
                    className="h-11 w-full rounded-[8px] border border-[var(--input)] bg-[var(--card)] px-3.5 text-[14px] text-[var(--foreground)] outline-none focus:border-[var(--ring)]"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <p className="text-[12px] font-semibold text-[var(--primary)]">
                Step 3 · Workspace template
              </p>
              <h1 className="font-display mt-1 text-[24px] font-bold tracking-[-0.02em] text-[var(--foreground)]">
                Start with a ready-made template or custom plan
              </h1>
              <p className="mt-1.5 text-[14px] text-[var(--muted-foreground)]">
                Templates pre-load proven structures so you can start working immediately.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {templates.map((tpl) => {
                  const active = templateSlug === tpl.slug
                  return (
                    <button
                      type="button"
                      key={tpl.id}
                      onClick={() => setTemplateSlug(tpl.slug)}
                      className={cn(
                        "flex flex-col rounded-[10px] border p-4 text-left transition-colors",
                        active
                          ? "border-[var(--primary)] bg-[var(--accent)]"
                          : "border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-hover)]"
                      )}
                    >
                      <div className="flex w-full items-center justify-between text-[12px] font-semibold text-[var(--primary)]">
                        <span>{tpl.category}</span>
                        <span>{tpl.featured ? "Featured" : tpl.uses}</span>
                      </div>
                      <div className="mt-1.5 text-[15px] font-bold text-[var(--foreground)]">
                        {tpl.title}
                      </div>
                      <p className="mt-1 text-[12px] leading-relaxed text-[var(--muted-foreground)]">
                        {tpl.description}
                      </p>
                    </button>
                  )
                })}

                <button
                  type="button"
                  onClick={() => setTemplateSlug("custom")}
                  className={cn(
                    "flex flex-col rounded-[10px] border p-4 text-left transition-colors sm:col-span-2",
                    templateSlug === "custom"
                      ? "border-[var(--primary)] bg-[var(--accent)]"
                      : "border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-hover)]"
                  )}
                >
                  <div className="flex items-center gap-2 text-[15px] font-bold text-[var(--foreground)]">
                    <Compass size={16} className="text-[var(--primary)]" />
                    Custom blank plan
                  </div>
                  <p className="mt-1 text-[12px] text-[var(--muted-foreground)]">
                    Keep your custom goal and build your own tasks, habits, and timetable from
                    scratch.
                  </p>
                </button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <p className="text-[12px] font-semibold text-[var(--primary)]">
                Step 4 · Action roadmap
              </p>
              <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
                <h1 className="font-display text-[24px] font-bold tracking-[-0.02em] text-[var(--foreground)]">
                  Customize or generate your roadmap
                </h1>
                <button
                  type="button"
                  onClick={generateSampleRoadmapDemo}
                  className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-[var(--border)] bg-[var(--surface-subtle)] px-3 text-[12px] font-semibold text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
                >
                  <Sparkles size={14} /> Generate milestones (Demo)
                </button>
              </div>
              <p className="mt-1.5 text-[14px] text-[var(--muted-foreground)]">
                These milestones will be added to your Goals & Roadmap page and Daily Planner.
              </p>

              <div className="mt-6 space-y-2.5">
                {roadmapSteps.map((ms, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 rounded-[8px] border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2"
                  >
                    <span className="tabular-nums text-[12px] font-bold text-[var(--primary)]">
                      0{idx + 1}.
                    </span>
                    <input
                      type="text"
                      value={ms}
                      onChange={(e) =>
                        setRoadmapSteps((prev) =>
                          prev.map((item, i) => (i === idx ? e.target.value : item))
                        )
                      }
                      className="min-w-0 flex-1 border-0 bg-transparent text-[13px] font-medium text-[var(--foreground)] outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setRoadmapSteps((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label="Remove milestone"
                      className="grid h-7 w-7 place-items-center rounded border-0 bg-transparent text-[var(--muted-foreground)] hover:text-[var(--destructive)]"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}

                <div className="flex gap-2 pt-2">
                  <input
                    type="text"
                    value={newStep}
                    onChange={(e) => setNewStep(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && newStep.trim()) {
                        e.preventDefault()
                        setRoadmapSteps((prev) => [...prev, newStep.trim()])
                        setNewStep("")
                      }
                    }}
                    placeholder="Add another roadmap milestone..."
                    className="h-10 flex-1 rounded-[8px] border border-[var(--input)] bg-[var(--card)] px-3 text-[13px] text-[var(--foreground)] outline-none focus:border-[var(--ring)]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newStep.trim()) return
                      setRoadmapSteps((prev) => [...prev, newStep.trim()])
                      setNewStep("")
                    }}
                    className="inline-flex h-10 items-center gap-1.5 rounded-[8px] border border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 text-[13px] font-semibold text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
                  >
                    <Plus size={15} /> Add step
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Footer controls */}
          <div className="mt-8 flex items-center justify-between border-t border-[var(--border)] pt-5">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="inline-flex h-10 items-center gap-1.5 rounded-[8px] border border-[var(--border)] bg-transparent px-4 text-[13px] font-semibold text-[var(--foreground)] hover:bg-[var(--surface-hover)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowLeft size={15} /> Previous
            </button>

            {step < 4 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(4, s + 1))}
                className="inline-flex h-10 items-center gap-1.5 rounded-[8px] border-0 bg-[var(--primary)] px-5 text-[13px] font-semibold text-white hover:bg-[var(--primary-hover)]"
              >
                Continue <ArrowRight size={15} />
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  completeOnboarding({
                    niches,
                    goalTitle,
                    goalCategory,
                    templateSlug,
                    roadmapSteps,
                  })
                }
                className="inline-flex h-10 items-center gap-1.5 rounded-[8px] border-0 bg-[var(--primary)] px-5 text-[13px] font-semibold text-white hover:bg-[var(--primary-hover)]"
              >
                Launch workspace <ArrowRight size={15} />
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
