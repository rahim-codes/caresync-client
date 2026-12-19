"use client"

import AppointmentDetails from "@/components/dashboard/AppointmentDetails"
import { EmptyState, ErrorNotice, PageHeader, Skeleton, StatCard } from "@/components/dashboard/widgets"
import { Button, buttonVariants } from "@/components/ui/button"
import { Textarea } from "@/components/ui/field"
import { ConfirmDialog, Modal } from "@/components/ui/modal"
import { StatusBadge } from "@/components/ui/status-badge"
import type { Appointment, AppointmentStatus } from "@/features/types"
import { useApi } from "@/hooks/useApi"
import { api, errorMessage } from "@/lib/api"
import { formatBDT, formatDate, formatTime, todayDhaka } from "@/lib/format"
import {
  CalendarCheck,
  CalendarPlus,
  CheckCircle2,
  CreditCard,
  FileText,
  Hospital,
  Loader2,
  Star,
  Video,
  Wallet,
  XCircle,
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useMemo, useState } from "react"
import { toast } from "react-toastify"

const TABS: { label: string; value: "upcoming" | "past" | AppointmentStatus }[] = [
  { label: "Upcoming", value: "upcoming" },
  { label: "Past", value: "past" },
  { label: "Pending", value: "Pending" },
  { label: "Cancelled", value: "Cancelled" },
]

