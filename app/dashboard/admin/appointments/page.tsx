"use client"

import Pagination from "@/components/dashboard/Pagination"
import { TableShell, Toolbar } from "@/components/dashboard/TableShell"
import { EmptyState, ErrorNotice, PageHeader, Skeleton } from "@/components/dashboard/widgets"
import { Select } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { StatusBadge } from "@/components/ui/status-badge"
import type { Appointment } from "@/features/types"
import { useApi } from "@/hooks/useApi"
import { formatBDT, formatDate, formatTime } from "@/lib/format"
import { CalendarDays, Search } from "lucide-react"
import { useState } from "react"

const STATUSES = ["Pending", "Confirmed", "In-Progress", "Completed", "Cancelled"]

export default function AdminAppointmentsPage() {
  const [status, setStatus] = useState("")
  const [q, setQ] = useState("")
  const [page, setPage] = useState(1)
  const { data, meta, loading, error, refetch } = useApi<Appointment[]>("/admin/appointments", { query: { status, q, page } })

  return (
    <div>
      <PageHeader title="All Appointments" description="Every booking on the platform, newest first." />
      <Toolbar>
        <div className="relative sm:w-72">
          <Search className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
          <Input className="h-9 pl-9" placeholder="Patient, doctor or department" value={q} onChange={(e) => { setQ(e.target.value); setPage(1) }} />
        </div>
        <Select aria-label="Filter by status" className="sm:w-44" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1) }}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </Select>
        {meta && <span className="text-xs text-slate-500 sm:ml-auto">{meta.total} appointments</span>}
      </Toolbar>
      {error && <ErrorNotice message={error} onRetry={refetch} />}
      {loading && !data ? (
        <Skeleton className="h-96" />
      ) : !data?.length ? (
        <EmptyState icon={CalendarDays} title="No appointments" message="Nothing matches this filter." />
      ) : (
        <TableShell head={["Patient", "Doctor", "Schedule", "Mode", ">Fee", "Payment", "Status"]} minWidth={900}>
          {data.map((a) => (
            <tr key={a._id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
              <td className="px-4 py-3">
                <p className="font-medium text-slate-900 dark:text-white">{a.patientName}</p>
                <p className="text-xs text-slate-500">{a.patientEmail}</p>
              </td>
              <td className="px-4 py-3">
                <p className="font-medium text-slate-900 dark:text-white">{a.doctorName}</p>
                <p className="text-xs text-slate-500">{a.department}</p>
              </td>
              <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                {formatDate(a.date)}
                <br />
                {formatTime(a.startTime)} – {formatTime(a.endTime)}
              </td>
              <td className="px-4 py-3 text-xs">{a.mode}</td>
              <td className="px-4 py-3 text-right font-medium tabular-nums">{formatBDT(a.fee)}</td>
              <td className="px-4 py-3"><StatusBadge status={a.paymentStatus} /></td>
              <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
            </tr>
          ))}
        </TableShell>
      )}
      {meta && <Pagination page={meta.page} totalPages={meta.totalPages} total={meta.total} onChange={setPage} />}
    </div>
  )
}
