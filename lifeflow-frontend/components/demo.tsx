"use client"

import * as React from "react"
import {
  ArrowRight,
  Bell,
  BookOpen,
  CheckCheck,
  CheckCircle2,
  Compass,
  FileText,
  Info,
  Search,
  ShieldCheck,
  Target,
  X,
  Zap,
} from "lucide-react"
import { APP_SHELL_MOBILE_MENU_STORAGE_KEY, AppShell } from "@/components/App"
import { LoginPage } from "@/components/auth/LoginPage"
import { SignupPage } from "@/components/auth/SignupPage"
import {
  ForgotPasswordScreen,
  OnboardingScreen,
} from "@/components/auth/auth-screens"
import {
  FocusPage,
  InsightsPage,
  SettingsPage,
  SharedGoalsPage,
  TemplatesPage,
} from "@/components/pages/community-and-tools"
import {
  GoalsPage,
  HabitsPage,
  JournalPage,
  MyDayPage,
  OverviewPage,
} from "@/components/pages/dashboard-pages"
import { StudyWorkspacePage } from "@/components/pages/study-workspace"
import type { AppPage } from "@/lib/daywell-data"
import { DaywellProvider, useDaywell } from "@/lib/daywell-store"
import { cn, getInitials } from "@/lib/utils"

const ALL_PAGES: { page: AppPage; subtitle: string }[] = [
  { page: "Overview", subtitle: "Workspace summary, tasks, habits & goals" },
  { page: "My day", subtitle: "Full daily planner with filters & priorities" },
  { page: "Study", subtitle: "Courses, subjects, PDF demo AI summary, timetable & exams" },
  { page: "Goals", subtitle: "Long-term goals and interactive roadmaps" },
  { page: "Habits", subtitle: "Daily habit check-ins and streak history" },
  { page: "Journal", subtitle: "Study reflections, trade reviews & notes" },
  { page: "Shared goals", subtitle: "Accountability groups and check-ins" },
  { page: "Templates", subtitle: "Template marketplace including Study template" },
  { page: "Focus", subtitle: "Live deep-work timer & session logging" },
  { page: "Insights", subtitle: "Weekly analytics & consistency breakdown" },
  { page: "Settings", subtitle: "Profile, Light/Dark mode, Logout & Delete account" },
]