export default function PatientAppointmentsPage() {
  const { data, loading, error, refetch } = useApi<Appointment[]>("/appointments/my")
  const [tab, setTab] = useState<(typeof TABS)[number]["value"]>("upcoming")
  const [details, setDetails] = useState<Appointment | null>(null)
  const [toCancel, setToCancel] = useState<Appointment | null>(null)
  const [cancelling, setCancelling] = useState(false)
  const [payingId, setPayingId] = useState<string | null>(null)
  const [reviewing, setReviewing] = useState<Appointment | null>(null)
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState("")
  const [sendingReview, setSendingReview] = useState(false)

  const today = todayDhaka()
  const list = useMemo(() => {
    const all = data ?? []
    if (tab === "upcoming")
      return all
        .filter((a) => a.date >= today && ["Confirmed", "In-Progress"].includes(a.status))
        .sort((x, y) => (x.date + x.startTime).localeCompare(y.date + y.startTime))
    if (tab === "past") return all.filter((a) => a.status === "Completed" || (a.date < today && a.status !== "Cancelled" && a.status !== "Pending"))
    return all.filter((a) => a.status === tab)
  }, [data, tab, today])

  const stats = useMemo(() => {
    const all = data ?? []
    return {
      upcoming: all.filter((a) => a.date >= today && ["Confirmed", "In-Progress"].includes(a.status)).length,
      completed: all.filter((a) => a.status === "Completed").length,
      pending: all.filter((a) => a.status === "Pending").length,
      spent: all.filter((a) => a.paymentStatus === "Paid").reduce((s, a) => s + a.fee, 0),
    }
  }, [data, today])

  const payNow = async (a: Appointment) => {
    setPayingId(a._id)
    try {
      const res = await api<{ url: string }>("/payments/checkout", { method: "POST", body: { appointmentId: a._id } })
      window.location.href = res.data.url
    } catch (err) {
      toast.error(errorMessage(err))
      setPayingId(null)
    }
  }

  const confirmCancel = async () => {
    if (!toCancel) return
    setCancelling(true)
    try {
      const res = await api(`/appointments/${toCancel._id}/cancel`, { method: "PATCH", body: {} })
      toast.success(res.message)
      setToCancel(null)
      void refetch()
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setCancelling(false)
    }
  }

  const submitReview = async () => {
    if (!reviewing) return
    setSendingReview(true)
    try {
      const res = await api(`/appointments/${reviewing._id}/review`, { method: "POST", body: { rating, comment } })
      toast.success(res.message)
      setReviewing(null)
      setComment("")
      setRating(5)
      void refetch()
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setSendingReview(false)
    }
  }

  return (
    <div>
      <PageHeader
        title="My Appointments"
        description="Track bookings, join online consultations and download prescriptions."
        action={
          <Link href="/doctors" className={buttonVariants({ size: "lg" })}>
            <CalendarPlus /> Book a consultation
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard icon={CalendarCheck} label="Upcoming" value={stats.upcoming} />
        <StatCard icon={CheckCircle2} tone="emerald" label="Completed" value={stats.completed} />
        <StatCard icon={CreditCard} tone="amber" label="Awaiting payment" value={stats.pending} />
        <StatCard icon={Wallet} tone="sky" label="Total paid" value={formatBDT(stats.spent)} />
      </div>

      <div className="mt-6 mb-4 flex gap-1 overflow-x-auto" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.value}
            type="button"
            role="tab"
            aria-selected={tab === t.value}
            onClick={() => setTab(t.value)}
            className={`shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium ${
              tab === t.value
                ? "bg-teal-600 text-white"
                : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error && <ErrorNotice message={error} onRetry={refetch} />}
      {loading && !data ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-28" />)}
        </div>
      ) : list.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title={tab === "upcoming" ? "No upcoming appointments" : "Nothing here yet"}
          message="Find a verified specialist and book an open slot in under a minute."
          action={
            <Link href="/doctors" className={buttonVariants({ size: "lg" })}>
              Find specialists
            </Link>
          }
        />
      ) : (
        <ul className="space-y-3">
          {list.map((a) => {
            const isToday = a.date === today
            const canCancel = ["Pending", "Confirmed"].includes(a.status) && a.date >= today
            return (
              <li key={a._id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="flex min-w-0 gap-3">
                    {a.doctorImage ? (
                      <Image src={a.doctorImage} alt={a.doctorName} width={48} height={48} className="h-12 w-12 shrink-0 rounded-xl object-cover" />
                    ) : (
                      <div className="h-12 w-12 shrink-0 rounded-xl bg-teal-600" />
                    )}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">{a.doctorName}</p>
                        <StatusBadge status={a.status} />
                        {a.paymentStatus !== "Unpaid" && <StatusBadge status={a.paymentStatus} />}
                        {isToday && a.status !== "Cancelled" && (
                          <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[11px] font-semibold text-white">Today</span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">{a.department} · {a.clinic}</p>
                      <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                        <span className="font-medium text-slate-800 tabular-nums dark:text-slate-200">
                          {formatDate(a.date, { weekday: "short", day: "numeric", month: "short", year: "numeric" })} · {formatTime(a.startTime)}
                        </span>
                        <span className="flex items-center gap-1">
                          {a.mode === "Online" ? <Video className="h-3.5 w-3.5" /> : <Hospital className="h-3.5 w-3.5" />}
                          {a.mode}
                        </span>
                        <span>{formatBDT(a.fee)}</span>
                      </p>
                      {a.review && (
                        <p className="mt-1 flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400">
                          <Star className="h-3.5 w-3.5 fill-current" /> You rated {a.review.rating}/5
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2">
                    {a.status === "Pending" && a.date >= today && (
                      <Button size="lg" disabled={payingId === a._id} onClick={() => payNow(a)}>
                        {payingId === a._id ? <Loader2 className="animate-spin" /> : <CreditCard />} Pay now
                      </Button>
                    )}
                    {a.meetingLink && a.mode === "Online" && ["Confirmed", "In-Progress"].includes(a.status) && (
                      <a
                        href={a.meetingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={buttonVariants({ size: "lg", className: "bg-sky-600 hover:bg-sky-700" })}
                      >
                        <Video /> Join video
                      </a>
                    )}
                    {a.status === "Completed" && !a.review && (
                      <Button variant="outline" size="lg" onClick={() => setReviewing(a)}>
                        <Star /> Rate visit
                      </Button>
                    )}
                    {(a.status === "Completed" || a.prescription) && (
                      <Button variant="outline" size="lg" onClick={() => setDetails(a)}>
                        <FileText /> Prescription
                      </Button>
                    )}
                    {canCancel && (
                      <Button variant="destructive" size="lg" onClick={() => setToCancel(a)}>
                        <XCircle /> Cancel
                      </Button>
                    )}
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <AppointmentDetails appointment={details} onClose={() => setDetails(null)} />

      <ConfirmDialog
        open={Boolean(toCancel)}
        title="Cancel this appointment?"
        message={
          toCancel
            ? `Your ${formatTime(toCancel.startTime)} appointment with ${toCancel.doctorName} on ${formatDate(toCancel.date)} will be cancelled${
                toCancel.paymentStatus === "Paid" ? ` and ${formatBDT(toCancel.fee)} refunded to your card` : ""
              }. The slot will open for other patients.`
            : ""
        }
        confirmLabel="Cancel appointment"
        destructive
        loading={cancelling}
        onConfirm={confirmCancel}
        onCancel={() => setToCancel(null)}
      />

      <Modal
        open={Boolean(reviewing)}
        onClose={() => setReviewing(null)}
        title="Rate your consultation"
        description={reviewing ? `${reviewing.doctorName} · ${formatDate(reviewing.date)}` : ""}
        size="sm"
        footer={
          <Button size="lg" disabled={sendingReview} onClick={submitReview}>
            {sendingReview && <Loader2 className="animate-spin" />} Submit review
          </Button>
        }
      >
        <div className="flex justify-center gap-1" role="radiogroup" aria-label="Rating">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={rating === n}
              aria-label={`${n} star${n > 1 ? "s" : ""}`}
              onClick={() => setRating(n)}
              className="rounded p-1"
            >
              <Star className={`h-8 w-8 ${n <= rating ? "fill-amber-400 text-amber-400" : "text-slate-300 dark:text-slate-700"}`} />
            </button>
          ))}
        </div>
        <Textarea
          className="mt-4"
          maxLength={600}
          placeholder="How was the consultation? Your feedback helps other patients."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
      </Modal>
    </div>
  )
}
