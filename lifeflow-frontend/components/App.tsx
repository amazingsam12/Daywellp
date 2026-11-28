"use client"

import * as React from "react"
import { ChevronRight, Home } from "lucide-react"
import { LoginPage } from "@/components/auth/LoginPage"
import { SignupPage } from "@/components/auth/SignupPage"
import { BottomNav } from "@/components/bottom-nav"
import {
  DEFAULT_SIDEBAR_NAV_GROUPS,
  Sidebar,
  type SidebarNavGroup,
} from "@/components/sidebar"
import { Topbar } from "@/components/topbar"
import { getInitials } from "@/lib/utils"

export type AppBreadcrumbItem = {
  label: string
  targetPage?: string
}

export type AppShellProps = {
  children?: React.ReactNode
  overlays?: React.ReactNode
  activePage?: string
  pageTitle?: string
  onSelectPage?: (page: string) => void
  navGroups?: readonly SidebarNavGroup[]
  breadcrumbItems?: readonly AppBreadcrumbItem[]
  searchQuery?: string
  onSearchChange?: (value: string) => void
  mobileMenuOpen?: boolean
  onMobileMenuOpenChange?: (open: boolean) => void
  workspaceName?: string
  workspaceSubtitle?: string
  userInitials?: string
  userName?: string
  userPlanLabel?: string
  unreadCount?: number
  onExplorePremium?: () => void
  onSettingsClick?: () => void
  onLogoutClick?: () => void
  onHelpClick?: () => void
  onNotificationClick?: () => void
  onOpenCommandSearch?: () => void
  canGoBack?: boolean
  backLabel?: string | null
  onBackClick?: () => void
}

const APP_SHELL_ACTIVE_PAGE_STORAGE_KEY = "daywell-appshell-active-page"
export const APP_SHELL_MOBILE_MENU_STORAGE_KEY = "daywell-appshell-mobile-menu-open"

function formatGroupLabel(label: string) {
  return label
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase())
}

