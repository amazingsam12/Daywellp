"use client"

import * as React from "react"
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  ChartNoAxesCombined,
  CheckCheck,
  ChevronDown,
  Compass,
  Focus,
  LayoutDashboard,
  LogOut,
  NotebookPen,
  Settings,
  Target,
  User,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react"
import { BOTTOM_NAV_PAGE_LABELS } from "@/components/bottom-nav"
import { DaywellBrand } from "@/components/daywell-logo"
import { cn, getInitials } from "@/lib/utils"

export type SidebarNavItem = {
  label: string
  displayLabel?: string
  icon: LucideIcon
  badge?: number | string
}

export type SidebarNavGroup = {
  label: string
  items: readonly SidebarNavItem[]
}

export const DEFAULT_SIDEBAR_NAV_GROUPS: readonly SidebarNavGroup[] = [
  {
    label: "WORKSPACE",
    items: [
      { label: "Overview", icon: LayoutDashboard },
      { label: "My day", displayLabel: "Daily planner", icon: CalendarDays },
      { label: "Study", displayLabel: "Study workspace", icon: BookOpen },
      { label: "Goals", displayLabel: "Goals & roadmaps", icon: Target },
      { label: "Habits", displayLabel: "Habit tracker", icon: CheckCheck },
      { label: "Journal", icon: NotebookPen },
    ],
  },
  {
    label: "GROW TOGETHER",
    items: [
      { label: "Shared goals", icon: Users, badge: 2 },
      { label: "Templates", icon: Compass },
    ],
  },
  {
    label: "YOUR PROGRESS",
    items: [
      { label: "Focus", displayLabel: "Focus space", icon: Focus },
      { label: "Insights", displayLabel: "Insights & analytics", icon: ChartNoAxesCombined },
    ],
  },
]

export type SidebarProps = {
  activePage?: string
  onSelectPage?: (page: string) => void
  navGroups?: readonly SidebarNavGroup[]
  mobileOpen?: boolean
  onCloseMobile?: () => void
  brandName?: string
  brandTagline?: string
  workspaceName?: string
  workspaceSubtitle?: string
  workspaceInitial?: string
  onWorkspaceClick?: () => void
  trialTitle?: string
  trialDescription?: string
  trialProgress?: number
  trialUsedLabel?: string
  trialRemainingLabel?: string
  onExplorePremium?: () => void
  onSettingsClick?: () => void
  onLogoutClick?: () => void
  userInitials?: string
  userName?: string
  userPlanLabel?: string
}

