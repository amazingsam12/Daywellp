"use client"

import * as React from "react"
import {
  ArrowLeft,
  BookOpen,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  FileText,
  GraduationCap,
  Pencil,
  Play,
  Plus,
  Sparkles,
  Target,
  Trash2,
  Upload,
} from "lucide-react"
import type {
  StudyCourse,
  StudyExam,
  TaskKind,
  TaskPriority,
  TimetableDay,
  TimetableEvent,
} from "@/lib/daywell-data"
import { useDaywell } from "@/lib/daywell-store"
import { cn } from "@/lib/utils"

type StudyTab =
  | "dashboard"
  | "courses"
  | "materials"
  | "timetable"
  | "assignments"

const DAYS: TimetableDay[] = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

export function StudyWorkspacePage({ searchQuery }: { searchQuery: string }) {
  const {
    study,
    tasks,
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
    addTask,
    toggleTask,
    deleteTask,
    setActivePage,
    showNotice,
  } = useDaywell()

  const [tab, setRawTab] = React.useState<StudyTab>("dashboard")
  const [tabHistory, setTabHistory] = React.useState<StudyTab[]>([])

  const setTab = React.useCallback(
    (next: StudyTab) => {
      if (next === tab) return
      setTabHistory((prev) => [...prev.slice(-14), tab])
      setRawTab(next)
    },
    [tab]
  )

  const handleStudyBack = React.useCallback(() => {
    if (tabHistory.length > 0) {
      const previous = tabHistory[tabHistory.length - 1]
      setTabHistory((prev) => prev.slice(0, -1))
      setRawTab(previous)
    } else if (tab !== "dashboard") {
      setRawTab("dashboard")
    }
  }, [tabHistory, tab])
  const [selectedCourseId, setSelectedCourseId] = React.useState<string>("all")
  const [selectedMaterialId, setSelectedMaterialId] = React.useState<string>(
    study.materials[0]?.id ?? ""
  )
  const [revealedQuestions, setRevealedQuestions] = React.useState<Record<string, boolean>>({})
  const [summarizingId, setSummarizingId] = React.useState<string | null>(null)

  // Course modal state
  const [courseModalOpen, setCourseModalOpen] = React.useState(false)
  const [editingCourse, setEditingCourse] = React.useState<StudyCourse | null>(null)
  const [courseCode, setCourseCode] = React.useState("")
  const [courseTitle, setCourseTitle] = React.useState("")
  const [courseInstructor, setCourseInstructor] = React.useState("")
  const [courseHours, setCourseHours] = React.useState("6")
  const [courseColor, setCourseColor] = React.useState<StudyCourse["color"]>("green")

  // Subject inline add per course
  const [subjectInputs, setSubjectInputs] = React.useState<Record<string, string>>({})

  // Upload PDF state
  const [uploadCourseId, setUploadCourseId] = React.useState(
    study.courses[0]?.id ?? ""
  )
  const [uploadSubjectId, setUploadSubjectId] = React.useState("")
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  // Timetable modal/form state
  const [ttModalOpen, setTtModalOpen] = React.useState(false)
  const [editingTt, setEditingTt] = React.useState<TimetableEvent | null>(null)
  const [ttDay, setTtDay] = React.useState<TimetableDay>("Mon")
  const [ttStart, setTtStart] = React.useState("09:00")
  const [ttEnd, setTtEnd] = React.useState("10:30")
  const [ttCourseId, setTtCourseId] = React.useState(study.courses[0]?.id ?? "")
  const [ttTitle, setTtTitle] = React.useState("")
  const [ttLocation, setTtLocation] = React.useState("Desk / Library")
  const [ttKind, setTtKind] = React.useState<TimetableEvent["kind"]>("Deep Study")

  // Plan form state
  const [planHorizon, setPlanHorizon] = React.useState<"Daily" | "Weekly">("Daily")
  const [planTitle, setPlanTitle] = React.useState("")
  const [planCourseId, setPlanCourseId] = React.useState(study.courses[0]?.id ?? "")
  const [planMinutes, setPlanMinutes] = React.useState("45")

  // Study goal form state
  const [goalTitle, setGoalTitle] = React.useState("")
  const [goalCourseId, setGoalCourseId] = React.useState(study.courses[0]?.id ?? "")
  const [goalTargetHours, setGoalTargetHours] = React.useState("12")
  const [goalDeadline, setGoalDeadline] = React.useState("Dec 20, 2026")

  // Assignment / reminder form state
  const [taskTitle, setTaskTitle] = React.useState("")
  const [taskKind, setTaskKind] = React.useState<TaskKind>("assignment")
  const [taskCourseId, setTaskCourseId] = React.useState(study.courses[0]?.id ?? "")
  const [taskDue, setTaskDue] = React.useState("Dec 02")
  const [taskPriority, setTaskPriority] = React.useState<TaskPriority>("High")

  // Exam form/edit state
  const [examModalOpen, setExamModalOpen] = React.useState(false)
  const [editingExam, setEditingExam] = React.useState<StudyExam | null>(null)
  const [examCourseId, setExamCourseId] = React.useState(study.courses[0]?.id ?? "")
  const [examTitle, setExamTitle] = React.useState("")
  const [examDate, setExamDate] = React.useState("2026-12-15")
  const [examFormat, setExamFormat] = React.useState("In-person (90 min)")
  const [examLocation, setExamLocation] = React.useState("Main Hall")
  const [examTopics, setExamTopics] = React.useState("")

  // Log session modal
  const [sessionModalOpen, setSessionModalOpen] = React.useState(false)
  const [sessCourseId, setSessCourseId] = React.useState(study.courses[0]?.id ?? "")
  const [sessTitle, setSessTitle] = React.useState("")
  const [sessMinutes, setSessMinutes] = React.useState("50")
  const [sessNotes, setSessNotes] = React.useState("")

  React.useEffect(() => {
    if (!study.courses.some((c) => c.id === uploadCourseId) && study.courses[0]) {
      setUploadCourseId(study.courses[0].id)
    }
    const matchingSubjects = study.subjects.filter((s) => s.courseId === uploadCourseId)
    if (
      matchingSubjects.length > 0 &&
      !matchingSubjects.some((s) => s.id === uploadSubjectId)
    ) {
      setUploadSubjectId(matchingSubjects[0].id)
    }
  }, [study.courses, study.subjects, uploadCourseId, uploadSubjectId])

  React.useEffect(() => {
    if (!study.materials.some((m) => m.id === selectedMaterialId)) {
      setSelectedMaterialId(study.materials[0]?.id ?? "")
    }
  }, [study.materials, selectedMaterialId])

  const courseById = React.useMemo(
    () => new Map(study.courses.map((c) => [c.id, c])),
    [study.courses]
  )
  const subjectById = React.useMemo(
    () => new Map(study.subjects.map((s) => [s.id, s])),
    [study.subjects]
  )

  const totalStudyMinutes = study.sessions.reduce((acc, s) => acc + s.durationMinutes, 0)
  const totalStudyHours = (totalStudyMinutes / 60).toFixed(1)
  const weeklyTargetPct = Math.min(
    100,
    Math.round((totalStudyMinutes / 60 / Math.max(1, study.weeklyHourTarget)) * 100)
  )

  const studyTasks = tasks.filter((t) => t.category === "Education")
  const completedStudyTasks = studyTasks.filter((t) => t.done).length
  const summarizedCount = study.materials.filter((m) => m.summaryStatus === "summarized").length

  const q = searchQuery.trim().toLowerCase()
  const filteredMaterials = study.materials.filter((m) => {
    const courseMatch = selectedCourseId === "all" || m.courseId === selectedCourseId
    if (!courseMatch) return false
    if (!q) return true
    const c = courseById.get(m.courseId)
    const s = subjectById.get(m.subjectId)
    return (
      m.fileName.toLowerCase().includes(q) ||
      c?.code.toLowerCase().includes(q) ||
      c?.title.toLowerCase().includes(q) ||
      s?.title.toLowerCase().includes(q)
    )
  })

  const activeMaterial =
    study.materials.find((m) => m.id === selectedMaterialId) ?? filteredMaterials[0] ?? null

  const openCourseModal = (course?: StudyCourse) => {
    if (course) {
      setEditingCourse(course)
      setCourseCode(course.code)
      setCourseTitle(course.title)
      setCourseInstructor(course.instructor)
      setCourseHours(String(course.targetHoursPerWeek))
      setCourseColor(course.color)
    } else {
      setEditingCourse(null)
      setCourseCode("")
      setCourseTitle("")
      setCourseInstructor("")
      setCourseHours("5")
      setCourseColor("green")
    }
    setCourseModalOpen(true)
  }

  const saveCourse = (e: React.FormEvent) => {
    e.preventDefault()
    if (!courseCode.trim() || !courseTitle.trim()) return
    const payload = {
      code: courseCode.trim().toUpperCase(),
      title: courseTitle.trim(),
      instructor: courseInstructor.trim() || "Self-paced",
      targetHoursPerWeek: Math.max(1, Number(courseHours) || 5),
      color: courseColor,
      credits: 3,
    }
    if (editingCourse) {
      updateCourse(editingCourse.id, payload)
    } else {
      addCourse(payload)
    }
    setCourseModalOpen(false)
  }

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || !files.length) return
    const file = files[0]
    const targetCourseId = uploadCourseId || study.courses[0]?.id
    if (!targetCourseId) {
      showNotice("Create at least one course before uploading materials.")
      return
    }
    const targetSubjectId =
      uploadSubjectId ||
      study.subjects.find((s) => s.courseId === targetCourseId)?.id ||
      ""

    const sizeKB = Math.max(1, Math.round(file.size / 1024))
    const sizeLabel = sizeKB >= 1024 ? `${(sizeKB / 1024).toFixed(1)} MB` : `${sizeKB} KB`

    let rawExcerpt = ""
    if (file.type.startsWith("text/") || /\.(txt|md)$/i.test(file.name)) {
      try {
        rawExcerpt = await file.text()
      } catch {
        rawExcerpt = ""
      }
    }

    const newId = uploadStudyMaterial({
      courseId: targetCourseId,
      subjectId: targetSubjectId,
      fileName: file.name,
      fileSizeLabel: sizeLabel,
      pages: Math.max(4, Math.min(80, Math.round(sizeKB / 45) || 10)),
      rawExcerpt,
    })
    setSelectedMaterialId(newId)
    setTab("materials")
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  const handleRunDemoSummary = (materialId: string) => {
    setSummarizingId(materialId)
    setTimeout(() => {
      summarizeMaterialDemo(materialId)
      setSummarizingId(null)
    }, 650)
  }

  const openTimetableModal = (event?: TimetableEvent) => {
    if (event) {
      setEditingTt(event)
      setTtDay(event.day)
      setTtStart(event.startTime)
      setTtEnd(event.endTime)
      setTtCourseId(event.courseId)
      setTtTitle(event.title)
      setTtLocation(event.location)
      setTtKind(event.kind)
    } else {
      setEditingTt(null)
      setTtDay("Mon")
      setTtStart("09:00")
      setTtEnd("10:30")
      setTtCourseId(study.courses[0]?.id ?? "")
      setTtTitle("")
      setTtLocation("Library")
      setTtKind("Deep Study")
    }
    setTtModalOpen(true)
  }

  const saveTimetableEvent = (e: React.FormEvent) => {
    e.preventDefault()
    if (!ttTitle.trim() || !ttCourseId) return
    const payload = {
      day: ttDay,
      startTime: ttStart,
      endTime: ttEnd,
      courseId: ttCourseId,
      title: ttTitle.trim(),
      location: ttLocation.trim() || "Desk",
      kind: ttKind,
    }
    if (editingTt) updateTimetableEvent(editingTt.id, payload)
    else addTimetableEvent(payload)
    setTtModalOpen(false)
  }

  const openExamModal = (exam?: StudyExam) => {
    if (exam) {
      setEditingExam(exam)
      setExamCourseId(exam.courseId)
      setExamTitle(exam.title)
      setExamDate(exam.examDate)
      setExamFormat(exam.format)
      setExamLocation(exam.location)
      setExamTopics(exam.topics)
    } else {
      setEditingExam(null)
      setExamCourseId(study.courses[0]?.id ?? "")
      setExamTitle("")
      setExamDate("2026-12-15")
      setExamFormat("In-person (90 min)")
      setExamLocation("Main Hall")
      setExamTopics("")
    }
    setExamModalOpen(true)
  }

  const saveExam = (e: React.FormEvent) => {
    e.preventDefault()
    if (!examTitle.trim() || !examCourseId) return
    const payload = {
      courseId: examCourseId,
      title: examTitle.trim(),
      examDate,
      format: examFormat.trim() || "Exam",
      location: examLocation.trim() || "TBA",
      topics: examTopics.trim() || "Core syllabus topics",
      readiness: editingExam?.readiness ?? 50,
    }
    if (editingExam) updateExam(editingExam.id, payload)
    else addExam(payload)
    setExamModalOpen(false)
  }

  const daysUntil = (isoDate: string) => {
    const target = new Date(isoDate + "T09:00:00")
    const now = new Date("2026-11-27T09:00:00")
    const diff = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    return diff
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[12px] font-semibold text-[var(--primary)]">
            Study Template · Education Workspace
          </p>
          <h1 className="font-display mt-1 text-[28px] font-bold tracking-[-0.025em] text-[var(--foreground)]">
            Study Workspace
          </h1>
          <p className="mt-1 text-[14px] text-[var(--muted-foreground)]">
            Manage courses, syllabus subjects, PDF notes, demo AI summaries, timetables, exams, and
            study hours.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setSessCourseId(study.courses[0]?.id ?? "")
              setSessionModalOpen(true)
            }}
            className="inline-flex h-10 items-center gap-2 rounded-[8px] border border-[var(--border)] bg-[var(--card)] px-4 text-[13px] font-semibold text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
          >
            <Clock size={15} /> Log study session
          </button>
          <button
            type="button"
            onClick={() => setActivePage("Focus")}
            className="inline-flex h-10 items-center gap-2 rounded-[8px] border-0 bg-[var(--primary)] px-4 text-[13px] font-semibold text-white hover:bg-[var(--primary-hover)]"
          >
            <Play size={15} /> Start study focus
          </button>
        </div>
      </div>

      {/* Sub-navigation tabs */}
      <div className="flex flex-wrap items-center gap-1 rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-1.5">
        {(tabHistory.length > 0 || tab !== "dashboard") && (
          <button
            type="button"
            onClick={handleStudyBack}
            className="inline-flex items-center gap-1.5 rounded-[7px] border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 text-[12.5px] font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--ring)] hover:bg-[var(--surface-hover)]"
          >
            <ArrowLeft size={13} /> Back
          </button>
        )}
        {(
          [
            ["dashboard", "Progress Dashboard"],
            ["courses", "Courses & Subjects"],
            ["materials", "PDF Materials & AI Summary (Demo)"],
            ["timetable", "Timetable & Study Plans"],
            ["assignments", "Assignments, Goals & Exams"],
          ] as const
        ).map(([id, label]) => (
          <button
            type="button"
            key={id}
            onClick={() => setTab(id)}
            className={cn(
              "rounded-[7px] border-0 px-3.5 py-2 text-[13px] font-semibold whitespace-nowrap transition-colors",
              tab === id
                ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                : "bg-transparent text-[var(--muted-foreground)] hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: STUDY PROGRESS DASHBOARD */}
      {tab === "dashboard" && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-4">
              <div className="flex items-center justify-between text-[12px] font-medium text-[var(--muted-foreground)]">
                <span>Study hours logged</span>
                <Clock size={16} className="text-[var(--primary)]" />
              </div>
              <div className="tabular-nums mt-2 text-[26px] font-bold text-[var(--foreground)]">
                {totalStudyHours}h
              </div>
              <div className="mt-1 text-[12px] text-[var(--muted-foreground)]">
                {weeklyTargetPct}% of {study.weeklyHourTarget}h weekly target
              </div>
            </div>

            <div className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-4">
              <div className="flex items-center justify-between text-[12px] font-medium text-[var(--muted-foreground)]">
                <span>Completed sessions</span>
                <CheckCircle2 size={16} className="text-[var(--primary)]" />
              </div>
              <div className="tabular-nums mt-2 text-[26px] font-bold text-[var(--foreground)]">
                {study.sessions.length}
              </div>
              <div className="mt-1 text-[12px] text-[var(--muted-foreground)]">
                Across {study.courses.length} active courses
              </div>
            </div>

            <div className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-4">
              <div className="flex items-center justify-between text-[12px] font-medium text-[var(--muted-foreground)]">
                <span>Study materials</span>
                <FileText size={16} className="text-[#2f6eb5]" />
              </div>
              <div className="tabular-nums mt-2 text-[26px] font-bold text-[var(--foreground)]">
                {study.materials.length}
              </div>
              <div className="mt-1 text-[12px] text-[var(--muted-foreground)]">
                {summarizedCount} summarized (demo AI)
              </div>
            </div>

            <div className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-4">
              <div className="flex items-center justify-between text-[12px] font-medium text-[var(--muted-foreground)]">
                <span>Study tasks done</span>
                <GraduationCap size={16} className="text-[#b97c1e]" />
              </div>
              <div className="tabular-nums mt-2 text-[26px] font-bold text-[var(--foreground)]">
                {completedStudyTasks} / {studyTasks.length}
              </div>
              <div className="mt-1 text-[12px] text-[var(--muted-foreground)]">
                Synced with Daily Planner
              </div>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
            {/* Course progress & hours breakdown */}
            <div className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-5">
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-3.5">
                <div>
                  <h2 className="text-[16px] font-bold text-[var(--foreground)]">
                    Course progress & weekly hours
                  </h2>
                  <p className="text-[12px] text-[var(--muted-foreground)]">
                    Hours logged vs weekly target per enrolled course
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTab("courses")}
                  className="border-0 bg-transparent text-[13px] font-semibold text-[var(--primary)] hover:underline"
                >
                  Manage courses
                </button>
              </div>

              <div className="mt-4 space-y-4">
                {study.courses.map((course) => {
                  const courseMinutes = study.sessions
                    .filter((s) => s.courseId === course.id)
                    .reduce((sum, s) => sum + s.durationMinutes, 0)
                  const courseHoursVal = Number((courseMinutes / 60).toFixed(1))
                  const courseSubjects = study.subjects.filter((s) => s.courseId === course.id)
                  const avgMastery = courseSubjects.length
                    ? Math.round(
                        courseSubjects.reduce((acc, s) => acc + s.progress, 0) /
                          courseSubjects.length
                      )
                    : 0
                  const pct = Math.min(
                    100,
                    Math.round((courseHoursVal / Math.max(1, course.targetHoursPerWeek)) * 100)
                  )
                  return (
                    <div key={course.id} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-[13px]">
                        <div className="min-w-0">
                          <span className="font-mono text-[12px] font-semibold text-[var(--primary)]">
                            {course.code}
                          </span>
                          <span className="mx-1.5 text-[var(--subtle-foreground)]">·</span>
                          <span className="font-semibold text-[var(--foreground)]">
                            {course.title}
                          </span>
                        </div>
                        <span className="tabular-nums shrink-0 text-[12px] font-semibold text-[var(--muted-foreground)]">
                          {courseHoursVal}h / {course.targetHoursPerWeek}h · {avgMastery}% syllabus
                        </span>
                      </div>
                      <div className="progress-track">
                        <div
                          className={cn(
                            "progress-fill",
                            course.color === "blue" && "blue",
                            course.color === "amber" && "amber",
                            course.color === "rose" && "rose"
                          )}
                          style={{ width: `${Math.max(8, pct)}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Upcoming exams */}
            <div className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-5">
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-3.5">
                <div>
                  <h2 className="text-[16px] font-bold text-[var(--foreground)]">
                    Upcoming exams
                  </h2>
                  <p className="text-[12px] text-[var(--muted-foreground)]">
                    Dates, locations & readiness
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTab("assignments")}
                  className="border-0 bg-transparent text-[13px] font-semibold text-[var(--primary)] hover:underline"
                >
                  Edit exams
                </button>
              </div>

              <div className="mt-4 space-y-3">
                {study.exams.map((exam) => {
                  const c = courseById.get(exam.courseId)
                  const days = daysUntil(exam.examDate)
                  return (
                    <div
                      key={exam.id}
                      className="rounded-[8px] border border-[var(--border)] bg-[var(--surface-subtle)] p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-semibold text-[var(--primary)]">
                          {c?.code ?? "COURSE"} · {exam.examDate}
                        </span>
                        <span className="tabular-nums text-[12px] font-bold text-[var(--foreground)]">
                          {days >= 0 ? `${days} days left` : "Completed"}
                        </span>
                      </div>
                      <div className="mt-1 text-[14px] font-semibold text-[var(--foreground)]">
                        {exam.title}
                      </div>
                      <div className="mt-1 text-[12px] text-[var(--muted-foreground)]">
                        {exam.topics}
                      </div>
                      <div className="mt-2.5 flex items-center gap-2">
                        <div className="progress-track flex-1">
                          <div
                            className="progress-fill"
                            style={{ width: `${exam.readiness}%` }}
                          />
                        </div>
                        <span className="tabular-nums text-[11px] font-semibold text-[var(--muted-foreground)]">
                          {exam.readiness}% ready
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Recent completed study sessions & today's study plans */}
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-5">
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-3.5">
                <h2 className="text-[16px] font-bold text-[var(--foreground)]">
                  Completed study sessions
                </h2>
                <button
                  type="button"
                  onClick={() => setSessionModalOpen(true)}
                  className="inline-flex items-center gap-1 border-0 bg-transparent text-[13px] font-semibold text-[var(--primary)] hover:underline"
                >
                  <Plus size={14} /> Log session
                </button>
              </div>
              <div className="divide-y divide-[var(--border)]">
                {study.sessions.slice(0, 5).map((sess) => {
                  const c = courseById.get(sess.courseId)
                  return (
                    <div key={sess.id} className="flex items-start justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <div className="text-[13px] font-semibold text-[var(--foreground)]">
                          {sess.title}
                        </div>
                        <div className="mt-0.5 text-[12px] text-[var(--muted-foreground)]">
                          {c?.code ?? "Study"} · {sess.completedAt}
                        </div>
                        {sess.notes && (
                          <p className="mt-1 text-[12px] text-[var(--subtle-foreground)]">
                            {sess.notes}
                          </p>
                        )}
                      </div>
                      <span className="tabular-nums shrink-0 text-[13px] font-bold text-[var(--primary)]">
                        {sess.durationMinutes} min
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-5">
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-3.5">
                <h2 className="text-[16px] font-bold text-[var(--foreground)]">
                  Daily & weekly study plan
                </h2>
                <button
                  type="button"
                  onClick={() => setTab("timetable")}
                  className="border-0 bg-transparent text-[13px] font-semibold text-[var(--primary)] hover:underline"
                >
                  Open planner
                </button>
              </div>
              <div className="divide-y divide-[var(--border)]">
                {study.plans.map((item) => {
                  const c = courseById.get(item.courseId)
                  return (
                    <div key={item.id} className="flex items-center gap-3 py-3">
                      <button
                        type="button"
                        onClick={() => toggleStudyPlan(item.id)}
                        aria-label={`Toggle ${item.title}`}
                        className={cn(
                          "grid h-5 w-5 shrink-0 place-items-center rounded-[5px] border",
                          item.done
                            ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                            : "border-[var(--input)] bg-transparent text-transparent"
                        )}
                      >
                        <Check size={13} />
                      </button>
                      <div className="min-w-0 flex-1">
                        <div
                          className={cn(
                            "text-[13px] font-semibold",
                            item.done
                              ? "text-[var(--subtle-foreground)] line-through"
                              : "text-[var(--foreground)]"
                          )}
                        >
                          {item.title}
                        </div>
                        <div className="text-[12px] text-[var(--muted-foreground)]">
                          {item.horizon} · {c?.code ?? "Study"} · {item.scheduledFor}
                        </div>
                      </div>
                      <span className="tabular-nums text-[12px] font-semibold text-[var(--muted-foreground)]">
                        {item.durationMinutes}m
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: COURSES & SUBJECTS */}
      {tab === "courses" && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[18px] font-bold text-[var(--foreground)]">
                Courses & syllabus subjects
              </h2>
              <p className="text-[13px] text-[var(--muted-foreground)]">
                Add, edit, or remove courses and break each course down into subjects.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openCourseModal()}
              className="inline-flex h-10 items-center gap-2 rounded-[8px] border-0 bg-[var(--primary)] px-4 text-[13px] font-semibold text-white hover:bg-[var(--primary-hover)]"
            >
              <Plus size={16} /> Add course
            </button>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            {study.courses.map((course) => {
              const subjects = study.subjects.filter((s) => s.courseId === course.id)
              const materialCount = study.materials.filter((m) => m.courseId === course.id).length
              const subjectDraft = subjectInputs[course.id] ?? ""

              return (
                <div
                  key={course.id}
                  className="flex flex-col rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-5"
                >
                  <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
                    <div>
                      <div className="flex items-center gap-2 text-[12px] font-semibold text-[var(--primary)]">
                        <span className="font-mono">{course.code}</span>
                        <span aria-hidden="true">·</span>
                        <span>{course.targetHoursPerWeek}h / week target</span>
                        <span aria-hidden="true">·</span>
                        <span>{materialCount} PDFs</span>
                      </div>
                      <h3 className="mt-1 text-[17px] font-bold text-[var(--foreground)]">
                        {course.title}
                      </h3>
                      <p className="text-[12px] text-[var(--muted-foreground)]">
                        Instructor: {course.instructor}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openCourseModal(course)}
                        aria-label={`Edit ${course.code}`}
                        className="grid h-8 w-8 place-items-center rounded-[7px] border border-[var(--border)] bg-transparent text-[var(--muted-foreground)] hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteCourse(course.id)}
                        aria-label={`Delete ${course.code}`}
                        className="grid h-8 w-8 place-items-center rounded-[7px] border border-[var(--border)] bg-transparent text-[var(--muted-foreground)] hover:bg-[var(--surface-hover)] hover:text-[var(--destructive)]"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Subjects under course */}
                  <div className="mt-4 flex-1 space-y-2.5">
                    <div className="text-[12px] font-semibold text-[var(--muted-foreground)]">
                      Subjects & topics ({subjects.length})
                    </div>
                    {subjects.length === 0 ? (
                      <p className="text-[13px] text-[var(--subtle-foreground)]">
                        No subjects added yet. Add your first topic below.
                      </p>
                    ) : (
                      subjects.map((subj) => (
                        <div
                          key={subj.id}
                          className="flex items-center gap-2.5 rounded-[8px] border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2"
                        >
                          <button
                            type="button"
                            onClick={() =>
                              updateSubject(subj.id, {
                                mastered: !subj.mastered,
                                progress: !subj.mastered ? 100 : 50,
                              })
                            }
                            aria-label={`Mark ${subj.title} mastered`}
                            className={cn(
                              "grid h-5 w-5 shrink-0 place-items-center rounded-[5px] border",
                              subj.mastered
                                ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                                : "border-[var(--input)] bg-[var(--card)] text-transparent"
                            )}
                          >
                            <Check size={12} />
                          </button>
                          <span
                            className={cn(
                              "min-w-0 flex-1 text-[13px] font-medium",
                              subj.mastered
                                ? "text-[var(--muted-foreground)] line-through"
                                : "text-[var(--foreground)]"
                            )}
                          >
                            {subj.title}
                          </span>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={subj.progress}
                            aria-label={`${subj.title} progress`}
                            onChange={(e) => {
                              const val = Number(e.target.value)
                              updateSubject(subj.id, {
                                progress: val,
                                mastered: val === 100,
                              })
                            }}
                            className="w-16 accent-[var(--primary)]"
                          />
                          <span className="tabular-nums w-9 text-right text-[12px] font-semibold text-[var(--muted-foreground)]">
                            {subj.progress}%
                          </span>
                          <button
                            type="button"
                            onClick={() => deleteSubject(subj.id)}
                            aria-label={`Remove ${subj.title}`}
                            className="grid h-6 w-6 place-items-center rounded border-0 bg-transparent text-[var(--subtle-foreground)] hover:text-[var(--destructive)]"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Add subject input */}
                  <div className="mt-4 flex gap-2 border-t border-[var(--border)] pt-3.5">
                    <input
                      type="text"
                      value={subjectDraft}
                      onChange={(e) =>
                        setSubjectInputs((prev) => ({ ...prev, [course.id]: e.target.value }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && subjectDraft.trim()) {
                          e.preventDefault()
                          addSubject(course.id, subjectDraft)
                          setSubjectInputs((prev) => ({ ...prev, [course.id]: "" }))
                        }
                      }}
                      placeholder="Add subject or chapter under this course..."
                      className="h-9 min-w-0 flex-1 rounded-[7px] border border-[var(--input)] bg-[var(--card)] px-3 text-[13px] text-[var(--foreground)] outline-none focus:border-[var(--ring)]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!subjectDraft.trim()) return
                        addSubject(course.id, subjectDraft)
                        setSubjectInputs((prev) => ({ ...prev, [course.id]: "" }))
                      }}
                      className="inline-flex h-9 items-center gap-1 rounded-[7px] border border-[var(--border)] bg-[var(--surface-subtle)] px-3 text-[12px] font-semibold text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
                    >
                      <Plus size={14} /> Add subject
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* TAB 3: STUDY MATERIALS & AI PDF SUMMARIZATION (DEMO) */}
      {tab === "materials" && (
        <div className="space-y-5">
          {/* Upload bar with explicit demo disclosure */}
          <div className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-5">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border)] pb-4">
              <div>
                <h2 className="text-[17px] font-bold text-[var(--foreground)]">
                  Upload PDF study materials & summarize
                </h2>
                <p className="mt-1 text-[13px] text-[var(--muted-foreground)]">
                  Organize lecture PDFs by course and subject.{" "}
                  <strong className="font-semibold text-[var(--foreground)]">
                    Demo AI processing:
                  </strong>{" "}
                  PDF storage and AI summarization run as a frontend simulation until file storage
                  and AI APIs are connected.
                </p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf,.txt,.md"
                onChange={(e) => handleFileUpload(e.target.files)}
                className="hidden"
              />
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-[var(--muted-foreground)]">
                  Assign to course
                </label>
                <select
                  value={uploadCourseId}
                  onChange={(e) => setUploadCourseId(e.target.value)}
                  className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--card)] px-3 text-[13px] text-[var(--foreground)]"
                >
                  {study.courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code} — {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-semibold text-[var(--muted-foreground)]">
                  Assign to subject
                </label>
                <select
                  value={uploadSubjectId}
                  onChange={(e) => setUploadSubjectId(e.target.value)}
                  className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--card)] px-3 text-[13px] text-[var(--foreground)]"
                >
                  {study.subjects
                    .filter((s) => s.courseId === uploadCourseId)
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                      </option>
                    ))}
                  {study.subjects.filter((s) => s.courseId === uploadCourseId).length === 0 && (
                    <option value="">General course notes</option>
                  )}
                </select>
              </div>

              <div className="flex items-end">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-[8px] border-0 bg-[var(--primary)] px-4 text-[13px] font-semibold text-white hover:bg-[var(--primary-hover)]"
                >
                  <Upload size={15} /> Choose PDF file
                </button>
              </div>
            </div>
          </div>

          {/* Filter by course + Split library and AI summary view */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCourseId("all")}
              className={cn(
                "rounded-[8px] border px-3 py-1.5 text-[12px] font-semibold",
                selectedCourseId === "all"
                  ? "border-[var(--primary)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                  : "border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)]"
              )}
            >
              All courses ({study.materials.length})
            </button>
            {study.courses.map((c) => (
              <button
                type="button"
                key={c.id}
                onClick={() => setSelectedCourseId(c.id)}
                className={cn(
                  "rounded-[8px] border px-3 py-1.5 text-[12px] font-semibold",
                  selectedCourseId === c.id
                    ? "border-[var(--primary)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                    : "border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)]"
                )}
              >
                {c.code}
              </button>
            ))}
          </div>

          <div className="grid gap-5 lg:grid-cols-[0.95fr_1.35fr]">
            {/* Material list */}
            <div className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-4">
              <h3 className="border-b border-[var(--border)] pb-3 text-[15px] font-bold text-[var(--foreground)]">
                Uploaded materials ({filteredMaterials.length})
              </h3>
              <div className="mt-3 space-y-2.5">
                {filteredMaterials.map((mat) => {
                  const c = courseById.get(mat.courseId)
                  const s = subjectById.get(mat.subjectId)
                  const active = activeMaterial?.id === mat.id
                  return (
                    <div
                      key={mat.id}
                      onClick={() => setSelectedMaterialId(mat.id)}
                      className={cn(
                        "cursor-pointer rounded-[8px] border p-3 transition-colors",
                        active
                          ? "border-[var(--primary)] bg-[var(--accent)]"
                          : "border-[var(--border)] bg-[var(--surface-subtle)] hover:bg-[var(--surface-hover)]"
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <FileText size={15} className="shrink-0 text-[var(--primary)]" />
                            <span className="truncate text-[13px] font-semibold text-[var(--foreground)]">
                              {mat.fileName}
                            </span>
                          </div>
                          <div className="mt-1 text-[12px] text-[var(--muted-foreground)]">
                            {c?.code ?? "Course"} · {s?.title ?? "General"}
                          </div>
                          <div className="mt-1 text-[11px] font-medium text-[var(--subtle-foreground)]">
                            {mat.pages} pages · {mat.fileSizeLabel} ·{" "}
                            {mat.summaryStatus === "summarized"
                              ? "Demo AI summarized"
                              : "Ready to summarize"}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            deleteMaterial(mat.id)
                          }}
                          aria-label={`Delete ${mat.fileName}`}
                          className="grid h-7 w-7 shrink-0 place-items-center rounded border-0 bg-transparent text-[var(--subtle-foreground)] hover:text-[var(--destructive)]"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  )
                })}
                {filteredMaterials.length === 0 && (
                  <p className="py-6 text-center text-[13px] text-[var(--muted-foreground)]">
                    No materials match this filter. Upload a PDF above to get started.
                  </p>
                )}
              </div>
            </div>

            {/* AI PDF Summarization Panel */}
            <div className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-5">
              {activeMaterial ? (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
                    <div>
                      <p className="text-[12px] font-semibold text-[var(--primary)]">
                        AI PDF Summarizer · Demo Simulation
                      </p>
                      <h3 className="mt-0.5 text-[18px] font-bold text-[var(--foreground)]">
                        {activeMaterial.fileName}
                      </h3>
                      <p className="text-[12px] text-[var(--muted-foreground)]">
                        {courseById.get(activeMaterial.courseId)?.title} ·{" "}
                        {subjectById.get(activeMaterial.subjectId)?.title ?? "General notes"}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={summarizingId === activeMaterial.id}
                      onClick={() => handleRunDemoSummary(activeMaterial.id)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border-0 bg-[var(--primary)] px-3.5 text-[13px] font-semibold text-white hover:bg-[var(--primary-hover)] disabled:opacity-60"
                    >
                      <Sparkles size={14} />
                      {summarizingId === activeMaterial.id
                        ? "Generating demo..."
                        : activeMaterial.summaryStatus === "summarized"
                          ? "Regenerate (Demo)"
                          : "Summarize PDF (Demo)"}
                    </button>
                  </div>

                  {activeMaterial.summary ? (
                    <div className="space-y-5">
                      <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface-subtle)] p-4">
                        <div className="text-[12px] font-bold tracking-[0.04em] text-[var(--primary)]">
                          SUMMARY OVERVIEW
                        </div>
                        <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--foreground)]">
                          {activeMaterial.summary.overview}
                        </p>
                      </div>

                      <div>
                        <h4 className="text-[14px] font-bold text-[var(--foreground)]">
                          Key points
                        </h4>
                        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[13px] text-[var(--muted-foreground)]">
                          {activeMaterial.summary.keyPoints.map((pt, i) => (
                            <li key={i}>{pt}</li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h4 className="text-[14px] font-bold text-[var(--foreground)]">
                          Important definitions
                        </h4>
                        <div className="mt-2 divide-y divide-[var(--border)] rounded-[8px] border border-[var(--border)]">
                          {activeMaterial.summary.definitions.map((def, i) => (
                            <div key={i} className="p-3">
                              <div className="text-[13px] font-semibold text-[var(--foreground)]">
                                {def.term}
                              </div>
                              <div className="mt-0.5 text-[12px] text-[var(--muted-foreground)]">
                                {def.meaning}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h4 className="text-[14px] font-bold text-[var(--foreground)]">
                          Revision questions (click to reveal answer)
                        </h4>
                        <div className="mt-2 space-y-2.5">
                          {activeMaterial.summary.revisionQuestions.map((rq, i) => {
                            const key = `${activeMaterial.id}-${i}`
                            const open = !!revealedQuestions[key]
                            return (
                              <div
                                key={key}
                                className="rounded-[8px] border border-[var(--border)] bg-[var(--surface-subtle)] p-3.5"
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <div className="text-[13px] font-semibold text-[var(--foreground)]">
                                    Q{i + 1}. {rq.question}
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setRevealedQuestions((prev) => ({
                                        ...prev,
                                        [key]: !prev[key],
                                      }))
                                    }
                                    className="shrink-0 rounded border border-[var(--border)] bg-[var(--card)] px-2.5 py-1 text-[11px] font-semibold text-[var(--primary)]"
                                  >
                                    {open ? "Hide answer" : "Show answer"}
                                  </button>
                                </div>
                                {open && (
                                  <p className="mt-2 border-t border-[var(--border)] pt-2 text-[12px] text-[var(--muted-foreground)]">
                                    {rq.answer}
                                  </p>
                                )}
                              </div>
                            )
                          })}
                        </div>
                      </div>

                      <p className="text-[11px] text-[var(--subtle-foreground)]">
                        {activeMaterial.summary.generatedAt}
                      </p>
                    </div>
                  ) : (
                    <div className="rounded-[8px] border border-dashed border-[var(--border)] p-8 text-center">
                      <Sparkles size={24} className="mx-auto text-[var(--primary)]" />
                      <h4 className="mt-3 text-[15px] font-bold text-[var(--foreground)]">
                        Ready to generate demo study notes
                      </h4>
                      <p className="mx-auto mt-1 max-w-md text-[13px] text-[var(--muted-foreground)]">
                        Click &ldquo;Summarize PDF (Demo)&rdquo; above to simulate extracting a
                        summary, key points, definitions, and revision questions for this file.
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <p className="py-10 text-center text-[13px] text-[var(--muted-foreground)]">
                  Select or upload a study material to inspect its AI summary.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: WEEKLY TIMETABLE & STUDY PLANS */}
      {tab === "timetable" && (
        <div className="space-y-6">
          <div className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
              <div>
                <h2 className="text-[18px] font-bold text-[var(--foreground)]">
                  Weekly study timetable
                </h2>
                <p className="text-[13px] text-[var(--muted-foreground)]">
                  Click any slot to customize, or add recurring lectures, labs, and revision blocks.
                </p>
              </div>
              <button
                type="button"
                onClick={() => openTimetableModal()}
                className="inline-flex h-10 items-center gap-2 rounded-[8px] border-0 bg-[var(--primary)] px-4 text-[13px] font-semibold text-white hover:bg-[var(--primary-hover)]"
              >
                <Plus size={15} /> Add timetable slot
              </button>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
              {DAYS.map((day) => {
                const slots = study.timetable
                  .filter((e) => e.day === day)
                  .sort((a, b) => a.startTime.localeCompare(b.startTime))
                return (
                  <div
                    key={day}
                    className="flex flex-col rounded-[8px] border border-[var(--border)] bg-[var(--surface-subtle)] p-3"
                  >
                    <div className="mb-2.5 flex items-center justify-between border-b border-[var(--border)] pb-2">
                      <span className="text-[13px] font-bold text-[var(--foreground)]">{day}</span>
                      <span className="tabular-nums text-[11px] font-medium text-[var(--muted-foreground)]">
                        {slots.length}
                      </span>
                    </div>
                    <div className="space-y-2">
                      {slots.map((slot) => {
                        const c = courseById.get(slot.courseId)
                        return (
                          <div
                            key={slot.id}
                            className="rounded-[7px] border border-[var(--border)] bg-[var(--card)] p-2.5"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-mono text-[10px] font-semibold text-[var(--primary)]">
                                {slot.startTime}–{slot.endTime}
                              </span>
                              <div className="flex items-center gap-0.5">
                                <button
                                  type="button"
                                  onClick={() => openTimetableModal(slot)}
                                  aria-label={`Edit ${slot.title}`}
                                  className="grid h-6 w-6 place-items-center rounded border-0 bg-transparent text-[var(--subtle-foreground)] hover:text-[var(--foreground)]"
                                >
                                  <Pencil size={11} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteTimetableEvent(slot.id)}
                                  aria-label={`Delete ${slot.title}`}
                                  className="grid h-6 w-6 place-items-center rounded border-0 bg-transparent text-[var(--subtle-foreground)] hover:text-[var(--destructive)]"
                                >
                                  <Trash2 size={11} />
                                </button>
                              </div>
                            </div>
                            <div className="mt-1 text-[12px] font-semibold leading-snug text-[var(--foreground)]">
                              {slot.title}
                            </div>
                            <div className="mt-1 text-[11px] text-[var(--muted-foreground)]">
                              {c?.code ?? "Study"} · {slot.kind}
                            </div>
                          </div>
                        )
                      })}
                      {slots.length === 0 && (
                        <p className="py-4 text-center text-[11px] text-[var(--subtle-foreground)]">
                          Open day
                        </p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Daily & Weekly Study Plans */}
          <div className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-5">
            <h2 className="text-[17px] font-bold text-[var(--foreground)]">
              Daily & weekly study plans
            </h2>
            <p className="mt-0.5 text-[13px] text-[var(--muted-foreground)]">
              Plan focused daily study actions and weekly deliverables across courses.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!planTitle.trim() || !planCourseId) return
                addStudyPlan({
                  horizon: planHorizon,
                  title: planTitle.trim(),
                  courseId: planCourseId,
                  durationMinutes: Math.max(15, Number(planMinutes) || 45),
                  scheduledFor: planHorizon === "Daily" ? "Today" : "This week",
                })
                setPlanTitle("")
              }}
              className="mt-4 grid gap-2.5 sm:grid-cols-[110px_1fr_160px_90px_auto]"
            >
              <select
                value={planHorizon}
                onChange={(e) => setPlanHorizon(e.target.value as "Daily" | "Weekly")}
                className="h-10 rounded-[8px] border border-[var(--input)] bg-[var(--card)] px-2.5 text-[13px] text-[var(--foreground)]"
              >
                <option value="Daily">Daily</option>
                <option value="Weekly">Weekly</option>
              </select>
              <input
                type="text"
                value={planTitle}
                onChange={(e) => setPlanTitle(e.target.value)}
                placeholder="Add study plan action (e.g. Review Chapter 4 proofs)..."
                className="h-10 rounded-[8px] border border-[var(--input)] bg-[var(--card)] px-3 text-[13px] text-[var(--foreground)] outline-none focus:border-[var(--ring)]"
              />
              <select
                value={planCourseId}
                onChange={(e) => setPlanCourseId(e.target.value)}
                className="h-10 rounded-[8px] border border-[var(--input)] bg-[var(--card)] px-2.5 text-[13px] text-[var(--foreground)]"
              >
                {study.courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={10}
                step={5}
                value={planMinutes}
                onChange={(e) => setPlanMinutes(e.target.value)}
                className="h-10 rounded-[8px] border border-[var(--input)] bg-[var(--card)] px-2.5 text-[13px] text-[var(--foreground)]"
                aria-label="Duration minutes"
              />
              <button
                type="submit"
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[8px] border-0 bg-[var(--primary)] px-4 text-[13px] font-semibold text-white hover:bg-[var(--primary-hover)]"
              >
                <Plus size={15} /> Add plan
              </button>
            </form>

            <div className="mt-4 divide-y divide-[var(--border)]">
              {study.plans.map((p) => {
                const c = courseById.get(p.courseId)
                return (
                  <div key={p.id} className="flex items-center gap-3 py-3">
                    <button
                      type="button"
                      onClick={() => toggleStudyPlan(p.id)}
                      className={cn(
                        "grid h-5 w-5 shrink-0 place-items-center rounded-[5px] border",
                        p.done
                          ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                          : "border-[var(--input)] bg-transparent text-transparent"
                      )}
                    >
                      <Check size={12} />
                    </button>
                    <div className="min-w-0 flex-1">
                      <div
                        className={cn(
                          "text-[13px] font-semibold",
                          p.done
                            ? "text-[var(--subtle-foreground)] line-through"
                            : "text-[var(--foreground)]"
                        )}
                      >
                        {p.title}
                      </div>
                      <div className="text-[12px] text-[var(--muted-foreground)]">
                        {p.horizon} plan · {c?.code ?? "Course"} · {p.durationMinutes} min
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteStudyPlan(p.id)}
                      aria-label={`Remove ${p.title}`}
                      className="grid h-8 w-8 place-items-center rounded border-0 bg-transparent text-[var(--subtle-foreground)] hover:text-[var(--destructive)]"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: ASSIGNMENTS, GOALS & EXAMS */}
      {tab === "assignments" && (
        <div className="space-y-6">
          {/* Assignments, tasks & reminders */}
          <div className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-5">
            <h2 className="text-[17px] font-bold text-[var(--foreground)]">
              Assignments, study tasks & reminders
            </h2>
            <p className="mt-0.5 text-[13px] text-[var(--muted-foreground)]">
              Connected directly to your main Daily Planner and Overview dashboard.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!taskTitle.trim()) return
                addTask({
                  title: taskTitle.trim(),
                  time: "3:00 PM",
                  dueDate: taskDue.trim() || "Upcoming",
                  category: "Education",
                  priority: taskPriority,
                  kind: taskKind,
                  courseId: taskCourseId || undefined,
                })
                setTaskTitle("")
              }}
              className="mt-4 grid gap-2.5 sm:grid-cols-[125px_1fr_130px_110px_100px_auto]"
            >
              <select
                value={taskKind}
                onChange={(e) => setTaskKind(e.target.value as TaskKind)}
                className="h-10 rounded-[8px] border border-[var(--input)] bg-[var(--card)] px-2.5 text-[13px] text-[var(--foreground)]"
              >
                <option value="assignment">Assignment</option>
                <option value="study">Study task</option>
                <option value="reminder">Reminder</option>
              </select>
              <input
                type="text"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                placeholder="e.g. Submit CS 204 lab report..."
                className="h-10 rounded-[8px] border border-[var(--input)] bg-[var(--card)] px-3 text-[13px] text-[var(--foreground)] outline-none focus:border-[var(--ring)]"
              />
              <select
                value={taskCourseId}
                onChange={(e) => setTaskCourseId(e.target.value)}
                className="h-10 rounded-[8px] border border-[var(--input)] bg-[var(--card)] px-2.5 text-[13px] text-[var(--foreground)]"
              >
                {study.courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={taskDue}
                onChange={(e) => setTaskDue(e.target.value)}
                placeholder="Due date"
                className="h-10 rounded-[8px] border border-[var(--input)] bg-[var(--card)] px-2.5 text-[13px] text-[var(--foreground)]"
              />
              <select
                value={taskPriority}
                onChange={(e) => setTaskPriority(e.target.value as TaskPriority)}
                className="h-10 rounded-[8px] border border-[var(--input)] bg-[var(--card)] px-2.5 text-[13px] text-[var(--foreground)]"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
              <button
                type="submit"
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[8px] border-0 bg-[var(--primary)] px-4 text-[13px] font-semibold text-white hover:bg-[var(--primary-hover)]"
              >
                <Plus size={15} /> Add
              </button>
            </form>

            <div className="mt-4 divide-y divide-[var(--border)]">
              {studyTasks.map((t) => {
                const c = t.courseId ? courseById.get(t.courseId) : undefined
                return (
                  <div key={t.id} className="flex items-center gap-3 py-3">
                    <button
                      type="button"
                      onClick={() => toggleTask(t.id)}
                      className={cn(
                        "grid h-5 w-5 shrink-0 place-items-center rounded-[5px] border",
                        t.done
                          ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                          : "border-[var(--input)] bg-transparent text-transparent"
                      )}
                    >
                      <Check size={12} />
                    </button>
                    <div className="min-w-0 flex-1">
                      <div
                        className={cn(
                          "text-[13px] font-semibold",
                          t.done
                            ? "text-[var(--subtle-foreground)] line-through"
                            : "text-[var(--foreground)]"
                        )}
                      >
                        {t.title}
                      </div>
                      <div className="text-[12px] text-[var(--muted-foreground)]">
                        {t.kind} · {c ? c.code : "Education"} · Due {t.dueDate} · {t.priority}{" "}
                        priority
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteTask(t.id)}
                      aria-label={`Remove ${t.title}`}
                      className="grid h-8 w-8 place-items-center rounded border-0 bg-transparent text-[var(--subtle-foreground)] hover:text-[var(--destructive)]"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            {/* Study Goals & Deadlines */}
            <div className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-5">
              <div className="flex items-center gap-2 border-b border-[var(--border)] pb-3.5">
                <Target size={17} className="text-[var(--primary)]" />
                <h2 className="text-[16px] font-bold text-[var(--foreground)]">
                  Study goals & deadlines
                </h2>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  if (!goalTitle.trim() || !goalCourseId) return
                  addStudyGoal({
                    courseId: goalCourseId,
                    title: goalTitle.trim(),
                    targetHours: Math.max(1, Number(goalTargetHours) || 10),
                    deadline: goalDeadline.trim() || "End of term",
                  })
                  setGoalTitle("")
                }}
                className="mt-4 space-y-2.5"
              >
                <input
                  type="text"
                  value={goalTitle}
                  onChange={(e) => setGoalTitle(e.target.value)}
                  placeholder="New study goal (e.g. Complete 10 past papers)..."
                  className="h-9 w-full rounded-[8px] border border-[var(--input)] bg-[var(--card)] px-3 text-[13px] text-[var(--foreground)] outline-none focus:border-[var(--ring)]"
                />
                <div className="grid grid-cols-[1fr_90px_120px_auto] gap-2">
                  <select
                    value={goalCourseId}
                    onChange={(e) => setGoalCourseId(e.target.value)}
                    className="h-9 rounded-[8px] border border-[var(--input)] bg-[var(--card)] px-2 text-[12px] text-[var(--foreground)]"
                  >
                    {study.courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.code}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={1}
                    value={goalTargetHours}
                    onChange={(e) => setGoalTargetHours(e.target.value)}
                    placeholder="Hours"
                    className="h-9 rounded-[8px] border border-[var(--input)] bg-[var(--card)] px-2 text-[12px] text-[var(--foreground)]"
                  />
                  <input
                    type="text"
                    value={goalDeadline}
                    onChange={(e) => setGoalDeadline(e.target.value)}
                    placeholder="Deadline"
                    className="h-9 rounded-[8px] border border-[var(--input)] bg-[var(--card)] px-2 text-[12px] text-[var(--foreground)]"
                  />
                  <button
                    type="submit"
                    className="h-9 rounded-[8px] border-0 bg-[var(--primary)] px-3 text-[12px] font-semibold text-white"
                  >
                    Add
                  </button>
                </div>
              </form>

              <div className="mt-4 space-y-3">
                {study.studyGoals.map((sg) => {
                  const c = courseById.get(sg.courseId)
                  const pct = Math.min(100, Math.round((sg.loggedHours / sg.targetHours) * 100))
                  return (
                    <div
                      key={sg.id}
                      className="rounded-[8px] border border-[var(--border)] bg-[var(--surface-subtle)] p-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5">
                          <button
                            type="button"
                            onClick={() => toggleStudyGoal(sg.id)}
                            className={cn(
                              "mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-[5px] border",
                              sg.done
                                ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                                : "border-[var(--input)] bg-[var(--card)] text-transparent"
                            )}
                          >
                            <Check size={12} />
                          </button>
                          <div>
                            <div
                              className={cn(
                                "text-[13px] font-semibold",
                                sg.done
                                  ? "text-[var(--subtle-foreground)] line-through"
                                  : "text-[var(--foreground)]"
                              )}
                            >
                              {sg.title}
                            </div>
                            <div className="text-[12px] text-[var(--muted-foreground)]">
                              {c?.code ?? "Study"} · Deadline {sg.deadline}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteStudyGoal(sg.id)}
                          aria-label="Delete study goal"
                          className="grid h-7 w-7 place-items-center rounded border-0 bg-transparent text-[var(--subtle-foreground)] hover:text-[var(--destructive)]"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                      <div className="mt-2.5 flex items-center gap-2">
                        <div className="progress-track flex-1">
                          <div className="progress-fill" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="tabular-nums text-[11px] font-semibold text-[var(--muted-foreground)]">
                          {sg.loggedHours}h / {sg.targetHours}h
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Exams & Examination Dates */}
            <div className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-5">
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-3.5">
                <div className="flex items-center gap-2">
                  <CalendarClock size={17} className="text-[var(--primary)]" />
                  <h2 className="text-[16px] font-bold text-[var(--foreground)]">
                    Exams & examination dates
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => openExamModal()}
                  className="inline-flex h-8 items-center gap-1 rounded-[7px] border-0 bg-[var(--primary)] px-3 text-[12px] font-semibold text-white"
                >
                  <Plus size={14} /> Add exam
                </button>
              </div>

              <div className="mt-4 space-y-3">
                {study.exams.map((exam) => {
                  const c = courseById.get(exam.courseId)
                  const days = daysUntil(exam.examDate)
                  return (
                    <div
                      key={exam.id}
                      className="rounded-[8px] border border-[var(--border)] bg-[var(--surface-subtle)] p-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-[12px] font-semibold text-[var(--primary)]">
                            {c?.code ?? "Course"} · {exam.examDate} (
                            {days >= 0 ? `${days}d away` : "Past"})
                          </div>
                          <div className="mt-0.5 text-[14px] font-bold text-[var(--foreground)]">
                            {exam.title}
                          </div>
                          <div className="mt-0.5 text-[12px] text-[var(--muted-foreground)]">
                            {exam.format} · {exam.location}
                          </div>
                          <div className="mt-1 text-[12px] text-[var(--subtle-foreground)]">
                            Topics: {exam.topics}
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openExamModal(exam)}
                            aria-label={`Edit ${exam.title}`}
                            className="grid h-7 w-7 place-items-center rounded border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)]"
                          >
                            <Pencil size={12} />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteExam(exam.id)}
                            aria-label={`Delete ${exam.title}`}
                            className="grid h-7 w-7 place-items-center rounded border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--destructive)]"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Add / Edit Course */}
      {courseModalOpen && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4"
          onClick={() => setCourseModalOpen(false)}
        >
          <form
            onSubmit={saveCourse}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[12px] border border-[var(--border)] bg-[var(--card)] p-6 shadow-xl"
          >
            <h3 className="text-[18px] font-bold text-[var(--foreground)]">
              {editingCourse ? "Edit course" : "Add personal course"}
            </h3>
            <div className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-[var(--foreground)]">
                  Course code
                </label>
                <input
                  type="text"
                  required
                  value={courseCode}
                  onChange={(e) => setCourseCode(e.target.value)}
                  placeholder="e.g. PHY 101"
                  className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--card)] px-3 text-[13px] text-[var(--foreground)]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-[var(--foreground)]">
                  Course title
                </label>
                <input
                  type="text"
                  required
                  value={courseTitle}
                  onChange={(e) => setCourseTitle(e.target.value)}
                  placeholder="e.g. Classical Mechanics"
                  className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--card)] px-3 text-[13px] text-[var(--foreground)]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-[var(--foreground)]">
                    Instructor
                  </label>
                  <input
                    type="text"
                    value={courseInstructor}
                    onChange={(e) => setCourseInstructor(e.target.value)}
                    placeholder="Optional"
                    className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--card)] px-3 text-[13px] text-[var(--foreground)]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-[var(--foreground)]">
                    Weekly hours target
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={40}
                    value={courseHours}
                    onChange={(e) => setCourseHours(e.target.value)}
                    className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--card)] px-3 text-[13px] text-[var(--foreground)]"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-[var(--foreground)]">
                  Color accent
                </label>
                <select
                  value={courseColor}
                  onChange={(e) => setCourseColor(e.target.value as StudyCourse["color"])}
                  className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--card)] px-3 text-[13px] text-[var(--foreground)]"
                >
                  <option value="green">Forest Green</option>
                  <option value="blue">Slate Blue</option>
                  <option value="amber">Warm Amber</option>
                  <option value="rose">Rose</option>
                </select>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCourseModalOpen(false)}
                className="h-9 rounded-[8px] border border-[var(--border)] bg-transparent px-4 text-[13px] font-semibold text-[var(--foreground)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 rounded-[8px] border-0 bg-[var(--primary)] px-4 text-[13px] font-semibold text-white"
              >
                {editingCourse ? "Save changes" : "Add course"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: Add / Edit Timetable Slot */}
      {ttModalOpen && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4"
          onClick={() => setTtModalOpen(false)}
        >
          <form
            onSubmit={saveTimetableEvent}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[12px] border border-[var(--border)] bg-[var(--card)] p-6 shadow-xl"
          >
            <h3 className="text-[18px] font-bold text-[var(--foreground)]">
              {editingTt ? "Edit timetable slot" : "Add timetable slot"}
            </h3>
            <div className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-[var(--foreground)]">
                    Day
                  </label>
                  <select
                    value={ttDay}
                    onChange={(e) => setTtDay(e.target.value as TimetableDay)}
                    className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--card)] px-3 text-[13px] text-[var(--foreground)]"
                  >
                    {DAYS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-[var(--foreground)]">
                    Course
                  </label>
                  <select
                    value={ttCourseId}
                    onChange={(e) => setTtCourseId(e.target.value)}
                    className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--card)] px-3 text-[13px] text-[var(--foreground)]"
                  >
                    {study.courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.code}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-[var(--foreground)]">
                    Start time
                  </label>
                  <input
                    type="time"
                    value={ttStart}
                    onChange={(e) => setTtStart(e.target.value)}
                    className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--card)] px-3 text-[13px] text-[var(--foreground)]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-[var(--foreground)]">
                    End time
                  </label>
                  <input
                    type="time"
                    value={ttEnd}
                    onChange={(e) => setTtEnd(e.target.value)}
                    className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--card)] px-3 text-[13px] text-[var(--foreground)]"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-[var(--foreground)]">
                  Session title
                </label>
                <input
                  type="text"
                  required
                  value={ttTitle}
                  onChange={(e) => setTtTitle(e.target.value)}
                  placeholder="e.g. Algorithms problem review"
                  className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--card)] px-3 text-[13px] text-[var(--foreground)]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-[var(--foreground)]">
                    Type
                  </label>
                  <select
                    value={ttKind}
                    onChange={(e) => setTtKind(e.target.value as TimetableEvent["kind"])}
                    className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--card)] px-3 text-[13px] text-[var(--foreground)]"
                  >
                    <option value="Deep Study">Deep Study</option>
                    <option value="Lecture">Lecture</option>
                    <option value="Lab">Lab</option>
                    <option value="Revision">Revision</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-[var(--foreground)]">
                    Location
                  </label>
                  <input
                    type="text"
                    value={ttLocation}
                    onChange={(e) => setTtLocation(e.target.value)}
                    className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--card)] px-3 text-[13px] text-[var(--foreground)]"
                  />
                </div>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setTtModalOpen(false)}
                className="h-9 rounded-[8px] border border-[var(--border)] bg-transparent px-4 text-[13px] font-semibold text-[var(--foreground)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 rounded-[8px] border-0 bg-[var(--primary)] px-4 text-[13px] font-semibold text-white"
              >
                {editingTt ? "Save slot" : "Add slot"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: Add / Edit Exam */}
      {examModalOpen && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4"
          onClick={() => setExamModalOpen(false)}
        >
          <form
            onSubmit={saveExam}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[12px] border border-[var(--border)] bg-[var(--card)] p-6 shadow-xl"
          >
            <h3 className="text-[18px] font-bold text-[var(--foreground)]">
              {editingExam ? "Edit exam" : "Add examination date"}
            </h3>
            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-[var(--foreground)]">
                  Course
                </label>
                <select
                  value={examCourseId}
                  onChange={(e) => setExamCourseId(e.target.value)}
                  className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--card)] px-3 text-[13px] text-[var(--foreground)]"
                >
                  {study.courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code} — {c.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-[var(--foreground)]">
                  Exam title
                </label>
                <input
                  type="text"
                  required
                  value={examTitle}
                  onChange={(e) => setExamTitle(e.target.value)}
                  placeholder="e.g. Final Examination"
                  className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--card)] px-3 text-[13px] text-[var(--foreground)]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-[var(--foreground)]">
                    Exam date
                  </label>
                  <input
                    type="date"
                    required
                    value={examDate}
                    onChange={(e) => setExamDate(e.target.value)}
                    className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--card)] px-3 text-[13px] text-[var(--foreground)]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-semibold text-[var(--foreground)]">
                    Location
                  </label>
                  <input
                    type="text"
                    value={examLocation}
                    onChange={(e) => setExamLocation(e.target.value)}
                    className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--card)] px-3 text-[13px] text-[var(--foreground)]"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-[var(--foreground)]">
                  Format
                </label>
                <input
                  type="text"
                  value={examFormat}
                  onChange={(e) => setExamFormat(e.target.value)}
                  className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--card)] px-3 text-[13px] text-[var(--foreground)]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-[var(--foreground)]">
                  Topics covered
                </label>
                <input
                  type="text"
                  value={examTopics}
                  onChange={(e) => setExamTopics(e.target.value)}
                  placeholder="e.g. Chapters 1–5"
                  className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--card)] px-3 text-[13px] text-[var(--foreground)]"
                />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setExamModalOpen(false)}
                className="h-9 rounded-[8px] border border-[var(--border)] bg-transparent px-4 text-[13px] font-semibold text-[var(--foreground)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 rounded-[8px] border-0 bg-[var(--primary)] px-4 text-[13px] font-semibold text-white"
              >
                {editingExam ? "Save exam" : "Add exam"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: Log Study Session */}
      {sessionModalOpen && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4"
          onClick={() => setSessionModalOpen(false)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (!sessCourseId || !sessTitle.trim()) return
              logStudySession({
                courseId: sessCourseId,
                title: sessTitle.trim(),
                durationMinutes: Math.max(5, Number(sessMinutes) || 45),
                notes: sessNotes.trim(),
              })
              setSessTitle("")
              setSessNotes("")
              setSessionModalOpen(false)
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[12px] border border-[var(--border)] bg-[var(--card)] p-6 shadow-xl"
          >
            <h3 className="text-[18px] font-bold text-[var(--foreground)]">
              Log completed study session
            </h3>
            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-[var(--foreground)]">
                  Course
                </label>
                <select
                  value={sessCourseId}
                  onChange={(e) => setSessCourseId(e.target.value)}
                  className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--card)] px-3 text-[13px] text-[var(--foreground)]"
                >
                  {study.courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code} — {c.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-[var(--foreground)]">
                  What did you study?
                </label>
                <input
                  type="text"
                  required
                  value={sessTitle}
                  onChange={(e) => setSessTitle(e.target.value)}
                  placeholder="e.g. Solved 8 induction problems"
                  className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--card)] px-3 text-[13px] text-[var(--foreground)]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-[var(--foreground)]">
                  Duration (minutes)
                </label>
                <input
                  type="number"
                  min={5}
                  max={360}
                  value={sessMinutes}
                  onChange={(e) => setSessMinutes(e.target.value)}
                  className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--card)] px-3 text-[13px] text-[var(--foreground)]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-[var(--foreground)]">
                  Session notes
                </label>
                <textarea
                  rows={2}
                  value={sessNotes}
                  onChange={(e) => setSessNotes(e.target.value)}
                  placeholder="Key takeaways or what to review next..."
                  className="w-full rounded-[8px] border border-[var(--input)] bg-[var(--card)] p-3 text-[13px] text-[var(--foreground)]"
                />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSessionModalOpen(false)}
                className="h-9 rounded-[8px] border border-[var(--border)] bg-transparent px-4 text-[13px] font-semibold text-[var(--foreground)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 rounded-[8px] border-0 bg-[var(--primary)] px-4 text-[13px] font-semibold text-white"
              >
                Log study hours
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