export function AppShell({
  children,
  overlays,
  activePage,
  pageTitle,
  onSelectPage,
  navGroups,
  breadcrumbItems,
  searchQuery,
  onSearchChange,
  mobileMenuOpen,
  onMobileMenuOpenChange,
  workspaceName,
  workspaceSubtitle,
  userInitials,
  userName,
  userPlanLabel,
  unreadCount,
  onExplorePremium,
  onSettingsClick,
  onLogoutClick,
  onHelpClick,
  onNotificationClick,
  onOpenCommandSearch,
  canGoBack,
  backLabel,
  onBackClick,
}: AppShellProps) {
  const [internalPage, setInternalPage] = React.useState("Overview")
  const [internalMobileOpen, setInternalMobileOpen] = React.useState(false)
  const [storageHydrated, setStorageHydrated] = React.useState(false)

  React.useEffect(() => {
    try {
      if (activePage === undefined) {
        const savedPage = window.localStorage.getItem(APP_SHELL_ACTIVE_PAGE_STORAGE_KEY)
        if (savedPage) {
          setInternalPage(savedPage)
        }
      }
      if (mobileMenuOpen === undefined) {
        const savedMobileOpen = window.localStorage.getItem(APP_SHELL_MOBILE_MENU_STORAGE_KEY)
        if (savedMobileOpen === "true" || savedMobileOpen === "false") {
          setInternalMobileOpen(savedMobileOpen === "true")
        }
      }
    } catch {
      // Ignore storage access errors
    } finally {
      setStorageHydrated(true)
    }
  }, [activePage, mobileMenuOpen])

  const currentPage = activePage ?? internalPage
  const isMobileOpen = mobileMenuOpen ?? internalMobileOpen

  React.useEffect(() => {
    if (!storageHydrated || activePage !== undefined) return
    try {
      window.localStorage.setItem(APP_SHELL_ACTIVE_PAGE_STORAGE_KEY, internalPage)
    } catch {
      // Ignore storage quota errors
    }
  }, [internalPage, activePage, storageHydrated])

  React.useEffect(() => {
    if (!storageHydrated || mobileMenuOpen !== undefined) return
    try {
      window.localStorage.setItem(
        APP_SHELL_MOBILE_MENU_STORAGE_KEY,
        String(internalMobileOpen)
      )
    } catch {
      // Ignore storage quota errors
    }
  }, [internalMobileOpen, mobileMenuOpen, storageHydrated])

  const handleSelectPage = (page: string) => {
    if (activePage === undefined) {
      setInternalPage(page)
    }
    onSelectPage?.(page)
  }

  const handleMobileOpenChange = (open: boolean) => {
    if (mobileMenuOpen === undefined) {
      setInternalMobileOpen(open)
    }
    onMobileMenuOpenChange?.(open)
  }

  const resolvedGroups = navGroups ?? DEFAULT_SIDEBAR_NAV_GROUPS
  const trail = React.useMemo<AppBreadcrumbItem[]>(() => {
    if (breadcrumbItems && breadcrumbItems.length > 0) {
      return [...breadcrumbItems]
    }

    const rootLabel = workspaceName || "My Workspace"
    const items: AppBreadcrumbItem[] = [{ label: rootLabel, targetPage: "Overview" }]

    let matchedGroup: SidebarNavGroup | undefined
    let matchedItemLabel: string | undefined

    for (const group of resolvedGroups) {
      const found = group.items.find((item) => item.label === currentPage)
      if (found) {
        matchedGroup = group
        matchedItemLabel = found.displayLabel ?? found.label
        break
      }
    }

    if (matchedGroup) {
      const groupFirstPage = matchedGroup.items[0]?.label
      items.push({
        label: formatGroupLabel(matchedGroup.label),
        targetPage: groupFirstPage,
      })
    } else if (currentPage === "Settings") {
      items.push({ label: "Account", targetPage: "Settings" })
    }

    items.push({
      label: pageTitle ?? matchedItemLabel ?? currentPage,
    })

    return items
  }, [breadcrumbItems, workspaceName, resolvedGroups, currentPage, pageTitle])

  const resolvedWorkspaceInitial =
    userName !== undefined
      ? getInitials(userName)
      : (userInitials ?? getInitials(workspaceName ?? "Samuel O."))

  return (
    <div className="app-shell flex min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <Sidebar
        activePage={currentPage}
        onSelectPage={handleSelectPage}
        navGroups={navGroups}
        mobileOpen={isMobileOpen}
        onCloseMobile={() => handleMobileOpenChange(false)}
        workspaceName={workspaceName}
        workspaceSubtitle={workspaceSubtitle}
        workspaceInitial={resolvedWorkspaceInitial}
        onWorkspaceClick={() => handleSelectPage("Goals")}
        userInitials={userInitials}
        userName={userName}
        userPlanLabel={userPlanLabel}
        onExplorePremium={onExplorePremium}
        onSettingsClick={onSettingsClick ?? (() => handleSelectPage("Settings"))}
        onLogoutClick={onLogoutClick}
      />

      <main className="main-area ml-[256px] flex min-h-screen w-[calc(100%-256px)] flex-col max-[1100px]:ml-[236px] max-[1100px]:w-[calc(100%-236px)] max-[800px]:ml-0 max-[800px]:w-full">
        <Topbar
          currentPage={pageTitle ?? currentPage}
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          unreadCount={unreadCount}
          userInitials={userInitials}
          userName={userName}
          onOpenMobileMenu={() => handleMobileOpenChange(true)}
          onHelpClick={onHelpClick}
          onNotificationClick={onNotificationClick}
          onProfileClick={() => handleSelectPage("Settings")}
          onLogoutClick={onLogoutClick}
          onOpenCommandSearch={onOpenCommandSearch}
          canGoBack={canGoBack}
          backLabel={backLabel}
          onBackClick={onBackClick}
          hideDesktopPageTitle={trail.length > 0}
        />
        <div className="border-b border-[var(--border-subtle)] bg-[var(--surface-subtle)]/60 max-[800px]:hidden">
          <nav
            aria-label="Breadcrumb"
            className="mx-auto flex w-full max-w-[1320px] items-center overflow-x-auto px-9 py-2.5 max-[1100px]:px-6 max-[800px]:px-4 max-[540px]:px-3"
          >
            <ol className="flex min-w-0 items-center gap-1.5 text-[12.5px] whitespace-nowrap text-[var(--muted-foreground)] max-[540px]:text-[12px]">
              {trail.map((crumb, index) => {
                const isFirst = index === 0
                const isLast = index === trail.length - 1
                const isClickable = !isLast && Boolean(crumb.targetPage) && crumb.targetPage !== currentPage

                return (
                  <li key={`${crumb.label}-${index}`} className="flex items-center gap-1.5">
                    {index > 0 && (
                      <ChevronRight
                        size={13}
                        aria-hidden="true"
                        className="shrink-0 text-[var(--subtle-foreground)]"
                      />
                    )}
                    {isLast ? (
                      <span
                        aria-current="page"
                        className="inline-flex items-center gap-1.5 font-semibold text-[var(--foreground)]"
                      >
                        {isFirst && <Home size={13} className="shrink-0 text-[var(--primary)]" />}
                        <span>{crumb.label}</span>
                      </span>
                    ) : isClickable && crumb.targetPage ? (
                      <button
                        type="button"
                        onClick={() => handleSelectPage(crumb.targetPage!)}
                        className="inline-flex items-center gap-1.5 rounded-[6px] border-0 bg-transparent px-1.5 py-0.5 font-medium text-[var(--muted-foreground)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
                      >
                        {isFirst && <Home size={13} className="shrink-0 text-[var(--primary)]" />}
                        <span>{crumb.label}</span>
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-1 py-0.5 font-medium text-[var(--muted-foreground)]">
                        {isFirst && <Home size={13} className="shrink-0 text-[var(--primary)]" />}
                        <span>{crumb.label}</span>
                      </span>
                    )}
                  </li>
                )
              })}
            </ol>
          </nav>
        </div>
        <div className="page-content mx-auto w-full max-w-[1320px] px-9 pt-7 pb-14 max-[1100px]:px-6 max-[800px]:px-4 max-[800px]:pt-5 max-[800px]:pb-[calc(5.5rem+env(safe-area-inset-bottom))] max-[540px]:px-3 max-[540px]:pt-4 max-[540px]:pb-[calc(5.5rem+env(safe-area-inset-bottom))]">
          {children}
        </div>
      </main>

      <BottomNav
        activePage={currentPage}
        onSelectPage={handleSelectPage}
        onOpenMobileMenu={() => handleMobileOpenChange(true)}
        isMoreOpen={isMobileOpen}
      />

      {overlays}
    </div>
  )
}

