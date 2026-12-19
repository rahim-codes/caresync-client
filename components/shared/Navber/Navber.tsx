"use client"

import { clearApiToken } from "@/lib/api"
import { authClient } from "@/lib/auth-client"
import {
  Activity,
  CalendarCheck,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Sparkles,
  Sun,
  UserCog,
  X,
} from "lucide-react"
import { useTheme } from "next-themes"
import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "react-toastify"

export type UserRole = "admin" | "operator" | "patient"

export interface NavbarUser {
  id: string
  name: string
  email: string
  role: UserRole
  avatarUrl?: string
}

// interface NavbarProps {
//   user?: NavbarUser | null
//   onLogout?: () => Promise<void> | void
// }

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Find Specialists", href: "/doctors" },
  { label: "Clinics & Departments", href: "/departments" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "AI Health Assistant", href: "/ai-assistant", isAi: true },
]

const ROLE_CONFIG: Record<
  UserRole,
  {
    label: string
    badgeClass: string
    dashboardHref: string
    scheduleHref: string
    scheduleLabel: string
  }
> = {
  admin: {
    label: "Admin",
    badgeClass:
      "bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300",
    dashboardHref: "/dashboard/admin",
    scheduleHref: "/dashboard/admin/appointments",
    scheduleLabel: "Manage Bookings",
  },
  operator: {
    label: "Operator",
    badgeClass:
      "bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-300",
    dashboardHref: "/dashboard/operator",
    scheduleHref: "/dashboard/operator/patients",
    scheduleLabel: "Schedule Queue",
  },
  patient: {
    label: "Patient",
    badgeClass: "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300",
    dashboardHref: "/dashboard/patient",
    scheduleHref: "/dashboard/patient",
    scheduleLabel: "My Appointments",
  },
}

const VALID_ROLES: UserRole[] = ["admin", "operator", "patient"]

function normalizeRole(rawRole?: string | null): UserRole {
  if (rawRole && VALID_ROLES.includes(rawRole as UserRole)) {
    return rawRole as UserRole
  }
  return "patient"
}

