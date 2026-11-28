"use client"

import * as React from "react"
import { useTheme } from "next-themes"
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Brain,
  BriefcaseBusiness,
  Check,
  CheckCheck,
  CheckCircle2,
  Clock3,
  Download,
  Dumbbell,
  Flame,
  GraduationCap,
  Heart,
  LogOut,
  Monitor,
  Moon,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Sun,
  Target,
  Trash2,
  TrendingUp,
  Upload,
  User,
  Users,
  X,
} from "lucide-react"
import type { Niche, SharedGoalItem, TemplateItem } from "@/lib/daywell-data"
import { useDaywell } from "@/lib/daywell-store"
import { cn, getInitials } from "@/lib/utils"

const NICHES: Niche[] = ["Education", "Trading", "Fitness", "Business", "Personal"]

const NICHE_ICON: Record<
  Niche,
  React.ComponentType<{ size?: number; className?: string }>
> = {
  Education: GraduationCap,
  Trading: TrendingUp,
  Fitness: Dumbbell,
  Business: BriefcaseBusiness,
  Personal: Heart,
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

/* ==========================================================================
   1. SHARED GOALS PAGE
   ========================================================================== */
export function SharedGoalsPage({ searchQuery }: { searchQuery: string }) {
  const { user, sharedGoals, addSharedGoalCheckIn, toggleJoinSharedGoal, createSharedGoal } =
    useDaywell()
  const [activeGroupId, setActiveGroupId] = React.useState<string | null>(null)
  const [checkInText, setCheckInText] = React.useState("")
  const [createOpen, setCreateOpen] = React.useState(false)
  const [newTitle, setNewTitle] = React.useState("")
  const [newDesc, setNewDesc] = React.useState("")
  const [newCat, setNewCat] = React.useState<Niche>("Education")

  const q = searchQuery.trim().toLowerCase()
  const visibleGroups = sharedGoals.filter(
    (g) =>
      !q ||
      g.title.toLowerCase().includes(q) ||
      g.description.toLowerCase().includes(q) ||
      g.category.toLowerCase().includes(q)
  )

  const activeGroup: SharedGoalItem | null =
    sharedGoals.find((g) => g.id === activeGroupId) ?? null

  const handleCheckIn = (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeGroup || !checkInText.trim()) return
    addSharedGoalCheckIn(activeGroup.id, checkInText)
    setCheckInText("")
  }

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim()) return
    createSharedGoal(newTitle, newDesc, newCat)
    setNewTitle("")
    setNewDesc("")
    setCreateOpen(false)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="ACCOUNTABILITY GROUPS"
        title="Shared goals"
        subtitle="Stay consistent alongside peers working toward similar study, trading, or fitness milestones."
        action={
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-[9px] bg-[var(--primary)] px-4 text-[13px] font-semibold text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)]"
          >
            <Plus size={15} /> Create shared goal
          </button>
        }
      />

      {/* Community Overview Banner */}
      <div className="flex flex-wrap items-center justify-between gap-5 rounded-[12px] border border-[var(--border)] bg-[var(--card)] p-6">
        <div className="max-w-[560px]">
          <div className="text-[11px] font-bold tracking-[0.08em] text-[var(--primary)] uppercase">
            SHARED ACCOUNTABILITY · LOCAL DEMO
          </div>
          <h2 className="font-display mt-1.5 text-[22px] font-bold text-[var(--foreground)]">
            Progress compounds when your group shows up together.
          </h2>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--muted-foreground)]">
            Post daily check-ins and track group milestones locally. Real-time member
            invites and live sync will connect once the backend API is enabled.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex h-10 items-center gap-2 rounded-[9px] border border-[var(--border)] bg-[var(--surface-subtle)] px-4 text-[13px] font-semibold text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
        >
          Start a group sprint <ArrowRight size={14} />
        </button>
      </div>

      {/* Group Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {visibleGroups.map((group) => {
          const isJoined = group.members.some((m) => m.name === user.name)
          return (
            <div
              key={group.id}
              className="flex flex-col justify-between rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold tracking-[0.08em] text-[var(--primary)] uppercase">
                    {group.tag} · {group.category}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[var(--muted-foreground)]">
                    <span className="h-2 w-2 rounded-full bg-[var(--primary)]" />
                    Active
                  </span>
                </div>

                <h3 className="font-display mt-2 text-[18px] font-bold text-[var(--foreground)]">
                  {group.title}
                </h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--muted-foreground)]">
                  {group.description}
                </p>

                <div className="mt-4 flex items-center gap-1.5">
                  {group.members.slice(0, 4).map((m, idx) => (
                    <span key={idx} className={cn("avatar small", m.tone)}>
                      {getInitials(m.name) || <User size={12} aria-hidden="true" />}
                    </span>
                  ))}
                  {group.members.length > 4 ? (
                    <span className="avatar small white">
                      +{group.members.length - 4}
                    </span>
                  ) : null}
                </div>

                <div className="mt-4">
                  <div className="mb-1.5 flex items-center justify-between text-[12.5px]">
                    <span className="text-[var(--muted-foreground)]">Group progress</span>
                    <span className="font-mono font-bold text-[var(--foreground)] tabular-nums">
                      {group.progress}%
                    </span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${group.progress}%` }} />
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3.5 text-[12.5px]">
                <span className="inline-flex items-center gap-1.5 text-[var(--muted-foreground)]">
                  <Users size={14} /> {group.members.length} of {group.maxMembers} members
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => toggleJoinSharedGoal(group.id)}
                    className={cn(
                      "inline-flex h-8 items-center gap-1 rounded-[8px] border px-3 text-[12px] font-semibold transition-colors",
                      isJoined
                        ? "border-[var(--primary)]/30 bg-[var(--accent)] text-[var(--accent-foreground)]"
                        : "border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
                    )}
                  >
                    {isJoined ? (
                      <>
                        <Check size={12} /> Joined
                      </>
                    ) : (
                      "Join group"
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveGroupId(group.id)}
                    className="inline-flex items-center gap-1 font-semibold text-[var(--primary)] hover:underline"
                  >
                    Check-ins ({group.checkIns.length}) <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Group Check-in Modal */}
      {activeGroup ? (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/45 p-4"
          onClick={() => setActiveGroupId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-[540px] overflow-y-auto rounded-[12px] border border-[var(--border)] bg-[var(--card)] p-6 shadow-xl"
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <div className="text-[11px] font-bold tracking-[0.08em] text-[var(--primary)] uppercase">
                  {activeGroup.tag} · DEMO GROUP ROOM
                </div>
                <h3 className="font-display text-[20px] font-bold text-[var(--foreground)]">
                  {activeGroup.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveGroupId(null)}
                className="grid h-8 w-8 place-items-center rounded-md text-[var(--muted-foreground)] hover:bg-[var(--surface-hover)]"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCheckIn} className="mb-5 flex gap-2">
              <input
                value={checkInText}
                onChange={(e) => setCheckInText(e.target.value)}
                placeholder="Share today's win or study milestone..."
                className="h-10 flex-1 rounded-[8px] border border-[var(--input)] bg-[var(--background)] px-3 text-[13.5px] text-[var(--foreground)]"
              />
              <button
                type="submit"
                className="inline-flex h-10 items-center gap-1.5 rounded-[8px] bg-[var(--primary)] px-4 text-[13px] font-semibold text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)]"
              >
                <Send size={13} /> Post
              </button>
            </form>

            <div className="space-y-2.5">
              {activeGroup.checkIns.map((ci) => (
                <div
                  key={ci.id}
                  className="rounded-[9px] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3.5"
                >
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="font-bold text-[var(--foreground)]">{ci.author}</span>
                    <span className="text-[var(--muted-foreground)]">{ci.time}</span>
                  </div>
                  <p className="mt-1 text-[13px] text-[var(--muted-foreground)]">
                    {ci.text}
                  </p>
                </div>
              ))}
              {activeGroup.checkIns.length === 0 ? (
                <div className="py-6 text-center text-[13px] text-[var(--muted-foreground)]">
                  No check-ins posted yet. Share the first update above.
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      {/* Create Shared Goal Modal */}
      {createOpen ? (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/45 p-4"
          onClick={() => setCreateOpen(false)}
        >
          <form
            onSubmit={handleCreate}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[440px] rounded-[12px] border border-[var(--border)] bg-[var(--card)] p-6 shadow-xl"
          >
            <div className="mb-4 flex items-start justify-between">
              <div>
                <div className="text-[11px] font-bold tracking-[0.08em] text-[var(--primary)] uppercase">
                  NEW ACCOUNTABILITY GROUP
                </div>
                <h3 className="font-display text-[19px] font-bold text-[var(--foreground)]">
                  Create shared goal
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
                  Group title
                </label>
                <input
                  required
                  autoFocus
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Finals Prep Study Sprint"
                  className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--background)] px-3 text-[13.5px] text-[var(--foreground)]"
                />
              </div>

              <div>
                <label className="mb-1 block text-[12.5px] font-semibold text-[var(--foreground)]">
                  Life area
                </label>
                <select
                  value={newCat}
                  onChange={(e) => setNewCat(e.target.value as Niche)}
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
                  Description
                </label>
                <textarea
                  rows={3}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="What are members committing to each week?"
                  className="w-full rounded-[8px] border border-[var(--input)] bg-[var(--background)] p-3 text-[13.5px] text-[var(--foreground)]"
                />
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
                Create group
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  )
}

/* ==========================================================================
   2. TEMPLATE MARKETPLACE PAGE
   ========================================================================== */
export function TemplatesPage({ searchQuery }: { searchQuery: string }) {
  const { templates, applyTemplate, publishTemplateDemo } = useDaywell()
  const [localSearch, setLocalSearch] = React.useState("")
  const [categoryFilter, setCategoryFilter] = React.useState<"All" | Niche>("All")
  const [previewTpl, setPreviewTpl] = React.useState<TemplateItem | null>(null)
  const [publishOpen, setPublishOpen] = React.useState(false)

  const [pubTitle, setPubTitle] = React.useState("")
  const [pubCategory, setPubCategory] = React.useState<Niche>("Education")
  const [pubDesc, setPubDesc] = React.useState("")

  const combinedQ = (localSearch || searchQuery).trim().toLowerCase()
  const filtered = templates.filter((t) => {
    if (categoryFilter !== "All" && t.category !== categoryFilter) return false
    if (
      combinedQ &&
      !t.title.toLowerCase().includes(combinedQ) &&
      !t.description.toLowerCase().includes(combinedQ) &&
      !t.category.toLowerCase().includes(combinedQ)
    ) {
      return false
    }
    return true
  })

  const studyTpl = templates.find((t) => t.slug === "complete-study-workspace")

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault()
    if (!pubTitle.trim()) return
    publishTemplateDemo(
      pubTitle,
      pubCategory,
      pubDesc || "Custom community workflow template."
    )
    setPubTitle("")
    setPubDesc("")
    setPublishOpen(false)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="TEMPLATE MARKETPLACE"
        title="Start with a proven system"
        subtitle="Select a full workspace template—including our complete Study template—and customize every piece."
        action={
          <button
            type="button"
            onClick={() => setPublishOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-[9px] border border-[var(--border)] bg-[var(--card)] px-4 text-[13px] font-semibold text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
          >
            <Upload size={15} /> Publish template (Demo)
          </button>
        }
      />

      {/* Featured Study Template Banner */}
      {studyTpl ? (
        <section className="rounded-[12px] border border-[var(--primary)]/35 bg-[var(--card)] p-6">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="max-w-[660px]">
              <div className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.08em] text-[var(--primary)] uppercase">
                <BookOpen size={13} /> FEATURED TEMPLATE FOR EVERY STUDENT
              </div>
              <h2 className="font-display mt-2 text-[22px] font-bold text-[var(--foreground)]">
                {studyTpl.title}
              </h2>
              <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--muted-foreground)]">
                {studyTpl.description}
              </p>
              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {studyTpl.highlights.map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-2 text-[13px] font-medium text-[var(--foreground)]"
                  >
                    <CheckCircle2 size={14} className="shrink-0 text-[var(--primary)]" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2.5 sm:items-end">
              <button
                type="button"
                onClick={() => applyTemplate(studyTpl.slug)}
                className="inline-flex h-10 items-center gap-2 rounded-[9px] bg-[var(--primary)] px-5 text-[13.5px] font-semibold text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)]"
              >
                Use Study template <ArrowRight size={15} />
              </button>
              <button
                type="button"
                onClick={() => setPreviewTpl(studyTpl)}
                className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-[var(--border)] bg-[var(--surface-subtle)] px-4 text-[12.5px] font-semibold text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
              >
                Preview modules
              </button>
            </div>
          </div>
        </section>
      ) : null}

      {/* Search & Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex h-10 w-full max-w-[360px] items-center gap-2 rounded-[9px] border border-[var(--input)] bg-[var(--card)] px-3">
          <Search size={15} className="text-[var(--subtle-foreground)]" />
          <input
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Search templates or life areas..."
            className="w-full border-0 bg-transparent text-[13.5px] text-[var(--foreground)] outline-none placeholder:text-[var(--subtle-foreground)]"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(["All", ...NICHES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={cn(
                "rounded-[8px] border px-3 py-1.5 text-[12.5px] font-semibold transition-colors",
                categoryFilter === cat
                  ? "border-[var(--primary)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                  : "border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Template Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filtered.map((tpl) => {
          const Icon = NICHE_ICON[tpl.category]
          return (
            <div
              key={tpl.id}
              className="flex flex-col justify-between rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[9px] border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--primary)]">
                      <Icon size={18} />
                    </span>
                    <div>
                      <div className="text-[11px] font-bold tracking-[0.07em] text-[var(--muted-foreground)] uppercase">
                        {tpl.category} · ★ {tpl.rating}
                      </div>
                      <h3 className="font-display text-[17px] font-bold text-[var(--foreground)]">
                        {tpl.title}
                      </h3>
                    </div>
                  </div>
                  <span className="text-[12px] font-medium text-[var(--muted-foreground)]">
                    {tpl.uses}
                  </span>
                </div>

                <p className="mt-2.5 text-[13.5px] leading-relaxed text-[var(--muted-foreground)]">
                  {tpl.description}
                </p>

                <ul className="mt-3 space-y-1.5">
                  {tpl.highlights.slice(0, 3).map((hl) => (
                    <li
                      key={hl}
                      className="flex items-center gap-2 text-[12.5px] text-[var(--foreground)]"
                    >
                      <Check size={13} className="shrink-0 text-[var(--primary)]" />
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3.5">
                <span className="text-[12px] text-[var(--muted-foreground)]">
                  By {tpl.author}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewTpl(tpl)}
                    className="h-8 rounded-[8px] border border-[var(--border)] px-3 text-[12.5px] font-semibold text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
                  >
                    Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => applyTemplate(tpl.slug)}
                    className="inline-flex h-8 items-center gap-1 rounded-[8px] bg-[var(--primary)] px-3.5 text-[12.5px] font-semibold text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)]"
                  >
                    Use template <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Preview Modal */}
      {previewTpl ? (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/45 p-4"
          onClick={() => setPreviewTpl(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[500px] rounded-[12px] border border-[var(--border)] bg-[var(--card)] p-6 shadow-xl"
          >
            <div className="mb-4 flex items-start justify-between">
              <div>
                <div className="text-[11px] font-bold tracking-[0.08em] text-[var(--primary)] uppercase">
                  {previewTpl.category} · {previewTpl.author}
                </div>
                <h3 className="font-display text-[20px] font-bold text-[var(--foreground)]">
                  {previewTpl.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewTpl(null)}
                className="grid h-8 w-8 place-items-center rounded-md text-[var(--muted-foreground)] hover:bg-[var(--surface-hover)]"
              >
                <X size={16} />
              </button>
            </div>

            <p className="text-[13.5px] leading-relaxed text-[var(--muted-foreground)]">
              {previewTpl.description}
            </p>

            <div className="mt-4 rounded-[9px] border border-[var(--border)] bg-[var(--surface-subtle)] p-4">
              <div className="mb-2 text-[11.5px] font-bold tracking-[0.07em] text-[var(--muted-foreground)] uppercase">
                INCLUDED IN THIS TEMPLATE
              </div>
              <ul className="space-y-2">
                {previewTpl.highlights.map((hl) => (
                  <li
                    key={hl}
                    className="flex items-center gap-2 text-[13px] font-medium text-[var(--foreground)]"
                  >
                    <CheckCircle2 size={14} className="shrink-0 text-[var(--primary)]" />
                    <span>{hl}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setPreviewTpl(null)}
                className="h-9 rounded-[8px] border border-[var(--border)] px-3.5 text-[13px] font-semibold text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const slug = previewTpl.slug
                  setPreviewTpl(null)
                  applyTemplate(slug)
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-[8px] bg-[var(--primary)] px-4 text-[13px] font-semibold text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)]"
              >
                Activate template <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Publish Template Modal */}
      {publishOpen ? (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/45 p-4"
          onClick={() => setPublishOpen(false)}
        >
          <form
            onSubmit={handlePublish}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[440px] rounded-[12px] border border-[var(--border)] bg-[var(--card)] p-6 shadow-xl"
          >
            <div className="mb-4 flex items-start justify-between">
              <div>
                <div className="text-[11px] font-bold tracking-[0.08em] text-[var(--primary)] uppercase">
                  SHARE TEMPLATE · DEMO
                </div>
                <h3 className="font-display text-[19px] font-bold text-[var(--foreground)]">
                  Publish to marketplace
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPublishOpen(false)}
                className="grid h-8 w-8 place-items-center rounded-md text-[var(--muted-foreground)] hover:bg-[var(--surface-hover)]"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="mb-1 block text-[12.5px] font-semibold text-[var(--foreground)]">
                  Template title
                </label>
                <input
                  required
                  autoFocus
                  value={pubTitle}
                  onChange={(e) => setPubTitle(e.target.value)}
                  placeholder="e.g. Exam Cram 14-Day Sprint"
                  className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--background)] px-3 text-[13.5px] text-[var(--foreground)]"
                />
              </div>

              <div>
                <label className="mb-1 block text-[12.5px] font-semibold text-[var(--foreground)]">
                  Category
                </label>
                <select
                  value={pubCategory}
                  onChange={(e) => setPubCategory(e.target.value as Niche)}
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
                  Description
                </label>
                <textarea
                  rows={3}
                  value={pubDesc}
                  onChange={(e) => setPubDesc(e.target.value)}
                  placeholder="Describe the structure, routines, and milestones..."
                  className="w-full rounded-[8px] border border-[var(--input)] bg-[var(--background)] p-3 text-[13.5px] text-[var(--foreground)]"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setPublishOpen(false)}
                className="h-9 rounded-[8px] border border-[var(--border)] px-3.5 text-[13px] font-semibold text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 rounded-[8px] bg-[var(--primary)] px-4 text-[13px] font-semibold text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)]"
              >
                Publish (Demo)
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  )
}

/* ==========================================================================
   3. FOCUS SPACE PAGE
   ========================================================================== */
export function FocusPage() {
  const {
    study,
    tasks,
    notificationPrefs,
    updateNotificationPrefs,
    logFocusSession,
    showNotice,
  } = useDaywell()

  const [durationMins, setDurationMins] = React.useState(25)
  const [secondsLeft, setSecondsLeft] = React.useState(25 * 60)
  const [running, setRunning] = React.useState(false)
  const [strictGuard, setStrictGuard] = React.useState(true)
  const [intention, setIntention] = React.useState(
    tasks.find((t) => !t.done)?.title || "Deep work sprint"
  )
  const [linkedCourseId, setLinkedCourseId] = React.useState(
    study.courses[0]?.id ?? ""
  )

  React.useEffect(() => {
    if (!running) return
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false)
          logFocusSession(
            durationMins,
            intention.trim() || "Focus session",
            linkedCourseId || undefined
          )
          return durationMins * 60
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [running, durationMins, intention, linkedCourseId, logFocusSession])

  const selectPreset = (mins: number) => {
    setRunning(false)
    setDurationMins(mins)
    setSecondsLeft(mins * 60)
  }

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0")
  const ss = String(secondsLeft % 60).padStart(2, "0")
  const elapsedMinutes = Math.max(
    1,
    Math.round((durationMins * 60 - secondsLeft) / 60) || durationMins
  )

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="DEEP WORK"
        title="Focus space"
        subtitle="Protect a distraction-free block and log completed sessions directly into your study and insights metrics."
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.25fr_1fr]">
        {/* Timer Card */}
        <section className="flex flex-col items-center rounded-[12px] border border-[var(--border)] bg-[var(--card)] p-8 text-center">
          <div className="text-[11px] font-bold tracking-[0.09em] text-[var(--primary)] uppercase">
            {running ? "SESSION IN PROGRESS" : "READY TO FOCUS"}
          </div>

          <div className="mt-4 flex gap-2">
            {[15, 25, 50].map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => selectPreset(mins)}
                className={cn(
                  "rounded-[8px] border px-3 py-1 text-[12.5px] font-semibold tabular-nums transition-colors",
                  durationMins === mins
                    ? "border-[var(--primary)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                    : "border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                )}
              >
                {mins} min
              </button>
            ))}
          </div>

          <div className="my-7 flex h-[200px] w-[200px] flex-col items-center justify-center rounded-full border-4 border-[var(--primary)]/25 bg-[var(--surface-subtle)]">
            <span className="font-mono text-[44px] font-bold tracking-tight text-[var(--foreground)] tabular-nums">
              {mm}:{ss}
            </span>
            <span className="mt-1 text-[11px] font-semibold tracking-[0.08em] text-[var(--muted-foreground)] uppercase">
              {durationMins} min block
            </span>
          </div>

          <div className="w-full max-w-[380px] space-y-2.5 text-left">
            <div>
              <label className="mb-1 block text-[12px] font-semibold text-[var(--muted-foreground)]">
                Session intention
              </label>
              <input
                value={intention}
                onChange={(e) => setIntention(e.target.value)}
                placeholder="What are you completing right now?"
                className="h-9 w-full rounded-[8px] border border-[var(--input)] bg-[var(--background)] px-3 text-[13px] text-[var(--foreground)]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-semibold text-[var(--muted-foreground)]">
                Link to Study Course (optional)
              </label>
              <select
                value={linkedCourseId}
                onChange={(e) => setLinkedCourseId(e.target.value)}
                className="h-9 w-full rounded-[8px] border border-[var(--input)] bg-[var(--background)] px-2.5 text-[13px] text-[var(--foreground)]"
              >
                <option value="">General focus (unlinked)</option>
                {study.courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} · {c.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="inline-flex h-10 items-center gap-2 rounded-[9px] bg-[var(--primary)] px-5 text-[13.5px] font-semibold text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)]"
            >
              {running ? <Pause size={15} /> : <Play size={15} />}
              {running ? "Pause timer" : "Start focus"}
            </button>

            <button
              type="button"
              onClick={() => {
                setRunning(false)
                setSecondsLeft(durationMins * 60)
                showNotice("Focus timer reset.")
              }}
              className="inline-flex h-10 items-center gap-1.5 rounded-[9px] border border-[var(--border)] bg-[var(--surface-subtle)] px-4 text-[13px] font-semibold text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
            >
              <RotateCcw size={14} /> Reset
            </button>

            <button
              type="button"
              onClick={() => {
                setRunning(false)
                logFocusSession(
                  elapsedMinutes,
                  intention.trim() || "Focus session",
                  linkedCourseId || undefined
                )
                setSecondsLeft(durationMins * 60)
              }}
              className="inline-flex h-10 items-center gap-1.5 rounded-[9px] border border-[var(--primary)]/35 bg-[var(--accent)] px-4 text-[13px] font-semibold text-[var(--accent-foreground)] hover:opacity-90"
            >
              <CheckCircle2 size={14} /> Complete & log
            </button>
          </div>
        </section>

        {/* Settings Card */}
        <section className="space-y-4 rounded-[12px] border border-[var(--border)] bg-[var(--card)] p-6">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
            <div>
              <div className="text-[11px] font-bold tracking-[0.08em] text-[var(--primary)] uppercase">
                ENVIRONMENT
              </div>
              <h3 className="font-display text-[17px] font-bold text-[var(--foreground)]">
                Focus preferences
              </h3>
            </div>
            <ShieldCheck size={18} className="text-[var(--primary)]" />
          </div>

          <div className="flex items-center justify-between gap-3 py-2">
            <div>
              <div className="text-[13.5px] font-semibold text-[var(--foreground)]">
                Silence non-essential notifications
              </div>
              <div className="text-[12px] text-[var(--muted-foreground)]">
                Play chime only when timer completes
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                updateNotificationPrefs({ focusChime: !notificationPrefs.focusChime })
              }
              className={cn(
                "h-6 w-11 rounded-full p-0.5 transition-colors",
                notificationPrefs.focusChime ? "bg-[var(--primary)]" : "bg-[var(--muted)]"
              )}
              aria-label="Toggle silence notifications"
            >
              <span
                className={cn(
                  "block h-5 w-5 rounded-full bg-white shadow-sm transition-transform",
                  notificationPrefs.focusChime && "translate-x-5"
                )}
              />
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3">
            <div>
              <div className="text-[13.5px] font-semibold text-[var(--foreground)]">
                Strict focus guard
              </div>
              <div className="text-[12px] text-[var(--muted-foreground)]">
                Lock distraction prompts during active sessions (mobile app lock syncs later)
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                const next = !strictGuard
                setStrictGuard(next)
                showNotice(
                  next
                    ? "Strict focus guard enabled for active sessions."
                    : "Strict focus guard paused."
                )
              }}
              className={cn(
                "h-6 w-11 shrink-0 rounded-full p-0.5 transition-colors",
                strictGuard ? "bg-[var(--primary)]" : "bg-[var(--muted)]"
              )}
              aria-label="Toggle strict focus guard"
            >
              <span
                className={cn(
                  "block h-5 w-5 rounded-full bg-white shadow-sm transition-transform",
                  strictGuard && "translate-x-5"
                )}
              />
            </button>
          </div>

          <div className="rounded-[9px] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-4">
            <div className="flex items-start gap-2.5">
              <Brain size={17} className="mt-0.5 shrink-0 text-[var(--primary)]" />
              <p className="text-[13px] leading-relaxed text-[var(--muted-foreground)]">
                Tip: Link your timer to a Study Course above so every completed focus
                block automatically increments your logged study hours and goal progress.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

