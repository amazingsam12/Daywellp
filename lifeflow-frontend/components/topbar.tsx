"use client"

import * as React from "react"
import {
  ArrowLeft,
  Bell,
  ChevronRight,
  CircleHelp,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  User,
} from "lucide-react"
import { useTheme } from "next-themes"
import { cn, getInitials } from "@/lib/utils"

export type TopbarProps = {
  workspaceLabel?: string
  currentPage?: string
  searchQuery?: string
  onSearchChange?: (value: string) => void
  searchPlaceholder?: string
  shortcutLabel?: string
  unreadCount?: number
  hasUnreadNotifications?: boolean
  userInitials?: string
  userAvatarColor?: "mint" | "peach" | "lavender" | "white"
  userName?: string
  onOpenMobileMenu?: () => void
  onHelpClick?: () => void
  onNotificationClick?: () => void
  onProfileClick?: () => void
  onLogoutClick?: () => void
  onOpenCommandSearch?: () => void
  canGoBack?: boolean
  backLabel?: string | null
  onBackClick?: () => void
  hideDesktopPageTitle?: boolean
}

const avatarToneClasses: Record<NonNullable<TopbarProps["userAvatarColor"]>, string> = {
  mint: "bg-[var(--accent)] text-[var(--accent-foreground)]",
  peach: "peach bg-[#f5e2d4] text-[#8a4923] dark:bg-[#3d281c] dark:text-[#f3b58d]",
  lavender: "lavender bg-[#e9e4f2] text-[#4f4273] dark:bg-[#2c263b] dark:text-[#c8bde6]",
  white: "white bg-[var(--surface-subtle)] text-[var(--muted-foreground)]",
}

export function ThemeToggle() {
  const [mounted, setMounted] = React.useState(false)
  const { resolvedTheme, setTheme } = useTheme()

  React.useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <span
        aria-hidden="true"
        className="inline-block h-9 w-9 rounded-[8px] border border-[var(--border)] bg-[var(--surface-subtle)]"
      />
    )
  }

  const isDark = resolvedTheme === "dark"

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode (D)" : "Switch to dark mode (D)"}
      className="icon-button grid h-9 w-9 place-items-center rounded-[8px] border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--foreground)] transition-colors hover:border-[var(--ring)] hover:bg-[var(--surface-hover)] focus-visible:border-[var(--ring)] focus-visible:bg-[var(--surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
    >
      {isDark ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
    </button>
  )
}

