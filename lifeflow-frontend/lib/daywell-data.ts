import { getInitials } from "@/lib/utils"

export type Niche = "Education" | "Trading" | "Fitness" | "Business" | "Personal"

export type AppPage =
  | "Overview"
  | "My day"
  | "Study"
  | "Goals"
  | "Habits"
  | "Journal"
  | "Shared goals"
  | "Templates"
  | "Focus"
  | "Insights"
  | "Settings"

export type AuthView =
  | "landing"
  | "login"
  | "signup"
  | "forgot-password"
  | "onboarding"
  | "app"

export type TaskPriority = "High" | "Medium" | "Low"
export type TaskKind =
  | "task"
  | "study"
  | "assignment"
  | "reminder"
  | "trade-study"
  | "workout"

export type TaskItem = {
  id: string
  title: string
  time: string
  dueDate: string
  category: Niche
  done: boolean
  priority: TaskPriority
  kind: TaskKind
  courseId?: string
  subjectId?: string
  goalId?: string
}

export type RoadmapMilestone = {
  id: string
  title: string
  targetDate: string
  done: boolean
}

export type GoalItem = {
  id: string
  title: string
  category: Niche
  description: string
  targetDate: string
  milestones: RoadmapMilestone[]
}

export type HabitItem = {
  id: string
  title: string
  category: Niche
  frequency: string
  streak: number
  completedToday: boolean
  weekHistory: boolean[]
}

export type JournalEntry = {
  id: string
  dateLabel: string
  title: string
  content: string
  niche: Niche
  tag?: string
}

export type SharedGoalItem = {
  id: string
  tag: string
  title: string
  description: string
  category: Niche
  members: { initials: string; name: string; tone: "mint" | "peach" | "lavender" | "white" }[]
  maxMembers: number
  progress: number
  checkIns: { id: string; author: string; text: string; time: string }[]
}

export type TemplateItem = {
  id: string
  slug: string
  title: string
  category: Niche
  author: string
  uses: string
  rating: string
  description: string
  highlights: string[]
  featured?: boolean
}

export type StudyCourse = {
  id: string
  code: string
  title: string
  instructor: string
  color: "green" | "blue" | "amber" | "rose"
  targetHoursPerWeek: number
  credits: number
}

export type StudySubject = {
  id: string
  courseId: string
  title: string
  progress: number
  mastered: boolean
}

export type StudyMaterialSummary = {
  overview: string
  keyPoints: string[]
  definitions: { term: string; meaning: string }[]
  revisionQuestions: { question: string; answer: string }[]
  generatedAt: string
}

export type StudyMaterial = {
  id: string
  courseId: string
  subjectId: string
  fileName: string
  fileSizeLabel: string
  uploadedAt: string
  pages: number
  summaryStatus: "idle" | "summarized"
  summary?: StudyMaterialSummary
}

export type TimetableDay = "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun"

export type TimetableEvent = {
  id: string
  day: TimetableDay
  startTime: string
  endTime: string
  courseId: string
  subjectId?: string
  title: string
  location: string
  kind: "Lecture" | "Deep Study" | "Lab" | "Revision"
}

export type StudyPlanItem = {
  id: string
  horizon: "Daily" | "Weekly"
  title: string
  courseId: string
  durationMinutes: number
  done: boolean
  scheduledFor: string
}

export type StudyGoal = {
  id: string
  courseId: string
  title: string
  targetHours: number
  loggedHours: number
  deadline: string
  done: boolean
}

export type StudyExam = {
  id: string
  courseId: string
  title: string
  examDate: string
  format: string
  location: string
  topics: string
  readiness: number
}

export type StudySessionLog = {
  id: string
  courseId: string
  subjectId?: string
  title: string
  durationMinutes: number
  completedAt: string
  notes: string
}

export type StudyWorkspaceData = {
  installed: boolean
  weeklyHourTarget: number
  courses: StudyCourse[]
  subjects: StudySubject[]
  materials: StudyMaterial[]
  timetable: TimetableEvent[]
  plans: StudyPlanItem[]
  studyGoals: StudyGoal[]
  exams: StudyExam[]
  sessions: StudySessionLog[]
}

export type NotificationPrefs = {
  dailyBriefing: boolean
  taskReminders: boolean
  habitNudges: boolean
  examAlerts: boolean
  focusChime: boolean
}

