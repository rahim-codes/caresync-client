"use client"

import { EmptyState, ErrorNotice, PageHeader, Skeleton } from "@/components/dashboard/widgets"
import { Button } from "@/components/ui/button"
import { useApi } from "@/hooks/useApi"
import { api, errorMessage } from "@/lib/api"
import { CheckCircle2, LifeBuoy, Mail, RotateCcw } from "lucide-react"
import { useState } from "react"
import { toast } from "react-toastify"

interface Ticket {
  _id: string
  ticketNo: string
  name: string
  email: string
  subject: string
  message: string
  status: "Open" | "Resolved"
  createdAt: string
}

export default function AdminTicketsPage() {
  const [status, setStatus] = useState<"" | "Open" | "Resolved">("Open")
  const { data, loading, error, refetch } = useApi<Ticket[]>("/admin/tickets", { query: { status } })
  const [busyId, setBusyId] = useState<string | null>(null)

  const setTicket = async (t: Ticket, next: Ticket["status"]) => {
    setBusyId(t._id)
    try {
      const res = await api(`/admin/tickets/${t._id}`, { method: "PATCH", body: { status: next } })
      toast.success(res.message)
      void refetch()
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div>
      <PageHeader title="Support Tickets" description="Messages sent from the contact page." />
      <div className="mb-4 flex gap-1" role="tablist">
        {(["Open", "Resolved", ""] as const).map((s) => (
          <button
            key={s || "all"}
            type="button"
            role="tab"
            aria-selected={status === s}
            onClick={() => setStatus(s)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              status === s ? "bg-teal-600 text-white" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            }`}
          >
            {s || "All"}
          </button>
        ))}
      </div>
      {error && <ErrorNotice message={error} onRetry={refetch} />}
      {loading && !data ? (
        <Skeleton className="h-72" />
      ) : !data?.length ? (
        <EmptyState icon={LifeBuoy} title="Inbox zero" message="No tickets in this view." />
      ) : (
        <ul className="space-y-3">
          {data.map((t) => (
            <li key={t._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-teal-700 dark:text-teal-400">{t.ticketNo}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        t.status === "Open"
                          ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                          : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                      }`}
                    >
                      {t.status}
                    </span>
                    <span className="text-xs text-slate-400">
                      {new Date(t.createdAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka" })}
                    </span>
                  </div>
                  <p className="mt-1 font-semibold text-slate-900 dark:text-white">{t.subject}</p>
                  <p className="text-xs text-slate-500">
                    {t.name} · {t.email}
                  </p>
                  <p className="mt-2 text-sm whitespace-pre-line text-slate-700 dark:text-slate-300">{t.message}</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <a
                    href={`mailto:${t.email}?subject=${encodeURIComponent(`Re: ${t.subject} [${t.ticketNo}]`)}`}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                  >
                    <Mail className="h-3.5 w-3.5" /> Reply
                  </a>
                  {t.status === "Open" ? (
                    <Button size="sm" disabled={busyId === t._id} onClick={() => setTicket(t, "Resolved")}>
                      <CheckCircle2 /> Resolve
                    </Button>
                  ) : (
                    <Button variant="outline" size="sm" disabled={busyId === t._id} onClick={() => setTicket(t, "Open")}>
                      <RotateCcw /> Reopen
                    </Button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
