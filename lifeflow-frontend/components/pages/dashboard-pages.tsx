"use client"

import * as React from "react"
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  CheckCheck,
  CheckCircle2,
  Clock3,
  Dumbbell,
  Flame,
  GraduationCap,
  Heart,
  Layers,
  ListChecks,
  NotebookPen,
  Pencil,
  Play,
  Plus,
  Search,
  Send,
  Sparkles,
  Target,
  Trash2,
  TrendingUp,
  X,
} from "lucide-react"
import type {
  GoalItem,
  JournalEntry,
  Niche,
  TaskItem,
  TaskKind,
  TaskPriority,
} from "@/lib/daywell-data"
import { useDaywell } from "@/lib/daywell-store"
import { cn } from "@/lib/utils"

const NICHES: Niche[] = ["Education", "Trading", "Fitness", "Business", "Personal"]

const NICHE_META: Record<
  Niche,
  {
    icon: React.ComponentType<{ size?: number; className?: string }>
    dotClass: string
    barTone: string
    label: string
  }
> = {
  Education: {
    icon: GraduationCap,
    dotClass: "bg-blue-600 dark:bg-blue-400",
    barTone: "blue",
    label: "Education",
  },
  Trading: {
    icon: TrendingUp,
    dotClass: "bg-teal-600 dark:bg-teal-400",
    barTone: "",
    label: "Trading",
  },
  Fitness: {
    icon: Dumbbell,
    dotClass: "bg-rose-600 dark:bg-rose-400",
    barTone: "rose",
    label: "Fitness",
  },
  Business: {
    icon: BriefcaseBusiness,
    dotClass: "bg-amber-600 dark:bg-amber-400",
    barTone: "amber",
    label: "Business",
  },
  Personal: {
    icon: Heart,
    dotClass: "bg-[var(--primary)]",
    barTone: "",
    label: "Personal",
  },
}

const DEMO_ROADMAP_TEMPLATES: Record<Niche, string[]> = {
  Education: [
    "Audit syllabus topics and map weekly lecture hours",
    "Complete active recall summaries for core chapters",
    "Finish 2 timed practice exams before target deadline",
  ],
  Trading: [
    "Document strict setup entry, stop-loss, and target rules",
    "Log 30 backtested chart studies with screenshots",
    "Complete 4 weekly expectancy & discipline reviews",
  ],
  Fitness: [
    "Lock in weekly strength & cardio schedule",
    "Hit protein, hydration, and 8k daily step baseline",
    "Test 4-week progressive overload benchmark",
  ],
  Business: [
    "Clarify core offer and target customer profile",
    "Conduct 15 customer discovery or demo calls",
    "Ship weekly product iteration and measure conversion",
  ],
  Personal: [
    "Protect 20-minute daily reading and reflection block",
    "Audit weekly energy drains and simplify commitments",
    "Complete 30-day consistency review",
  ],
}

function formatFocusTime(totalMinutes: number) {
  const hours = Math.floor(totalMinutes / 60)
  const mins = totalMinutes % 60
  if (hours === 0) return `${mins}m`
  if (mins === 0) return `${hours}h`
  return `${hours}h ${mins}m`
}

function goalPercent(goal: GoalItem) {
  if (!goal.milestones.length) return 0
  const done = goal.milestones.filter((m) => m.done).length
  return Math.round((done / goal.milestones.length) * 100)
}

function PageHeader({
  eyebrow,
  title,
  subtitle,
  action,
}: {
  eyebrow: string
  title: string
  subtitle: string
  action?: React.ReactNode
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <div className="mb-1.5 text-[11px] font-bold tracking-[0.09em] text-[var(--primary)] uppercase">
          {eyebrow}
        </div>
        <h1 className="font-display text-[28px] leading-tight font-bold tracking-[-0.025em] text-[var(--foreground)] max-[540px]:text-[24px]">
          {title}
        </h1>
        <p className="mt-1 text-[14px] text-[var(--muted-foreground)]">{subtitle}</p>
      </div>
      {action ? <div className="flex flex-wrap items-center gap-2.5">{action}</div> : null}
    </div>
  )
}

function PriorityTag({ priority }: { priority: TaskPriority }) {
  return (
    <span
      className={cn(
        "rounded-md px-2 py-0.5 text-[11px] font-semibold",
        priority === "High" &&
          "bg-rose-500/10 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
        priority === "Medium" &&
          "bg-amber-500/10 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
        priority === "Low" &&
          "bg-[var(--surface-subtle)] text-[var(--muted-foreground)]"
      )}
    >
      {priority}
    </span>
  )
}

/* ==========================================================================
   1. OVERVIEW PAGE
   ========================================================================== */
