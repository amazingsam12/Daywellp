"use client"

import * as React from "react"
import { LoginPage } from "@/components/auth/LoginPage"
import { SignupPage } from "@/components/auth/SignupPage"
import { Sidebar, type SidebarNavGroup } from "@/components/sidebar"
import { Topbar } from "@/components/topbar"

export type AppShellProps = {
  children?: React.ReactNode
  overlays?: React.ReactNode
  activePage?: string
  pageTitle?: string
  onSelectPage?: (page: string) => void
  navGroups?: readonly SidebarNavGroup[]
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

export function AppShell({
  children,
  overlays,
  activePage,
  pageTitle,
  onSelectPage,
  navGroups,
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
        workspaceInitial={userInitials?.[0] || "D"}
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
        />
        <div className="page-content mx-auto w-full max-w-[1320px] px-9 pt-7 pb-14 max-[1100px]:px-6 max-[800px]:px-4 max-[800px]:pt-5 max-[800px]:pb-10 max-[540px]:px-3 max-[540px]:pt-4 max-[540px]:pb-9">
          {children}
        </div>
      </main>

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
