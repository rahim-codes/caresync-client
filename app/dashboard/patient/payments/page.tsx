"use client"

import { EmptyState, ErrorNotice, PageHeader, Skeleton } from "@/components/dashboard/widgets"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/ui/status-badge"
import type { Appointment, Payment } from "@/features/types"
import { useApi } from "@/hooks/useApi"
import { api, errorMessage } from "@/lib/api"
import { formatBDT, formatDate } from "@/lib/format"
import { downloadInvoice } from "@/lib/pdf"
import { Download, Loader2, Receipt } from "lucide-react"
import { useState } from "react"
import { toast } from "react-toastify"

export default function PaymentHistoryPage() {
  const { data, loading, error, refetch } = useApi<Payment[]>("/payments/my", { query: { limit: 100 } })
  const [busy, setBusy] = useState<string | null>(null)

  const download = async (p: Payment) => {
    setBusy(p.transactionId)
    try {
      const res = await api<{ payment: Payment; appointment: Appointment }>(`/payments/${encodeURIComponent(p.transactionId)}`)
      await downloadInvoice(res.data.payment, res.data.appointment)
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setBusy(null)
    }
  }

  const paidTotal = (data ?? []).filter((p) => p.status === "Paid").reduce((s, p) => s + p.amount, 0)

  return (
    <div>
      <PageHeader
        title="Payment History"
        description={`All consultation payments processed through Stripe · ${formatBDT(paidTotal)} paid in total`}
      />
      {error && <ErrorNotice message={error} onRetry={refetch} />}
      {loading && !data ? (
        <Skeleton className="h-80" />
      ) : !data?.length ? (
        <EmptyState icon={Receipt} title="No payments yet" message="Receipts appear here after you pay for a consultation." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
              <tr>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Specialist</th>
                <th className="px-4 py-3 font-medium">Transaction ID</th>
                <th className="px-4 py-3 text-right font-medium">Amount</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {data.map((p) => (
                <tr key={p._id}>
                  <td className="px-4 py-3 whitespace-nowrap text-slate-700 dark:text-slate-300">
                    {formatDate(p.paidAt || p.createdAt)}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900 dark:text-white">{p.doctorName}</p>
                    <p className="text-xs text-slate-500">{p.department}</p>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500" title={p.transactionId}>
                    {p.transactionId.slice(0, 18)}…
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-slate-900 tabular-nums dark:text-white">
                    {formatBDT(p.amount)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={p.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={!["Paid", "Refunded"].includes(p.status) || busy === p.transactionId}
                      onClick={() => download(p)}
                    >
                      {busy === p.transactionId ? <Loader2 className="animate-spin" /> : <Download />} PDF
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