export function OverviewPage({ searchQuery }: { searchQuery: string }) {
  const {
    user,
    selectedNiches,
    tasks,
    goals,
    habits,
    study,
    focusMinutesLogged,
    toggleTask,
    addTask,
    toggleHabit,
    setActivePage,
    showNotice,
  } = useDaywell()

  const [quickTaskOpen, setQuickTaskOpen] = React.useState(false)
  const [quickTitle, setQuickTitle] = React.useState("")
  const [quickCategory, setQuickCategory] = React.useState<Niche>(
    selectedNiches[0] || "Education"
  )
  const [quickPriority, setQuickPriority] = React.useState<TaskPriority>("Medium")
  const [quickTime, setQuickTime] = React.useState("4:00 PM")

  const [plannerInput, setPlannerInput] = React.useState("")

  const q = searchQuery.trim().toLowerCase()
  const filteredTasks = tasks.filter(
    (t) =>
      !q ||
      t.title.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q)
  )

  const completedTasks = tasks.filter((t) => t.done).length
  const taskCompletion = tasks.length
    ? Math.round((completedTasks / tasks.length) * 100)
    : 0
  const habitsDone = habits.filter((h) => h.completedToday).length
  const habitPct = habits.length ? Math.round((habitsDone / habits.length) * 100) : 0
  const bestStreak = habits.reduce((max, h) => Math.max(max, h.streak), 0)

  const totalStudyMinutes = study.sessions.reduce((acc, s) => acc + s.durationMinutes, 0)
  const studyHours = (totalStudyMinutes / 60).toFixed(1)
  const nextExam = [...study.exams].sort((a, b) => a.examDate.localeCompare(b.examDate))[0]

  const firstName = user.name.split(" ")[0] || "there"

  const handleQuickAddTask = (e: React.FormEvent) => {
    e.preventDefault()
    if (!quickTitle.trim()) return
    addTask({
      title: quickTitle.trim(),
      time: quickTime.trim() || "Today",
      dueDate: "Today",
      category: quickCategory,
      priority: quickPriority,
      kind: quickCategory === "Education" ? "study" : "task",
    })
    setQuickTitle("")
    setQuickTaskOpen(false)
  }

  const handleQuickPlanSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const prompt = plannerInput.trim()
    if (!prompt) return
    const lower = prompt.toLowerCase()
    const inferredNiche: Niche = lower.includes("trade") || lower.includes("chart")
      ? "Trading"
      : lower.includes("workout") || lower.includes("gym") || lower.includes("run")
        ? "Fitness"
        : lower.includes("business") || lower.includes("client") || lower.includes("launch")
          ? "Business"
          : lower.includes("study") || lower.includes("exam") || lower.includes("math")
            ? "Education"
            : "Personal"

    addTask({
      title: prompt,
      time: "Next block",
      dueDate: "Today",
      category: inferredNiche,
      priority: "High",
      kind: inferredNiche === "Education" ? "study" : "task",
    })
    setPlannerInput("")
    showNotice(`Scheduled "${prompt}" into Today's Priorities (${inferredNiche}).`)
  }

  return (
    <div className="space-y-6">
      {/* Header row */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <nav
            aria-label="Workspace breadcrumb"
            className="mb-1.5 flex flex-wrap items-center gap-1.5 text-[12.5px] font-medium"
          >
            <span className="font-semibold text-[var(--accent-foreground)]">Workspace</span>
            <span aria-hidden="true" className="text-[var(--muted-foreground)]">
              /
            </span>
            <span className="text-[var(--muted-foreground)]">
              {selectedNiches.length ? selectedNiches.join(", ") : "All life areas"}
            </span>
          </nav>
          <h1 className="font-display text-[30px] leading-tight font-bold tracking-[-0.025em] text-[var(--foreground)] max-[540px]:text-[24px]">
            Welcome back, {firstName}
          </h1>
          <p className="mt-1 text-[14px] text-[var(--muted-foreground)]">
            Stay focused on today&apos;s highest-leverage tasks, study blocks, and habits.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setActivePage("Study")}
            className="inline-flex h-9 items-center gap-2 rounded-[9px] border border-[var(--border)] bg-[var(--card)] px-3.5 text-[13px] font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--surface-hover)]"
          >
            <BookOpen size={15} className="text-[var(--primary)]" />
            Study Workspace
          </button>
          <button
            type="button"
            onClick={() => setQuickTaskOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-[9px] bg-[var(--primary)] px-4 text-[13px] font-semibold text-[var(--primary-foreground)] transition-colors hover:bg-[var(--primary-hover)]"
          >
            <Plus size={15} />
            Quick add task
          </button>
        </div>
      </div>

      {/* Hero momentum + Daily quote/study status */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.65fr_1fr]">
        <section className="rounded-[12px] border border-[var(--border)] bg-[var(--card)] p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-4">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.08em] text-[var(--primary)] uppercase">
              <span className="h-2 w-2 rounded-full bg-[var(--primary)]" />
              DAILY EXECUTION MOMENTUM
            </div>
            <span className="font-mono text-[12px] font-medium text-[var(--muted-foreground)] tabular-nums">
              {completedTasks}/{tasks.length} TASKS DONE
            </span>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-6">
            <div className="w-full max-w-[460px]">
              <h2 className="font-display text-[22px] leading-snug font-bold text-[var(--foreground)]">
                Protect your first deep work block today.
              </h2>
              <div className="mt-3.5 grid grid-cols-3 gap-2 sm:gap-2.5">
                <button
                  type="button"
                  onClick={() => setActivePage("My day")}
                  className="flex min-h-[58px] min-w-0 flex-col justify-between rounded-[9px] border border-[var(--border)] bg-[var(--surface-subtle)] px-2 py-2 text-left transition-colors hover:border-[var(--primary)] hover:bg-[var(--surface-hover)] sm:px-3 sm:py-2.5"
                >
                  <div className="flex items-center gap-1.5">
                    <ListChecks
                      size={15}
                      aria-hidden="true"
                      className="shrink-0 text-[var(--primary)]"
                    />
                    <span className="font-display text-[18px] leading-none font-bold text-[var(--foreground)] tabular-nums sm:text-[20px]">
                      {tasks.length - completedTasks}
                    </span>
                  </div>
                  <span className="mt-1.5 block truncate text-[11px] font-medium text-[var(--muted-foreground)]">
                    tasks left
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActivePage("Habits")}
                  className="flex min-h-[58px] min-w-0 flex-col justify-between rounded-[9px] border border-[var(--border)] bg-[var(--surface-subtle)] px-2 py-2 text-left transition-colors hover:border-[var(--primary)] hover:bg-[var(--surface-hover)] sm:px-3 sm:py-2.5"
                >
                  <div className="flex items-center gap-1 whitespace-nowrap sm:gap-1.5">
                    <svg
                      viewBox="0 0 24 24"
                      role="img"
                      aria-label={`${habitsDone} of ${habits.length} habits checked in`}
                      className="h-[18px] w-[18px] shrink-0 -rotate-90 sm:h-5 sm:w-5"
                    >
                      <circle
                        cx="12"
                        cy="12"
                        r="9"
                        fill="none"
                        stroke="var(--muted)"
                        strokeWidth="3"
                      />
                      <circle
                        cx="12"
                        cy="12"
                        r="9"
                        fill="none"
                        stroke="var(--primary)"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeDasharray={`${(habitPct / 100) * 56.55} 56.55`}
                      />
                    </svg>
                    <Flame
                      size={12}
                      aria-hidden="true"
                      className="shrink-0 text-[var(--primary)]"
                    />
                    <span className="font-display text-[15px] leading-none font-bold text-[var(--foreground)] tabular-nums sm:text-[18px]">
                      {habitsDone}/{habits.length}
                    </span>
                  </div>
                  <span className="mt-1.5 block truncate text-[11px] font-medium text-[var(--muted-foreground)]">
                    habits
                  </span>
                </button>

                <div className="flex min-h-[58px] min-w-0 flex-col justify-between rounded-[9px] border border-[var(--border)] bg-[var(--surface-subtle)] px-2 py-2 text-left sm:px-3 sm:py-2.5">
                  <div className="flex items-center gap-1.5">
                    <Layers
                      size={15}
                      aria-hidden="true"
                      className="shrink-0 text-[var(--primary)]"
                    />
                    <span className="font-display text-[18px] leading-none font-bold text-[var(--foreground)] tabular-nums sm:text-[20px]">
                      {selectedNiches.length || 1}
                    </span>
                  </div>
                  <span className="mt-1.5 block truncate text-[11px] font-medium text-[var(--muted-foreground)]">
                    areas
                  </span>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setActivePage("Focus")}
                  className="inline-flex h-9 items-center gap-2 rounded-[9px] bg-[var(--primary)] px-4 text-[13px] font-semibold text-[var(--primary-foreground)] transition-colors hover:bg-[var(--primary-hover)]"
                >
                  <Play size={14} fill="currentColor" />
                  Start focus session
                </button>
                <button
                  type="button"
                  onClick={() => setActivePage("My day")}
                  className="inline-flex h-9 items-center gap-1.5 rounded-[9px] border border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 text-[13px] font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--surface-hover)]"
                >
                  Open planner
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>

            <div className="relative flex h-[120px] w-[120px] shrink-0 items-center justify-center">
              <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                <circle
                  cx="60"
                  cy="60"
                  r="50"
                  fill="none"
                  stroke="var(--muted)"
                  strokeWidth="10"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="50"
                  fill="none"
                  stroke="var(--primary)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={`${(taskCompletion / 100) * 314.16} 314.16`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display text-[24px] font-bold text-[var(--foreground)] tabular-nums">
                  {taskCompletion}%
                </span>
                <span className="text-[11px] font-medium text-[var(--muted-foreground)]">
                  completed
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Study Workspace Snapshot Card */}
        <section className="flex flex-col justify-between rounded-[12px] border border-[var(--border)] bg-[var(--card)] p-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold tracking-[0.08em] text-[var(--primary)] uppercase">
                STUDY WORKSPACE
              </span>
              <button
                type="button"
                onClick={() => setActivePage("Study")}
                className="inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--primary)] hover:underline"
              >
                Open <ArrowUpRight size={13} />
              </button>
            </div>
            <h3 className="font-display mt-2 text-[18px] font-bold text-[var(--foreground)]">
              {study.courses.length} active courses · {studyHours}h logged
            </h3>
            <p className="mt-1 text-[13px] text-[var(--muted-foreground)]">
              {study.materials.length} PDF materials organized ·{" "}
              {study.timetable.length} weekly timetable slots.
            </p>
          </div>

          {nextExam ? (
            <button
              type="button"
              onClick={() => setActivePage("Study")}
              className="mt-4 w-full rounded-[9px] border border-[var(--border)] bg-[var(--surface-subtle)] p-3.5 text-left transition-colors hover:border-[var(--primary)] hover:bg-[var(--surface-hover)]"
            >
              <div className="flex items-center justify-between text-[11px] font-bold tracking-[0.06em] text-[var(--muted-foreground)] uppercase">
                <span>NEXT EXAM</span>
                <span className="font-mono text-[var(--foreground)] tabular-nums">
                  {nextExam.examDate}
                </span>
              </div>
              <div className="mt-1 text-[13.5px] font-semibold text-[var(--foreground)]">
                {nextExam.title}
              </div>
              <div className="mt-1 text-[12px] text-[var(--muted-foreground)]">
                {nextExam.location} · Readiness {nextExam.readiness}%
              </div>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setActivePage("Study")}
              className="mt-4 w-full rounded-[9px] border border-dashed border-[var(--border)] p-3.5 text-left text-[12.5px] text-[var(--muted-foreground)] transition-colors hover:border-[var(--primary)] hover:text-[var(--foreground)]"
            >
              No exams scheduled yet. Tap to add one in Study Workspace.
            </button>
          )}
        </section>
      </div>

      {/* KPI Strip (Interactive workflow shortcuts) */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <button
          type="button"
          onClick={() => setActivePage("Focus")}
          className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-4 text-left transition-colors hover:border-[var(--primary)] hover:bg-[var(--surface-subtle)]"
        >
          <div className="flex items-center justify-between text-[12.5px] font-semibold text-[var(--muted-foreground)]">
            <span>Focus logged</span>
            <Clock3 size={16} className="text-[var(--primary)]" />
          </div>
          <div className="font-display mt-2 text-[26px] font-bold text-[var(--foreground)] tabular-nums">
            {formatFocusTime(focusMinutesLogged)}
          </div>
          <div className="mt-1 text-[12px] text-[var(--muted-foreground)]">
            Open Focus timer →
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActivePage("Habits")}
          className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-4 text-left transition-colors hover:border-[var(--primary)] hover:bg-[var(--surface-subtle)]"
        >
          <div className="flex items-center justify-between text-[12.5px] font-semibold text-[var(--muted-foreground)]">
            <span>Best habit streak</span>
            <Flame size={16} className="text-amber-600 dark:text-amber-400" />
          </div>
          <div className="font-display mt-2 text-[26px] font-bold text-[var(--foreground)] tabular-nums">
            {bestStreak} days
          </div>
          <div className="mt-1 text-[12px] text-[var(--muted-foreground)]">
            View Habit tracker →
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActivePage("Goals")}
          className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-4 text-left transition-colors hover:border-[var(--primary)] hover:bg-[var(--surface-subtle)]"
        >
          <div className="flex items-center justify-between text-[12.5px] font-semibold text-[var(--muted-foreground)]">
            <span>Active goals</span>
            <Target size={16} className="text-blue-600 dark:text-blue-400" />
          </div>
          <div className="font-display mt-2 text-[26px] font-bold text-[var(--foreground)] tabular-nums">
            {goals.length} goals
          </div>
          <div className="mt-1 text-[12px] text-[var(--muted-foreground)]">
            Open Goals & roadmaps →
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActivePage("Habits")}
          className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-4 text-left transition-colors hover:border-[var(--primary)] hover:bg-[var(--surface-subtle)]"
        >
          <div className="flex items-center justify-between text-[12.5px] font-semibold text-[var(--muted-foreground)]">
            <span>Habits today</span>
            <CheckCheck size={16} className="text-[var(--primary)]" />
          </div>
          <div className="font-display mt-2 text-[26px] font-bold text-[var(--foreground)] tabular-nums">
            {habitsDone} <span className="text-[16px] font-medium text-[var(--muted-foreground)]">/ {habits.length}</span>
          </div>
          <div className="mt-1 text-[12px] font-semibold text-[var(--primary)] tabular-nums">
            {habitPct}% checked in →
          </div>
        </button>
      </section>

      {/* Tasks + Habits */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-[1.35fr_1fr]">
        {/* Today's priorities */}
        <div className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-bold tracking-[0.08em] text-[var(--primary)] uppercase">
                STAY ON TRACK
              </div>
              <h3 className="font-display text-[17px] font-bold text-[var(--foreground)]">
                Today&apos;s priorities
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setActivePage("My day")}
              className="inline-flex items-center gap-1 text-[13px] font-semibold text-[var(--primary)] hover:underline"
            >
              View planner <ArrowRight size={14} />
            </button>
          </div>

          <div className="divide-y divide-[var(--border-subtle)]">
            {filteredTasks.slice(0, 5).map((task) => (
              <div
                key={task.id}
                className="flex items-center gap-3 py-3 first:pt-1 last:pb-1"
              >
                <button
                  type="button"
                  aria-label={`Toggle ${task.title}`}
                  onClick={() => toggleTask(task.id)}
                  className={cn(
                    "grid h-5 w-5 shrink-0 place-items-center rounded-md border transition-colors",
                    task.done
                      ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]"
                      : "border-[var(--input)] bg-[var(--card)] hover:border-[var(--primary)]"
                  )}
                >
                  {task.done ? <Check size={12} strokeWidth={2.5} /> : null}
                </button>
                <div className="min-w-0 flex-1">
                  <div
                    className={cn(
                      "truncate text-[13.5px] font-semibold",
                      task.done
                        ? "text-[var(--muted-foreground)] line-through"
                        : "text-[var(--foreground)]"
                    )}
                  >
                    {task.title}
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[12px] text-[var(--muted-foreground)]">
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock3 size={11} />
                      {task.time}
                    </span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className={cn(
                          "h-1.5 w-1.5 rounded-full",
                          NICHE_META[task.category].dotClass
                        )}
                      />
                      {task.category}
                    </span>
                  </div>
                </div>
                <PriorityTag priority={task.priority} />
              </div>
            ))}
            {filteredTasks.length === 0 ? (
              <div className="py-6 text-center text-[13px] text-[var(--muted-foreground)]">
                No tasks match your current filter.
              </div>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => setQuickTaskOpen(true)}
            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-[8px] border border-dashed border-[var(--border)] py-2 text-[13px] font-semibold text-[var(--muted-foreground)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)]"
          >
            <Plus size={14} /> Add task to today
          </button>
        </div>

        {/* Daily habits */}
        <div className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-bold tracking-[0.08em] text-[var(--primary)] uppercase">
                DAILY HABITS
              </div>
              <h3 className="font-display text-[17px] font-bold text-[var(--foreground)]">
                Consistency check-in
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setActivePage("Habits")}
              className="inline-flex items-center gap-1 text-[13px] font-semibold text-[var(--primary)] hover:underline"
            >
              Manage <ArrowRight size={14} />
            </button>
          </div>

          <div className="mb-2 flex items-center justify-between text-[13px]">
            <span className="font-medium text-[var(--muted-foreground)]">
              {habitsDone} of {habits.length} completed
            </span>
            <span className="font-bold text-[var(--foreground)] tabular-nums">
              {habitPct}%
            </span>
          </div>
          <div className="progress-track mb-4">
            <div className="progress-fill" style={{ width: `${habitPct}%` }} />
          </div>

          <div className="space-y-2">
            {habits.slice(0, 5).map((habit) => (
              <button
                key={habit.id}
                type="button"
                onClick={() => toggleHabit(habit.id)}
                className="flex w-full items-center justify-between gap-3 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-3 py-2.5 text-left transition-colors hover:bg-[var(--surface-hover)]"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={cn(
                      "grid h-4 w-4 shrink-0 place-items-center rounded border",
                      habit.completedToday
                        ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]"
                        : "border-[var(--input)] bg-[var(--card)]"
                    )}
                  >
                    {habit.completedToday ? <Check size={11} strokeWidth={2.5} /> : null}
                  </span>
                  <span
                    className={cn(
                      "truncate text-[13px] font-medium",
                      habit.completedToday
                        ? "text-[var(--muted-foreground)] line-through"
                        : "text-[var(--foreground)]"
                    )}
                  >
                    {habit.title}
                  </span>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 text-[12px] font-semibold text-amber-600 tabular-nums dark:text-amber-400">
                  <Flame size={12} />
                  {habit.streak}d
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Goals + Quick Local Planner */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-[1.2fr_1fr]">
        <div className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <div className="text-[11px] font-bold tracking-[0.08em] text-[var(--primary)] uppercase">
                ROADMAPS
              </div>
              <h3 className="font-display text-[17px] font-bold text-[var(--foreground)]">
                Goals in progress
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setActivePage("Goals")}
              className="inline-flex items-center gap-1 text-[13px] font-semibold text-[var(--primary)] hover:underline"
            >
              All goals <ArrowRight size={14} />
            </button>
          </div>

          <div className="space-y-3.5">
            {goals.slice(0, 3).map((goal) => {
              const pct = goalPercent(goal)
              const MetaIcon = NICHE_META[goal.category].icon
              return (
                <div
                  key={goal.id}
                  onClick={() => setActivePage("Goals")}
                  className="cursor-pointer rounded-[9px] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3.5 transition-colors hover:border-[var(--primary)]"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[7px] bg-[var(--card)] text-[var(--primary)] border border-[var(--border)]">
                        <MetaIcon size={16} />
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-[13.5px] font-semibold text-[var(--foreground)]">
                          {goal.title}
                        </div>
                        <div className="text-[12px] text-[var(--muted-foreground)]">
                          {goal.category} · Target {goal.targetDate}
                        </div>
                      </div>
                    </div>
                    <span className="font-mono text-[13px] font-bold text-[var(--foreground)] tabular-nums">
                      {pct}%
                    </span>
                  </div>
                  <div className="progress-track mt-2.5">
                    <div
                      className={cn("progress-fill", NICHE_META[goal.category].barTone)}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-5">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[11px] font-bold tracking-[0.08em] text-[var(--primary)] uppercase">
                  QUICK PLANNER · DEMO
                </div>
                <h3 className="font-display text-[17px] font-bold text-[var(--foreground)]">
                  Turn an intention into a task
                </h3>
              </div>
              <Sparkles size={17} className="text-[var(--primary)]" />
            </div>
            <p className="mt-2 text-[13px] leading-relaxed text-[var(--muted-foreground)]">
              Type a task or study block below to immediately schedule it into your Daily
              Planner with automatic life-area detection (local frontend workflow; no AI API connected yet).
            </p>

            <form onSubmit={handleQuickPlanSubmit} className="mt-4 flex gap-2">
              <input
                value={plannerInput}
                onChange={(e) => setPlannerInput(e.target.value)}
                placeholder="e.g. Review CS 204 Graph notes for 45 min..."
                className="h-10 flex-1 rounded-[8px] border border-[var(--input)] bg-[var(--background)] px-3 text-[13.5px] text-[var(--foreground)] placeholder:text-[var(--subtle-foreground)]"
              />
              <button
                type="submit"
                aria-label="Schedule task"
                className="inline-flex h-10 items-center gap-1.5 rounded-[8px] bg-[var(--primary)] px-3.5 text-[13px] font-semibold text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)]"
              >
                <Send size={14} />
                Add
              </button>
            </form>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {[
              "Study MAT 111 induction proofs",
              "Log 15 EUR/USD chart studies",
              "40-min strength workout",
            ].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setPlannerInput(preset)}
                className="rounded-md border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-1.5 text-[12px] font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--surface-hover)]"
              >
                + {preset}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Quick Task Modal */}
      {quickTaskOpen ? (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/45 p-4"
          onClick={() => setQuickTaskOpen(false)}
        >
          <form
            onSubmit={handleQuickAddTask}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[440px] rounded-[12px] border border-[var(--border)] bg-[var(--card)] p-6 shadow-xl"
          >
            <div className="mb-4 flex items-start justify-between">
              <div>
                <div className="text-[11px] font-bold tracking-[0.08em] text-[var(--primary)] uppercase">
                  NEW PRIORITY
                </div>
                <h3 className="font-display text-[19px] font-bold text-[var(--foreground)]">
                  Add task to today
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setQuickTaskOpen(false)}
                className="grid h-8 w-8 place-items-center rounded-md text-[var(--muted-foreground)] hover:bg-[var(--surface-hover)]"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="mb-1 block text-[12.5px] font-semibold text-[var(--foreground)]">
                  Task title
                </label>
                <input
                  autoFocus
                  required
                  value={quickTitle}
                  onChange={(e) => setQuickTitle(e.target.value)}
                  placeholder="e.g. Finish Discrete Math exercise 4"
                  className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--background)] px-3 text-[13.5px] text-[var(--foreground)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[12.5px] font-semibold text-[var(--foreground)]">
                    Life area
                  </label>
                  <select
                    value={quickCategory}
                    onChange={(e) => setQuickCategory(e.target.value as Niche)}
                    className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--background)] px-2.5 text-[13px] text-[var(--foreground)]"
                  >
                    {NICHES.map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[12.5px] font-semibold text-[var(--foreground)]">
                    Priority
                  </label>
                  <select
                    value={quickPriority}
                    onChange={(e) => setQuickPriority(e.target.value as TaskPriority)}
                    className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--background)] px-2.5 text-[13px] text-[var(--foreground)]"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[12.5px] font-semibold text-[var(--foreground)]">
                  Scheduled time
                </label>
                <input
                  value={quickTime}
                  onChange={(e) => setQuickTime(e.target.value)}
                  placeholder="e.g. 2:30 PM"
                  className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--background)] px-3 text-[13.5px] text-[var(--foreground)]"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setQuickTaskOpen(false)}
                className="h-9 rounded-[8px] border border-[var(--border)] px-3.5 text-[13px] font-semibold text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex h-9 items-center gap-1.5 rounded-[8px] bg-[var(--primary)] px-4 text-[13px] font-semibold text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)]"
              >
                <Plus size={14} /> Save task
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  )
}