export function Topbar({
  workspaceLabel = "Workspace",
  currentPage = "Overview",
  searchQuery,
  onSearchChange,
  searchPlaceholder = "Search tasks, courses, goals...",
  shortcutLabel = "⌘K",
  unreadCount,
  hasUnreadNotifications = true,
  userInitials,
  userAvatarColor = "mint",
  userName = "Samuel O.",
  onOpenMobileMenu,
  onHelpClick,
  onNotificationClick,
  onProfileClick,
  onLogoutClick,
  onOpenCommandSearch,
  canGoBack,
  backLabel,
  onBackClick,
  hideDesktopPageTitle = false,
}: TopbarProps) {
  const [internalQuery, setInternalQuery] = React.useState("")
  const [menuOpen, setMenuOpen] = React.useState(false)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const menuRef = React.useRef<HTMLDivElement>(null)
  const avatarButtonRef = React.useRef<HTMLButtonElement>(null)

  const computedInitials = getInitials(userName)
  const resolvedInitials = userName.trim() ? computedInitials : (userInitials ?? "")

  const isControlled = searchQuery !== undefined
  const value = isControlled ? searchQuery : internalQuery
  const showUnreadDot =
    unreadCount !== undefined ? unreadCount > 0 : hasUnreadNotifications

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextValue = event.target.value
    if (!isControlled) {
      setInternalQuery(nextValue)
    }
    onSearchChange?.(nextValue)
  }

  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        if (onOpenCommandSearch) {
          onOpenCommandSearch()
        } else {
          inputRef.current?.focus()
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [onOpenCommandSearch])

  React.useEffect(() => {
    if (!menuOpen) return
    const onPointerDown = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false)
      }
    }
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false)
        avatarButtonRef.current?.focus()
      }
    }
    window.addEventListener("mousedown", onPointerDown)
    window.addEventListener("keydown", onEscape)
    return () => {
      window.removeEventListener("mousedown", onPointerDown)
      window.removeEventListener("keydown", onEscape)
    }
  }, [menuOpen])

  return (
    <header className="topbar sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[var(--border)] bg-[var(--card)] px-9 max-[1100px]:px-6 max-[800px]:h-[60px] max-[800px]:px-4 max-[540px]:px-3">
      <div className="topbar-left flex min-w-0 items-center gap-3">
        <button
          type="button"
          className="mobile-menu-btn hidden h-9 w-9 place-items-center rounded-[8px] border border-[var(--border)] bg-transparent text-[var(--foreground)] transition-colors hover:bg-[var(--surface-hover)] focus-visible:border-[var(--ring)] focus-visible:bg-[var(--surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] max-[800px]:grid"
          aria-label="Open navigation menu"
          onClick={onOpenMobileMenu}
        >
          <Menu size={19} aria-hidden="true" />
        </button>
        {canGoBack && onBackClick ? (
          <button
            type="button"
            onClick={onBackClick}
            aria-label={backLabel ? `Go back to ${backLabel}` : "Go back"}
            title={backLabel ? `Back to ${backLabel}` : "Go back"}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[8px] border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 text-[12.5px] font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--ring)] hover:bg-[var(--surface-hover)] focus-visible:border-[var(--ring)] focus-visible:bg-[var(--surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Back</span>
          </button>
        ) : null}
        {!hideDesktopPageTitle ? (
          <div className="breadcrumb flex min-w-0 items-center gap-2 text-[13px] text-[var(--muted-foreground)] max-[800px]:hidden">
            <span className="truncate font-medium">{workspaceLabel}</span>
            <ChevronRight
              size={14}
              aria-hidden="true"
              className="shrink-0 text-[var(--subtle-foreground)]"
            />
            <b className="truncate font-semibold text-[var(--foreground)]">{currentPage}</b>
          </div>
        ) : null}
      </div>

      <div className="topbar-actions flex items-center gap-2.5 max-[800px]:gap-2 max-[540px]:gap-1.5">
        <label className="search-box flex h-9 w-[240px] items-center gap-2 rounded-[8px] border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 text-[var(--subtle-foreground)] transition-colors focus-within:border-[var(--ring)] focus-within:bg-[var(--card)] focus-within:ring-2 focus-within:ring-[var(--ring)]/20 max-[960px]:w-[180px] max-[540px]:w-9 max-[540px]:justify-center max-[540px]:px-0">
          <Search
            size={15}
            aria-hidden="true"
            className="shrink-0 cursor-pointer text-[var(--subtle-foreground)]"
            onClick={() => onOpenCommandSearch?.()}
          />
          <input
            ref={inputRef}
            type="text"
            aria-label="Search tasks, courses, goals"
            placeholder={searchPlaceholder}
            value={value}
            onChange={handleSearchChange}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !value.trim() && onOpenCommandSearch) {
                e.preventDefault()
                onOpenCommandSearch()
              }
            }}
            className="min-w-0 flex-1 border-0 bg-transparent text-[13px] font-medium text-[var(--foreground)] outline-none placeholder:text-[var(--subtle-foreground)] focus-visible:outline-none max-[540px]:hidden"
          />
          <button
            type="button"
            aria-label="Open command search"
            onClick={(e) => {
              e.preventDefault()
              onOpenCommandSearch?.()
            }}
            className="rounded border border-[var(--border)] bg-[var(--card)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[var(--subtle-foreground)] hover:text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] max-[700px]:hidden"
          >
            {shortcutLabel}
          </button>
        </label>

        <ThemeToggle />

        <button
          type="button"
          className="icon-button relative grid h-9 w-9 place-items-center rounded-[8px] border border-transparent bg-transparent text-[var(--muted-foreground)] transition-colors hover:border-[var(--border)] hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)] focus-visible:border-[var(--ring)] focus-visible:bg-[var(--surface-hover)] focus-visible:text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] max-[420px]:hidden"
          aria-label="Help"
          title="Help & demo status"
          onClick={onHelpClick}
        >
          <CircleHelp size={18} aria-hidden="true" />
        </button>

        <button
          type="button"
          className={cn(
            "icon-button relative grid h-9 w-9 place-items-center rounded-[8px] border border-transparent bg-transparent text-[var(--muted-foreground)] transition-colors hover:border-[var(--border)] hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)] focus-visible:border-[var(--ring)] focus-visible:bg-[var(--surface-hover)] focus-visible:text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]",
            showUnreadDot && "notification"
          )}
          aria-label="Notifications"
          title="Notifications"
          onClick={onNotificationClick}
        >
          <Bell size={18} aria-hidden="true" />
          {showUnreadDot && (
            <i
              aria-hidden="true"
              className="absolute top-[7px] right-[7px] h-2 w-2 rounded-full border border-[var(--card)] bg-[#d96b38]"
            />
          )}
        </button>

        <div className="relative" ref={menuRef}>
          <button
            ref={avatarButtonRef}
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Open account menu"
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            className={cn(
              "avatar small inline-grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[var(--border)] text-[11px] font-bold transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--card)]",
              avatarToneClasses[userAvatarColor]
            )}
          >
            {resolvedInitials || <User size={14} aria-hidden="true" />}
          </button>

          {menuOpen && (
            <div
              role="menu"
              aria-label="Account menu"
              className="absolute right-0 mt-2 w-52 rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-1.5 shadow-lg"
            >
              <div className="border-b border-[var(--border)] px-2.5 py-2">
                <div className="truncate text-[13px] font-semibold text-[var(--foreground)]">
                  {userName}
                </div>
                <div className="text-[11px] text-[var(--muted-foreground)]">
                  Personal workspace
                </div>
              </div>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false)
                  onProfileClick?.()
                }}
                className="mt-1 flex w-full items-center gap-2 rounded-[7px] border-0 bg-transparent px-2.5 py-2 text-left text-[13px] font-medium text-[var(--foreground)] hover:bg-[var(--surface-hover)] focus-visible:bg-[var(--surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--ring)]"
              >
                <Settings size={15} aria-hidden="true" />
                Profile & settings
              </button>
              {onLogoutClick && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false)
                    onLogoutClick()
                  }}
                  className="flex w-full items-center gap-2 rounded-[7px] border-0 bg-transparent px-2.5 py-2 text-left text-[13px] font-medium text-[var(--destructive)] hover:bg-[var(--surface-hover)] focus-visible:bg-[var(--surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--ring)]"
                >
                  <LogOut size={15} aria-hidden="true" />
                  Sign out
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
