"use client"

import * as React from "react"
import {
  buildDemoSummaryForMaterial,
  INITIAL_GOALS,
  INITIAL_HABITS,
  INITIAL_JOURNAL,
  INITIAL_NOTIFICATION_PREFS,
  INITIAL_NOTIFICATIONS,
  INITIAL_SHARED_GOALS,
  INITIAL_STUDY_DATA,
  INITIAL_TASKS,
  INITIAL_TEMPLATES,
  INITIAL_USER,
  type AppNotification,
  type AppPage,
  type AuthView,
  type GoalItem,
  type HabitItem,
  type JournalEntry,
  type Niche,
  type NotificationPrefs,
  type SharedGoalItem,
  type StudyCourse,
  type StudyExam,
  type StudyGoal,
  type StudyMaterial,
  type StudyPlanItem,
  type StudySessionLog,
  type StudySubject,
  type StudyWorkspaceData,
  type TaskItem,
  type TemplateItem,
  type TimetableEvent,
  type UserProfile,
} from "@/lib/daywell-data"

const STORAGE_KEY = "daywell-workspace-state-v2"

export type OnboardingDraft = {
  niches: Niche[]
  goalTitle: string
  goalCategory: Niche
  templateSlug: string
  roadmapSteps: string[]
}

export type DaywellState = {
  authView: AuthView
  activePage: AppPage
  user: UserProfile
  selectedNiches: Niche[]
  tasks: TaskItem[]
  goals: GoalItem[]
  habits: HabitItem[]
  journalEntries: JournalEntry[]
  sharedGoals: SharedGoalItem[]
  templates: TemplateItem[]
  study: StudyWorkspaceData
  notificationPrefs: NotificationPrefs
  notifications: AppNotification[]
  focusMinutesLogged: number
}

const DEFAULT_STATE: DaywellState = {
  authView: "login",
  activePage: "Overview",
  user: INITIAL_USER,
  selectedNiches: ["Education", "Trading", "Fitness"],
  tasks: INITIAL_TASKS,
  goals: INITIAL_GOALS,
  habits: INITIAL_HABITS,
  journalEntries: INITIAL_JOURNAL,
  sharedGoals: INITIAL_SHARED_GOALS,
  templates: INITIAL_TEMPLATES,
  study: INITIAL_STUDY_DATA,
  notificationPrefs: INITIAL_NOTIFICATION_PREFS,
  notifications: INITIAL_NOTIFICATIONS,
  focusMinutesLogged: 160,
}

type DaywellContextValue = DaywellState & {
  hydrated: boolean
  currentRoute: string
  canGoBack: boolean
  backLabel: string | null
  goBack: () => void
  navigateRoute: (route: string) => void
  notice: string
  showNotice: (msg: string) => void
  clearNotice: () => void
  setAuthView: (view: AuthView) => void
  setActivePage: (page: AppPage) => void
  demoLogin: (email?: string) => void
  demoSignup: (name?: string, email?: string) => void
  enterDemoWorkspace: () => void
  logout: () => void
  deleteAccountDemo: () => void
  resetDemoData: () => void
  completeOnboarding: (draft: OnboardingDraft) => void
  updateUserProfile: (patch: Partial<UserProfile>) => void
  updateNotificationPrefs: (patch: Partial<NotificationPrefs>) => void
  markAllNotificationsRead: () => void
  // Tasks
  addTask: (task: Omit<TaskItem, "id" | "done">) => void
  toggleTask: (id: string) => void
  updateTask: (id: string, patch: Partial<TaskItem>) => void
  deleteTask: (id: string) => void
  // Goals & Roadmaps
  addGoal: (goal: Omit<GoalItem, "id">) => void
  deleteGoal: (id: string) => void
  toggleMilestone: (goalId: string, milestoneId: string) => void
  addMilestone: (goalId: string, title: string, targetDate: string) => void
  // Habits
  addHabit: (habit: Omit<HabitItem, "id" | "streak" | "completedToday" | "weekHistory">) => void
  toggleHabit: (id: string) => void
  toggleHabitDay: (id: string, dayIndex: number) => void
  deleteHabit: (id: string) => void
  // Journal
  addJournalEntry: (entry: Omit<JournalEntry, "id">) => void
  updateJournalEntry: (id: string, patch: Partial<JournalEntry>) => void
  deleteJournalEntry: (id: string) => void
  // Shared goals & Templates
  addSharedGoalCheckIn: (sharedGoalId: string, text: string) => void
  toggleJoinSharedGoal: (sharedGoalId: string) => void
  createSharedGoal: (title: string, description: string, category: Niche) => void
  applyTemplate: (slug: string) => void
  publishTemplateDemo: (title: string, category: Niche, description: string) => void
  // Focus
  logFocusSession: (minutes: number, label: string, courseId?: string) => void
  // Study Workspace CRUD
  addCourse: (course: Omit<StudyCourse, "id">) => void
  updateCourse: (id: string, patch: Partial<StudyCourse>) => void
  deleteCourse: (id: string) => void
  addSubject: (courseId: string, title: string) => void
  updateSubject: (id: string, patch: Partial<StudySubject>) => void
  deleteSubject: (id: string) => void
  uploadStudyMaterial: (payload: {
    courseId: string
    subjectId: string
    fileName: string
    fileSizeLabel: string
    pages?: number
    rawExcerpt?: string
  }) => string
  summarizeMaterialDemo: (materialId: string, rawExcerpt?: string) => void
  deleteMaterial: (id: string) => void
  addTimetableEvent: (event: Omit<TimetableEvent, "id">) => void
  updateTimetableEvent: (id: string, patch: Partial<TimetableEvent>) => void
  deleteTimetableEvent: (id: string) => void
  addStudyPlan: (plan: Omit<StudyPlanItem, "id" | "done">) => void
  toggleStudyPlan: (id: string) => void
  deleteStudyPlan: (id: string) => void
  addStudyGoal: (goal: Omit<StudyGoal, "id" | "loggedHours" | "done">) => void
  toggleStudyGoal: (id: string) => void
  deleteStudyGoal: (id: string) => void
  addExam: (exam: Omit<StudyExam, "id">) => void
  updateExam: (id: string, patch: Partial<StudyExam>) => void
  deleteExam: (id: string) => void
  logStudySession: (session: Omit<StudySessionLog, "id" | "completedAt">) => void
}