export type UserProfile = {
  name: string
  email: string
  initials: string
  role: string
  bio: string
  plan: string
}

export type AppNotification = {
  id: string
  title: string
  detail: string
  time: string
  read: boolean
  targetPage?: AppPage
}

export const ALL_NICHES: {
  id: Niche
  label: string
  subtitle: string
  sampleGoal: string
}[] = [
  {
    id: "Education",
    label: "Education & Study",
    subtitle: "Courses, timetables, PDF notes, exams & revision",
    sampleGoal: "Maintain a 3.8+ GPA and finish all weekly problem sets",
  },
  {
    id: "Trading",
    label: "Trading & Markets",
    subtitle: "Chart studies, setup backtesting, risk & trade journaling",
    sampleGoal: "Execute 50 logged chart studies with strict 1% risk rules",
  },
  {
    id: "Fitness",
    label: "Fitness & Health",
    subtitle: "Strength training, cardio routines, sleep & hydration",
    sampleGoal: "Complete 4 workouts weekly and hit 8k steps daily",
  },
  {
    id: "Business",
    label: "Business & Projects",
    subtitle: "Product launches, outreach blocks & customer milestones",
    sampleGoal: "Ship v1 product updates and onboard 10 early customers",
  },
  {
    id: "Personal",
    label: "Personal Growth",
    subtitle: "Reading, mindfulness, journaling & intentional routines",
    sampleGoal: "Read 20 pages daily and write evening reflections",
  },
]

export const INITIAL_USER: UserProfile = {
  name: "Samuel O.",
  email: "samuel@daywell.app",
  initials: getInitials("Samuel O."),
  role: "Student & Builder",
  bio: "Balancing university coursework, market studies, and shipping software with calm daily focus.",
  plan: "Pro Trial · Day 3",
}

export const INITIAL_NOTIFICATION_PREFS: NotificationPrefs = {
  dailyBriefing: true,
  taskReminders: true,
  habitNudges: true,
  examAlerts: true,
  focusChime: true,
}

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: "n-1",
    title: "MAT 111 Midterm in 14 days",
    detail: "Set theory & relations revision block is scheduled for today.",
    time: "18m ago",
    read: false,
    targetPage: "Study",
  },
  {
    id: "n-2",
    title: "20 chart studies task due at 10:00 AM",
    detail: "Linked to Build trading consistency goal.",
    time: "1h ago",
    read: false,
    targetPage: "My day",
  },
  {
    id: "n-3",
    title: "8-day streak maintained",
    detail: "Morning reading habit hit 8 consecutive days.",
    time: "Yesterday",
    read: true,
    targetPage: "Habits",
  },
]

export const INITIAL_GOALS: GoalItem[] = [
  {
    id: "g-edu",
    title: "Become a software engineer",
    category: "Education",
    description: "Build strong foundations in mathematics, algorithms, and real systems.",
    targetDate: "May 2027",
    milestones: [
      { id: "m-1", title: "Master Discrete Math & Set Theory", targetDate: "Dec 2026", done: true },
      { id: "m-2", title: "Implement core graph & tree algorithms", targetDate: "Feb 2027", done: true },
      { id: "m-3", title: "Build and deploy 2 full-stack projects", targetDate: "Apr 2027", done: false },
      { id: "m-4", title: "Complete technical interview prep track", targetDate: "May 2027", done: false },
    ],
  },
  {
    id: "g-trade",
    title: "Build trading consistency",
    category: "Trading",
    description: "Follow a tested playbook, journal every setup, and cap downside risk.",
    targetDate: "Jan 2027",
    milestones: [
      { id: "m-5", title: "Define A+ London session checklist", targetDate: "Nov 2026", done: true },
      { id: "m-6", title: "Log 100 backtested chart studies", targetDate: "Dec 2026", done: true },
      { id: "m-7", title: "Maintain 20 consecutive rule-compliant sessions", targetDate: "Jan 2027", done: false },
    ],
  },
  {
    id: "g-biz",
    title: "Grow COI Shield Buddy",
    category: "Business",
    description: "Reach construction contractors and convert early paying teams.",
    targetDate: "Feb 2027",
    milestones: [
      { id: "m-8", title: "Refresh landing page value proposition", targetDate: "Nov 2026", done: true },
      { id: "m-9", title: "Run 25 contractor discovery demos", targetDate: "Jan 2027", done: false },
      { id: "m-10", title: "Close first 10 recurring customers", targetDate: "Feb 2027", done: false },
    ],
  },
  {
    id: "g-fit",
    title: "Build a healthier routine",
    category: "Fitness",
    description: "Train four times weekly, hit daily movement targets, and protect sleep.",
    targetDate: "Mar 2027",
    milestones: [
      { id: "m-11", title: "Establish 3x/week strength split", targetDate: "Nov 2026", done: true },
      { id: "m-12", title: "Average 8,000 steps/day for 30 days", targetDate: "Jan 2027", done: false },
      { id: "m-13", title: "Run a sub-25 min 5K benchmark", targetDate: "Mar 2027", done: false },
    ],
  },
]

