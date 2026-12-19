"use client"

import ConsultationRecord from "@/components/dashboard/ConsultationRecord"
import { EmptyState, ErrorNotice, PageHeader, Skeleton } from "@/components/dashboard/widgets"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Modal } from "@/components/ui/modal"
import { StatusBadge } from "@/components/ui/status-badge"
import type { Appointment, AppointmentStatus } from "@/features/types"
import { useApi } from "@/hooks/useApi"
import { api, errorMessage } from "@/lib/api"
import { formatBDT, formatDate, formatTime, initials, todayDhaka } from "@/lib/format"
import {
  CheckCheck,
  ClipboardList,
  FileText,
  History,
  Hospital,
  Loader2,
  PlayCircle,
  UserCheck,
  UserX,
  Video,
} from "lucide-react"
import { useState } from "react"
import { toast } from "react-toastify"

const TABS: { label: string; value: AppointmentStatus | "" }[] = [
  { label: "Active", value: "" },
  { label: "Confirmed", value: "Confirmed" },
  { label: "In-Progress", value: "In-Progress" },
  { label: "Completed", value: "Completed" },
  { label: "Pending payment", value: "Pending" },
  { label: "Cancelled", value: "Cancelled" },
]

const NEXT_STEP: Partial<Record<AppointmentStatus, { to: AppointmentStatus; label: string; icon: typeof PlayCircle }>> = {
  Pending: { to: "In-Progress", label: "Start consultation", icon: PlayCircle },
  Confirmed: { to: "In-Progress", label: "Start consultation", icon: PlayCircle },
  "In-Progress": { to: "Completed", label: "Mark completed", icon: CheckCheck },
}

type HistoryRow = Pick<Appointment, "_id" | "date" | "startTime" | "department" | "doctorName" | "symptoms" | "status" | "mode" | "prescription">