const DaywellContext = React.createContext<DaywellContextValue | null>(null)

function initialsFromName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return "DW"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

const PAGE_TO_ROUTE: Record<AppPage, string> = {
  Overview: "/overview",
  "My day": "/my-day",
  Study: "/study",
  Goals: "/goals",
  Habits: "/habits",
  Journal: "/journal",
  "Shared goals": "/shared-goals",
  Templates: "/templates",
  Focus: "/focus",
  Insights: "/insights",
  Settings: "/settings",
}

const ROUTE_TO_PAGE: Record<string, AppPage> = Object.fromEntries(
  Object.entries(PAGE_TO_ROUTE).map(([page, route]) => [route, page as AppPage])
)

function routeFromState(authView: AuthView, activePage: AppPage): string {
  if (authView === "landing" || authView === "login") return "/login"
  if (authView === "signup") return "/signup"
  if (authView === "forgot-password") return "/forgot-password"
  if (authView === "onboarding") return "/onboarding"
  return PAGE_TO_ROUTE[activePage] || "/overview"
}

export type HistoryEntry = {
  authView: AuthView
  activePage: AppPage
  label: string
}

function labelForHistoryEntry(authView: AuthView, activePage: AppPage): string {
  if (authView === "login" || authView === "landing") return "Sign in"
  if (authView === "signup") return "Sign up"
  if (authView === "forgot-password") return "Reset password"
  if (authView === "onboarding") return "Onboarding"
  return activePage === "Study" ? "Study Workspace" : activePage
}

