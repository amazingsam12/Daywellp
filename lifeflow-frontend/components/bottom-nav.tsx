"use client"

import * as React from "react"
import {
  CalendarDays,
  ChartNoAxesCombined,
  Focus,
  Home,
  MoreHorizontal,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"

type BottomNavSlot = {
  id: string
  label: string
  targetPage?: string
  icon: LucideIcon
}

export const BOTTOM_NAV_PAGE_LABELS = new Set(["Overview", "My day", "Focus", "Insights"])

const BOTTOM_NAV_SLOTS: readonly BottomNavSlot[] = [
  { id: "home", label: "Home", targetPage: "Overview", icon: Home },
  { id: "my-day", label: "My day", targetPage: "My day", icon: CalendarDays },
  { id: "focus", label: "Focus", targetPage: "Focus", icon: Focus },
  { id: "insights", label: "Insights", targetPage: "Insights", icon: ChartNoAxesCombined },
  { id: "more", label: "More", icon: MoreHorizontal },
]

const DIRECT_PAGES = BOTTOM_NAV_PAGE_LABELS

export type BottomNavProps = {
  activePage: string
  onSelectPage: (page: string) => void
  onOpenMobileMenu: () => void
  isMoreOpen?: boolean
}

export function BottomNav({
  activePage,
  onSelectPage,
  onOpenMobileMenu,
  isMoreOpen = false,
}: BottomNavProps) {
  const isMoreActive = isMoreOpen || !DIRECT_PAGES.has(activePage)

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-20 hidden border-t border-[var(--border)] bg-[var(--card)]/95 px-2 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] backdrop-blur-sm max-[800px]:block"
    >
      <div className="mx-auto grid max-w-[540px] grid-cols-5 gap-1">
        {BOTTOM_NAV_SLOTS.map((slot) => {
          const Icon = slot.icon
          const isPageActive = slot.targetPage ? activePage === slot.targetPage : false
          const isMoreSlot = slot.id === "more"
          const isActive = isMoreSlot ? isMoreActive : isPageActive

          return (
            <button
              key={slot.id}
              type="button"
              onClick={() => {
                if (isMoreSlot) {
                  onOpenMobileMenu()
                } else if (slot.targetPage) {
                  onSelectPage(slot.targetPage)
                }
              }}
              aria-label={isMoreSlot ? "More, open navigation menu" : slot.label}
              aria-current={isActive ? "page" : undefined}
              aria-expanded={isMoreSlot ? isMoreOpen : undefined}
              aria-controls={isMoreSlot ? "mobile-sidebar-drawer" : undefined}
              className={cn(
                "flex min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-0.5 rounded-[10px] border-0 bg-transparent px-1 py-1 text-[11px] leading-tight font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--ring)]",
                isActive
                  ? "bg-[var(--accent)] font-semibold text-[var(--accent-foreground)]"
                  : "text-[var(--muted-foreground)] hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
              )}
            >
              <Icon
                size={18}
                aria-hidden="true"
                strokeWidth={isActive ? 2.2 : 1.85}
                className="shrink-0"
              />
              <span className="truncate">{slot.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