/* ==========================================================================
   4. INSIGHTS & ANALYTICS PAGE
   ========================================================================== */
export function InsightsPage() {
  const { tasks, habits, goals, study, focusMinutesLogged, setActivePage, showNotice } =
    useDaywell()

  const completedTasks = tasks.filter((t) => t.done).length
  const totalFocusHours = (
    (focusMinutesLogged +
      study.sessions.reduce((sum, s) => sum + s.durationMinutes, 0)) /
    60
  ).toFixed(1)

  const totalHabitSlots = habits.length * 7
  const habitChecks = habits.reduce(
    (sum, h) => sum + h.weekHistory.filter(Boolean).length,
    0
  )
  const habitConsistency = totalHabitSlots
    ? Math.round((habitChecks / totalHabitSlots) * 100)
    : 0

  const bestStreak = habits.reduce((max, h) => Math.max(max, h.streak), 0)

  const nicheBreakdown = NICHES.map((niche) => {
    const nicheTasks = tasks.filter((t) => t.category === niche)
    const nicheGoals = goals.filter((g) => g.category === niche)
    const doneTasks = nicheTasks.filter((t) => t.done).length
    const baseScore =
      nicheTasks.length > 0
        ? Math.round((doneTasks / nicheTasks.length) * 60) + nicheGoals.length * 15
        : nicheGoals.length * 25
    return {
      niche,
      score: Math.min(100, Math.max(18, baseScore)),
      tasksCount: nicheTasks.length,
      goalsCount: nicheGoals.length,
    }
  })

  const weeklyBars = [
    { day: "Mon", value: 62 },
    { day: "Tue", value: 78 },
    { day: "Wed", value: 68 },
    { day: "Thu", value: 88 },
    { day: "Fri", value: Math.min(100, Math.max(45, habitConsistency)) },
    { day: "Sat", value: 48 },
    { day: "Sun", value: 36 },
  ]

  const exportSummary = () => {
    const summaryText = [
      `Daywell Progress Summary (${new Date().toLocaleDateString()})`,
      `----------------------------------------`,
      `Completed tasks: ${completedTasks}/${tasks.length}`,
      `Total focus & study hours: ${totalFocusHours}h`,
      `7-day habit consistency: ${habitConsistency}% (best streak: ${bestStreak}d)`,
      `Active goals: ${goals.length}`,
      `Study courses: ${study.courses.length} | Exams tracked: ${study.exams.length}`,
    ].join("\n")

    try {
      const blob = new Blob([summaryText], { type: "text/plain;charset=utf-8" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = "daywell-insights-summary.txt"
      a.click()
      URL.revokeObjectURL(url)
      showNotice("Exported local insights summary (daywell-insights-summary.txt).")
    } catch {
      showNotice("Local summary generated in browser.")
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="ANALYTICS & ACHIEVEMENTS"
        title="Your insights"
        subtitle="Live execution metrics calculated from your tasks, study sessions, habits, and goals."
        action={
          <button
            type="button"
            onClick={exportSummary}
            className="inline-flex h-9 items-center gap-1.5 rounded-[9px] border border-[var(--border)] bg-[var(--card)] px-3.5 text-[13px] font-semibold text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
          >
            <Download size={14} /> Export summary
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <button
          type="button"
          onClick={() => setActivePage("My day")}
          className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-4 text-left transition-colors hover:border-[var(--primary)] hover:bg-[var(--surface-subtle)]"
        >
          <div className="flex items-center justify-between text-[12.5px] font-semibold text-[var(--muted-foreground)]">
            <span>Tasks completed</span>
            <CheckCheck size={16} className="text-[var(--primary)]" />
          </div>
          <div className="font-display mt-2 text-[26px] font-bold text-[var(--foreground)] tabular-nums">
            {completedTasks} / {tasks.length}
          </div>
          <div className="mt-1 text-[12px] text-[var(--muted-foreground)]">
            Open Daily planner →
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActivePage("Study")}
          className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-4 text-left transition-colors hover:border-[var(--primary)] hover:bg-[var(--surface-subtle)]"
        >
          <div className="flex items-center justify-between text-[12.5px] font-semibold text-[var(--muted-foreground)]">
            <span>Study & focus hours</span>
            <Clock3 size={16} className="text-blue-600 dark:text-blue-400" />
          </div>
          <div className="font-display mt-2 text-[26px] font-bold text-[var(--foreground)] tabular-nums">
            {totalFocusHours}h
          </div>
          <div className="mt-1 text-[12px] text-[var(--muted-foreground)]">
            Open Study Workspace →
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActivePage("Habits")}
          className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-4 text-left transition-colors hover:border-[var(--primary)] hover:bg-[var(--surface-subtle)]"
        >
          <div className="flex items-center justify-between text-[12.5px] font-semibold text-[var(--muted-foreground)]">
            <span>Habit consistency</span>
            <Flame size={16} className="text-amber-600 dark:text-amber-400" />
          </div>
          <div className="font-display mt-2 text-[26px] font-bold text-[var(--foreground)] tabular-nums">
            {habitConsistency}%
          </div>
          <div className="mt-1 text-[12px] text-[var(--primary)]">
            Best streak: {bestStreak} days →
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActivePage("Goals")}
          className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-4 text-left transition-colors hover:border-[var(--primary)] hover:bg-[var(--surface-subtle)]"
        >
          <div className="flex items-center justify-between text-[12.5px] font-semibold text-[var(--muted-foreground)]">
            <span>Active goals</span>
            <Target size={16} className="text-[var(--primary)]" />
          </div>
          <div className="font-display mt-2 text-[26px] font-bold text-[var(--foreground)] tabular-nums">
            {goals.length}
          </div>
          <div className="mt-1 text-[12px] text-[var(--muted-foreground)]">
            Open Goals & roadmaps →
          </div>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.25fr_1fr]">
        {/* Weekly Activity Chart */}
        <section className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-5">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <div className="text-[11px] font-bold tracking-[0.08em] text-[var(--primary)] uppercase">
                EXECUTION CADENCE
              </div>
              <h3 className="font-display text-[17px] font-bold text-[var(--foreground)]">
                Weekly focus & habit activity
              </h3>
            </div>
            <span className="text-[12px] font-medium text-[var(--muted-foreground)]">
              Current week
            </span>
          </div>

          <div className="grid h-[210px] grid-cols-7 items-end gap-3 pt-4">
            {weeklyBars.map((bar, idx) => (
              <div key={bar.day} className="flex h-full flex-col items-center justify-end gap-2">
                <div className="relative flex h-full w-full max-w-[38px] items-end rounded-md bg-[var(--surface-subtle)] p-1">
                  <div
                    className={cn(
                      "w-full rounded-sm transition-all",
                      idx === 4 ? "bg-[var(--primary)]" : "bg-[var(--primary)]/55"
                    )}
                    style={{ height: `${bar.value}%` }}
                  />
                </div>
                <span className="font-mono text-[11.5px] font-semibold text-[var(--muted-foreground)]">
                  {bar.day}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Life Areas Breakdown */}
        <section className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-5">
          <div className="mb-4">
            <div className="text-[11px] font-bold tracking-[0.08em] text-[var(--primary)] uppercase">
              BALANCE BY LIFE AREA
            </div>
            <h3 className="font-display text-[17px] font-bold text-[var(--foreground)]">
              Where your momentum goes
            </h3>
          </div>

          <div className="space-y-3.5">
            {nicheBreakdown.map((item) => (
              <div key={item.niche}>
                <div className="mb-1 flex items-center justify-between text-[13px]">
                  <span className="font-semibold text-[var(--foreground)]">
                    {item.niche}
                  </span>
                  <span className="font-mono text-[12px] text-[var(--muted-foreground)] tabular-nums">
                    {item.tasksCount} tasks · {item.goalsCount} goals
                  </span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${item.score}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}

/* ==========================================================================
   5. SETTINGS PAGE (Profile, Light/Dark Mode, Notifications, Logout, Delete)
   ========================================================================== */
export function SettingsPage() {
  const {
    user,
    notificationPrefs,
    updateUserProfile,
    updateNotificationPrefs,
    logout,
    resetDemoData,
    deleteAccountDemo,
  } = useDaywell()
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  const [name, setName] = React.useState(user.name)
  const [email, setEmail] = React.useState(user.email)
  const [role, setRole] = React.useState(user.role)
  const [bio, setBio] = React.useState(user.bio)

  const [deleteConfirmOpen, setDeleteConfirmOpen] = React.useState(false)
  const [deleteConfirmText, setDeleteConfirmText] = React.useState("")

  React.useEffect(() => {
    setMounted(true)
  }, [])

  React.useEffect(() => {
    setName(user.name)
    setEmail(user.email)
    setRole(user.role)
    setBio(user.bio)
  }, [user])

  const saveProfile = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !email.trim()) return
    updateUserProfile({
      name: name.trim(),
      email: email.trim(),
      role: role.trim(),
      bio: bio.trim(),
    })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="PREFERENCES & ACCOUNT"
        title="Settings"
        subtitle="Manage your profile, workspace appearance, notifications, and demo account controls."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_1fr]">
        {/* Left Column: Profile + Notifications */}
        <div className="space-y-6">
          {/* Profile Settings */}
          <form
            onSubmit={saveProfile}
            className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-6"
          >
            <div className="mb-4 border-b border-[var(--border-subtle)] pb-3">
              <div className="text-[11px] font-bold tracking-[0.08em] text-[var(--primary)] uppercase">
                PROFILE SETTINGS
              </div>
              <h2 className="font-display text-[18px] font-bold text-[var(--foreground)]">
                Personal details
              </h2>
            </div>

            <div className="space-y-3.5">
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[12.5px] font-semibold text-[var(--foreground)]">
                    Full name
                  </label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--background)] px-3 text-[13.5px] text-[var(--foreground)]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12.5px] font-semibold text-[var(--foreground)]">
                    Email address
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--background)] px-3 text-[13.5px] text-[var(--foreground)]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[12.5px] font-semibold text-[var(--foreground)]">
                  Focus role
                </label>
                <input
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="e.g. Computer Science Student & Trader"
                  className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--background)] px-3 text-[13.5px] text-[var(--foreground)]"
                />
              </div>

              <div>
                <label className="mb-1 block text-[12.5px] font-semibold text-[var(--foreground)]">
                  Bio / Personal note
                </label>
                <textarea
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full rounded-[8px] border border-[var(--input)] bg-[var(--background)] p-3 text-[13.5px] text-[var(--foreground)]"
                />
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3">
              <span className="text-[12px] text-[var(--muted-foreground)]">
                Saved locally in this browser (demo mode).
              </span>
              <button
                type="submit"
                className="h-9 rounded-[8px] bg-[var(--primary)] px-4 text-[13px] font-semibold text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)]"
              >
                Save profile
              </button>
            </div>
          </form>

          {/* Notification Preferences */}
          <section className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-6">
            <div className="mb-4 border-b border-[var(--border-subtle)] pb-3">
              <div className="text-[11px] font-bold tracking-[0.08em] text-[var(--primary)] uppercase">
                NOTIFICATIONS
              </div>
              <h2 className="font-display text-[18px] font-bold text-[var(--foreground)]">
                Notification preferences
              </h2>
            </div>

            <div className="divide-y divide-[var(--border-subtle)]">
              {(
                [
                  {
                    key: "dailyBriefing",
                    label: "Morning daily briefing",
                    desc: "Highlight today's top priorities and timetable blocks.",
                  },
                  {
                    key: "taskReminders",
                    label: "Task & assignment deadlines",
                    desc: "Remind you ahead of scheduled tasks and due dates.",
                  },
                  {
                    key: "habitNudges",
                    label: "Habit streak check-ins",
                    desc: "Evening reminder to protect active daily streaks.",
                  },
                  {
                    key: "examAlerts",
                    label: "Upcoming exam alerts",
                    desc: "Countdown reminders from your Study Workspace exam calendar.",
                  },
                ] as const
              ).map((item) => {
                const enabled = notificationPrefs[item.key]
                return (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-4 py-3.5 first:pt-1 last:pb-1"
                  >
                    <div>
                      <div className="text-[13.5px] font-semibold text-[var(--foreground)]">
                        {item.label}
                      </div>
                      <div className="text-[12px] text-[var(--muted-foreground)]">
                        {item.desc}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateNotificationPrefs({ [item.key]: !enabled })
                      }
                      className={cn(
                        "h-6 w-11 shrink-0 rounded-full p-0.5 transition-colors",
                        enabled ? "bg-[var(--primary)]" : "bg-[var(--muted)]"
                      )}
                      aria-label={`Toggle ${item.label}`}
                    >
                      <span
                        className={cn(
                          "block h-5 w-5 rounded-full bg-white shadow-sm transition-transform",
                          enabled && "translate-x-5"
                        )}
                      />
                    </button>
                  </div>
                )
              })}
            </div>
          </section>
        </div>

        {/* Right Column: Appearance + Account Management */}
        <div className="space-y-6">
          {/* Appearance (Full-app Light / Dark Mode) */}
          <section className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-6">
            <div className="mb-4 border-b border-[var(--border-subtle)] pb-3">
              <div className="text-[11px] font-bold tracking-[0.08em] text-[var(--primary)] uppercase">
                APPEARANCE
              </div>
              <h2 className="font-display text-[18px] font-bold text-[var(--foreground)]">
                Theme & surface contrast
              </h2>
            </div>

            <p className="mb-4 text-[13px] text-[var(--muted-foreground)]">
              Applies immediately across the entire workspace and persists between visits.
            </p>

            <div className="grid grid-cols-3 gap-2.5">
              {(
                [
                  { id: "light", label: "Light", icon: Sun },
                  { id: "dark", label: "Dark", icon: Moon },
                  { id: "system", label: "System", icon: Monitor },
                ] as const
              ).map((opt) => {
                const Icon = opt.icon
                const active = mounted && theme === opt.id
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTheme(opt.id)}
                    className={cn(
                      "flex flex-col items-center gap-2 rounded-[9px] border p-3.5 text-[13px] font-semibold transition-colors",
                      active
                        ? "border-[var(--primary)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                        : "border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
                    )}
                  >
                    <Icon size={18} />
                    <span>{opt.label}</span>
                  </button>
                )
              })}
            </div>
          </section>

          {/* Account Management */}
          <section className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-6">
            <div className="mb-4 border-b border-[var(--border-subtle)] pb-3">
              <div className="text-[11px] font-bold tracking-[0.08em] text-[var(--primary)] uppercase">
                ACCOUNT MANAGEMENT
              </div>
              <h2 className="font-display text-[18px] font-bold text-[var(--foreground)]">
                Session & demo data
              </h2>
            </div>

            <div className="rounded-[9px] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-4">
              <div className="text-[13px] font-bold text-[var(--foreground)]">
                {user.name}
              </div>
              <div className="text-[12.5px] text-[var(--muted-foreground)]">
                {user.email} · {user.plan}
              </div>
              <div className="mt-2 text-[12px] text-[var(--muted-foreground)]">
                Demo authentication is active for this frontend milestone. No real password
                or cloud account is stored on a remote server.
              </div>
            </div>

            <div className="mt-4 space-y-2.5">
              <button
                type="button"
                onClick={resetDemoData}
                className="flex h-10 w-full items-center justify-between rounded-[8px] border border-[var(--border)] bg-[var(--card)] px-4 text-[13px] font-semibold text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
              >
                <span>Restore default sample workspace data</span>
                <RotateCcw size={15} className="text-[var(--muted-foreground)]" />
              </button>

              <button
                type="button"
                onClick={logout}
                className="flex h-10 w-full items-center justify-between rounded-[8px] border border-[var(--border)] bg-[var(--surface-subtle)] px-4 text-[13.5px] font-semibold text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
              >
                <span>Log out and return to login screen</span>
                <LogOut size={15} />
              </button>

              <button
                type="button"
                onClick={() => {
                  setDeleteConfirmText("")
                  setDeleteConfirmOpen(true)
                }}
                className="flex h-10 w-full items-center justify-between rounded-[8px] border border-rose-500/35 bg-rose-500/10 px-4 text-[13.5px] font-semibold text-rose-700 hover:bg-rose-500/15 dark:text-rose-300"
              >
                <span>Delete account</span>
                <Trash2 size={15} />
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Permanent Account Deletion Confirmation Modal (Demo-only notice) */}
      {deleteConfirmOpen ? (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4"
          onClick={() => setDeleteConfirmOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[460px] rounded-[12px] border border-[var(--border)] bg-[var(--card)] p-6 shadow-xl"
          >
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[9px] bg-rose-500/15 text-rose-600 dark:text-rose-400">
                <AlertTriangle size={20} />
              </span>
              <div>
                <div className="text-[11px] font-bold tracking-[0.08em] text-rose-600 uppercase dark:text-rose-400">
                  PERMANENT ACTION · DEMO BOUNDARY
                </div>
                <h3 className="font-display mt-0.5 text-[19px] font-bold text-[var(--foreground)]">
                  Confirm account deletion
                </h3>
              </div>
            </div>

            <p className="mt-3 text-[13.5px] leading-relaxed text-[var(--muted-foreground)]">
              Deleting an account is permanent and erases all courses, materials, tasks,
              roadmaps, and journal entries. Because no backend database is connected yet,
              confirming below performs a <strong>demo-only deletion</strong> by clearing
              your local browser workspace and returning you to the login screen.
            </p>

            <div className="mt-4">
              <label className="mb-1.5 block text-[12.5px] font-semibold text-[var(--foreground)]">
                Type <span className="font-mono text-rose-600 dark:text-rose-400">DELETE</span> to confirm
              </label>
              <input
                autoFocus
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                placeholder="DELETE"
                className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--background)] px-3 font-mono text-[13.5px] text-[var(--foreground)]"
              />
            </div>

            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteConfirmOpen(false)}
                className="h-9 rounded-[8px] border border-[var(--border)] px-3.5 text-[13px] font-semibold text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteConfirmText.trim().toUpperCase() !== "DELETE"}
                onClick={() => {
                  setDeleteConfirmOpen(false)
                  deleteAccountDemo()
                }}
                className="h-9 rounded-[8px] bg-rose-600 px-4 text-[13px] font-semibold text-white transition-opacity hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-45"
              >
                Confirm demo deletion
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
