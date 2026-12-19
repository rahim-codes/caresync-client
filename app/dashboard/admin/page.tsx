"use client"

import MonthlyBarChart from "@/components/dashboard/MonthlyBarChart"
import { EmptyState, ErrorNotice, PageHeader, Panel, Skeleton, StatCard } from "@/components/dashboard/widgets"
import { buttonVariants } from "@/components/ui/button"
import { useApi } from "@/hooks/useApi"
import { formatBDT } from "@/lib/format"
import { Activity, BadgeCheck, BarChart3, CalendarCheck, LifeBuoy, Star, Users, Wallet } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

interface AdminAnalytics {
  totalRevenue: number
  paidTransactions: number
  monthlyRevenue: { month: string; revenue: number }[]
  users: { total: number; patients: number; operators: number; admins: number }
  appointments: { total: number; active: number; completed: number }
  topSpecialties: { department: string; appointments: number; revenue: number }[]
  topDoctors: { _id: string; name: string; department: string; rating: number; reviewCount: number; image?: string }[]
  pendingDoctors: number
  openTickets: number
}

export default function AdminOverviewPage() {
  const { data, loading, error, refetch } = useApi<AdminAnalytics>("/admin/analytics")
  const maxSpecialty = Math.max(1, ...(data?.topSpecialties.map((s) => s.appointments) ?? [1]))

  return (
    <div>
      <PageHeader title="Global Overview" description="Platform-wide revenue, users and appointment activity." />
      {error && <ErrorNotice message={error} onRetry={refetch} />}
      {loading && !data ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-[84px]" />)}
          <Skeleton className="h-72 sm:col-span-2 xl:col-span-4" />
        </div>
      ) : data ? (
        <>
          {(data.pendingDoctors > 0 || data.openTickets > 0) && (
            <div className="mb-6 flex flex-col gap-3 sm:flex-row">
              {data.pendingDoctors > 0 && (
                <Link
                  href="/dashboard/admin/doctors"
                  className="flex flex-1 items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 hover:bg-amber-100 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200"
                >
                  <BadgeCheck className="h-5 w-5 shrink-0" />
                  <span>
                    <span className="font-semibold">{data.pendingDoctors} doctor application{data.pendingDoctors > 1 ? "s" : ""}</span> waiting for verification
                  </span>
                </Link>
              )}
              {data.openTickets > 0 && (
                <Link
                  href="/dashboard/admin/tickets"
                  className="flex flex-1 items-center gap-3 rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-900 hover:bg-sky-100 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-200"
                >
                  <LifeBuoy className="h-5 w-5 shrink-0" />
                  <span>
                    <span className="font-semibold">{data.openTickets} open support ticket{data.openTickets > 1 ? "s" : ""}</span>
                  </span>
                </Link>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard icon={Wallet} tone="emerald" label="Total platform revenue" value={formatBDT(data.totalRevenue)} hint={`${data.paidTransactions} paid transactions`} />
            <StatCard icon={Users} tone="sky" label="Total users" value={data.users.total} hint={`${data.users.patients} patients · ${data.users.operators} doctors`} />
            <StatCard icon={Activity} tone="violet" label="Active appointments" value={data.appointments.active} hint="Confirmed or in progress" />
            <StatCard icon={CalendarCheck} label="All appointments" value={data.appointments.total} hint={`${data.appointments.completed} completed`} />
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-5">
            <Panel title="Monthly platform revenue" description="Verified Stripe payments, in BDT" className="xl:col-span-3">
              {data.monthlyRevenue.length ? (
                <MonthlyBarChart data={data.monthlyRevenue} dataKey="revenue" label="Revenue" format={formatBDT} />
              ) : (
                <EmptyState icon={BarChart3} title="No revenue yet" message="Revenue appears after the first paid booking." />
              )}
            </Panel>
            <Panel title="Top specialties" description="By number of appointments" className="xl:col-span-2">
              <ul className="space-y-3">
                {data.topSpecialties.map((s) => (
                  <li key={s.department}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-800 dark:text-slate-200">{s.department}</span>
                      <span className="text-slate-500 tabular-nums">
                        {s.appointments} · {formatBDT(s.revenue)}
                      </span>
                    </div>
                    <div className="mt-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-2 rounded-full bg-teal-600 dark:bg-teal-400"
                        style={{ width: `${(s.appointments / maxSpecialty) * 100}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>

          <Panel
            title="Highest rated specialists"
            className="mt-6"
            action={
              <Link href="/dashboard/admin/doctors" className={buttonVariants({ variant: "outline", size: "sm" })}>
                Manage doctors
              </Link>
            }
          >
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
              {data.topDoctors.map((d) => (
                <li key={d._id} className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                  {d.image && <Image src={d.image} alt={d.name} width={40} height={40} className="h-10 w-10 rounded-lg object-cover" />}
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">{d.name}</p>
                    <p className="truncate text-[11px] text-slate-500">{d.department}</p>
                    <p className="flex items-center gap-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                      <Star className="h-3 w-3 fill-current" /> {d.rating.toFixed(1)} ({d.reviewCount})
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </Panel>
        </>
      ) : null}
    </div>
  )
}