export function DaywellProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState<DaywellState>(DEFAULT_STATE)
  const [historyStack, setHistoryStack] = React.useState<HistoryEntry[]>([])
  const [hydrated, setHydrated] = React.useState(false)
  const [notice, setNotice] = React.useState("")
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const pushHistoryFlagRef = React.useRef(false)

  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      let nextState = DEFAULT_STATE
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<DaywellState>
        const mergedUser = { ...DEFAULT_STATE.user, ...(parsed.user ?? {}) }
        if (mergedUser.plan === "Free trial · Premium (Demo)") {
          mergedUser.plan = DEFAULT_STATE.user.plan
        }
        nextState = {
          ...DEFAULT_STATE,
          ...parsed,
          authView: parsed.authView === "landing" ? "login" : (parsed.authView ?? DEFAULT_STATE.authView),
          user: mergedUser,
          study: { ...DEFAULT_STATE.study, ...(parsed.study ?? {}) },
          notificationPrefs: {
            ...DEFAULT_STATE.notificationPrefs,
            ...(parsed.notificationPrefs ?? {}),
          },
        }
      }

      const rawHash = window.location.hash.replace(/^#/, "")
      if (rawHash === "/login") nextState = { ...nextState, authView: "login" }
      else if (rawHash === "/signup") nextState = { ...nextState, authView: "signup" }
      else if (rawHash === "/forgot-password") nextState = { ...nextState, authView: "forgot-password" }
      else if (rawHash === "/onboarding") nextState = { ...nextState, authView: "onboarding" }
      else if (ROUTE_TO_PAGE[rawHash]) {
        nextState = { ...nextState, authView: "app", activePage: ROUTE_TO_PAGE[rawHash] }
      }

      setState(nextState)
    } catch {
      // Ignore malformed localStorage entries
    } finally {
      setHydrated(true)
    }
  }, [])

  const currentRoute = React.useMemo(
    () => routeFromState(state.authView, state.activePage),
    [state.authView, state.activePage]
  )

  React.useEffect(() => {
    if (!hydrated) return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
      const expectedHash = `#${currentRoute}`
      if (window.location.hash !== expectedHash) {
        if (pushHistoryFlagRef.current) {
          window.history.pushState(window.history.state, "", expectedHash)
        } else {
          window.history.replaceState(window.history.state, "", expectedHash)
        }
      }
      pushHistoryFlagRef.current = false
    } catch {
      // Ignore storage quota issues
    }
  }, [state, hydrated, currentRoute])

  React.useEffect(() => {
    const syncFromHash = () => {
      pushHistoryFlagRef.current = false
      const raw = window.location.hash.replace(/^#/, "")
      if (raw === "/login") setState((prev) => ({ ...prev, authView: "login" }))
      else if (raw === "/signup") setState((prev) => ({ ...prev, authView: "signup" }))
      else if (raw === "/forgot-password") setState((prev) => ({ ...prev, authView: "forgot-password" }))
      else if (raw === "/onboarding") setState((prev) => ({ ...prev, authView: "onboarding" }))
      else if (ROUTE_TO_PAGE[raw]) {
        setState((prev) => ({ ...prev, authView: "app", activePage: ROUTE_TO_PAGE[raw] }))
      }
    }
    window.addEventListener("hashchange", syncFromHash)
    window.addEventListener("popstate", syncFromHash)
    return () => {
      window.removeEventListener("hashchange", syncFromHash)
      window.removeEventListener("popstate", syncFromHash)
    }
  }, [])

  const showNotice = React.useCallback((msg: string) => {
    setNotice(msg)
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setNotice(""), 3400)
  }, [])

  const clearNotice = React.useCallback(() => {
    setNotice("")
    if (timerRef.current) clearTimeout(timerRef.current)
  }, [])

  const recordHistoryFromState = React.useCallback((prev: DaywellState) => {
    const entry: HistoryEntry = {
      authView: prev.authView === "landing" ? "login" : prev.authView,
      activePage: prev.activePage,
      label: labelForHistoryEntry(prev.authView, prev.activePage),
    }
    setHistoryStack((stack) => {
      const top = stack[stack.length - 1]
      if (top && top.authView === entry.authView && top.activePage === entry.activePage) {
        return stack
      }
      return [...stack.slice(-24), entry]
    })
    pushHistoryFlagRef.current = true
  }, [])

  const goBack = React.useCallback(() => {
    setHistoryStack((stack) => {
      if (!stack.length) return stack
      const target = stack[stack.length - 1]
      pushHistoryFlagRef.current = false
      setState((prev) => ({
        ...prev,
        authView: target.authView,
        activePage: target.activePage,
      }))
      return stack.slice(0, -1)
    })
  }, [])

  const setAuthView = React.useCallback(
    (authView: AuthView) => {
      setState((prev) => {
        if (prev.authView === authView) return prev
        recordHistoryFromState(prev)
        return { ...prev, authView }
      })
    },
    [recordHistoryFromState]
  )

  const setActivePage = React.useCallback(
    (activePage: AppPage) => {
      setState((prev) => {
        if (prev.authView === "app" && prev.activePage === activePage) return prev
        recordHistoryFromState(prev)
        return { ...prev, authView: "app", activePage }
      })
    },
    [recordHistoryFromState]
  )

  const navigateRoute = React.useCallback(
    (route: string) => {
      const clean = route.startsWith("/") ? route : `/${route}`
      setState((prev) => {
        let nextAuth: AuthView = prev.authView
        let nextPage: AppPage = prev.activePage
        if (clean === "/login") nextAuth = "login"
        else if (clean === "/signup") nextAuth = "signup"
        else if (clean === "/forgot-password") nextAuth = "forgot-password"
        else if (clean === "/onboarding") nextAuth = "onboarding"
        else if (ROUTE_TO_PAGE[clean]) {
          nextAuth = "app"
          nextPage = ROUTE_TO_PAGE[clean]
        } else {
          nextAuth = "app"
          nextPage = "Overview"
        }
        if (prev.authView === nextAuth && prev.activePage === nextPage) return prev
        recordHistoryFromState(prev)
        return { ...prev, authView: nextAuth, activePage: nextPage }
      })
    },
    [recordHistoryFromState]
  )

  const demoLogin = React.useCallback(
    (email?: string) => {
      const cleanEmail = email?.trim() || INITIAL_USER.email
      const derivedName =
        cleanEmail.split("@")[0]?.replace(/[._-]+/g, " ") || INITIAL_USER.name
      const formattedName = derivedName.replace(/\b\w/g, (c) => c.toUpperCase())
      pushHistoryFlagRef.current = true
      setHistoryStack([])
      setState((prev) => ({
        ...prev,
        authView: "app",
        activePage: "Overview",
        user: {
          ...prev.user,
          email: cleanEmail,
          name: cleanEmail === prev.user.email || !email?.trim() ? prev.user.name : formattedName,
          initials:
            cleanEmail === prev.user.email || !email?.trim()
              ? prev.user.initials
              : initialsFromName(formattedName),
        },
      }))
      showNotice("Signed in to your Daywell workspace (testing mode).")
    },
    [showNotice]
  )

  const demoSignup = React.useCallback(
    (name?: string, email?: string) => {
      const cleanName = name?.trim() || INITIAL_USER.name
      const cleanEmail = email?.trim() || INITIAL_USER.email
      setState((prev) => {
        recordHistoryFromState(prev)
        return {
          ...prev,
          authView: "onboarding",
          user: {
            ...prev.user,
            name: cleanName,
            email: cleanEmail,
            initials: initialsFromName(cleanName),
          },
        }
      })
      showNotice("Account created in test mode. Customize your setup next.")
    },
    [recordHistoryFromState, showNotice]
  )

  const enterDemoWorkspace = React.useCallback(() => {
    setHistoryStack([])
    pushHistoryFlagRef.current = true
    setState((prev) => ({
      ...prev,
      authView: "app",
      activePage: "Overview",
    }))
  }, [])

  const logout = React.useCallback(() => {
    setHistoryStack([])
    pushHistoryFlagRef.current = true
    setState((prev) => ({ ...prev, authView: "login" }))
    showNotice("Signed out of demo session.")
  }, [showNotice])

  const deleteAccountDemo = React.useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Ignore
    }
    setHistoryStack([])
    pushHistoryFlagRef.current = true
    setState({ ...DEFAULT_STATE, authView: "login" })
    showNotice(
      "Demo-only deletion complete: local workspace state cleared (no backend account existed)."
    )
  }, [showNotice])

  const resetDemoData = React.useCallback(() => {
    setState((prev) => ({
      ...DEFAULT_STATE,
      authView: "app",
      activePage: prev.activePage,
    }))
    showNotice("Demo workspace data restored to defaults.")
  }, [showNotice])

  const applyTemplateInternal = (prev: DaywellState, slug: string): DaywellState => {
    if (slug === "complete-study-workspace") {
      const niches: Niche[] = prev.selectedNiches.includes("Education")
        ? prev.selectedNiches
        : ["Education", ...prev.selectedNiches]
      return {
        ...prev,
        selectedNiches: niches,
        study: {
          ...prev.study,
          installed: true,
        },
      }
    }

    if (slug === "consistent-trader-blueprint") {
      const hasGoal = prev.goals.some((g) => g.title === "Consistent Trader Playbook")
      const newGoal: GoalItem = {
        id: `g-${Date.now()}`,
        title: "Consistent Trader Playbook",
        category: "Trading",
        description: "Execute 50 rule-compliant chart studies with strict risk journaling.",
        targetDate: "Feb 2027",
        milestones: [
          { id: `m-${Date.now()}-1`, title: "Finalize A+ entry & invalidation rules", targetDate: "Dec 2026", done: false },
          { id: `m-${Date.now()}-2`, title: "Log 50 backtested chart studies", targetDate: "Jan 2027", done: false },
          { id: `m-${Date.now()}-3`, title: "Complete 4 weekly risk reviews", targetDate: "Feb 2027", done: false },
        ],
      }
      const newTask: TaskItem = {
        id: `t-${Date.now()}`,
        title: "Complete 10 London open chart markups",
        time: "9:30 AM",
        dueDate: "Today",
        category: "Trading",
        done: false,
        priority: "High",
        kind: "trade-study",
      }
      return {
        ...prev,
        selectedNiches: prev.selectedNiches.includes("Trading")
          ? prev.selectedNiches
          : ["Trading", ...prev.selectedNiches],
        goals: hasGoal ? prev.goals : [newGoal, ...prev.goals],
        tasks: hasGoal ? prev.tasks : [newTask, ...prev.tasks],
      }
    }

    if (slug === "beginner-strength-programme") {
      const hasGoal = prev.goals.some((g) => g.title === "8-Week Strength & Conditioning")
      const newGoal: GoalItem = {
        id: `g-${Date.now()}`,
        title: "8-Week Strength & Conditioning",
        category: "Fitness",
        description: "Complete 4 structured strength & mobility sessions every week.",
        targetDate: "Feb 2027",
        milestones: [
          { id: `m-${Date.now()}-1`, title: "Establish baseline lifts & mobility", targetDate: "Dec 2026", done: false },
          { id: `m-${Date.now()}-2`, title: "Complete 24 consecutive scheduled workouts", targetDate: "Jan 2027", done: false },
        ],
      }
      const newTask: TaskItem = {
        id: `t-${Date.now()}`,
        title: "Full-body strength session A + 10 min mobility",
        time: "5:00 PM",
        dueDate: "Today",
        category: "Fitness",
        done: false,
        priority: "Medium",
        kind: "workout",
      }
      return {
        ...prev,
        selectedNiches: prev.selectedNiches.includes("Fitness")
          ? prev.selectedNiches
          : ["Fitness", ...prev.selectedNiches],
        goals: hasGoal ? prev.goals : [newGoal, ...prev.goals],
        tasks: hasGoal ? prev.tasks : [newTask, ...prev.tasks],
      }
    }

    if (slug === "small-business-growth-plan") {
      const hasGoal = prev.goals.some((g) => g.title === "Founder Weekly Growth Sprint")
      const newGoal: GoalItem = {
        id: `g-${Date.now()}`,
        title: "Founder Weekly Growth Sprint",
        category: "Business",
        description: "Ship core product improvements and run weekly customer outreach.",
        targetDate: "Mar 2027",
        milestones: [
          { id: `m-${Date.now()}-1`, title: "Ship customer onboarding flow", targetDate: "Dec 2026", done: false },
          { id: `m-${Date.now()}-2`, title: "Complete 20 customer interviews", targetDate: "Feb 2027", done: false },
        ],
      }
      return {
        ...prev,
        selectedNiches: prev.selectedNiches.includes("Business")
          ? prev.selectedNiches
          : ["Business", ...prev.selectedNiches],
        goals: hasGoal ? prev.goals : [newGoal, ...prev.goals],
      }
    }

    return prev
  }

  const completeOnboarding = React.useCallback(
    (draft: OnboardingDraft) => {
      setState((prev) => {
        let next = applyTemplateInternal(
          {
            ...prev,
            selectedNiches: draft.niches.length ? draft.niches : ["Education"],
          },
          draft.templateSlug
        )

        if (draft.goalTitle.trim()) {
          const customGoal: GoalItem = {
            id: `g-onboard-${Date.now()}`,
            title: draft.goalTitle.trim(),
            category: draft.goalCategory,
            description: `Custom onboarding goal for ${draft.goalCategory}.`,
            targetDate: "Mar 2027",
            milestones: draft.roadmapSteps
              .filter((s) => s.trim())
              .map((step, idx) => ({
                id: `ms-onboard-${Date.now()}-${idx}`,
                title: step.trim(),
                targetDate: `Phase ${idx + 1}`,
                done: false,
              })),
          }
          next = {
            ...next,
            goals: [customGoal, ...next.goals],
            tasks: [
              {
                id: `t-onboard-${Date.now()}`,
                title: draft.roadmapSteps[0]?.trim() || `Start: ${draft.goalTitle.trim()}`,
                time: "9:00 AM",
                dueDate: "Today",
                category: draft.goalCategory,
                done: false,
                priority: "High",
                kind:
                  draft.goalCategory === "Education"
                    ? "study"
                    : draft.goalCategory === "Trading"
                      ? "trade-study"
                      : draft.goalCategory === "Fitness"
                        ? "workout"
                        : "task",
                goalId: customGoal.id,
              },
              ...next.tasks,
            ],
          }
        }

        const goToStudy = draft.templateSlug === "complete-study-workspace"

        return {
          ...next,
          authView: "app",
          activePage: goToStudy ? "Study" : "Overview",
        }
      })
      showNotice(
        draft.templateSlug === "complete-study-workspace"
          ? "Study Workspace template activated with courses, timetable, and demo AI materials."
          : "Workspace personalized with your selected life areas and roadmap."
      )
    },
    [showNotice]
  )

  const updateUserProfile = React.useCallback(
    (patch: Partial<UserProfile>) => {
      setState((prev) => {
        const nextName = patch.name ?? prev.user.name
        return {
          ...prev,
          user: {
            ...prev.user,
            ...patch,
            initials: patch.name ? initialsFromName(nextName) : prev.user.initials,
          },
        }
      })
      showNotice("Profile settings updated.")
    },
    [showNotice]
  )

  const updateNotificationPrefs = React.useCallback(
    (patch: Partial<NotificationPrefs>) => {
      setState((prev) => ({
        ...prev,
        notificationPrefs: { ...prev.notificationPrefs, ...patch },
      }))
      showNotice("Notification preferences saved.")
    },
    [showNotice]
  )

  const markAllNotificationsRead = React.useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }))
  }, [])

  // Tasks
  const addTask = React.useCallback(
    (task: Omit<TaskItem, "id" | "done">) => {
      setState((prev) => ({
        ...prev,
        tasks: [{ ...task, id: `t-${Date.now()}`, done: false }, ...prev.tasks],
      }))
      showNotice("Added to your daily planner.")
    },
    [showNotice]
  )

  const toggleTask = React.useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    }))
  }, [])

  const updateTask = React.useCallback(
    (id: string, patch: Partial<TaskItem>) => {
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
      }))
      showNotice("Task updated.")
    },
    [showNotice]
  )

  const deleteTask = React.useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== id),
      }))
      showNotice("Task removed.")
    },
    [showNotice]
  )

  // Goals
  const addGoal = React.useCallback(
    (goal: Omit<GoalItem, "id">) => {
      setState((prev) => ({
        ...prev,
        goals: [{ ...goal, id: `g-${Date.now()}` }, ...prev.goals],
      }))
      showNotice("Goal & roadmap created.")
    },
    [showNotice]
  )

  const deleteGoal = React.useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        goals: prev.goals.filter((g) => g.id !== id),
      }))
      showNotice("Goal removed.")
    },
    [showNotice]
  )

  const toggleMilestone = React.useCallback((goalId: string, milestoneId: string) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) =>
        g.id === goalId
          ? {
              ...g,
              milestones: g.milestones.map((m) =>
                m.id === milestoneId ? { ...m, done: !m.done } : m
              ),
            }
          : g
      ),
    }))
  }, [])

  const addMilestone = React.useCallback(
    (goalId: string, title: string, targetDate: string) => {
      if (!title.trim()) return
      setState((prev) => ({
        ...prev,
        goals: prev.goals.map((g) =>
          g.id === goalId
            ? {
                ...g,
                milestones: [
                  ...g.milestones,
                  {
                    id: `m-${Date.now()}`,
                    title: title.trim(),
                    targetDate: targetDate.trim() || "Upcoming",
                    done: false,
                  },
                ],
              }
            : g
        ),
      }))
      showNotice("Roadmap milestone added.")
    },
    [showNotice]
  )

  // Habits
  const addHabit = React.useCallback(
    (habit: Omit<HabitItem, "id" | "streak" | "completedToday" | "weekHistory">) => {
      setState((prev) => ({
        ...prev,
        habits: [
          ...prev.habits,
          {
            ...habit,
            id: `h-${Date.now()}`,
            streak: 0,
            completedToday: false,
            weekHistory: [false, false, false, false, false, false, false],
          },
        ],
      }))
      showNotice("Habit added to your tracker.")
    },
    [showNotice]
  )

  const toggleHabit = React.useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => {
        if (h.id !== id) return h
        const nextDone = !h.completedToday
        const nextHistory = [...h.weekHistory]
        nextHistory[nextHistory.length - 1] = nextDone
        return {
          ...h,
          completedToday: nextDone,
          streak: nextDone ? h.streak + 1 : Math.max(0, h.streak - 1),
          weekHistory: nextHistory,
        }
      }),
    }))
  }, [])

  const toggleHabitDay = React.useCallback((id: string, dayIndex: number) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => {
        if (h.id !== id) return h
        const nextHistory = h.weekHistory.map((val, idx) =>
          idx === dayIndex ? !val : val
        )
        const isLast = dayIndex === h.weekHistory.length - 1
        const nextToday = isLast ? nextHistory[dayIndex] : h.completedToday
        const count = nextHistory.filter(Boolean).length
        return {
          ...h,
          completedToday: nextToday,
          streak: count,
          weekHistory: nextHistory,
        }
      }),
    }))
  }, [])

  const deleteHabit = React.useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        habits: prev.habits.filter((h) => h.id !== id),
      }))
      showNotice("Habit removed.")
    },
    [showNotice]
  )

  // Journal
  const addJournalEntry = React.useCallback(
    (entry: Omit<JournalEntry, "id">) => {
      setState((prev) => ({
        ...prev,
        journalEntries: [{ ...entry, id: `j-${Date.now()}` }, ...prev.journalEntries],
      }))
      showNotice("Journal entry saved.")
    },
    [showNotice]
  )

  const updateJournalEntry = React.useCallback(
    (id: string, patch: Partial<JournalEntry>) => {
      setState((prev) => ({
        ...prev,
        journalEntries: prev.journalEntries.map((e) =>
          e.id === id ? { ...e, ...patch } : e
        ),
      }))
      showNotice("Journal entry updated.")
    },
    [showNotice]
  )

  const deleteJournalEntry = React.useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        journalEntries: prev.journalEntries.filter((e) => e.id !== id),
      }))
      showNotice("Journal entry deleted.")
    },
    [showNotice]
  )

  // Shared goals & Templates
  const addSharedGoalCheckIn = React.useCallback(
    (sharedGoalId: string, text: string) => {
      if (!text.trim()) return
      setState((prev) => ({
        ...prev,
        sharedGoals: prev.sharedGoals.map((sg) =>
          sg.id === sharedGoalId
            ? {
                ...sg,
                progress: Math.min(100, sg.progress + 3),
                checkIns: [
                  {
                    id: `ci-${Date.now()}`,
                    author: prev.user.name,
                    text: text.trim(),
                    time: "Just now",
                  },
                  ...sg.checkIns,
                ],
              }
            : sg
        ),
      }))
      showNotice("Check-in posted to group.")
    },
    [showNotice]
  )

  const toggleJoinSharedGoal = React.useCallback(
    (sharedGoalId: string) => {
      setState((prev) => ({
        ...prev,
        sharedGoals: prev.sharedGoals.map((sg) => {
          if (sg.id !== sharedGoalId) return sg
          const isMember = sg.members.some((m) => m.name === prev.user.name)
          const nextMembers = isMember
            ? sg.members.filter((m) => m.name !== prev.user.name)
            : [
                { initials: prev.user.initials, name: prev.user.name, tone: "mint" as const },
                ...sg.members,
              ]
          return {
            ...sg,
            members: nextMembers,
          }
        }),
      }))
      showNotice("Updated shared goal membership.")
    },
    [showNotice]
  )

  const createSharedGoal = React.useCallback(
    (title: string, description: string, category: Niche) => {
      setState((prev) => ({
        ...prev,
        sharedGoals: [
          {
            id: `sg-${Date.now()}`,
            tag: "NEW GROUP",
            title: title.trim(),
            description: description.trim() || "Shared accountability sprint.",
            category,
            members: [{ initials: prev.user.initials, name: prev.user.name, tone: "mint" }],
            maxMembers: 6,
            progress: 10,
            checkIns: [],
          },
          ...prev.sharedGoals,
        ],
      }))
      showNotice("Shared goal created locally. Multi-user invites require backend sync.")
    },
    [showNotice]
  )

  const applyTemplate = React.useCallback(
    (slug: string) => {
      setState((prev) => {
        const nextPage: AppPage =
          slug === "complete-study-workspace" ? "Study" : "Goals"
        if (prev.authView === "app" && prev.activePage !== nextPage) {
          recordHistoryFromState(prev)
        }
        const next = applyTemplateInternal(prev, slug)
        return {
          ...next,
          activePage: nextPage,
        }
      })
      showNotice(
        slug === "complete-study-workspace"
          ? "Study Workspace template loaded with courses, subjects, PDF demo summarizer, and timetable."
          : "Template applied to your goals and daily tasks."
      )
    },
    [recordHistoryFromState, showNotice]
  )

  const publishTemplateDemo = React.useCallback(
    (title: string, category: Niche, description: string) => {
      setState((prev) => ({
        ...prev,
        templates: [
          {
            id: `tpl-${Date.now()}`,
            slug: `custom-${Date.now()}`,
            title: title.trim(),
            category,
            author: prev.user.name,
            uses: "New (Demo)",
            rating: "5.0",
            description: description.trim(),
            highlights: ["Custom user-created template (demo)", "Ready to preview"],
          },
          ...prev.templates,
        ],
      }))
      showNotice("Template added to marketplace (demo mode).")
    },
    [showNotice]
  )

  // Focus
  const logFocusSession = React.useCallback(
    (minutes: number, label: string, courseId?: string) => {
      setState((prev) => {
        const nextSessions = courseId
          ? [
              {
                id: `ss-${Date.now()}`,
                courseId,
                title: label || "Focus session",
                durationMinutes: minutes,
                completedAt: "Just now",
                notes: "Logged automatically from Focus space.",
              },
              ...prev.study.sessions,
            ]
          : prev.study.sessions

        const nextStudyGoals = courseId
          ? prev.study.studyGoals.map((g) =>
              g.courseId === courseId
                ? { ...g, loggedHours: Number((g.loggedHours + minutes / 60).toFixed(1)) }
                : g
            )
          : prev.study.studyGoals

        return {
          ...prev,
          focusMinutesLogged: prev.focusMinutesLogged + minutes,
          study: {
            ...prev.study,
            sessions: nextSessions,
            studyGoals: nextStudyGoals,
          },
        }
      })
      showNotice(`Logged ${minutes} min focus session (${label}).`)
    },
    [showNotice]
  )

  // Study CRUD
  const addCourse = React.useCallback(
    (course: Omit<StudyCourse, "id">) => {
      const id = `c-${Date.now()}`
      setState((prev) => ({
        ...prev,
        study: {
          ...prev.study,
          installed: true,
          courses: [...prev.study.courses, { ...course, id }],
        },
      }))
      showNotice(`Course ${course.code} added.`)
    },
    [showNotice]
  )

  const updateCourse = React.useCallback(
    (id: string, patch: Partial<StudyCourse>) => {
      setState((prev) => ({
        ...prev,
        study: {
          ...prev.study,
          courses: prev.study.courses.map((c) => (c.id === id ? { ...c, ...patch } : c)),
        },
      }))
      showNotice("Course updated.")
    },
    [showNotice]
  )

  const deleteCourse = React.useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        study: {
          ...prev.study,
          courses: prev.study.courses.filter((c) => c.id !== id),
          subjects: prev.study.subjects.filter((s) => s.courseId !== id),
          materials: prev.study.materials.filter((m) => m.courseId !== id),
          timetable: prev.study.timetable.filter((t) => t.courseId !== id),
          plans: prev.study.plans.filter((p) => p.courseId !== id),
          studyGoals: prev.study.studyGoals.filter((g) => g.courseId !== id),
          exams: prev.study.exams.filter((e) => e.courseId !== id),
        },
      }))
      showNotice("Course and linked items removed.")
    },
    [showNotice]
  )

  const addSubject = React.useCallback(
    (courseId: string, title: string) => {
      if (!title.trim()) return
      setState((prev) => ({
        ...prev,
        study: {
          ...prev.study,
          subjects: [
            ...prev.study.subjects,
            {
              id: `s-${Date.now()}`,
              courseId,
              title: title.trim(),
              progress: 0,
              mastered: false,
            },
          ],
        },
      }))
      showNotice("Subject added under course.")
    },
    [showNotice]
  )

  const updateSubject = React.useCallback((id: string, patch: Partial<StudySubject>) => {
    setState((prev) => ({
      ...prev,
      study: {
        ...prev.study,
        subjects: prev.study.subjects.map((s) => (s.id === id ? { ...s, ...patch } : s)),
      },
    }))
  }, [])

  const deleteSubject = React.useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        study: {
          ...prev.study,
          subjects: prev.study.subjects.filter((s) => s.id !== id),
        },
      }))
      showNotice("Subject removed.")
    },
    [showNotice]
  )

  const uploadStudyMaterial = React.useCallback(
    (payload: {
      courseId: string
      subjectId: string
      fileName: string
      fileSizeLabel: string
      pages?: number
      rawExcerpt?: string
    }) => {
      const id = `mat-${Date.now()}`
      setState((prev) => {
        const material: StudyMaterial = {
          id,
          courseId: payload.courseId,
          subjectId: payload.subjectId,
          fileName: payload.fileName,
          fileSizeLabel: payload.fileSizeLabel,
          uploadedAt: "Just now",
          pages: payload.pages ?? 12,
          summaryStatus: "idle",
        }
        return {
          ...prev,
          study: {
            ...prev.study,
            materials: [material, ...prev.study.materials],
          },
        }
      })
      showNotice(`Uploaded "${payload.fileName}" locally (demo file workflow).`)
      return id
    },
    [showNotice]
  )

  const summarizeMaterialDemo = React.useCallback(
    (materialId: string, rawExcerpt?: string) => {
      setState((prev) => {
        const mat = prev.study.materials.find((m) => m.id === materialId)
        if (!mat) return prev
        const course = prev.study.courses.find((c) => c.id === mat.courseId)
        const subject = prev.study.subjects.find((s) => s.id === mat.subjectId)
        const summary = buildDemoSummaryForMaterial(
          mat.fileName,
          course ? `${course.code} ${course.title}` : "Course",
          subject?.title || "Topic",
          rawExcerpt
        )
        return {
          ...prev,
          study: {
            ...prev.study,
            materials: prev.study.materials.map((m) =>
              m.id === materialId ? { ...m, summaryStatus: "summarized", summary } : m
            ),
          },
        }
      })
      showNotice("Demo AI summary generated (simulated — no AI API connected yet).")
    },
    [showNotice]
  )

  const deleteMaterial = React.useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        study: {
          ...prev.study,
          materials: prev.study.materials.filter((m) => m.id !== id),
        },
      }))
      showNotice("Study material removed.")
    },
    [showNotice]
  )

  const addTimetableEvent = React.useCallback(
    (event: Omit<TimetableEvent, "id">) => {
      setState((prev) => ({
        ...prev,
        study: {
          ...prev.study,
          timetable: [...prev.study.timetable, { ...event, id: `tt-${Date.now()}` }],
        },
      }))
      showNotice("Timetable slot added.")
    },
    [showNotice]
  )

  const updateTimetableEvent = React.useCallback(
    (id: string, patch: Partial<TimetableEvent>) => {
      setState((prev) => ({
        ...prev,
        study: {
          ...prev.study,
          timetable: prev.study.timetable.map((e) => (e.id === id ? { ...e, ...patch } : e)),
        },
      }))
      showNotice("Timetable slot updated.")
    },
    [showNotice]
  )

  const deleteTimetableEvent = React.useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        study: {
          ...prev.study,
          timetable: prev.study.timetable.filter((e) => e.id !== id),
        },
      }))
      showNotice("Timetable slot removed.")
    },
    [showNotice]
  )

  const addStudyPlan = React.useCallback(
    (plan: Omit<StudyPlanItem, "id" | "done">) => {
      setState((prev) => ({
        ...prev,
        study: {
          ...prev.study,
          plans: [{ ...plan, id: `sp-${Date.now()}`, done: false }, ...prev.study.plans],
        },
      }))
      showNotice(`${plan.horizon} study plan item added.`)
    },
    [showNotice]
  )

  const toggleStudyPlan = React.useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      study: {
        ...prev.study,
        plans: prev.study.plans.map((p) => (p.id === id ? { ...p, done: !p.done } : p)),
      },
    }))
  }, [])

  const deleteStudyPlan = React.useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        study: {
          ...prev.study,
          plans: prev.study.plans.filter((p) => p.id !== id),
        },
      }))
      showNotice("Study plan item removed.")
    },
    [showNotice]
  )

  const addStudyGoal = React.useCallback(
    (goal: Omit<StudyGoal, "id" | "loggedHours" | "done">) => {
      setState((prev) => ({
        ...prev,
        study: {
          ...prev.study,
          studyGoals: [
            { ...goal, id: `sg-${Date.now()}`, loggedHours: 0, done: false },
            ...prev.study.studyGoals,
          ],
        },
      }))
      showNotice("Study goal & deadline added.")
    },
    [showNotice]
  )

  const toggleStudyGoal = React.useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      study: {
        ...prev.study,
        studyGoals: prev.study.studyGoals.map((g) => (g.id === id ? { ...g, done: !g.done } : g)),
      },
    }))
  }, [])

  const deleteStudyGoal = React.useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        study: {
          ...prev.study,
          studyGoals: prev.study.studyGoals.filter((g) => g.id !== id),
        },
      }))
      showNotice("Study goal removed.")
    },
    [showNotice]
  )

  const addExam = React.useCallback(
    (exam: Omit<StudyExam, "id">) => {
      setState((prev) => ({
        ...prev,
        study: {
          ...prev.study,
          exams: [...prev.study.exams, { ...exam, id: `ex-${Date.now()}` }],
        },
      }))
      showNotice("Exam date added.")
    },
    [showNotice]
  )

  const updateExam = React.useCallback(
    (id: string, patch: Partial<StudyExam>) => {
      setState((prev) => ({
        ...prev,
        study: {
          ...prev.study,
          exams: prev.study.exams.map((e) => (e.id === id ? { ...e, ...patch } : e)),
        },
      }))
      showNotice("Exam updated.")
    },
    [showNotice]
  )

  const deleteExam = React.useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        study: {
          ...prev.study,
          exams: prev.study.exams.filter((e) => e.id !== id),
        },
      }))
      showNotice("Exam removed.")
    },
    [showNotice]
  )

  const logStudySession = React.useCallback(
    (session: Omit<StudySessionLog, "id" | "completedAt">) => {
      setState((prev) => ({
        ...prev,
        focusMinutesLogged: prev.focusMinutesLogged + session.durationMinutes,
        study: {
          ...prev.study,
          sessions: [
            {
              ...session,
              id: `ss-${Date.now()}`,
              completedAt: "Just now",
            },
            ...prev.study.sessions,
          ],
          studyGoals: prev.study.studyGoals.map((g) =>
            g.courseId === session.courseId
              ? {
                  ...g,
                  loggedHours: Number(
                    (g.loggedHours + session.durationMinutes / 60).toFixed(1)
                  ),
                }
              : g
          ),
        },
      }))
      showNotice(`Logged ${session.durationMinutes} min study session.`)
    },
    [showNotice]
  )

  const value: DaywellContextValue = {
    ...state,
    hydrated,
    currentRoute,
    canGoBack: historyStack.length > 0,
    backLabel: historyStack[historyStack.length - 1]?.label ?? null,
    goBack,
    navigateRoute,
    notice,
    showNotice,
    clearNotice,
    setAuthView,
    setActivePage,
    demoLogin,
    demoSignup,
    enterDemoWorkspace,
    logout,
    deleteAccountDemo,
    resetDemoData,
    completeOnboarding,
    updateUserProfile,
    updateNotificationPrefs,
    markAllNotificationsRead,
    addTask,
    toggleTask,
    updateTask,
    deleteTask,
    addGoal,
    deleteGoal,
    toggleMilestone,
    addMilestone,
    addHabit,
    toggleHabit,
    toggleHabitDay,
    deleteHabit,
    addJournalEntry,
    updateJournalEntry,
    deleteJournalEntry,
    addSharedGoalCheckIn,
    toggleJoinSharedGoal,
    createSharedGoal,
    applyTemplate,
    publishTemplateDemo,
    logFocusSession,
    addCourse,
    updateCourse,
    deleteCourse,
    addSubject,
    updateSubject,
    deleteSubject,
    uploadStudyMaterial,
    summarizeMaterialDemo,
    deleteMaterial,
    addTimetableEvent,
    updateTimetableEvent,
    deleteTimetableEvent,
    addStudyPlan,
    toggleStudyPlan,
    deleteStudyPlan,
    addStudyGoal,
    toggleStudyGoal,
    deleteStudyGoal,
    addExam,
    updateExam,
    deleteExam,
    logStudySession,
  }

  return <DaywellContext.Provider value={value}>{children}</DaywellContext.Provider>
}

export function useOptionalDaywell() {
  return React.useContext(DaywellContext)
}

export function useDaywell() {
  const ctx = React.useContext(DaywellContext)
  if (!ctx) {
    throw new Error("useDaywell must be used inside DaywellProvider")
  }
  return ctx
}
