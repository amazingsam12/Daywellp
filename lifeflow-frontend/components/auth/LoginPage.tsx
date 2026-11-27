"use client"

import * as React from "react"
import { ArrowRight, Eye, EyeOff, Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { DaywellBrand } from "@/components/daywell-logo"
import { useOptionalDaywell } from "@/lib/daywell-store"
import { cn } from "@/lib/utils"

export type LoginPageProps = {
  onSwitchToSignup?: () => void
  onForgotPassword?: () => void
  onSuccess?: (email?: string) => void
  currentRouteLabel?: string
}

function ThemeToggleCorner() {
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => setMounted(true), [])

  if (!mounted) return null
  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      aria-label="Toggle theme"
      className="grid h-9 w-9 place-items-center rounded-[9px] border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
    >
      {resolvedTheme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  )
}

export function LoginPage({
  onSwitchToSignup,
  onForgotPassword,
  onSuccess,
}: LoginPageProps = {}) {
  const daywell = useOptionalDaywell()
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [showPassword, setShowPassword] = React.useState(false)
  const [validationError, setValidationError] = React.useState("")

  const completeSignIn = (resolvedEmail?: string) => {
    setValidationError("")
    if (onSuccess) {
      onSuccess(resolvedEmail)
    }
    daywell?.demoLogin(resolvedEmail)
  }

  const goToSignup = () => {
    if (onSwitchToSignup) {
      onSwitchToSignup()
    } else {
      daywell?.navigateRoute("/signup")
    }
  }

  const goToForgot = () => {
    if (onForgotPassword) {
      onForgotPassword()
    } else if (daywell) {
      daywell.navigateRoute("/forgot-password")
    } else {
      completeSignIn()
    }
  }

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault()

    // Testing phase: tapping Sign in with empty fields enters the app right away
    if (!email.trim() && !password) {
      completeSignIn()
      return
    }

    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setValidationError("Enter a valid email (e.g. name@domain.com) or leave blank for test access.")
      return
    }

    if (password && password.length < 6) {
      setValidationError("Password placeholder requires 6+ characters, or leave blank for test access.")
      return
    }

    completeSignIn(email.trim() || undefined)
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-[var(--background)] px-4 py-10 text-[var(--foreground)]">
      <div className="absolute top-5 right-5 flex items-center gap-2">
        <ThemeToggleCorner />
      </div>

      <div className="w-full max-w-[390px]">
        <div className="mb-6">
          <DaywellBrand layout="stacked" subtitle="Sign in to continue" />
        </div>

        <div className="rounded-[14px] border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm">
          {/* State Router Tabs: Sign in / Sign up */}
          <div className="mb-5 grid grid-cols-2 gap-1 rounded-[9px] border border-[var(--border)] bg-[var(--surface-subtle)] p-1">
            <button
              type="button"
              onClick={() => daywell?.navigateRoute("/login")}
              className={cn(
                "h-9 rounded-[7px] text-[13px] font-semibold transition-colors",
                "bg-[var(--card)] text-[var(--foreground)] shadow-xs"
              )}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={goToSignup}
              className="h-9 rounded-[7px] text-[13px] font-semibold text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]"
            >
              Sign up
            </button>
          </div>

          <form onSubmit={handleSignIn} className="space-y-3.5" noValidate>
            <div>
              <label
                htmlFor="login-email"
                className="mb-1 block text-[12.5px] font-semibold text-[var(--foreground)]"
              >
                Email
              </label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com (optional in test mode)"
                className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--background)] px-3 text-[13.5px] text-[var(--foreground)] outline-none placeholder:text-[var(--subtle-foreground)] focus:border-[var(--ring)]"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label
                  htmlFor="login-password"
                  className="text-[12.5px] font-semibold text-[var(--foreground)]"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={goToForgot}
                  className="border-0 bg-transparent p-0 text-[12px] font-semibold text-[var(--primary)] hover:underline"
                >
                  Forgot?
                </button>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 6 chars (optional in test mode)"
                  className="h-10 w-full rounded-[8px] border border-[var(--input)] bg-[var(--background)] pr-10 pl-3 text-[13.5px] text-[var(--foreground)] outline-none placeholder:text-[var(--subtle-foreground)] focus:border-[var(--ring)]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-1 grid w-8 place-items-center border-0 bg-transparent text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {validationError ? (
              <div
                role="alert"
                className="space-y-1.5 rounded-[8px] border border-[#e8b4b4] bg-[#fdf2f2] px-3 py-2 text-[12px] font-medium text-[#a82c2c] dark:border-[#632929] dark:bg-[#2a1515] dark:text-[#f29b9b]"
              >
                <div>{validationError}</div>
                <button
                  type="button"
                  onClick={() => completeSignIn()}
                  className="font-semibold underline"
                >
                  Enter app anyway
                </button>
              </div>
            ) : null}

            <button
              type="submit"
              className="mt-1 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-[8px] border-0 bg-[var(--primary)] text-[14px] font-semibold text-white transition-colors hover:bg-[var(--primary-hover)]"
            >
              Sign in
              <ArrowRight size={15} />
            </button>
          </form>
        </div>

        <p className="mt-4 text-center text-[12px] text-[var(--subtle-foreground)]">
          Tap Sign in to open your workspace
        </p>
      </div>
    </div>
  )
}

export default LoginPage