export function Sidebar({
  activePage = "Overview",
  onSelectPage,
  navGroups = DEFAULT_SIDEBAR_NAV_GROUPS,
  mobileOpen = false,
  onCloseMobile,
  workspaceName = "My Workspace",
  workspaceSubtitle = "Active niches",
  workspaceInitial,
  onWorkspaceClick,
  trialTitle = "Daywell Pro",
  trialDescription = "Unlock cloud sync, shared spaces & unlimited study AI.",
  trialProgress = 43,
  trialUsedLabel = "Day 3 of 7",
  trialRemainingLabel = "4 days left",
  onExplorePremium,
  onSettingsClick,
  onLogoutClick,
  userInitials,
  userName = "Samuel O.",
  userPlanLabel = "Personal plan",
}: SidebarProps) {
  const computedInitials = getInitials(userName)
  const resolvedInitials = userName.trim() ? computedInitials : (userInitials ?? "")
  const resolvedWorkspaceInitial =
    workspaceInitial !== undefined ? workspaceInitial : resolvedInitials
  React.useEffect(() => {
    if (!mobileOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCloseMobile?.()
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [mobileOpen, onCloseMobile])

  return (
    <>
      <aside
        id="mobile-sidebar-drawer"
        aria-label="Workspace sidebar"
        className={cn(
          "sidebar fixed inset-y-0 left-0 z-30 flex w-[256px] flex-none flex-col overflow-y-auto border-r border-[var(--border)] bg-[var(--card)] px-[14px] pt-5 pb-4 max-[1100px]:w-[236px] max-[800px]:w-[min(256px,78vw)] max-[800px]:-translate-x-full max-[800px]:pb-[max(1rem,env(safe-area-inset-bottom))] max-[800px]:transition-transform max-[800px]:duration-[220ms] max-[800px]:ease-out",
          mobileOpen
            ? "mobile-open max-[800px]:visible max-[800px]:pointer-events-auto max-[800px]:translate-x-0"
            : "max-[800px]:invisible max-[800px]:pointer-events-none"
        )}
      >
        <div className="brand shrink-0 px-2 pb-4">
          <DaywellBrand layout="horizontal" />
        </div>

        <button
          type="button"
          onClick={() => {
            onWorkspaceClick?.()
            onCloseMobile?.()
          }}
          className="workspace-switch mb-5 flex w-full shrink-0 items-center gap-2.5 overflow-hidden rounded-[10px] border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-2 text-left transition-colors hover:bg-[var(--surface-hover)] focus-visible:border-[var(--ring)] focus-visible:bg-[var(--surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--ring)]"
        >
          <span className="workspace-avatar grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-[8px] bg-[var(--accent)] text-xs font-bold text-[var(--accent-foreground)]">
            {resolvedWorkspaceInitial || <User size={15} aria-hidden="true" className="shrink-0" />}
          </span>
          <span className="workspace-copy flex min-w-0 flex-1 flex-col">
            <b className="truncate text-[13px] font-semibold text-[var(--foreground)]">
              {workspaceName}
            </b>
            <small className="truncate text-[11px] font-medium text-[var(--muted-foreground)]">
              {workspaceSubtitle}
            </small>
          </span>
          <ChevronDown
            size={15}
            aria-hidden="true"
            className="shrink-0 text-[var(--subtle-foreground)]"
          />
        </button>

        <nav
          className="side-nav flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto border-t border-[var(--border-subtle)] pt-4 pr-0.5 pb-5"
          aria-label="Primary navigation"
        >
          {navGroups.map((group) => {
            const groupOnlyOnBottomNav = group.items.every((item) =>
              BOTTOM_NAV_PAGE_LABELS.has(item.label)
            )
            return (
              <div
                className={cn(
                  "nav-group flex flex-col gap-0.5",
                  groupOnlyOnBottomNav && "max-[800px]:hidden"
                )}
                key={group.label}
              >
                <div className="nav-label px-2.5 pb-1.5 text-[10.5px] font-bold tracking-[0.07em] text-[var(--subtle-foreground)] uppercase">
                  {group.label}
                </div>
                {group.items.map(({ label, displayLabel, icon: Icon, badge }) => {
                  const isActive = activePage === label
                  const isOnBottomNav = BOTTOM_NAV_PAGE_LABELS.has(label)
                  return (
                    <button
                      type="button"
                      key={label}
                      onClick={() => {
                        onSelectPage?.(label)
                        onCloseMobile?.()
                      }}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "nav-link flex min-h-[36px] w-full items-center gap-2.5 overflow-hidden rounded-[8px] border-0 bg-transparent px-2.5 text-left text-[13px] font-medium whitespace-nowrap text-[var(--muted-foreground)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)] focus-visible:bg-[var(--surface-hover)] focus-visible:text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--ring)]",
                        isOnBottomNav && "max-[800px]:hidden",
                        isActive &&
                          "active bg-[var(--accent)] font-semibold text-[var(--accent-foreground)] ring-1 ring-[var(--primary)]/30 focus-visible:bg-[var(--accent)] focus-visible:text-[var(--accent-foreground)] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--primary)]"
                      )}
                    >
                      <Icon
                        size={16}
                        aria-hidden="true"
                        strokeWidth={isActive ? 2.2 : 1.85}
                        className="shrink-0"
                      />
                      <span className="min-w-0 flex-1 truncate">{displayLabel ?? label}</span>
                      {badge !== undefined && (
                        <span className="nav-count shrink-0 tabular-nums rounded-full bg-[var(--secondary)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-foreground)]">
                          {badge}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            )
          })}
        </nav>

        <div className="sidebar-bottom mt-auto shrink-0 border-t border-[var(--border-subtle)] bg-[var(--card)] pt-4">
          <div className="trial-card mb-3 rounded-[10px] border border-[var(--border)] bg-[var(--surface-subtle)] p-3">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <div className="trial-icon grid h-6 w-6 shrink-0 place-items-center rounded-[6px] bg-[var(--accent)] text-[var(--accent-foreground)]">
                  <Zap size={13} aria-hidden="true" className="shrink-0" />
                </div>
                <b className="truncate text-[12.5px] font-semibold text-[var(--foreground)]">
                  {trialTitle}
                </b>
              </div>
              <span className="shrink-0 text-[11px] font-medium text-[var(--subtle-foreground)] tabular-nums">
                {trialRemainingLabel}
              </span>
            </div>
            <p className="mb-2 text-[11.5px] leading-snug text-[var(--muted-foreground)]">
              {trialDescription}
            </p>
            <div className="progress-track h-[4px] overflow-hidden rounded-full bg-[var(--border)]">
              <div
                className="progress-fill h-full rounded-full bg-[var(--primary)]"
                style={{ width: `${trialProgress}%` }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-[11px] font-medium text-[var(--subtle-foreground)] tabular-nums">
                {trialUsedLabel}
              </span>
              <button
                type="button"
                onClick={() => {
                  onExplorePremium?.()
                  onCloseMobile?.()
                }}
                className="inline-flex items-center gap-1 rounded-[5px] border-0 bg-transparent px-1 py-0.5 text-[12px] font-semibold text-[var(--primary)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
              >
                Upgrade <ArrowRight size={12} aria-hidden="true" className="shrink-0" />
              </button>
            </div>
          </div>

          <button
            type="button"
            aria-current={activePage === "Settings" ? "page" : undefined}
            onClick={() => {
              if (onSettingsClick) {
                onSettingsClick()
              } else {
                onSelectPage?.("Settings")
              }
              onCloseMobile?.()
            }}
            className={cn(
              "nav-link flex min-h-[36px] w-full items-center gap-2.5 overflow-hidden rounded-[8px] border-0 bg-transparent px-2.5 text-left text-[13px] font-medium text-[var(--muted-foreground)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)] focus-visible:bg-[var(--surface-hover)] focus-visible:text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--ring)]",
              activePage === "Settings" &&
                "active bg-[var(--accent)] font-semibold text-[var(--accent-foreground)] ring-1 ring-[var(--primary)]/30 focus-visible:bg-[var(--accent)] focus-visible:text-[var(--accent-foreground)] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--primary)]"
            )}
          >
            <Settings
              size={16}
              aria-hidden="true"
              strokeWidth={activePage === "Settings" ? 2.2 : 1.85}
              className="shrink-0"
            />
            <span className="min-w-0 flex-1 truncate">Settings</span>
          </button>

          <div className="profile-row mt-2.5 flex items-center gap-2.5 border-t border-[var(--border-subtle)] px-1.5 pt-3">
            <button
              type="button"
              onClick={() => {
                onSelectPage?.("Settings")
                onCloseMobile?.()
              }}
              className="flex min-w-0 flex-1 items-center gap-2.5 overflow-hidden rounded-[8px] border-0 bg-transparent p-1 text-left transition-colors hover:bg-[var(--surface-hover)] focus-visible:bg-[var(--surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--ring)]"
            >
              <span className="avatar inline-grid h-[32px] w-[32px] shrink-0 basis-[32px] place-items-center overflow-hidden rounded-full border border-[var(--border)] bg-[var(--accent)] text-[11px] font-bold text-[var(--accent-foreground)]">
                {resolvedInitials || <User size={14} aria-hidden="true" className="shrink-0" />}
              </span>
              <div className="profile-copy flex min-w-0 flex-1 flex-col">
                <b className="truncate text-[13px] font-semibold text-[var(--foreground)]">
                  {userName}
                </b>
                <small className="truncate text-[11px] text-[var(--muted-foreground)]">
                  {userPlanLabel}
                </small>
              </div>
            </button>
            {onLogoutClick && (
              <button
                type="button"
                onClick={onLogoutClick}
                aria-label="Sign out"
                title="Sign out"
                className="grid h-8 w-8 shrink-0 place-items-center rounded-[8px] border-0 bg-transparent text-[var(--muted-foreground)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)] focus-visible:bg-[var(--surface-hover)] focus-visible:text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--ring)]"
              >
                <LogOut size={15} aria-hidden="true" className="shrink-0" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {mobileOpen && (
        <div
          className="mobile-scrim fixed inset-0 z-[25] hidden bg-black/50 max-[800px]:block"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
    </>
  )
}
