"use client"

import type { UserRole } from "@/features/auth/types/auth.types"
import { cn } from "cn"
import {
  BadgeCheck,
  BarChart3,
  Building2,
  CalendarCheck,
  CreditCard,
  Heart,
  LifeBuoy,
  Receipt,
  Users,
  CalendarClock,
  ClipboardList,
  IdCard,
  UserCog,
  type LucideIcon,
} from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

interface NavItem {
  label: string
  href: string
  icon: LucideIcon
}

const NAV: Record<UserRole, NavItem[]> = {
  patient: [
    { label: "My Appointments", href: "/dashboard/patient", icon: CalendarCheck },
    { label: "Payment History", href: "/dashboard/patient/payments", icon: Receipt },
    { label: "Saved Specialists", href: "/dashboard/patient/saved", icon: Heart },
  ],
  admin: [
    { label: "Global Overview", href: "/dashboard/admin", icon: BarChart3 },
    { label: "Doctor Verification", href: "/dashboard/admin/doctors", icon: BadgeCheck },
    { label: "Users & Roles", href: "/dashboard/admin/users", icon: Users },
    { label: "All Bookings", href: "/dashboard/admin/appointments", icon: CalendarCheck },
    { label: "Transaction Audit", href: "/dashboard/admin/transactions", icon: CreditCard },
    { label: "Departments", href: "/dashboard/admin/departments", icon: Building2 },
    { label: "Support Tickets", href: "/dashboard/admin/tickets", icon: LifeBuoy },
  ],
  operator: [
    { label: "Analytics & Earnings", href: "/dashboard/operator", icon: BarChart3 },
    { label: "Professional Profile", href: "/dashboard/operator/profile", icon: IdCard },
    { label: "Schedule & Slots", href: "/dashboard/operator/slots", icon: CalendarClock },
    { label: "Patients Queue", href: "/dashboard/operator/patients", icon: ClipboardList },
  ],
}

const ROLE_LABEL: Record<UserRole, string> = {
  admin: "Admin Console",
  operator: "Specialist Workspace",
  patient: "Patient Portal",
}

export default function DashboardSidebar({ role, name }: { role: UserRole; name: string }) {
  const pathname = usePathname()
  const items = NAV[role]
  const all = [...items, { label: "Profile Settings", href: "/dashboard/profile", icon: UserCog }]

  return (
    <aside className="lg:w-64 lg:shrink-0">
      <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm lg:sticky lg:top-20 dark:border-slate-800 dark:bg-slate-900">
        <div className="hidden px-3 pt-2 pb-3 lg:block">
          <p className="text-[11px] font-semibold tracking-wider text-teal-700 uppercase dark:text-teal-400">
            {ROLE_LABEL[role]}
          </p>
          <p className="mt-0.5 truncate text-sm font-semibold text-slate-900 dark:text-white">{name}</p>
        </div>
        <nav className="flex gap-1 overflow-x-auto lg:flex-col" aria-label="Dashboard">
          {all.map((item) => {
            const active =
              item.href === `/dashboard/${role}` ? pathname === item.href : pathname.startsWith(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors",
                  active
                    ? "bg-teal-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                )}
              >
                <item.icon className="h-4 w-4" aria-hidden="true" />
                {item.label}
              </Link>
            )
          })}
        </nav>
      </div>
    </aside>
  )
}