export default function OperatorPatientsPage() {
  const [dateFilter, setDateFilter] = useState<"today" | "all" | "custom">("today")
  const [customDate, setCustomDate] = useState(todayDhaka())
  const [status, setStatus] = useState<AppointmentStatus | "">("")
  const [busyId, setBusyId] = useState<string | null>(null)
  const [historyFor, setHistoryFor] = useState<Appointment | null>(null)
  const [recordFor, setRecordFor] = useState<Appointment | null>(null)

  const date = dateFilter === "today" ? todayDhaka() : dateFilter === "custom" ? customDate : undefined
  const queue = useApi<Appointment[]>("/appointments/operator", { query: { date, status } })
  const history = useApi<HistoryRow[]>(
    historyFor ? `/appointments/patient-history/${encodeURIComponent(historyFor.patientId)}` : null
  )

  const run = async (appt: Appointment, path: string, body: object) => {
    setBusyId(appt._id)
    try {
      const res = await api<Appointment>(`/appointments/${appt._id}/${path}`, { method: "PATCH", body })
      toast.success(`${appt.patientName}: ${res.message}`)
      void queue.refetch()
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div>
      <PageHeader
        title="Patients Queue"
        description="Track attendance and move each consultation from start to completion."
      />

      <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm lg:flex-row lg:items-center lg:justify-between dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-2">
          {(["today", "all", "custom"] as const).map((d) => (
            <button
              key={d}
              type="button"
              aria-pressed={dateFilter === d}
              onClick={() => setDateFilter(d)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                dateFilter === d
                  ? "bg-teal-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              {d === "today" ? "Today" : d === "all" ? "All dates" : "Pick date"}
            </button>
          ))}
          {dateFilter === "custom" && (
            <Input
              type="date"
              aria-label="Queue date"
              className="h-8 w-40"
              value={customDate}
              onChange={(e) => setCustomDate(e.target.value)}
            />
          )}
        </div>
        <div className="flex gap-1 overflow-x-auto" role="tablist" aria-label="Filter by status">
          {TABS.map((t) => (
            <button
              key={t.label}
              type="button"
              role="tab"
              aria-selected={status === t.value}
              onClick={() => setStatus(t.value)}
              className={`shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                status === t.value
                  ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                  : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {queue.error && <ErrorNotice message={queue.error} onRetry={queue.refetch} />}

      {queue.loading && !queue.data ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-32" />)}
        </div>
      ) : !queue.data?.length ? (
        <EmptyState
          icon={ClipboardList}
          title={dateFilter === "today" ? "No patients in today's queue" : "No appointments match these filters"}
          message="Confirmed bookings appear here as soon as a patient's payment is verified."
        />
      ) : (
        <ul className="space-y-3">
          {queue.data.map((a) => {
            const step = NEXT_STEP[a.status]
            const busy = busyId === a._id
            const closed = a.status === "Completed" || a.status === "Cancelled"
            return (
              <li
                key={a._id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="flex min-w-0 gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky-100 text-sm font-bold text-sky-800 dark:bg-sky-950 dark:text-sky-300">
                      {initials(a.patientName)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">{a.patientName}</p>
                        <StatusBadge status={a.status} />
                        <StatusBadge status={a.paymentStatus} />
                        {a.attended !== undefined && !closed && (
                          <span className={`text-[11px] font-semibold ${a.attended ? "text-emerald-700 dark:text-emerald-400" : "text-rose-700 dark:text-rose-400"}`}>
                            {a.attended ? "Present" : "Absent"}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {a.patientEmail}{a.patientPhone ? ` · ${a.patientPhone}` : ""}
                      </p>
                      <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                        <span className="font-medium text-slate-800 tabular-nums dark:text-slate-200">
                          {formatDate(a.date)} · {formatTime(a.startTime)}–{formatTime(a.endTime)}
                        </span>
                        <span className="flex items-center gap-1">
                          {a.mode === "Online" ? <Video className="h-3.5 w-3.5" /> : <Hospital className="h-3.5 w-3.5" />}
                          {a.mode}
                        </span>
                        <span>{formatBDT(a.fee)}</span>
                      </p>
                      {a.symptoms && (
                        <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
                          <span className="font-semibold">Reported symptoms: </span>
                          {a.symptoms}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-2 md:flex-col md:items-stretch">
                    {step && (
                      <Button size="lg" disabled={busy} onClick={() => run(a, "status", { status: step.to })}>
                        {busy ? <Loader2 className="animate-spin" /> : <step.icon />}
                        {step.label}
                      </Button>
                    )}
                    {!closed && (
                      <Button
                        variant="outline"
                        size="lg"
                        disabled={busy}
                        onClick={() => run(a, "attendance", { attended: !a.attended })}
                      >
                        {a.attended ? <UserX /> : <UserCheck />}
                        {a.attended ? "Mark absent" : "Mark present"}
                      </Button>
                    )}
                    {a.mode === "Online" && a.meetingLink && !closed && (
                      <a
                        href={a.meetingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-sky-200 px-2.5 text-sm font-medium text-sky-700 hover:bg-sky-50 dark:border-sky-900 dark:text-sky-300 dark:hover:bg-sky-950/40"
                      >
                        <Video className="h-4 w-4" /> Join video
                      </a>
                    )}
                    {a.status !== "Cancelled" && a.status !== "Pending" && (
                      <Button variant="outline" size="lg" onClick={() => setRecordFor(a)}>
                        <FileText /> {a.prescription?.diagnosis ? "Prescription & notes" : "Write prescription"}
                      </Button>
                    )}
                    <Button variant="ghost" size="lg" onClick={() => setHistoryFor(a)}>
                      <History /> Medical history
                    </Button>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <ConsultationRecord appointment={recordFor} onClose={() => setRecordFor(null)} onSaved={() => void queue.refetch()} />

      <Modal
        open={Boolean(historyFor)}
        onClose={() => setHistoryFor(null)}
        title={`Medical history · ${historyFor?.patientName ?? ""}`}
        description="Past consultations and symptom logs on CareSync"
        size="lg"
      >
        {history.loading ? (
          <div className="space-y-2">
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
          </div>
        ) : history.error ? (
          <ErrorNotice message={history.error} onRetry={history.refetch} />
        ) : !history.data?.length ? (
          <p className="text-sm text-slate-500">No previous consultations recorded.</p>
        ) : (
          <ol className="relative space-y-4 border-l border-slate-200 pl-5 dark:border-slate-700">
            {history.data.map((h) => (
              <li key={h._id}>
                <span className="absolute -left-[5px] mt-1.5 h-2.5 w-2.5 rounded-full bg-teal-600" aria-hidden="true" />
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {formatDate(h.date)} · {h.department}
                  </p>
                  <StatusBadge status={h.status} />
                </div>
                <p className="text-xs text-slate-500">with {h.doctorName} · {h.mode}</p>
                {h.symptoms && (
                  <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                    <span className="font-medium">Symptoms:</span> {h.symptoms}
                  </p>
                )}
                {h.prescription?.diagnosis && (
                  <p className="mt-0.5 text-xs text-slate-700 dark:text-slate-300">
                    <span className="font-medium">Diagnosis:</span> {h.prescription.diagnosis}
                  </p>
                )}
              </li>
            ))}
          </ol>
        )}
      </Modal>
    </div>
  )
}
