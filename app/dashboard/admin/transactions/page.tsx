"use client"

import Pagination from "@/components/dashboard/Pagination"
import { TableShell, Toolbar } from "@/components/dashboard/TableShell"
import { EmptyState, ErrorNotice, PageHeader, Skeleton, StatCard } from "@/components/dashboard/widgets"
import { Select } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { StatusBadge } from "@/components/ui/status-badge"
import type { Payment } from "@/features/types"
import { useApi } from "@/hooks/useApi"
import { formatBDT } from "@/lib/format"
import { CircleDollarSign, Receipt, RotateCcw, Search, Wallet } from "lucide-react"
import { useState } from "react"

interface SummaryRow { status: Payment["status"]; count: number; amount: number }

export default function AdminTransactionsPage() {
  const [status, setStatus] = useState("")
  const [q, setQ] = useState("")
  const [page, setPage] = useState(1)
  const { data, meta, loading, error, refetch } = useApi<Payment[]>("/admin/transactions", { query: { status, q, page } })
  const summary = ((meta as unknown as { summary?: SummaryRow[] })?.summary ?? []).reduce<Record<string, SummaryRow>>(
    (acc, r) => ({ ...acc, [r.status]: r }),
    {}
  )

  return (
    <div>
      <PageHeader title="Transaction Audit" description="Every Stripe payment record with its transaction ID and booking reference." />
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard icon={Wallet} tone="emerald" label="Collected" value={formatBDT(summary.Paid?.amount ?? 0)} hint={`${summary.Paid?.count ?? 0} paid`} />
        <StatCard icon={RotateCcw} tone="amber" label="Refunded" value={formatBDT(summary.Refunded?.amount ?? 0)} hint={`${summary.Refunded?.count ?? 0} refunds`} />
        <StatCard
          icon={CircleDollarSign}
          tone="rose"
          label="Unpaid / failed / cancelled"
          value={(summary.Unpaid?.count ?? 0) + (summary.Failed?.count ?? 0) + (summary.Cancelled?.count ?? 0)}
          hint="Checkout sessions not completed"
        />
      </div>
      <Toolbar>
        <div className="relative sm:w-80">
          <Search className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
          <Input className="h-9 pl-9" placeholder="Transaction ID, patient or doctor" value={q} onChange={(e) => { setQ(e.target.value); setPage(1) }} />
        </div>
        <Select aria-label="Filter by status" className="sm:w-40" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1) }}>
          <option value="">All statuses</option>
          {["Paid", "Unpaid", "Failed", "Cancelled", "Refunded"].map((s) => <option key={s} value={s}>{s}</option>)}
        </Select>
      </Toolbar>
      {error && <ErrorNotice message={error} onRetry={refetch} />}
      {loading && !data ? (
        <Skeleton className="h-96" />
      ) : !data?.length ? (
        <EmptyState icon={Receipt} title="No transactions" message="Nothing matches this filter." />
      ) : (
        <TableShell head={["Transaction", "Booking ref", "Patient", "Doctor", ">Amount", "Status", "Timestamp"]} minWidth={980}>
          {data.map((p) => (
            <tr key={p._id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
              <td className="max-w-44 truncate px-4 py-3 font-mono text-xs" title={p.transactionId}>{p.transactionId}</td>
              <td className="px-4 py-3 font-mono text-xs text-slate-500">#{String(p.appointmentId).slice(-8).toUpperCase()}</td>
              <td className="px-4 py-3">
                <p className="font-medium text-slate-900 dark:text-white">{p.patientName}</p>
                <p className="text-xs text-slate-500">{p.patientEmail}</p>
              </td>
              <td className="px-4 py-3">
                <p className="text-slate-900 dark:text-white">{p.doctorName}</p>
                <p className="text-xs text-slate-500">{p.department}</p>
              </td>
              <td className="px-4 py-3 text-right font-semibold tabular-nums">{formatBDT(p.amount)}</td>
              <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
              <td className="px-4 py-3 text-xs text-slate-500">
                {new Date(p.paidAt ?? p.createdAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka" })}
              </td>
            </tr>
          ))}
        </TableShell>
      )}
      {meta && <Pagination page={meta.page} totalPages={meta.totalPages} total={meta.total} onChange={setPage} />}
    </div>
  )
}