function DaywellRoot() {
  const {
    authView,
    activePage,
    setActivePage,
    user,
    selectedNiches,
    tasks,
    goals,
    study,
    notifications,
    markAllNotificationsRead,
    logout,
    canGoBack,
    backLabel,
    goBack,
    notice,
    clearNotice,
    showNotice,
  } = useDaywell()

  const [searchQuery, setSearchQuery] = React.useState("")
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false)
  const [mobileMenuHydrated, setMobileMenuHydrated] = React.useState(false)
  const [notifOpen, setNotifOpen] = React.useState(false)
  const [helpOpen, setHelpOpen] = React.useState(false)
  const [plansOpen, setPlansOpen] = React.useState(false)
  const [cmdOpen, setCmdOpen] = React.useState(false)
  const [cmdSearch, setCmdSearch] = React.useState("")

  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem(APP_SHELL_MOBILE_MENU_STORAGE_KEY)
      if (saved === "true" || saved === "false") {
        setMobileMenuOpen(saved === "true")
      }
    } catch {
      // Ignore storage access errors
    } finally {
      setMobileMenuHydrated(true)
    }
  }, [])

  React.useEffect(() => {
    if (!mobileMenuHydrated) return
    try {
      window.localStorage.setItem(APP_SHELL_MOBILE_MENU_STORAGE_KEY, String(mobileMenuOpen))
    } catch {
      // Ignore storage quota errors
    }
  }, [mobileMenuOpen, mobileMenuHydrated])

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setCmdOpen((prev) => !prev)
      } else if (e.key === "Escape") {
        setCmdOpen(false)
        setNotifOpen(false)
        setHelpOpen(false)
        setPlansOpen(false)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  const unreadCount = notifications.filter((n) => !n.read).length

  const toastNode = notice ? (
    <div className="fixed right-5 bottom-5 z-50 flex max-w-[420px] items-center gap-2.5 rounded-[10px] border border-[var(--border)] bg-[var(--foreground)] px-4 py-3 text-[13px] font-medium text-[var(--background)] shadow-lg">
      <CheckCircle2 size={16} className="shrink-0 text-[var(--primary)]" />
      <span className="flex-1">{notice}</span>
      <button
        type="button"
        onClick={clearNotice}
        aria-label="Dismiss notification"
        className="grid h-6 w-6 place-items-center rounded opacity-75 hover:opacity-100"
      >
        <X size={14} />
      </button>
    </div>
  ) : null

  if (authView === "landing" || authView === "login") {
    return (
      <>
        <LoginPage />
        {toastNode}
      </>
    )
  }

  if (authView === "signup") {
    return (
      <>
        <SignupPage />
        {toastNode}
      </>
    )
  }

  if (authView === "forgot-password") {
    return (
      <>
        <ForgotPasswordScreen />
        {toastNode}
      </>
    )
  }

  if (authView === "onboarding") {
    return (
      <>
        <OnboardingScreen />
        {toastNode}
      </>
    )
  }

  const cmdQ = cmdSearch.trim().toLowerCase()
  const matchingPages = ALL_PAGES.filter(
    (p) =>
      !cmdQ ||
      p.page.toLowerCase().includes(cmdQ) ||
      p.subtitle.toLowerCase().includes(cmdQ)
  )
  const matchingTasks = cmdQ
    ? tasks.filter((t) => t.title.toLowerCase().includes(cmdQ)).slice(0, 4)
    : []
  const matchingCourses = cmdQ
    ? study.courses
        .filter(
          (c) =>
            c.code.toLowerCase().includes(cmdQ) ||
            c.title.toLowerCase().includes(cmdQ)
        )
        .slice(0, 4)
    : []
  const matchingGoals = cmdQ
    ? goals.filter((g) => g.title.toLowerCase().includes(cmdQ)).slice(0, 3)
    : []

  return (
    <AppShell
      activePage={activePage}
      pageTitle={activePage === "Study" ? "Study Workspace" : activePage}
      onSelectPage={(nextPage) => setActivePage(nextPage as AppPage)}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      mobileMenuOpen={mobileMenuOpen}
      onMobileMenuOpenChange={setMobileMenuOpen}
      workspaceName="My Workspace"
      workspaceSubtitle={
        selectedNiches.length
          ? `${selectedNiches.slice(0, 3).join(" · ")}`
          : "Multi-niche planner"
      }
      userInitials={getInitials(user.name)}
      userName={user.name}
      userPlanLabel={user.plan}
      unreadCount={unreadCount}
      onExplorePremium={() => setPlansOpen(true)}
      onSettingsClick={() => setActivePage("Settings")}
      onLogoutClick={logout}
      onHelpClick={() => setHelpOpen(true)}
      onNotificationClick={() => setNotifOpen(true)}
      canGoBack={canGoBack}
      backLabel={backLabel}
      onBackClick={goBack}
      onOpenCommandSearch={() => {
        setCmdSearch("")
        setCmdOpen(true)
      }}
      overlays={
        <>
          {toastNode}

          {/* Notifications Modal */}
          {notifOpen ? (
            <div
              className="fixed inset-0 z-50 grid place-items-center bg-black/45 p-4"
              onClick={() => setNotifOpen(false)}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-[460px] rounded-[12px] border border-[var(--border)] bg-[var(--card)] p-5 shadow-xl"
              >
                <div className="mb-4 flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                  <div className="flex items-center gap-2">
                    <Bell size={17} className="text-[var(--primary)]" />
                    <h3 className="font-display text-[17px] font-bold text-[var(--foreground)]">
                      Notifications
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12px] font-semibold text-[var(--primary)] hover:bg-[var(--surface-hover)]"
                    >
                      <CheckCheck size={13} /> Mark all read
                    </button>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="grid h-7 w-7 place-items-center rounded-md text-[var(--muted-foreground)] hover:bg-[var(--surface-hover)]"
                    >
                      <X size={15} />
                    </button>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        if (n.targetPage) setActivePage(n.targetPage)
                        setNotifOpen(false)
                      }}
                      className={cn(
                        "flex w-full items-start justify-between gap-3 rounded-[9px] border p-3.5 text-left transition-colors hover:bg-[var(--surface-hover)]",
                        n.read
                          ? "border-[var(--border-subtle)] bg-[var(--surface-subtle)]"
                          : "border-[var(--primary)]/35 bg-[var(--accent)]/40"
                      )}
                    >
                      <div>
                        <div className="text-[13.5px] font-semibold text-[var(--foreground)]">
                          {n.title}
                        </div>
                        <div className="mt-0.5 text-[12.5px] text-[var(--muted-foreground)]">
                          {n.detail}
                        </div>
                        <div className="mt-1 text-[11px] font-medium text-[var(--subtle-foreground)]">
                          {n.time}
                        </div>
                      </div>
                      <ArrowRight
                        size={14}
                        className="mt-1 shrink-0 text-[var(--muted-foreground)]"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          {/* Help & Demo Scope Modal */}
          {helpOpen ? (
            <div
              className="fixed inset-0 z-50 grid place-items-center bg-black/45 p-4"
              onClick={() => setHelpOpen(false)}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-[500px] rounded-[12px] border border-[var(--border)] bg-[var(--card)] p-6 shadow-xl"
              >
                <div className="mb-4 flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="grid h-9 w-9 place-items-center rounded-[9px] bg-[var(--accent)] text-[var(--accent-foreground)]">
                      <Info size={18} />
                    </span>
                    <div>
                      <div className="text-[11px] font-bold tracking-[0.08em] text-[var(--primary)] uppercase">
                        WORKSPACE GUIDE
                      </div>
                      <h3 className="font-display text-[19px] font-bold text-[var(--foreground)]">
                        Keyboard shortcuts & demo scope
                      </h3>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setHelpOpen(false)}
                    className="grid h-8 w-8 place-items-center rounded-md text-[var(--muted-foreground)] hover:bg-[var(--surface-hover)]"
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className="space-y-3 text-[13px] leading-relaxed text-[var(--muted-foreground)]">
                  <div className="rounded-[9px] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3.5">
                    <div className="font-bold text-[var(--foreground)]">
                      Live Interactive Frontend Workflows
                    </div>
                    <p className="mt-1">
                      All courses, subjects, PDF uploads, timetables, exams, daily tasks,
                      goals/roadmaps, habits, journal entries, focus sessions, and light/dark
                      theme preferences persist automatically in your browser.
                    </p>
                  </div>

                  <div className="rounded-[9px] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3.5">
                    <div className="flex items-center gap-1.5 font-bold text-[var(--foreground)]">
                      <ShieldCheck size={15} className="text-[var(--primary)]" />
                      Demo Boundaries (No Backend Connected Yet)
                    </div>
                    <p className="mt-1">
                      Authentication, account deletion, cloud file storage, multi-user
                      shared group sync, and AI PDF summarization run in clearly labeled
                      demo mode until backend APIs are connected.
                    </p>
                  </div>

                  <div className="flex items-center justify-between rounded-[9px] border border-[var(--border)] px-3.5 py-2.5">
                    <span className="font-medium text-[var(--foreground)]">
                      Quick Command Search
                    </span>
                    <kbd className="rounded border border-[var(--border)] bg-[var(--surface-subtle)] px-2 py-0.5 font-mono text-[11.5px] font-semibold text-[var(--foreground)]">
                      ⌘K / Ctrl+K
                    </kbd>
                  </div>
                </div>

                <div className="mt-5 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setHelpOpen(false)}
                    className="h-9 rounded-[8px] bg-[var(--primary)] px-4 text-[13px] font-semibold text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)]"
                  >
                    Got it
                  </button>
                </div>
              </div>
            </div>
          ) : null}

          {/* Workspace Plans & Pro Preview Modal */}
          {plansOpen ? (
            <div
              className="fixed inset-0 z-50 grid place-items-center bg-black/45 p-4"
              onClick={() => setPlansOpen(false)}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-[520px] rounded-[12px] border border-[var(--border)] bg-[var(--card)] p-6 shadow-xl"
              >
                <div className="mb-4 flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="grid h-9 w-9 place-items-center rounded-[9px] bg-[var(--accent)] text-[var(--accent-foreground)]">
                      <Zap size={18} />
                    </span>
                    <div>
                      <div className="text-[11px] font-bold tracking-[0.08em] text-[var(--primary)] uppercase">
                        PRO PREVIEW ACTIVE
                      </div>
                      <h3 className="font-display text-[19px] font-bold text-[var(--foreground)]">
                        Workspace plans & modules
                      </h3>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPlansOpen(false)}
                    className="grid h-8 w-8 place-items-center rounded-md text-[var(--muted-foreground)] hover:bg-[var(--surface-hover)]"
                  >
                    <X size={16} />
                  </button>
                </div>

                <p className="text-[13.5px] leading-relaxed text-[var(--muted-foreground)]">
                  All Daywell Pro workflows are unlocked in this frontend preview so you can
                  test every feature without billing connected.
                </p>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-[9px] border border-[var(--border)] bg-[var(--surface-subtle)] p-4">
                    <div className="text-[12px] font-bold text-[var(--muted-foreground)] uppercase">
                      Starter
                    </div>
                    <div className="font-display mt-1 text-[20px] font-bold text-[var(--foreground)]">
                      Free
                    </div>
                    <ul className="mt-2.5 space-y-1.5 text-[12.5px] text-[var(--muted-foreground)]">
                      <li>· Daily planner & habits</li>
                      <li>· Focus timer & journal</li>
                      <li>· 2 active goal roadmaps</li>
                    </ul>
                  </div>
                  <div className="rounded-[9px] border border-[var(--primary)]/40 bg-[var(--accent)]/40 p-4">
                    <div className="text-[12px] font-bold text-[var(--primary)] uppercase">
                      Pro Preview · Active
                    </div>
                    <div className="font-display mt-1 text-[20px] font-bold text-[var(--foreground)]">
                      All unlocked
                    </div>
                    <ul className="mt-2.5 space-y-1.5 text-[12.5px] text-[var(--foreground)]">
                      <li>· Complete Study Workspace</li>
                      <li>· AI PDF Demo Summarizer</li>
                      <li>· Unlimited templates & goals</li>
                    </ul>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setPlansOpen(false)
                      setActivePage("Templates")
                    }}
                    className="h-9 rounded-[8px] border border-[var(--border)] px-3.5 text-[13px] font-semibold text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
                  >
                    Browse templates
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPlansOpen(false)
                      setActivePage("Study")
                    }}
                    className="inline-flex h-9 items-center gap-1.5 rounded-[8px] bg-[var(--primary)] px-4 text-[13px] font-semibold text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)]"
                  >
                    Open Study Workspace <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          ) : null}

          {/* Command Search Modal (Cmd+K) */}
          {cmdOpen ? (
            <div
              className="fixed inset-0 z-50 grid place-items-start justify-center bg-black/50 p-4 pt-20"
              onClick={() => setCmdOpen(false)}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-[540px] overflow-hidden rounded-[12px] border border-[var(--border)] bg-[var(--card)] shadow-2xl"
              >
                <div className="flex items-center gap-2.5 border-b border-[var(--border)] px-4 py-3">
                  <Search size={16} className="text-[var(--subtle-foreground)]" />
                  <input
                    autoFocus
                    value={cmdSearch}
                    onChange={(e) => setCmdSearch(e.target.value)}
                    placeholder="Jump to page, course, task, or goal..."
                    className="w-full border-0 bg-transparent text-[14px] text-[var(--foreground)] outline-none placeholder:text-[var(--subtle-foreground)]"
                  />
                  <button
                    type="button"
                    onClick={() => setCmdOpen(false)}
                    className="rounded border border-[var(--border)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--muted-foreground)]"
                  >
                    ESC
                  </button>
                </div>

                <div className="max-h-[380px] overflow-y-auto p-2.5 space-y-3">
                  {matchingCourses.length > 0 ? (
                    <div>
                      <div className="px-2.5 py-1 text-[11px] font-bold tracking-[0.07em] text-[var(--muted-foreground)] uppercase">
                        Study Courses
                      </div>
                      {matchingCourses.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            setActivePage("Study")
                            setCmdOpen(false)
                          }}
                          className="flex w-full items-center gap-2.5 rounded-[8px] px-3 py-2 text-left text-[13px] hover:bg-[var(--surface-hover)]"
                        >
                          <BookOpen size={14} className="text-[var(--primary)]" />
                          <span className="font-semibold text-[var(--foreground)]">
                            {c.code} · {c.title}
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : null}

                  {matchingTasks.length > 0 ? (
                    <div>
                      <div className="px-2.5 py-1 text-[11px] font-bold tracking-[0.07em] text-[var(--muted-foreground)] uppercase">
                        Tasks
                      </div>
                      {matchingTasks.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            setActivePage("My day")
                            setCmdOpen(false)
                          }}
                          className="flex w-full items-center gap-2.5 rounded-[8px] px-3 py-2 text-left text-[13px] hover:bg-[var(--surface-hover)]"
                        >
                          <FileText size={14} className="text-[var(--primary)]" />
                          <span className="truncate font-medium text-[var(--foreground)]">
                            {t.title}
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : null}

                  {matchingGoals.length > 0 ? (
                    <div>
                      <div className="px-2.5 py-1 text-[11px] font-bold tracking-[0.07em] text-[var(--muted-foreground)] uppercase">
                        Goals
                      </div>
                      {matchingGoals.map((g) => (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => {
                            setActivePage("Goals")
                            setCmdOpen(false)
                          }}
                          className="flex w-full items-center gap-2.5 rounded-[8px] px-3 py-2 text-left text-[13px] hover:bg-[var(--surface-hover)]"
                        >
                          <Target size={14} className="text-[var(--primary)]" />
                          <span className="truncate font-medium text-[var(--foreground)]">
                            {g.title}
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : null}

                  <div>
                    <div className="px-2.5 py-1 text-[11px] font-bold tracking-[0.07em] text-[var(--muted-foreground)] uppercase">
                      Navigate Pages
                    </div>
                    {matchingPages.map((p) => (
                      <button
                        key={p.page}
                        type="button"
                        onClick={() => {
                          setActivePage(p.page)
                          setCmdOpen(false)
                        }}
                        className="flex w-full items-center justify-between rounded-[8px] px-3 py-2 text-left hover:bg-[var(--surface-hover)]"
                      >
                        <div className="flex items-center gap-2.5">
                          <Compass size={14} className="text-[var(--primary)]" />
                          <div>
                            <div className="text-[13.5px] font-semibold text-[var(--foreground)]">
                              {p.page}
                            </div>
                            <div className="text-[11.5px] text-[var(--muted-foreground)]">
                              {p.subtitle}
                            </div>
                          </div>
                        </div>
                        <ArrowRight size={13} className="text-[var(--muted-foreground)]" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </>
      }
    >
      {activePage === "Overview" ? <OverviewPage searchQuery={searchQuery} /> : null}
      {activePage === "My day" ? <MyDayPage searchQuery={searchQuery} /> : null}
      {activePage === "Study" ? <StudyWorkspacePage searchQuery={searchQuery} /> : null}
      {activePage === "Goals" ? <GoalsPage searchQuery={searchQuery} /> : null}
      {activePage === "Habits" ? <HabitsPage searchQuery={searchQuery} /> : null}
      {activePage === "Journal" ? <JournalPage searchQuery={searchQuery} /> : null}
      {activePage === "Shared goals" ? <SharedGoalsPage searchQuery={searchQuery} /> : null}
      {activePage === "Templates" ? <TemplatesPage searchQuery={searchQuery} /> : null}
      {activePage === "Focus" ? <FocusPage /> : null}
      {activePage === "Insights" ? <InsightsPage /> : null}
      {activePage === "Settings" ? <SettingsPage /> : null}
    </AppShell>
  )
}

export function Demo() {
  return (
    <DaywellProvider>
      <DaywellRoot />
    </DaywellProvider>
  )
}