export const INITIAL_TASKS: TaskItem[] = [
  {
    id: "t-1",
    title: "Review MAT 111 — Set theory & Venn proofs",
    time: "8:00 AM",
    dueDate: "Today",
    category: "Education",
    done: true,
    priority: "High",
    kind: "study",
    courseId: "c-mat111",
    subjectId: "s-set",
    goalId: "g-edu",
  },
  {
    id: "t-2",
    title: "Complete 20 chart studies (EUR/USD & NAS100)",
    time: "10:00 AM",
    dueDate: "Today",
    category: "Trading",
    done: false,
    priority: "High",
    kind: "trade-study",
    goalId: "g-trade",
  },
  {
    id: "t-3",
    title: "Review COI Shield Buddy landing page copy",
    time: "1:00 PM",
    dueDate: "Today",
    category: "Business",
    done: false,
    priority: "Medium",
    kind: "task",
    goalId: "g-biz",
  },
  {
    id: "t-4",
    title: "CS 204 Assignment 3 — BFS/DFS implementation",
    time: "3:00 PM",
    dueDate: "Nov 29",
    category: "Education",
    done: false,
    priority: "High",
    kind: "assignment",
    courseId: "c-cs204",
    subjectId: "s-graphs",
    goalId: "g-edu",
  },
  {
    id: "t-5",
    title: "45-min upper body strength workout",
    time: "5:30 PM",
    dueDate: "Today",
    category: "Fitness",
    done: false,
    priority: "Medium",
    kind: "workout",
    goalId: "g-fit",
  },
  {
    id: "t-6",
    title: "Read 10 pages of The Disciplined Trader",
    time: "8:00 PM",
    dueDate: "Today",
    category: "Personal",
    done: false,
    priority: "Low",
    kind: "task",
  },
]

export const INITIAL_HABITS: HabitItem[] = [
  {
    id: "h-1",
    title: "Morning reading (20 min)",
    category: "Personal",
    frequency: "Daily",
    streak: 8,
    completedToday: true,
    weekHistory: [true, true, true, true, true, true, true],
  },
  {
    id: "h-2",
    title: "Review trading journal",
    category: "Trading",
    frequency: "Weekdays",
    streak: 5,
    completedToday: true,
    weekHistory: [true, true, true, true, true, false, false],
  },
  {
    id: "h-3",
    title: "Drink 2L of water",
    category: "Fitness",
    frequency: "Daily",
    streak: 3,
    completedToday: false,
    weekHistory: [true, false, true, true, true, false, false],
  },
  {
    id: "h-4",
    title: "Evening reflection",
    category: "Personal",
    frequency: "Daily",
    streak: 2,
    completedToday: false,
    weekHistory: [false, true, true, false, false, false, false],
  },
  {
    id: "h-5",
    title: "30-minute walk",
    category: "Fitness",
    frequency: "Daily",
    streak: 4,
    completedToday: false,
    weekHistory: [true, true, true, true, false, false, false],
  },
  {
    id: "h-6",
    title: "Practice Python & algorithms",
    category: "Education",
    frequency: "Daily",
    streak: 6,
    completedToday: true,
    weekHistory: [true, true, true, true, true, true, false],
  },
]