/* ==========================================================================
   2. MY DAY / DAILY PLANNER PAGE
   ========================================================================== */
export function MyDayPage({ searchQuery }: { searchQuery: string }) {
  const {
    tasks,
    goals,
    study,
    addTask,
    toggleTask,
    updateTask,
    deleteTask,
    setActivePage,
  } = useDaywell()

  const [nicheFilter, setNicheFilter] = React.useState<"All" | Niche>("All")
  const [statusFilter, setStatusFilter] = React.useState<"all" | "pending" | "done">("all")
  const [modalOpen, setModalOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<TaskItem | null>(null)

  const [title, setTitle] = React.useState("")
  const [time, setTime] = React.useState("9:00 AM")
  const [dueDate, setDueDate] = React.useState("Today")
  const [category, setCategory] = React.useState<Niche>("Education")
  const [priority, setPriority] = React.useState<TaskPriority>("High")
  const [kind, setKind] = React.useState<TaskKind>("task")
  const [goalId, setGoalId] = React.useState("")
  const [courseId, setCourseId] = React.useState("")

  const q = searchQuery.trim().toLowerCase()
  const filtered = tasks.filter((t) => {
    if (nicheFilter !== "All" && t.category !== nicheFilter) return false
    if (statusFilter === "pending" && t.done) return false
    if (statusFilter === "done" && !t.done) return false
    if (q && !t.title.toLowerCase().includes(q) && !t.category.toLowerCase().includes(q)) {
      return false
    }
    return true
  })

  const completed = tasks.filter((t) => t.done).length
  const pct = tasks.length ? Math.round((completed / tasks.length) * 100) : 0

  const openModal = (item?: TaskItem) => {
    if (item) {
      setEditing(item)
      setTitle(item.title)
      setTime(item.time)
      setDueDate(item.dueDate)
      setCategory(item.category)
      setPriority(item.priority)
      setKind(item.kind)
      setGoalId(item.goalId ?? "")
      setCourseId(item.courseId ?? "")
    } else {
      setEditing(null)
      setTitle("")
      setTime("9:00 AM")
      setDueDate("Today")
      setCategory(nicheFilter === "All" ? "Education" : nicheFilter)
      setPriority("High")
      setKind("task")
      setGoalId("")
      setCourseId("")
    }
    setModalOpen(true)
  }

  const saveTask = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    const payload = {
      title: title.trim(),
      time: time.trim() || "Anytime",
      dueDate: dueDate.trim() || "Today",
      category,
      priority,
      kind,
      goalId: goalId || undefined,
      courseId: courseId || undefined,
    }
    if (editing) updateTask(editing.id, payload)
    else addTask(payload)
    setModalOpen(false)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="DAILY PLANNER"
        title="My day"
        subtitle="Organize tasks, study blocks, chart reviews, workouts, and reminders in one calm list."
        action={
          <>
            <button
              type="button"
              onClick={() => setActivePage("Focus")}
              className="inline-flex h-9 items-center gap-1.5 rounded-[9px] border border-[var(--border)] bg-[var(--card)] px-3.5 text-[13px] font-semibold text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
            >
              <Play size={14} /> Focus timer
            </button>
            <button
              type="button"
              onClick={() => openModal()}
              className="inline-flex h-9 items-center gap-1.5 rounded-[9px] bg-[var(--primary)] px-4 text-[13px] font-semibold text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)]"
            >
              <Plus size={15} /> Add task
            </button>
          </>
        }
      />

      {/* Completion Strip */}
      <div className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[13px] font-semibold text-[var(--foreground)]">
              Daily progress: {completed} of {tasks.length} tasks completed
            </div>
            <div className="text-[12px] text-[var(--muted-foreground)]">
              Filter by life area or status, check off completed work, or edit any block.
            </div>
          </div>
          <span className="font-mono text-[18px] font-bold text-[var(--primary)] tabular-nums">
            {pct}%
          </span>
        </div>
        <div className="progress-track mt-3">
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(["All", ...NICHES] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setNicheFilter(item)}
              className={cn(
                "rounded-[8px] border px-3 py-1.5 text-[12.5px] font-semibold transition-colors",
                nicheFilter === item
                  ? "border-[var(--primary)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                  : "border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              )}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="inline-flex rounded-[8px] border border-[var(--border)] bg-[var(--card)] p-0.5">
          {(
            [
              { id: "all", label: "All" },
              { id: "pending", label: "Pending" },
              { id: "done", label: "Completed" },
            ] as const
          ).map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setStatusFilter(st.id)}
              className={cn(
                "rounded-[6px] px-2.5 py-1 text-[12px] font-semibold transition-colors",
                statusFilter === st.id
                  ? "bg-[var(--surface-subtle)] text-[var(--foreground)]"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              )}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {/* Task List */}
      <div className="rounded-[10px] border border-[var(--border)] bg-[var(--card)]">
        <div className="divide-y divide-[var(--border-subtle)]">
          {filtered.map((task) => {
            const linkedCourse = task.courseId
              ? study.courses.find((c) => c.id === task.courseId)
              : null
            return (
              <div
                key={task.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-[var(--surface-subtle)]"
              >
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <button
                    type="button"
                    aria-label={`Toggle ${task.title}`}
                    onClick={() => toggleTask(task.id)}
                    className={cn(
                      "mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border transition-colors",
                      task.done
                        ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]"
                        : "border-[var(--input)] bg-[var(--card)] hover:border-[var(--primary)]"
                    )}
                  >
                    {task.done ? <Check size={12} strokeWidth={2.5} /> : null}
                  </button>
                  <div className="min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => openModal(task)}
                      className={cn(
                        "block w-full text-left text-[14px] font-semibold hover:text-[var(--primary)]",
                        task.done
                          ? "text-[var(--muted-foreground)] line-through"
                          : "text-[var(--foreground)]"
                      )}
                    >
                      {task.title}
                    </button>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[12px] text-[var(--muted-foreground)]">
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock3 size={12} /> {task.time}
                      </span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays size={12} /> {task.dueDate}
                      </span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className={cn(
                            "h-1.5 w-1.5 rounded-full",
                            NICHE_META[task.category].dotClass
                          )}
                        />
                        {task.category}
                      </span>
                      <span>·</span>
                      <span className="capitalize">{task.kind.replace("-", " ")}</span>
                      {linkedCourse ? (
                        <>
                          <span>·</span>
                          <span className="font-semibold text-[var(--primary)]">
                            {linkedCourse.code}
                          </span>
                        </>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <PriorityTag priority={task.priority} />
                  <button
                    type="button"
                    aria-label={`Edit ${task.title}`}
                    onClick={() => openModal(task)}
                    className="grid h-8 w-8 place-items-center rounded-md text-[var(--muted-foreground)] hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${task.title}`}
                    onClick={() => deleteTask(task.id)}
                    className="grid h-8 w-8 place-items-center rounded-md text-[var(--muted-foreground)] hover:bg-rose-500/10 hover:text-[var(--destructive)]"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            )
          })}
          {filtered.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-[14px] font-semibold text-[var(--foreground)]">
                No tasks found
              </p>
              <p className="mt-1 text-[13px] text-[var(--muted-foreground)]">
                Try clearing filters or add a new task to your daily plan.
              </p>
              <button
                type="button"
                onClick={() => openModal()}
                className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-[8px] bg-[var(--primary)] px-4 text-[13px] font-semibold text-[var(--primary-foreground)]"
              >
                <Plus size={14} /> Add task
              </button>
            </div>
          ) : null}
        </div>
      </div>

      {/* Add / Edit Task Modal */}
      {modalOpen ? (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/45 p-4"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={saveTask}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[480px] rounded-[12px] border border-[var(--border)] bg-[var(--card)] p-6 shadow-xl"
          >
            <div className="mb-4 flex items-start justify-between">
              <div>
                <div className="text-[11px] font-bold tracking-[0.08em] text-[var(--primary)] uppercase">
                  {editing ? "EDIT TASK" : "NEW TASK"}
                </div>
                <h3 className="font-display text-[19px] font-bold text-[var(--foreground)]">
                  {editing ? "Update task details" : "Schedule a planner item"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="grid h-8 w-8 place-items-center rounded-md text-[var(--muted-foreground)] hover:bg-[var(--surface-hover)]"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="mb-1 block text-[12.5px] font-semibold text-[var(--foreground)]">
                  Title
                </label>
                <input
                  required
                  autoFocus
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Review CS 204 BFS complexity proofs"
                  className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--background)] px-3 text-[13.5px] text-[var(--foreground)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[12.5px] font-semibold text-[var(--foreground)]">
                    Life area
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as Niche)}
                    className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--background)] px-2.5 text-[13px] text-[var(--foreground)]"
                  >
                    {NICHES.map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[12.5px] font-semibold text-[var(--foreground)]">
                    Type
                  </label>
                  <select
                    value={kind}
                    onChange={(e) => setKind(e.target.value as TaskKind)}
                    className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--background)] px-2.5 text-[13px] text-[var(--foreground)]"
                  >
                    <option value="task">General Task</option>
                    <option value="study">Study Block</option>
                    <option value="assignment">Assignment</option>
                    <option value="reminder">Reminder</option>
                    <option value="trade-study">Chart / Trade Study</option>
                    <option value="workout">Workout</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-[12.5px] font-semibold text-[var(--foreground)]">
                    Time
                  </label>
                  <input
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    placeholder="9:00 AM"
                    className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--background)] px-2.5 text-[13px] text-[var(--foreground)]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12.5px] font-semibold text-[var(--foreground)]">
                    Due date
                  </label>
                  <input
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    placeholder="Today"
                    className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--background)] px-2.5 text-[13px] text-[var(--foreground)]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12.5px] font-semibold text-[var(--foreground)]">
                    Priority
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as TaskPriority)}
                    className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--background)] px-2.5 text-[13px] text-[var(--foreground)]"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[12.5px] font-semibold text-[var(--foreground)]">
                    Link goal (optional)
                  </label>
                  <select
                    value={goalId}
                    onChange={(e) => setGoalId(e.target.value)}
                    className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--background)] px-2.5 text-[13px] text-[var(--foreground)]"
                  >
                    <option value="">None</option>
                    {goals.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[12.5px] font-semibold text-[var(--foreground)]">
                    Link course (optional)
                  </label>
                  <select
                    value={courseId}
                    onChange={(e) => setCourseId(e.target.value)}
                    className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--background)] px-2.5 text-[13px] text-[var(--foreground)]"
                  >
                    <option value="">None</option>
                    {study.courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.code} · {c.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="h-9 rounded-[8px] border border-[var(--border)] px-3.5 text-[13px] font-semibold text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 rounded-[8px] bg-[var(--primary)] px-4 text-[13px] font-semibold text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)]"
              >
                {editing ? "Save changes" : "Create task"}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  )
}