export default function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const { theme, setTheme } = useTheme()
  const { data: session, isPending, refetch } = authClient.useSession()

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  const sessionUser = session?.user as
    | {
        id?: string
        name?: string | null
        email?: string | null
        image?: string | null
        role?: string | null
      }
    | undefined

  const activeUser: NavbarUser | null = sessionUser?.id
    ? {
        id: sessionUser.id,
        name: sessionUser.name || "CareSync User",
        email: sessionUser.email || "",
        role: normalizeRole(sessionUser.role),
        avatarUrl: sessionUser.image || undefined,
      }
    : null

  const handleLogout = async () => {
    try {
      setLoggingOut(true)

      const { error } = await authClient.signOut()
      clearApiToken()
      if (error) {
        throw new Error(error.message || "Logout failed")
      }

      if (typeof refetch === "function") {
        await refetch()
      }

      setDropdownOpen(false)
      setMobileMenuOpen(false)
      toast.success("You have been logged out successfully.")
      router.push("/login")
      router.refresh()
    } catch {
      toast.error("Failed to log out. Please try again.")
    } finally {
      setLoggingOut(false)
    }
  }

  const roleInfo = activeUser ? ROLE_CONFIG[activeUser.role] : null
  const initials = activeUser?.name
    ? activeUser.name
        .trim()
        .split(/\s+/)
        .map((part) => part[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "CS"

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/90">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* 1. Brand Identity */}
        <Link href="/" className="group flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white shadow-sm transition-transform group-hover:scale-105">
            <Activity className="h-5 w-5" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              Care<span className="text-teal-600 dark:text-teal-400">Sync</span>
            </span>
            <span className="text-[10px] font-medium tracking-wider text-slate-500 uppercase dark:text-slate-400">
              Telehealth &amp; Care
            </span>
          </div>
        </Link>

        {/* 2. Desktop Navigation Links */}
        <nav className="hidden items-center gap-1 md:flex lg:gap-2">
          {NAV_LINKS.map((item) => {
            const baseHref = item.href.split("#")[0]
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : baseHref !== "" && pathname.startsWith(baseHref)

            return (
              <Link
                key={item.label}
                href={item.href}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-white"
                }`}
              >
                {item.isAi && (
                  <Sparkles className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                )}
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* 3. Right Side: Theme Toggle + Auth State */}
        <div className="hidden items-center gap-3 md:flex">
          <button
            type="button"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label="Toggle theme"
            className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          {isPending ? (
            <div className="h-9 w-28 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
          ) : !activeUser ? (
            <div className="flex items-center gap-2.5">
              <Link
                href="/login"
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700"
              >
                Register
              </Link>
            </div>
          ) : (
            <div className="relative">
              <button
                type="button"
                onClick={() => setDropdownOpen((prev) => !prev)}
                className="flex items-center gap-2.5 rounded-full border border-slate-200 bg-slate-50 py-1 pr-3 pl-1.5 text-left transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800"
              >
                {activeUser.avatarUrl ? (
                  <Image
                    src={activeUser.avatarUrl}
                    alt={activeUser.name}
                    width={32}
                    height={32}
                    className="h-8 w-8 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-600 text-xs font-bold text-white">
                    {initials}
                  </div>
                )}

                <div className="flex flex-col">
                  <span className="text-xs leading-tight font-semibold text-slate-900 dark:text-white">
                    {activeUser.name}
                  </span>
                  {roleInfo && (
                    <span
                      className={`mt-0.5 inline-block w-fit rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${roleInfo.badgeClass}`}
                    >
                      {roleInfo.label}
                    </span>
                  )}
                </div>

                <ChevronDown
                  className={`h-4 w-4 text-slate-500 transition-transform ${
                    dropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {dropdownOpen && roleInfo && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setDropdownOpen(false)}
                  />
                  <div className="absolute right-0 z-50 mt-2 w-60 rounded-xl border border-slate-200 bg-white py-2 shadow-lg dark:border-slate-800 dark:bg-slate-900">
                    <div className="border-b border-slate-100 px-4 py-2 dark:border-slate-800">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {activeUser.name}
                      </p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {activeUser.email}
                      </p>
                    </div>

                    <div className="py-1">
                      <Link
                        href={roleInfo.dashboardHref}
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        <LayoutDashboard className="h-4 w-4 text-teal-600" />
                        <span>Dashboard ({roleInfo.label})</span>
                      </Link>

                      <Link
                        href={roleInfo.scheduleHref}
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        <CalendarCheck className="h-4 w-4 text-teal-600" />
                        <span>{roleInfo.scheduleLabel}</span>
                      </Link>

                      <Link
                        href="/dashboard/profile"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        <UserCog className="h-4 w-4 text-teal-600" />
                        <span>Profile Settings</span>
                      </Link>
                    </div>

                    <div className="border-t border-slate-100 pt-1 dark:border-slate-800">
                      <button
                        type="button"
                        disabled={loggingOut}
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 px-4 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50 disabled:opacity-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>{loggingOut ? "Logging out..." : "Logout"}</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label="Toggle theme"
            className="rounded-lg border border-slate-200 p-2 text-slate-600 dark:border-slate-800 dark:text-slate-300"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="rounded-lg border border-slate-200 p-2 text-slate-700 dark:border-slate-800 dark:text-slate-200"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden dark:border-slate-800 dark:bg-slate-950">
          <div className="flex flex-col space-y-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {item.isAi && <Sparkles className="h-4 w-4 text-teal-600" />}
                {item.label}
              </Link>
            ))}
          </div>

          <div className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-800">
            {!activeUser ? (
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg border border-slate-300 py-2 text-center text-sm font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg bg-teal-600 py-2 text-center text-sm font-semibold text-white"
                >
                  Register
                </Link>
              </div>
            ) : (
              roleInfo && (
                <div className="space-y-2">
                  <div className="flex items-center gap-3 px-2 py-1">
                    {activeUser.avatarUrl ? (
                      <Image
                        src={activeUser.avatarUrl}
                        alt={activeUser.name}
                        width={32}
                        height={32}
                        className="h-8 w-8 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-600 text-xs font-bold text-white">
                        {initials}
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {activeUser.name}
                      </p>
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${roleInfo.badgeClass}`}
                      >
                        {roleInfo.label}
                      </span>
                    </div>
                  </div>

                  <Link
                    href={roleInfo.dashboardHref}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <LayoutDashboard className="h-4 w-4 text-teal-600" />
                    <span>Dashboard ({roleInfo.label})</span>
                  </Link>

                  <Link
                    href={roleInfo.scheduleHref}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <CalendarCheck className="h-4 w-4 text-teal-600" />
                    <span>{roleInfo.scheduleLabel}</span>
                  </Link>

                  <Link
                    href="/dashboard/profile"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <UserCog className="h-4 w-4 text-teal-600" />
                    <span>Profile Settings</span>
                  </Link>

                  <button
                    type="button"
                    disabled={loggingOut}
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>{loggingOut ? "Logging out..." : "Logout"}</span>
                  </button>
                </div>
              )
            )}
          </div>
        </div>
      )}
    </header>
  )
}