export const INITIAL_JOURNAL: JournalEntry[] = [
  {
    id: "j-1",
    dateLabel: "NOV 26",
    title: "A day of small wins",
    content:
      "Completed my Set Theory revision ahead of schedule and organized the next trading backtest spreadsheet so tomorrow's study block starts cleanly.",
    niche: "Education",
    tag: "Study win",
  },
  {
    id: "j-2",
    dateLabel: "NOV 25",
    title: "London session patience paying off",
    content:
      "Skipped two marginal setups before 8:30 AM and waited for clean structure break + retest. Risk stayed strictly at 0.75R.",
    niche: "Trading",
    tag: "Trade review",
  },
  {
    id: "j-3",
    dateLabel: "NOV 24",
    title: "What I learned this week",
    content:
      "Consistency is not about doing everything every day. It is about protecting your first 90-minute focus block for what moves the needle.",
    niche: "Personal",
    tag: "Weekly reflection",
  },
]

export const INITIAL_SHARED_GOALS: SharedGoalItem[] = [
  {
    id: "sg-1",
    tag: "30-DAY CHALLENGE",
    title: "30 Days of Deep Work",
    description:
      "Build a consistent daily 90-minute distraction-free study or craft practice with your group.",
    category: "Education",
    members: [
      { initials: "SO", name: "Samuel O.", tone: "mint" },
      { initials: "AM", name: "Amara M.", tone: "peach" },
      { initials: "JD", name: "Jordan D.", tone: "lavender" },
      { initials: "KL", name: "Kofi L.", tone: "white" },
      { initials: "ER", name: "Elena R.", tone: "mint" },
    ],
    maxMembers: 8,
    progress: 68,
    checkIns: [
      { id: "ci-1", author: "Amara M.", text: "Finished 2h Algorithms lab without checking my phone.", time: "2h ago" },
      { id: "ci-2", author: "Samuel O.", text: "Logged 50 min on MAT 111 Set Theory proofs.", time: "5h ago" },
    ],
  },
  {
    id: "sg-2",
    tag: "LEARNING SPRINT",
    title: "Python From Zero",
    description: "A shared learning roadmap covering data structures, testing, and weekly builds.",
    category: "Education",
    members: [
      { initials: "SO", name: "Samuel O.", tone: "mint" },
      { initials: "MK", name: "Maya K.", tone: "peach" },
    ],
    maxMembers: 5,
    progress: 42,
    checkIns: [
      { id: "ci-3", author: "Maya K.", text: "Completed Week 3 recursion exercises!", time: "1d ago" },
    ],
  },
]

export const INITIAL_TEMPLATES: TemplateItem[] = [
  {
    id: "tpl-study",
    slug: "complete-study-workspace",
    title: "Complete Study Workspace",
    category: "Education",
    author: "Daywell Academic",
    uses: "4.8k uses",
    rating: "4.9",
    featured: true,
    description:
      "Full student operating system with courses, subjects, PDF AI summarization (demo), weekly timetable, study plans, assignments, exams, and hours dashboard.",
    highlights: [
      "Pre-loaded courses, subjects & exam schedule",
      "PDF material library + Demo AI summarizer",
      "Weekly timetable & daily/weekly study plans",
      "Study hours tracker & progress analytics",
    ],
  },
  {
    id: "tpl-trading",
    slug: "consistent-trader-blueprint",
    title: "Consistent Trader Blueprint",
    category: "Trading",
    author: "Market Journal",
    uses: "840 uses",
    rating: "4.8",
    description:
      "A repeatable daily system for pre-market preparation, backtesting chart studies, risk limits, and post-session trade reviews.",
    highlights: [
      "Daily pre-market & risk checklist habits",
      "20-setup weekly chart study targets",
      "Structured trade journal prompts",
    ],
  },
  {
    id: "tpl-fitness",
    slug: "beginner-strength-programme",
    title: "Strength & Conditioning Split",
    category: "Fitness",
    author: "Move Better",
    uses: "2.4k uses",
    rating: "4.9",
    description:
      "A balanced 8-week routine pairing 4 weekly resistance sessions with daily hydration, step targets, and recovery tracking.",
    highlights: [
      "4-day workout schedule & milestones",
      "Hydration & daily movement habit stack",
      "Weekly recovery & consistency tracking",
    ],
  },
  {
    id: "tpl-business",
    slug: "small-business-growth-plan",
    title: "Founder Weekly Execution",
    category: "Business",
    author: "Build Studio",
    uses: "620 uses",
    rating: "4.7",
    description:
      "Turn product priorities and customer outreach into concrete weekly sprints without drowning in busywork.",
    highlights: [
      "Weekly ship & outreach milestones",
      "Deep work blocks for product focus",
      "Customer feedback journal prompts",
    ],
  },
]