/* ==========================================================================
   3. GOALS & ROADMAPS PAGE
   ========================================================================== */
export function GoalsPage({ searchQuery }: { searchQuery: string }) {
  const { goals, addGoal, deleteGoal, toggleMilestone, addMilestone, showNotice } =
    useDaywell()

  const [tab, setTab] = React.useState<"All" | Niche>("All")
  const [expandedId, setExpandedId] = React.useState<string>(goals[0]?.id ?? "")
  const [milestoneInputs, setMilestoneInputs] = React.useState<Record<string, string>>({})
  const [createOpen, setCreateOpen] = React.useState(false)

  const [newTitle, setNewTitle] = React.useState("")
  const [newCategory, setNewCategory] = React.useState<Niche>("Education")
  const [newDesc, setNewDesc] = React.useState("")
  const [newDate, setNewDate] = React.useState("Apr 2027")
  const [step1, setStep1] = React.useState("")
  const [step2, setStep2] = React.useState("")
  const [step3, setStep3] = React.useState("")

  const q = searchQuery.trim().toLowerCase()
  const visibleGoals = goals.filter((g) => {
    if (tab !== "All" && g.category !== tab) return false
    if (
      q &&
      !g.title.toLowerCase().includes(q) &&
      !g.description.toLowerCase().includes(q)
    ) {
      return false
    }
    return true
  })

  const fillDemoRoadmap = () => {
    const steps = DEMO_ROADMAP_TEMPLATES[newCategory]
    setStep1(steps[0] || "")
    setStep2(steps[1] || "")
    setStep3(steps[2] || "")
    showNotice(`Drafted ${newCategory} roadmap milestones (Demo template).`)
  }

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim()) return
    const steps = [step1, step2, step3].filter((s) => s.trim())
    addGoal({
      title: newTitle.trim(),
      category: newCategory,
      description:
        newDesc.trim() || `Structured milestone roadmap for ${newCategory}.`,
      targetDate: newDate.trim() || "Mar 2027",
      milestones: steps.map((s, idx) => ({
        id: `m-${Date.now()}-${idx}`,
        title: s.trim(),
        targetDate: `Phase ${idx + 1}`,
        done: false,
      })),
    })
    setNewTitle("")
    setNewDesc("")
    setStep1("")
    setStep2("")
    setStep3("")
    setCreateOpen(false)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="GOALS & ROADMAPS"
        title="Your goals"
        subtitle="Break long-term ambitions into clear milestones and track real completion."
        action={
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-[9px] bg-[var(--primary)] px-4 text-[13px] font-semibold text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)]"
          >
            <Plus size={15} /> Create goal & roadmap
          </button>
        }
      />

      {/* Filter chips */}
      <div className="flex flex-wrap gap-1.5">
        {(["All", ...NICHES] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setTab(item)}
            className={cn(
              "rounded-[8px] border px-3 py-1.5 text-[12.5px] font-semibold transition-colors",
              tab === item
                ? "border-[var(--primary)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                : "border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            )}
          >
            {item === "All" ? "All goals" : item}
          </button>
        ))}
      </div>

      {/* Goals Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {visibleGoals.map((goal) => {
          const pct = goalPercent(goal)
          const MetaIcon = NICHE_META[goal.category].icon
          const isOpen = expandedId === goal.id
          const inlineStep = milestoneInputs[goal.id] ?? ""

          return (
            <div
              key={goal.id}
              className="flex flex-col justify-between rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[9px] border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--primary)]">
                      <MetaIcon size={18} />
                    </span>
                    <div>
                      <div className="text-[11px] font-bold tracking-[0.07em] text-[var(--muted-foreground)] uppercase">
                        {goal.category} · Target {goal.targetDate}
                      </div>
                      <h3 className="font-display text-[17px] font-bold text-[var(--foreground)]">
                        {goal.title}
                      </h3>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={`Delete ${goal.title}`}
                    onClick={() => deleteGoal(goal.id)}
                    className="grid h-8 w-8 place-items-center rounded-md text-[var(--muted-foreground)] hover:bg-rose-500/10 hover:text-[var(--destructive)]"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                <p className="mt-2.5 text-[13.5px] leading-relaxed text-[var(--muted-foreground)]">
                  {goal.description}
                </p>

                <div className="mt-4">
                  <div className="mb-1.5 flex items-center justify-between text-[12.5px]">
                    <span className="font-medium text-[var(--muted-foreground)]">
                      Roadmap progress ({goal.milestones.filter((m) => m.done).length}/
                      {goal.milestones.length} milestones)
                    </span>
                    <span className="font-mono font-bold text-[var(--foreground)] tabular-nums">
                      {pct}%
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className={cn("progress-fill", NICHE_META[goal.category].barTone)}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                {/* Milestones */}
                {isOpen ? (
                  <div className="mt-4 space-y-2 border-t border-[var(--border-subtle)] pt-4">
                    {goal.milestones.map((ms) => (
                      <button
                        key={ms.id}
                        type="button"
                        onClick={() => toggleMilestone(goal.id, ms.id)}
                        className="flex w-full items-center justify-between gap-3 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-3 py-2 text-left hover:bg-[var(--surface-hover)]"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            className={cn(
                              "grid h-4 w-4 shrink-0 place-items-center rounded border",
                              ms.done
                                ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]"
                                : "border-[var(--input)] bg-[var(--card)]"
                            )}
                          >
                            {ms.done ? <Check size={11} strokeWidth={2.5} /> : null}
                          </span>
                          <span
                            className={cn(
                              "truncate text-[13px] font-medium",
                              ms.done
                                ? "text-[var(--muted-foreground)] line-through"
                                : "text-[var(--foreground)]"
                            )}
                          >
                            {ms.title}
                          </span>
                        </div>
                        <span className="shrink-0 text-[11.5px] text-[var(--subtle-foreground)]">
                          {ms.targetDate}
                        </span>
                      </button>
                    ))}

                    <div className="flex gap-2 pt-1">
                      <input
                        value={inlineStep}
                        onChange={(e) =>
                          setMilestoneInputs((prev) => ({
                            ...prev,
                            [goal.id]: e.target.value,
                          }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && inlineStep.trim()) {
                            e.preventDefault()
                            addMilestone(goal.id, inlineStep, goal.targetDate)
                            setMilestoneInputs((prev) => ({ ...prev, [goal.id]: "" }))
                          }
                        }}
                        placeholder="Add next roadmap milestone..."
                        className="h-9 flex-1 rounded-[8px] border border-[var(--input)] bg-[var(--background)] px-3 text-[13px] text-[var(--foreground)]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!inlineStep.trim()) return
                          addMilestone(goal.id, inlineStep, goal.targetDate)
                          setMilestoneInputs((prev) => ({ ...prev, [goal.id]: "" }))
                        }}
                        className="h-9 rounded-[8px] border border-[var(--border)] bg-[var(--card)] px-3 text-[12.5px] font-semibold text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
                      >
                        Add step
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3">
                <button
                  type="button"
                  onClick={() =>
                    addMilestone(
                      goal.id,
                      DEMO_ROADMAP_TEMPLATES[goal.category][
                        goal.milestones.length %
                          DEMO_ROADMAP_TEMPLATES[goal.category].length
                      ],
                      goal.targetDate
                    )
                  }
                  className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                >
                  <Sparkles size={13} className="text-[var(--primary)]" />
                  Suggest step (Demo)
                </button>
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? "" : goal.id)}
                  className="inline-flex items-center gap-1 text-[13px] font-semibold text-[var(--primary)] hover:underline"
                >
                  {isOpen ? "Hide roadmap" : "View roadmap"}
                  <ArrowRight size={13} />
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Create Goal Modal */}
      {createOpen ? (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/45 p-4"
          onClick={() => setCreateOpen(false)}
        >
          <form
            onSubmit={handleCreateGoal}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full max-w-[500px] overflow-y-auto rounded-[12px] border border-[var(--border)] bg-[var(--card)] p-6 shadow-xl"
          >
            <div className="mb-4 flex items-start justify-between">
              <div>
                <div className="text-[11px] font-bold tracking-[0.08em] text-[var(--primary)] uppercase">
                  NEW GOAL & ROADMAP
                </div>
                <h3 className="font-display text-[19px] font-bold text-[var(--foreground)]">
                  Create a goal
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="grid h-8 w-8 place-items-center rounded-md text-[var(--muted-foreground)] hover:bg-[var(--surface-hover)]"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="mb-1 block text-[12.5px] font-semibold text-[var(--foreground)]">
                  Goal title
                </label>
                <input
                  required
                  autoFocus
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Finish Calculus & Discrete Math with honors"
                  className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--background)] px-3 text-[13.5px] text-[var(--foreground)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[12.5px] font-semibold text-[var(--foreground)]">
                    Life area
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as Niche)}
                    className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--background)] px-2.5 text-[13px] text-[var(--foreground)]"
                  >
                    {NICHES.map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[12.5px] font-semibold text-[var(--foreground)]">
                    Target date
                  </label>
                  <input
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    placeholder="May 2027"
                    className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--background)] px-3 text-[13.5px] text-[var(--foreground)]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[12.5px] font-semibold text-[var(--foreground)]">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Why this goal matters and what completion looks like..."
                  className="w-full rounded-[8px] border border-[var(--input)] bg-[var(--background)] p-3 text-[13.5px] text-[var(--foreground)]"
                />
              </div>

              <div className="rounded-[9px] border border-[var(--border)] bg-[var(--surface-subtle)] p-3.5">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-[12.5px] font-semibold text-[var(--foreground)]">
                    Roadmap milestones
                  </span>
                  <button
                    type="button"
                    onClick={fillDemoRoadmap}
                    className="inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--primary)] hover:underline"
                  >
                    <Sparkles size={12} /> Generate demo steps
                  </button>
                </div>
                <div className="space-y-2">
                  <input
                    value={step1}
                    onChange={(e) => setStep1(e.target.value)}
                    placeholder="Milestone 1..."
                    className="h-9 w-full rounded-[7px] border border-[var(--input)] bg-[var(--card)] px-2.5 text-[13px] text-[var(--foreground)]"
                  />
                  <input
                    value={step2}
                    onChange={(e) => setStep2(e.target.value)}
                    placeholder="Milestone 2..."
                    className="h-9 w-full rounded-[7px] border border-[var(--input)] bg-[var(--card)] px-2.5 text-[13px] text-[var(--foreground)]"
                  />
                  <input
                    value={step3}
                    onChange={(e) => setStep3(e.target.value)}
                    placeholder="Milestone 3..."
                    className="h-9 w-full rounded-[7px] border border-[var(--input)] bg-[var(--card)] px-2.5 text-[13px] text-[var(--foreground)]"
                  />
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="h-9 rounded-[8px] border border-[var(--border)] px-3.5 text-[13px] font-semibold text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 rounded-[8px] bg-[var(--primary)] px-4 text-[13px] font-semibold text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)]"
              >
                Save goal
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  )
}

