"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

export function DaywellLogoMark({
  size = 32,
  cutoutClassName = "fill-[var(--card)]",
  className,
}: {
  size?: number
  cutoutClassName?: string
  className?: string
}) {
  return (
    <svg
      width={size}
      height={Math.round((size * 56) / 64)}
      viewBox="0 0 64 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("shrink-0 text-[#174B36] dark:text-[#38aa7e]", className)}
    >
      {/* Geometric W emblem matching the Daywell brand mark */}
      <path
        d="M8 6L21.5 34L32 13.5L43 36.5L56 6"
        stroke="currentColor"
        strokeWidth="9.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Ringed dot accent on the bottom-left bend */}
      <circle cx="19.5" cy="39.5" r="10.5" fill="currentColor" />
      <circle cx="19.5" cy="39.5" r="6.2" className={cutoutClassName} />
      <circle cx="19.5" cy="39.5" r="2.7" fill="currentColor" />
    </svg>
  )
}

export function DaywellBrand({
  layout = "horizontal",
  subtitle,
  className,
}: {
  layout?: "horizontal" | "stacked"
  subtitle?: string
  className?: string
}) {
  if (layout === "stacked") {
    return (
      <div className={cn("flex flex-col items-center text-center", className)}>
        <DaywellLogoMark size={46} cutoutClassName="fill-[var(--background)]" />
        <span className="font-display mt-2 text-[24px] leading-none font-medium tracking-[-0.025em] text-[#174B36] dark:text-[#eef3ef]">
          daywell
        </span>
        {subtitle ? (
          <p className="mt-1.5 text-[13.5px] text-[var(--muted-foreground)]">
            {subtitle}
          </p>
        ) : null}
      </div>
    )
  }

  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <DaywellLogoMark size={28} cutoutClassName="fill-[var(--card)]" />
      <div className="min-w-0">
        <span className="font-display block text-[19px] leading-none font-medium tracking-[-0.025em] text-[#174B36] dark:text-[#eef3ef]">
          daywell
        </span>
        {subtitle ? (
          <span className="mt-1 block text-[10px] font-medium tracking-[0.06em] text-[var(--subtle-foreground)] uppercase">
            {subtitle}
          </span>
        ) : null}
      </div>
    </div>
  )
}