export const INITIAL_STUDY_DATA: StudyWorkspaceData = {
  installed: true,
  weeklyHourTarget: 18,
  courses: [
    {
      id: "c-mat111",
      code: "MAT 111",
      title: "Discrete Mathematics & Set Theory",
      instructor: "Dr. Helen Adeyemi",
      color: "blue",
      targetHoursPerWeek: 6,
      credits: 3,
    },
    {
      id: "c-cs204",
      code: "CS 204",
      title: "Data Structures & Algorithms",
      instructor: "Prof. Daniel Cho",
      color: "green",
      targetHoursPerWeek: 7,
      credits: 4,
    },
    {
      id: "c-eco102",
      code: "ECO 102",
      title: "Principles of Microeconomics",
      instructor: "Dr. Claire Bennett",
      color: "amber",
      targetHoursPerWeek: 5,
      credits: 3,
    },
  ],
  subjects: [
    { id: "s-set", courseId: "c-mat111", title: "Set Operations & De Morgan's Laws", progress: 85, mastered: true },
    { id: "s-rel", courseId: "c-mat111", title: "Relations, Functions & Equivalence Classes", progress: 55, mastered: false },
    { id: "s-ind", courseId: "c-mat111", title: "Mathematical Induction & Proofs", progress: 30, mastered: false },
    { id: "s-trees", courseId: "c-cs204", title: "Binary Search Trees & AVL Rotations", progress: 78, mastered: true },
    { id: "s-graphs", courseId: "c-cs204", title: "Graph Traversal (BFS, DFS & Dijkstra)", progress: 48, mastered: false },
    { id: "s-dp", courseId: "c-cs204", title: "Dynamic Programming Memoization", progress: 20, mastered: false },
    { id: "s-supply", courseId: "c-eco102", title: "Supply, Demand & Elasticity", progress: 90, mastered: true },
    { id: "s-eq", courseId: "c-eco102", title: "Consumer Surplus & Market Equilibrium", progress: 60, mastered: false },
  ],
  materials: [
    {
      id: "mat-1",
      courseId: "c-mat111",
      subjectId: "s-set",
      fileName: "Set_Theory_Lecture_04.pdf",
      fileSizeLabel: "1.4 MB",
      uploadedAt: "Nov 24, 2026",
      pages: 18,
      summaryStatus: "summarized",
      summary: {
        overview:
          "Covers formal set notation, subsets, power sets, Cartesian products, and algebraic proofs of De Morgan's laws using element-chasing arguments.",
        keyPoints: [
          "Two sets A and B are equal if and only if A is a subset of B and B is a subset of A.",
          "The cardinality of the power set P(A) for a finite set of size n is always 2^n.",
          "De Morgan's laws transform complements of unions into intersections of complements and vice versa.",
          "Russell's paradox illustrates why unrestricted set comprehension leads to contradictions.",
        ],
        definitions: [
          { term: "Power Set P(A)", meaning: "The set containing every possible subset of A, including the empty set and A itself." },
          { term: "Symmetric Difference (A Δ B)", meaning: "Elements belonging to A or B, but not their intersection." },
          { term: "Disjoint Sets", meaning: "Two sets whose intersection is the empty set (A ∩ B = ∅)." },
        ],
        revisionQuestions: [
          {
            question: "If |A| = 4, how many proper subsets does A contain?",
            answer: "2^4 - 1 = 15 proper subsets (excluding A itself).",
          },
          {
            question: "Prove that (A ∪ B)' = A' ∩ B' using element membership.",
            answer: "x ∈ (A ∪ B)' ⇔ x ∉ A ∪ B ⇔ (x ∉ A ∧ x ∉ B) ⇔ x ∈ A' ∩ B'.",
          },
        ],
        generatedAt: "Demo AI summary · Nov 24",
      },
    },
    {
      id: "mat-2",
      courseId: "c-cs204",
      subjectId: "s-graphs",
      fileName: "Graph_Traversal_Notes.pdf",
      fileSizeLabel: "2.1 MB",
      uploadedAt: "Nov 26, 2026",
      pages: 26,
      summaryStatus: "summarized",
      summary: {
        overview:
          "Compares adjacency lists and adjacency matrices for graph representation, then derives time and space complexity for BFS and DFS.",
        keyPoints: [
          "Adjacency lists take O(V + E) space and are optimal for sparse graphs.",
          "BFS uses a FIFO queue and guarantees shortest paths in unweighted graphs.",
          "DFS uses recursion or an explicit stack and enables topological sorting and cycle detection.",
        ],
        definitions: [
          { term: "Directed Acyclic Graph (DAG)", meaning: "A directed graph containing no directed cycles, supporting topological ordering." },
          { term: "Relaxation Step", meaning: "Updating a vertex's shortest-path estimate when a shorter path through an edge is discovered." },
        ],
        revisionQuestions: [
          {
            question: "Why does BFS find the shortest path in an unweighted graph?",
            answer: "BFS explores vertices in non-decreasing order of edge distance from the source vertex.",
          },
          {
            question: "What is the time complexity of DFS using an adjacency list?",
            answer: "O(V + E), since each vertex and edge is inspected a constant number of times.",
          },
        ],
        generatedAt: "Demo AI summary · Nov 26",
      },
    },
    {
      id: "mat-3",
      courseId: "c-eco102",
      subjectId: "s-eq",
      fileName: "Market_Equilibrium_Ch3.pdf",
      fileSizeLabel: "980 KB",
      uploadedAt: "Nov 22, 2026",
      pages: 14,
      summaryStatus: "idle",
    },
  ],
  timetable: [
    {
      id: "tt-1",
      day: "Mon",
      startTime: "08:00",
      endTime: "09:30",
      courseId: "c-mat111",
      subjectId: "s-rel",
      title: "MAT 111 Problem Set & Proofs",
      location: "Library Quiet Floor",
      kind: "Deep Study",
    },
    {
      id: "tt-2",
      day: "Tue",
      startTime: "14:00",
      endTime: "15:30",
      courseId: "c-cs204",
      subjectId: "s-graphs",
      title: "CS 204 Graph Lab & Coding",
      location: "CS Lab 2B",
      kind: "Lab",
    },
    {
      id: "tt-3",
      day: "Wed",
      startTime: "10:00",
      endTime: "11:30",
      courseId: "c-eco102",
      subjectId: "s-eq",
      title: "ECO 102 Equilibrium Reading",
      location: "Desk / Home",
      kind: "Lecture",
    },
    {
      id: "tt-4",
      day: "Thu",
      startTime: "16:00",
      endTime: "17:30",
      courseId: "c-cs204",
      subjectId: "s-dp",
      title: "Dynamic Programming Drill",
      location: "Study Room 4",
      kind: "Deep Study",
    },
    {
      id: "tt-5",
      day: "Fri",
      startTime: "08:00",
      endTime: "09:30",
      courseId: "c-mat111",
      subjectId: "s-set",
      title: "Set Theory & Midterm Review",
      location: "Desk / Home",
      kind: "Revision",
    },
    {
      id: "tt-6",
      day: "Sat",
      startTime: "10:30",
      endTime: "12:00",
      courseId: "c-eco102",
      subjectId: "s-eq",
      title: "Past Paper Practice Questions",
      location: "Desk / Home",
      kind: "Revision",
    },
  ],
  plans: [
    {
      id: "sp-1",
      horizon: "Daily",
      title: "Finish De Morgan's Laws proof sheet (6 problems)",
      courseId: "c-mat111",
      durationMinutes: 45,
      done: true,
      scheduledFor: "Today · 8:00 AM",
    },
    {
      id: "sp-2",
      horizon: "Daily",
      title: "Trace BFS queue states on 3 sample graphs",
      courseId: "c-cs204",
      durationMinutes: 50,
      done: false,
      scheduledFor: "Today · 3:00 PM",
    },
    {
      id: "sp-3",
      horizon: "Weekly",
      title: "Summarize Market_Equilibrium_Ch3.pdf & answer quiz",
      courseId: "c-eco102",
      durationMinutes: 60,
      done: false,
      scheduledFor: "This Saturday",
    },
    {
      id: "sp-4",
      horizon: "Weekly",
      title: "Complete 2 timed CS 204 past midterm sections",
      courseId: "c-cs204",
      durationMinutes: 90,
      done: false,
      scheduledFor: "This Sunday",
    },
  ],
  studyGoals: [
    {
      id: "sg-mat",
      courseId: "c-mat111",
      title: "Finish Discrete Math proof workbook before Midterm",
      targetHours: 12,
      loggedHours: 8.5,
      deadline: "Dec 11, 2026",
      done: false,
    },
    {
      id: "sg-cs",
      courseId: "c-cs204",
      title: "Complete all Graph & DP coding exercises",
      targetHours: 16,
      loggedHours: 10.5,
      deadline: "Dec 18, 2026",
      done: false,
    },
  ],
  exams: [
    {
      id: "ex-1",
      courseId: "c-mat111",
      title: "MAT 111 Midterm Examination",
      examDate: "2026-12-11",
      format: "In-person · Closed book (90 min)",
      location: "Hall B · Seat 14",
      topics: "Sets, Logic, Relations & Induction",
      readiness: 72,
    },
    {
      id: "ex-2",
      courseId: "c-cs204",
      title: "CS 204 Practical Algorithms Exam",
      examDate: "2026-12-18",
      format: "Lab coding assessment (120 min)",
      location: "Engineering Lab 3",
      topics: "Trees, Graphs, Shortest Paths & DP",
      readiness: 64,
    },
    {
      id: "ex-3",
      courseId: "c-eco102",
      title: "ECO 102 Micro Theory Quiz 2",
      examDate: "2026-12-04",
      format: "Short-answer + graphs (50 min)",
      location: "Auditorium 101",
      topics: "Elasticity, Consumer Surplus & Price Floors",
      readiness: 81,
    },
  ],
  sessions: [
    {
      id: "ss-1",
      courseId: "c-mat111",
      subjectId: "s-set",
      title: "Set Theory proof drills",
      durationMinutes: 75,
      completedAt: "Today · 8:00 AM",
      notes: "Completed 6 out of 6 exercises cleanly.",
    },
    {
      id: "ss-2",
      courseId: "c-cs204",
      subjectId: "s-graphs",
      title: "BFS & Adjacency List implementation",
      durationMinutes: 90,
      completedAt: "Yesterday · 4:15 PM",
      notes: "Passed all edge-case unit tests on disconnected graphs.",
    },
    {
      id: "ss-3",
      courseId: "c-eco102",
      subjectId: "s-supply",
      title: "Elasticity problem set review",
      durationMinutes: 60,
      completedAt: "Nov 25 · 11:00 AM",
      notes: "Reviewed cross-price elasticity graphs.",
    },
    {
      id: "ss-4",
      courseId: "c-mat111",
      subjectId: "s-rel",
      title: "Equivalence relations reading",
      durationMinutes: 55,
      completedAt: "Nov 24 · 9:00 AM",
      notes: "Need 2 more practice proofs on antisymmetry.",
    },
  ],
}