/* ==========================================================================
   4. HABITS PAGE
   ========================================================================== */
export function HabitsPage({ searchQuery }: { searchQuery: string }) {
  const { habits, addHabit, toggleHabit, toggleHabitDay, deleteHabit } = useDaywell()
  const [modalOpen, setModalOpen] = React.useState(false)
  const [title, setTitle] = React.useState("")
  const [category, setCategory] = React.useState<Niche>("Personal")
  const [frequency, setFrequency] = React.useState("Daily")

  const q = searchQuery.trim().toLowerCase()
  const visibleHabits = habits.filter(
    (h) =>
      !q ||
      h.title.toLowerCase().includes(q) ||
      h.category.toLowerCase().includes(q)
  )

  const doneToday = habits.filter((h) => h.completedToday).length
  const bestStreak = habits.reduce((max, h) => Math.max(max, h.streak), 0)
  const totalSlots = habits.length * 7
  const totalChecks = habits.reduce(
    (sum, h) => sum + h.weekHistory.filter(Boolean).length,
    0
  )
  const weeklyRate = totalSlots ? Math.round((totalChecks / totalSlots) * 100) : 0

  const handleAddHabit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    addHabit({
      title: title.trim(),
      category,
      frequency,
    })
    setTitle("")
    setModalOpen(false)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="CONSISTENCY SYSTEM"
        title="Your habits"
        subtitle="Small daily actions build durable momentum across study, trading, fitness, and personal health."
        action={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-[9px] bg-[var(--primary)] px-4 text-[13px] font-semibold text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)]"
          >
            <Plus size={15} /> Add habit
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-4">
          <div className="text-[12.5px] font-semibold text-[var(--muted-foreground)]">
            Active habits
          </div>
          <div className="font-display mt-1.5 text-[26px] font-bold text-[var(--foreground)] tabular-nums">
            {habits.length}
          </div>
          <div className="mt-1 text-[12px] text-[var(--muted-foreground)]">
            Across {new Set(habits.map((h) => h.category)).size} life areas
          </div>
        </div>

        <div className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-4">
          <div className="text-[12.5px] font-semibold text-[var(--muted-foreground)]">
            Longest streak
          </div>
          <div className="font-display mt-1.5 text-[26px] font-bold text-[var(--foreground)] tabular-nums">
            {bestStreak} days
          </div>
          <div className="mt-1 text-[12px] text-[var(--muted-foreground)]">
            Current active record
          </div>
        </div>

        <div className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-4">
          <div className="text-[12.5px] font-semibold text-[var(--muted-foreground)]">
            7-day consistency
          </div>
          <div className="font-display mt-1.5 text-[26px] font-bold text-[var(--foreground)] tabular-nums">
            {weeklyRate}%
          </div>
          <div className="mt-1 text-[12px] text-[var(--primary)]">
            {totalChecks} of {totalSlots} check-ins
          </div>
        </div>

        <div className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-4">
          <div className="text-[12.5px] font-semibold text-[var(--muted-foreground)]">
            Completed today
          </div>
          <div className="font-display mt-1.5 text-[26px] font-bold text-[var(--foreground)] tabular-nums">
            {doneToday} / {habits.length}
          </div>
          <div className="mt-1 text-[12px] text-[var(--muted-foreground)]">
            Keep your streak alive
          </div>
        </div>
      </div>

      {/* Habit table */}
      <div className="rounded-[10px] border border-[var(--border)] bg-[var(--card)]">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-4">
          <div>
            <div className="text-[11px] font-bold tracking-[0.08em] text-[var(--primary)] uppercase">
              DAILY CHECK-IN
            </div>
            <h3 className="font-display text-[17px] font-bold text-[var(--foreground)]">
              Habit tracker
            </h3>
          </div>
          <span className="text-[12px] font-medium text-[var(--muted-foreground)]">
            Last 7 days + Today
          </span>
        </div>

        <div className="divide-y divide-[var(--border-subtle)]">
          {visibleHabits.map((habit) => (
            <div
              key={habit.id}
              className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5"
            >
              <div className="min-w-[200px] flex-1">
                <button
                  type="button"
                  onClick={() => toggleHabit(habit.id)}
                  className="text-left text-[14px] font-semibold text-[var(--foreground)] hover:text-[var(--primary)]"
                >
                  {habit.title}
                </button>
                <div className="mt-0.5 text-[12px] text-[var(--muted-foreground)]">
                  {habit.category} · {habit.frequency}
                </div>
              </div>

              <div className="flex items-center gap-1.5" aria-label="7-day history">
                {habit.weekHistory.map((hit, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Toggle ${habit.title} day ${idx + 1}`}
                    onClick={() => toggleHabitDay(habit.id, idx)}
                    className={cn(
                      "h-3.5 w-3.5 rounded-sm border transition-colors hover:border-[var(--primary)]",
                      hit
                        ? "border-[var(--primary)] bg-[var(--primary)]"
                        : "border-[var(--border)] bg-[var(--surface-subtle)]"
                    )}
                  />
                ))}
              </div>

              <span className="inline-flex min-w-[78px] items-center gap-1 text-[12.5px] font-semibold text-amber-600 tabular-nums dark:text-amber-400">
                <Flame size={13} /> {habit.streak}d streak
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleHabit(habit.id)}
                  className={cn(
                    "inline-flex h-8 items-center gap-1.5 rounded-[8px] px-3 text-[12.5px] font-semibold transition-colors",
                    habit.completedToday
                      ? "bg-[var(--accent)] text-[var(--accent-foreground)] border border-[var(--primary)]/30"
                      : "border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
                  )}
                >
                  {habit.completedToday ? (
                    <>
                      <CheckCircle2 size={13} /> Done
                    </>
                  ) : (
                    "Mark done"
                  )}
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${habit.title}`}
                  onClick={() => deleteHabit(habit.id)}
                  className="grid h-8 w-8 place-items-center rounded-md text-[var(--muted-foreground)] hover:bg-rose-500/10 hover:text-[var(--destructive)]"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add Habit Modal */}
      {modalOpen ? (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/45 p-4"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleAddHabit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[420px] rounded-[12px] border border-[var(--border)] bg-[var(--card)] p-6 shadow-xl"
          >
            <div className="mb-4 flex items-start justify-between">
              <div>
                <div className="text-[11px] font-bold tracking-[0.08em] text-[var(--primary)] uppercase">
                  NEW HABIT
                </div>
                <h3 className="font-display text-[19px] font-bold text-[var(--foreground)]">
                  Track a new routine
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="grid h-8 w-8 place-items-center rounded-md text-[var(--muted-foreground)] hover:bg-[var(--surface-hover)]"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="mb-1 block text-[12.5px] font-semibold text-[var(--foreground)]">
                  Habit name
                </label>
                <input
                  required
                  autoFocus
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Review flashcards for 15 minutes"
                  className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--background)] px-3 text-[13.5px] text-[var(--foreground)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[12.5px] font-semibold text-[var(--foreground)]">
                    Life area
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as Niche)}
                    className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--background)] px-2.5 text-[13px] text-[var(--foreground)]"
                  >
                    {NICHES.map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[12.5px] font-semibold text-[var(--foreground)]">
                    Cadence
                  </label>
                  <select
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value)}
                    className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--background)] px-2.5 text-[13px] text-[var(--foreground)]"
                  >
                    <option value="Daily">Daily</option>
                    <option value="Weekdays">Weekdays</option>
                    <option value="4x / week">4x / week</option>
                    <option value="Weekly">Weekly</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="h-9 rounded-[8px] border border-[var(--border)] px-3.5 text-[13px] font-semibold text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 rounded-[8px] bg-[var(--primary)] px-4 text-[13px] font-semibold text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)]"
              >
                Add habit
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  )
}

