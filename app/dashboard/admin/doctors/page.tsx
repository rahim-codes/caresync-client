"use client"

import Pagination from "@/components/dashboard/Pagination"
import { Toolbar } from "@/components/dashboard/TableShell"
import { EmptyState, ErrorNotice, PageHeader, Skeleton } from "@/components/dashboard/widgets"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { ConfirmDialog, Modal } from "@/components/ui/modal"
import { StatusBadge } from "@/components/ui/status-badge"
import type { Doctor } from "@/features/types"
import { useApi } from "@/hooks/useApi"
import { api, errorMessage } from "@/lib/api"
import { formatBDT } from "@/lib/format"
import { BadgeCheck, Ban, CheckCircle2, FileSearch, Loader2, RotateCcw, Search, ShieldOff, UserCheck, XCircle } from "lucide-react"
import Image from "next/image"
import { useState } from "react"
import { toast } from "react-toastify"

type Status = "pending" | "approved" | "rejected" | ""

export default function AdminDoctorsPage() {
  const [status, setStatus] = useState<Status>("pending")
  const [q, setQ] = useState("")
  const [page, setPage] = useState(1)
  const { data, meta, loading, error, refetch } = useApi<Doctor[]>("/admin/doctors", { query: { status, q, page } })
  const counts = (meta as unknown as { counts?: Record<string, number> })?.counts ?? {}

  const [inspect, setInspect] = useState<Doctor | null>(null)
  const [note, setNote] = useState("")
  const [busy, setBusy] = useState(false)
  const [suspendTarget, setSuspendTarget] = useState<Doctor | null>(null)

  const act = async (path: string, body: object, after?: () => void) => {
    setBusy(true)
    try {
      const res = await api(path, { method: "PATCH", body })
      toast.success(res.message)
      after?.()
      void refetch()
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const verify = (d: Doctor, next: "approved" | "rejected") =>
    act(`/admin/doctors/${d._id}/verification`, { status: next, note }, () => {
      setInspect(null)
      setNote("")
    })

  const tabs: { label: string; value: Status }[] = [
    { label: `Pending (${counts.pending ?? 0})`, value: "pending" },
    { label: `Approved (${counts.approved ?? 0})`, value: "approved" },
    { label: `Rejected (${counts.rejected ?? 0})`, value: "rejected" },
    { label: "All", value: "" },
  ]

  return (
    <div>
      <PageHeader title="Doctor Verification" description="Review credentials, approve listings and manage specialist accounts." />

      <Toolbar>
        <div className="flex gap-1 overflow-x-auto" role="tablist">
          {tabs.map((t) => (
            <button
              key={t.label}
              type="button"
              role="tab"
              aria-selected={status === t.value}
              onClick={() => {
                setStatus(t.value)
                setPage(1)
              }}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                status === t.value ? "bg-teal-600 text-white" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="relative sm:ml-auto sm:w-72">
          <Search className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
          <Input
            className="h-9 pl-9"
            placeholder="Name, email, BMDC no. or clinic"
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setPage(1)
            }}
          />
        </div>
      </Toolbar>

      {error && <ErrorNotice message={error} onRetry={refetch} />}
      {loading && !data ? (
        <Skeleton className="h-80" />
      ) : !data?.length ? (
        <EmptyState icon={BadgeCheck} title="Nothing to review" message="No doctor profiles match this filter." />
      ) : (
        <ul className="space-y-3">
          {data.map((d) => (
            <li key={d._id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex min-w-0 gap-3">
                  {d.image ? (
                    <Image src={d.image} alt={d.name} width={52} height={52} className="h-13 w-13 shrink-0 rounded-xl object-cover" />
                  ) : (
                    <div className="h-13 w-13 shrink-0 rounded-xl bg-teal-600" />
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">{d.name}</p>
                      <StatusBadge status={d.verificationStatus} />
                      {d.isVerified && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700 dark:text-teal-400">
                          <BadgeCheck className="h-3.5 w-3.5" /> Badge
                        </span>
                      )}
                      {d.isSuspended && (
                        <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[11px] font-semibold text-white">Suspended</span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {d.specialization} · {d.department} · {d.experienceYears} yrs · {formatBDT(d.fee)}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      BMDC <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">{d.registrationNo}</span> · {d.clinic}, {d.city} · {d.email}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <Button variant="outline" size="lg" onClick={() => setInspect(d)}>
                    <FileSearch /> Review
                  </Button>
                  {d.verificationStatus === "approved" && (
                    <Button
                      variant="outline"
                      size="lg"
                      disabled={busy}
                      onClick={() => act(`/admin/doctors/${d._id}/badge`, { isVerified: !d.isVerified })}
                    >
                      {d.isVerified ? <ShieldOff /> : <BadgeCheck />}
                      {d.isVerified ? "Remove badge" : "Grant badge"}
                    </Button>
                  )}
                  {d.isSuspended ? (
                    <Button
                      variant="outline"
                      size="lg"
                      disabled={busy}
                      onClick={() => act(`/admin/doctors/${d._id}/suspension`, { isSuspended: false })}
                    >
                      <UserCheck /> Reactivate
                    </Button>
                  ) : (
                    <Button variant="destructive" size="lg" onClick={() => setSuspendTarget(d)}>
                      <Ban /> Suspend
                    </Button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      {meta && <Pagination page={meta.page} totalPages={meta.totalPages} total={meta.total} onChange={setPage} />}

      <Modal
        open={Boolean(inspect)}
        onClose={() => setInspect(null)}
        size="lg"
        title={inspect ? `Credentials · ${inspect.name}` : ""}
        description={inspect ? `${inspect.qualifications}` : ""}
        footer={
          inspect && (
            <>
              {inspect.verificationStatus !== "rejected" && (
                <Button variant="destructive" size="lg" disabled={busy} onClick={() => verify(inspect, "rejected")}>
                  <XCircle /> Reject
                </Button>
              )}
              {inspect.verificationStatus !== "approved" && (
                <Button size="lg" disabled={busy} onClick={() => verify(inspect, "approved")}>
                  {busy ? <Loader2 className="animate-spin" /> : <CheckCircle2 />} Approve listing
                </Button>
              )}
              {inspect.verificationStatus === "approved" && (
                <Button variant="outline" size="lg" disabled={busy} onClick={() => verify(inspect, "rejected")}>
                  <RotateCcw /> Revoke approval
                </Button>
              )}
            </>
          )
        }
      >
        {inspect && (
          <div className="space-y-4 text-sm">
            <dl className="grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
              {[
                ["BMDC registration", inspect.registrationNo],
                ["Department", inspect.department],
                ["Specialization", inspect.specialization],
                ["Experience", `${inspect.experienceYears} years`],
                ["Clinic", inspect.clinic],
                ["Address", inspect.address || inspect.city],
                ["Consultation fee", formatBDT(inspect.fee)],
                ["Modes", inspect.consultationModes.join(", ")],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs text-slate-500">{k}</dt>
                  <dd className="font-medium text-slate-900 dark:text-white">{v}</dd>
                </div>
              ))}
            </dl>
            <div>
              <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Submitted licence document</p>
              {inspect.licenseDocUrl ? (
                <a href={inspect.licenseDocUrl} target="_blank" rel="noopener noreferrer" className="mt-2 block overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={inspect.licenseDocUrl} alt={`Licence submitted by ${inspect.name}`} className="max-h-80 w-full bg-slate-50 object-contain" />
                </a>
              ) : (
                <p className="mt-1 text-xs text-rose-600">No licence document uploaded.</p>
              )}
            </div>
            {inspect.verificationNote && (
              <p className="rounded-lg bg-rose-50 p-3 text-xs text-rose-800 dark:bg-rose-950/40 dark:text-rose-300">
                Previous note: {inspect.verificationNote}
              </p>
            )}
            <div>
              <label htmlFor="verify-note" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Note to the doctor (required when rejecting)
              </label>
              <Textarea
                id="verify-note"
                className="mt-1 min-h-16"
                placeholder="e.g. Registration number does not match the certificate."
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(suspendTarget)}
        title="Suspend this doctor?"
        message={suspendTarget ? `${suspendTarget.name} will be hidden from search and cannot sign in to the API until reactivated.` : ""}
        confirmLabel="Suspend account"
        destructive
        loading={busy}
        onConfirm={() =>
          suspendTarget && act(`/admin/doctors/${suspendTarget._id}/suspension`, { isSuspended: true }, () => setSuspendTarget(null))
        }
        onCancel={() => setSuspendTarget(null)}
      />
    </div>
  )
}