export type AppView = "login" | "signup" | "app"

export function App({
  initialView = "login",
  children,
}: {
  initialView?: AppView
  children?: React.ReactNode
}) {
  const [view, setView] = React.useState<AppView>(initialView)
  const [activePage, setActivePage] = React.useState("Overview")
  const [pageHistory, setPageHistory] = React.useState<string[]>([])
  const [hydrated, setHydrated] = React.useState(false)

  React.useEffect(() => {
    try {
      const savedPage = window.localStorage.getItem(APP_SHELL_ACTIVE_PAGE_STORAGE_KEY)
      if (savedPage) {
        setActivePage(savedPage)
      }
    } catch {
      // Ignore storage access errors
    } finally {
      setHydrated(true)
    }
  }, [])

  React.useEffect(() => {
    if (!hydrated) return
    try {
      window.localStorage.setItem(APP_SHELL_ACTIVE_PAGE_STORAGE_KEY, activePage)
    } catch {
      // Ignore storage quota errors
    }
  }, [activePage, hydrated])

  const handleSelectPage = (nextPage: string) => {
    if (nextPage === activePage) return
    setPageHistory((prev) => [...prev.slice(-19), activePage])
    setActivePage(nextPage)
  }

  const handleGoBack = () => {
    if (pageHistory.length > 0) {
      const previous = pageHistory[pageHistory.length - 1]
      setPageHistory((prev) => prev.slice(0, -1))
      setActivePage(previous)
    } else {
      setView("login")
    }
  }

  if (view === "login") {
    return (
      <LoginPage
        currentRouteLabel="/login"
        onSwitchToSignup={() => setView("signup")}
        onForgotPassword={() => setView("app")}
        onSuccess={() => setView("app")}
      />
    )
  }

  if (view === "signup") {
    return (
      <SignupPage
        currentRouteLabel="/signup"
        onSwitchToLogin={() => setView("login")}
        onSuccess={() => setView("app")}
      />
    )
  }

  return (
    <AppShell
      activePage={activePage}
      onSelectPage={handleSelectPage}
      onLogoutClick={() => {
        setPageHistory([])
        setView("login")
      }}
      canGoBack={true}
      backLabel={pageHistory[pageHistory.length - 1] ?? "Sign in"}
      onBackClick={handleGoBack}
    >
      {children ?? (
        <div className="rounded-[12px] border border-[var(--border)] bg-[var(--card)] p-6">
          <div className="text-[11px] font-bold tracking-[0.08em] text-[var(--primary)] uppercase">
            ACTIVE WORKSPACE
          </div>
          <h1 className="font-display mt-1 text-[24px] font-bold text-[var(--foreground)]">
            {activePage}
          </h1>
          <p className="mt-1.5 text-[14px] text-[var(--muted-foreground)]">
            Use the sidebar or top Back button to navigate between workspace pages.
          </p>
        </div>
      )}
    </AppShell>
  )
}

export default App