/* ==========================================================================
   5. JOURNAL PAGE
   ========================================================================== */
export function JournalPage({ searchQuery }: { searchQuery: string }) {
  const { journalEntries, addJournalEntry, updateJournalEntry, deleteJournalEntry } =
    useDaywell()
  const [nicheFilter, setNicheFilter] = React.useState<"All" | Niche>("All")
  const [composerOpen, setComposerOpen] = React.useState(false)
  const [editingEntry, setEditingEntry] = React.useState<JournalEntry | null>(null)
  const [title, setTitle] = React.useState("")
  const [niche, setNiche] = React.useState<Niche>("Personal")
  const [tag, setTag] = React.useState("Reflection")
  const [content, setContent] = React.useState("")

  const q = searchQuery.trim().toLowerCase()
  const entries = journalEntries.filter((e) => {
    if (nicheFilter !== "All" && e.niche !== nicheFilter) return false
    if (
      q &&
      !e.title.toLowerCase().includes(q) &&
      !e.content.toLowerCase().includes(q)
    ) {
      return false
    }
    return true
  })

  const openPreset = (presetNiche: Niche, presetTag: string, presetTitle: string) => {
    setEditingEntry(null)
    setNiche(presetNiche)
    setTag(presetTag)
    setTitle(presetTitle)
    setContent("")
    setComposerOpen(true)
  }

  const openEditEntry = (entry: JournalEntry) => {
    setEditingEntry(entry)
    setNiche(entry.niche)
    setTag(entry.tag || "Reflection")
    setTitle(entry.title)
    setContent(entry.content)
    setComposerOpen(true)
  }

  const saveEntry = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !content.trim()) return
    if (editingEntry) {
      updateJournalEntry(editingEntry.id, {
        title: title.trim(),
        content: content.trim(),
        niche,
        tag: tag.trim() || undefined,
      })
    } else {
      const todayLabel = new Date()
        .toLocaleDateString("en-US", { month: "short", day: "numeric" })
        .toUpperCase()
      addJournalEntry({
        dateLabel: todayLabel,
        title: title.trim(),
        content: content.trim(),
        niche,
        tag: tag.trim() || undefined,
      })
    }
    setEditingEntry(null)
    setTitle("")
    setContent("")
    setComposerOpen(false)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="PAUSE AND REFLECT"
        title="Your journal"
        subtitle="Capture study insights, trading reviews, workout notes, and weekly reflections."
        action={
          <button
            type="button"
            onClick={() => openPreset("Personal", "Daily reflection", "")}
            className="inline-flex h-9 items-center gap-1.5 rounded-[9px] bg-[var(--primary)] px-4 text-[13px] font-semibold text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)]"
          >
            <Plus size={15} /> New entry
          </button>
        }
      />

      {/* Reflection quick prompts */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-5">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[9px] bg-[var(--accent)] text-[var(--accent-foreground)]">
            <NotebookPen size={18} />
          </span>
          <div>
            <div className="text-[14px] font-bold text-[var(--foreground)]">
              Structured check-in prompts
            </div>
            <p className="mt-0.5 text-[13px] text-[var(--muted-foreground)]">
              Choose a quick template or write freely. Entries are saved locally in your demo workspace.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              openPreset("Education", "Study review", "What clicked in today's study session")
            }
            className="h-9 rounded-[8px] border border-[var(--border)] bg-[var(--surface-subtle)] px-3 text-[12.5px] font-semibold text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
          >
            + Study review
          </button>
          <button
            type="button"
            onClick={() =>
              openPreset("Trading", "Trade journal", "Session discipline & setup review")
            }
            className="h-9 rounded-[8px] border border-[var(--border)] bg-[var(--surface-subtle)] px-3 text-[12.5px] font-semibold text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
          >
            + Trade journal
          </button>
          <button
            type="button"
            onClick={() =>
              openPreset("Fitness", "Training log", "Energy & workout reflection")
            }
            className="h-9 rounded-[8px] border border-[var(--border)] bg-[var(--surface-subtle)] px-3 text-[12.5px] font-semibold text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
          >
            + Training log
          </button>
        </div>
      </div>

      {/* Filter */}
      <div className="flex flex-wrap gap-1.5">
        {(["All", ...NICHES] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setNicheFilter(item)}
            className={cn(
              "rounded-[8px] border px-3 py-1.5 text-[12.5px] font-semibold transition-colors",
              nicheFilter === item
                ? "border-[var(--primary)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                : "border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            )}
          >
            {item}
          </button>
        ))}
      </div>

      {/* Entries */}
      <div className="rounded-[10px] border border-[var(--border)] bg-[var(--card)]">
        <div className="divide-y divide-[var(--border-subtle)]">
          {entries.map((entry) => (
            <article key={entry.id} className="flex items-start justify-between gap-4 p-5">
              <div
                onClick={() => openEditEntry(entry)}
                className="flex min-w-0 flex-1 cursor-pointer items-start gap-4 max-[540px]:flex-col max-[540px]:gap-2"
              >
                <div className="w-[74px] shrink-0 font-mono text-[11.5px] font-bold tracking-[0.06em] text-[var(--primary)]">
                  {entry.dateLabel}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-[16px] font-bold text-[var(--foreground)] hover:text-[var(--primary)]">
                      {entry.title}
                    </h3>
                    <span className="text-[12px] font-medium text-[var(--muted-foreground)]">
                      · {entry.niche}
                      {entry.tag ? ` · ${entry.tag}` : ""}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--muted-foreground)]">
                    {entry.content}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  aria-label={`Edit ${entry.title}`}
                  onClick={() => openEditEntry(entry)}
                  className="grid h-8 w-8 place-items-center rounded-md text-[var(--muted-foreground)] hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
                >
                  <Pencil size={14} />
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${entry.title}`}
                  onClick={() => deleteJournalEntry(entry.id)}
                  className="grid h-8 w-8 place-items-center rounded-md text-[var(--muted-foreground)] hover:bg-rose-500/10 hover:text-[var(--destructive)]"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </article>
          ))}
          {entries.length === 0 ? (
            <div className="p-8 text-center text-[13.5px] text-[var(--muted-foreground)]">
              No journal entries match your filter yet.
            </div>
          ) : null}
        </div>
      </div>

      {/* Journal Modal */}
      {composerOpen ? (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/45 p-4"
          onClick={() => setComposerOpen(false)}
        >
          <form
            onSubmit={saveEntry}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[520px] rounded-[12px] border border-[var(--border)] bg-[var(--card)] p-6 shadow-xl"
          >
            <div className="mb-4 flex items-start justify-between">
              <div>
                <div className="text-[11px] font-bold tracking-[0.08em] text-[var(--primary)] uppercase">
                  {editingEntry ? "EDIT JOURNAL ENTRY" : "NEW JOURNAL ENTRY"}
                </div>
                <h3 className="font-display text-[19px] font-bold text-[var(--foreground)]">
                  {editingEntry ? "Update reflection" : "Write a reflection"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                className="grid h-8 w-8 place-items-center rounded-md text-[var(--muted-foreground)] hover:bg-[var(--surface-hover)]"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="mb-1 block text-[12.5px] font-semibold text-[var(--foreground)]">
                  Title
                </label>
                <input
                  required
                  autoFocus
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Headline for today's note..."
                  className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--background)] px-3 text-[13.5px] text-[var(--foreground)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[12.5px] font-semibold text-[var(--foreground)]">
                    Life area
                  </label>
                  <select
                    value={niche}
                    onChange={(e) => setNiche(e.target.value as Niche)}
                    className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--background)] px-2.5 text-[13px] text-[var(--foreground)]"
                  >
                    {NICHES.map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[12.5px] font-semibold text-[var(--foreground)]">
                    Tag
                  </label>
                  <input
                    value={tag}
                    onChange={(e) => setTag(e.target.value)}
                    placeholder="e.g. Trade review"
                    className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--background)] px-3 text-[13.5px] text-[var(--foreground)]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[12.5px] font-semibold text-[var(--foreground)]">
                  Entry
                </label>
                <textarea
                  required
                  rows={5}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write what happened, key lessons, and your next adjustment..."
                  className="w-full rounded-[8px] border border-[var(--input)] bg-[var(--background)] p-3 text-[13.5px] leading-relaxed text-[var(--foreground)]"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                className="h-9 rounded-[8px] border border-[var(--border)] px-3.5 text-[13px] font-semibold text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 rounded-[8px] bg-[var(--primary)] px-4 text-[13px] font-semibold text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)]"
              >
                Save entry
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  )
}
