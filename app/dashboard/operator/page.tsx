"use client"

import MonthlyBarChart from "@/components/dashboard/MonthlyBarChart"
import {
  EmptyState,
  ErrorNotice,
  PageHeader,
  Panel,
  Skeleton,
  StatCard,
} from "@/components/dashboard/widgets"
import { buttonVariants } from "@/components/ui/button"
import { StatusBadge } from "@/components/ui/status-badge"
import type { OperatorAnalytics } from "@/features/types"
import { useApi } from "@/hooks/useApi"
import { formatBDT, formatDate } from "@/lib/format"
import {
  AlertTriangle,
  BarChart3,
  CalendarCheck,
  CalendarClock,
  ClipboardList,
  Star,
  Users,
  Wallet,
} from "lucide-react"
import Link from "next/link"

const STATUS_ORDER = ["Pending", "Confirmed", "In-Progress", "Completed", "Cancelled"] as const

function ProfileBanner({ status }: { status: OperatorAnalytics["profileStatus"] }) {
  if (status === "approved") return null
  const copy = {
    missing: {
      title: "Complete your professional profile",
      text: "Patients can find and book you only after you submit your credentials and an admin verifies them.",
      cta: "Create profile",
      cls: "border-teal-200 bg-teal-50 text-teal-900 dark:border-teal-900 dark:bg-teal-950/40 dark:text-teal-200",
    },
    pending: {
      title: "Your profile is under verification",
      text: "Our medical credentials team reviews BMDC registration and licence documents, usually within 24 hours. You can create slots once approved.",
      cta: "Review profile",
      cls: "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200",
    },
    rejected: {
      title: "Your profile needs changes",
      text: "The verification team could not approve your credentials. Update your registration details or licence document and resubmit.",
      cta: "Update profile",
      cls: "border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200",
    },
  }[status]

  return (
    <div className={`mb-6 flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between ${copy.cls}`}>
      <div className="flex gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <div>
          <p className="text-sm font-semibold">{copy.title}</p>
          <p className="mt-0.5 text-xs leading-relaxed opacity-90">{copy.text}</p>
        </div>
      </div>
      <Link href="/dashboard/operator/profile" className={buttonVariants({ size: "lg", className: "shrink-0" })}>
        {copy.cta}
      </Link>
    </div>
  )
}

export default function OperatorOverviewPage() {
  const { data, loading, error, refetch } = useApi<OperatorAnalytics>("/analytics/operator")

  return (
    <div>
      <PageHeader
        title="Analytics & Earnings"
        description="Live figures from your appointments, payments and patient reviews."
        action={
          <Link href="/dashboard/operator/slots" className={buttonVariants({ size: "lg" })}>
            <CalendarClock /> Manage slots
          </Link>
        }
      />

      {error && <ErrorNotice message={error} onRetry={refetch} />}

      {loading && !data && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-[84px]" />
          ))}
          <Skeleton className="h-72 sm:col-span-2 xl:col-span-3" />
        </div>
      )}

      {data && (
        <>
          <ProfileBanner status={data.profileStatus} />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard
              icon={Wallet}
              tone="emerald"
              label="Revenue generated"
              value={formatBDT(data.totals.revenue)}
              hint="From paid consultations"
            />
            <StatCard
              icon={CalendarCheck}
              label="Total appointments"
              value={data.totals.totalAppointments}
              hint={`${data.totals.completed} completed · ${data.totals.cancelled} cancelled`}
            />
            <StatCard
              icon={Star}
              tone="amber"
              label="Patient feedback score"
              value={data.totals.ratingCount ? `${data.totals.avgRating.toFixed(2)} / 5` : "No reviews"}
              hint={`${data.totals.ratingCount} review${data.totals.ratingCount === 1 ? "" : "s"}`}
            />
            <StatCard icon={Users} tone="sky" label="Unique patients" value={data.totals.uniquePatients} />
            <StatCard icon={CalendarClock} tone="violet" label="Open upcoming slots" value={data.openSlots} />
            <StatCard icon={ClipboardList} tone="rose" label="In today's queue" value={data.todayQueue} />
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
            <Panel title="Monthly appointment volume" description="Excludes cancelled appointments">
              {data.monthly.length ? (
                <MonthlyBarChart data={data.monthly} dataKey="appointments" label="Appointments" />
              ) : (
                <EmptyState icon={BarChart3} title="No appointments yet" message="Monthly volume appears once patients start booking your slots." />
              )}
            </Panel>
            <Panel title="Monthly revenue" description="Paid consultation fees, in BDT">
              {data.monthly.length ? (
                <MonthlyBarChart data={data.monthly} dataKey="revenue" label="Revenue" format={formatBDT} />
              ) : (
                <EmptyState icon={Wallet} title="No revenue yet" message="Revenue is recorded when a patient's SSLCommerz payment is verified." />
              )}
            </Panel>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-5">
            <Panel title="Appointments by status" className="xl:col-span-2">
              <ul className="space-y-2.5">
                {STATUS_ORDER.map((status) => {
                  const count = data.byStatus.find((s) => s.status === status)?.count ?? 0
                  const pct = data.totals.totalAppointments
                    ? Math.round((count / data.totals.totalAppointments) * 100)
                    : 0
                  return (
                    <li key={status} className="flex items-center justify-between gap-3">
                      <StatusBadge status={status} />
                      <span className="text-sm text-slate-700 tabular-nums dark:text-slate-300">
                        <span className="font-semibold text-slate-900 dark:text-white">{count}</span>
                        <span className="ml-1.5 text-xs text-slate-500">({pct}%)</span>
                      </span>
                    </li>
                  )
                })}
              </ul>
              {data.byMode.length > 0 && (
                <div className="mt-4 flex gap-4 border-t border-slate-100 pt-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
                  {data.byMode.map((m) => (
                    <span key={m.mode}>
                      {m.mode}: <span className="font-semibold text-slate-900 dark:text-white">{m.count}</span>
                    </span>
                  ))}
                </div>
              )}
            </Panel>

            <Panel title="Recent patient feedback" className="xl:col-span-3">
              {data.recentReviews.length ? (
                <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                  {data.recentReviews.map((r, i) => (
                    <li key={i} className="py-3 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-medium text-slate-900 dark:text-white">{r.patientName}</p>
                        <span className="flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
                          <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                          {r.review.rating}/5
                        </span>
                      </div>
                      {r.review.comment && (
                        <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                          “{r.review.comment}”
                        </p>
                      )}
                      <p className="mt-1 text-[11px] text-slate-400">Consultation on {formatDate(r.date)}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState icon={Star} title="No reviews yet" message="Patients can rate a consultation once you mark it Completed." />
              )}
            </Panel>
          </div>
        </>
      )}
    </div>
  )
}