export function buildDemoSummaryForMaterial(
  fileName: string,
  courseTitle: string,
  subjectTitle: string,
  rawExcerpt?: string
): StudyMaterialSummary {
  const cleanTitle = fileName.replace(/\.[^/.]+$/, "").replace(/[_-]+/g, " ")
  const excerptLine = rawExcerpt
    ? ` Extracted text snippet: "${rawExcerpt.slice(0, 140).trim()}..."`
    : ""
  return {
    overview: `Demo AI summary generated for "${cleanTitle}" under ${courseTitle} (${subjectTitle}). Organizes core concepts into exam-ready takeaways and practice prompts.${excerptLine}`,
    keyPoints: [
      `Primary framework and core principles covered in ${cleanTitle}.`,
      `How ${subjectTitle} connects directly to broader ${courseTitle} problem sets.`,
      "Common exam pitfalls and step-by-step verification checks to review before deadlines.",
    ],
    definitions: [
      {
        term: `${subjectTitle} Core Concept`,
        meaning: `Foundational principle introduced in ${cleanTitle} for solving structured ${courseTitle} problems.`,
      },
      {
        term: "Verification Check",
        meaning: "Quick sanity test applied after solving a problem to catch boundary or sign errors.",
      },
    ],
    revisionQuestions: [
      {
        question: `What are the two main assumptions behind ${subjectTitle} in ${cleanTitle}?`,
        answer: "Demo answer: Verify boundary conditions first, then state the core invariant clearly before deriving the result.",
      },
      {
        question: `How would you apply ${cleanTitle} to an exam problem under time pressure?`,
        answer: "Demo answer: Break the prompt into known inputs, target output, and applicable theorem or algorithm.",
      },
    ],
    generatedAt: "Demo AI summary · Just now (no backend API connected)",
  }
}
