"use client"

import Pagination from "@/components/dashboard/Pagination"
import { TableShell, Toolbar } from "@/components/dashboard/TableShell"
import { EmptyState, ErrorNotice, PageHeader, Skeleton } from "@/components/dashboard/widgets"
import { Button } from "@/components/ui/button"
import { Select } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { ConfirmDialog } from "@/components/ui/modal"
import { useApi } from "@/hooks/useApi"
import { authClient } from "@/lib/auth-client"
import { api, errorMessage } from "@/lib/api"
import { formatDate, initials } from "@/lib/format"
import { Ban, Search, UserCheck, Users } from "lucide-react"
import Image from "next/image"
import { useState } from "react"
import { toast } from "react-toastify"

interface AdminUser {
  _id: string
  name: string
  email: string
  image?: string
  role?: "admin" | "operator" | "patient"
  status?: "active" | "suspended"
  phone?: string
  createdAt: string
}

const ROLE_LABEL = { patient: "Patient", operator: "Doctor / Operator", admin: "Admin" } as const

export default function AdminUsersPage() {
  const { data: session } = authClient.useSession()
  const [role, setRole] = useState("")
  const [status, setStatus] = useState("")
  const [q, setQ] = useState("")
  const [page, setPage] = useState(1)
  const { data, meta, loading, error, refetch } = useApi<AdminUser[]>("/admin/users", { query: { role, status, q, page } })
  const [busyId, setBusyId] = useState<string | null>(null)
  const [suspendTarget, setSuspendTarget] = useState<AdminUser | null>(null)

  const patch = async (u: AdminUser, path: string, body: object) => {
    setBusyId(u._id)
    try {
      const res = await api(`/admin/users/${u._id}/${path}`, { method: "PATCH", body })
      toast.success(res.message)
      void refetch()
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setBusyId(null)
      setSuspendTarget(null)
    }
  }

  return (
    <div>
      <PageHeader title="Users & Roles" description="Promote doctors, manage admins and suspend accounts that break the rules." />
      <Toolbar>
        <div className="relative sm:w-72">
          <Search className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
          <Input
            className="h-9 pl-9"
            placeholder="Search name or email"
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setPage(1)
            }}
          />
        </div>
        <Select aria-label="Filter by role" className="sm:w-44" value={role} onChange={(e) => { setRole(e.target.value); setPage(1) }}>
          <option value="">All roles</option>
          <option value="patient">Patients</option>
          <option value="operator">Doctors / Operators</option>
          <option value="admin">Admins</option>
        </Select>
        <Select aria-label="Filter by status" className="sm:w-40" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1) }}>
          <option value="">Any status</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
        </Select>
        {meta && <span className="text-xs text-slate-500 sm:ml-auto">{meta.total} users</span>}
      </Toolbar>

      {error && <ErrorNotice message={error} onRetry={refetch} />}
      {loading && !data ? (
        <Skeleton className="h-96" />
      ) : !data?.length ? (
        <EmptyState icon={Users} title="No users found" message="Try a different search or filter." />
      ) : (
        <TableShell head={["User", "Phone", "Joined", "Role", "Status", ">Action"]}>
          {data.map((u) => {
            const self = u._id === session?.user.id
            const suspended = u.status === "suspended"
            return (
              <tr key={u._id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    {u.image ? (
                      <Image src={u.image} alt="" width={36} height={36} className="h-9 w-9 rounded-full object-cover" />
                    ) : (
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-600 text-xs font-bold text-white">
                        {initials(u.name)}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-900 dark:text-white">
                        {u.name} {self && <span className="text-xs font-normal text-slate-400">(you)</span>}
                      </p>
                      <p className="truncate text-xs text-slate-500">{u.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">{u.phone || "—"}</td>
                <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">{formatDate(u.createdAt)}</td>
                <td className="px-4 py-3">
                  <Select
                    aria-label={`Role for ${u.name}`}
                    className="h-8 w-44 text-xs"
                    value={u.role ?? "patient"}
                    disabled={self || busyId === u._id}
                    onChange={(e) => patch(u, "role", { role: e.target.value })}
                  >
                    {Object.entries(ROLE_LABEL).map(([v, l]) => (
                      <option key={v} value={v}>{l}</option>
                    ))}
                  </Select>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      suspended
                        ? "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300"
                        : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                    }`}
                  >
                    {suspended ? "Suspended" : "Active"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  {!self &&
                    (suspended ? (
                      <Button variant="outline" size="sm" disabled={busyId === u._id} onClick={() => patch(u, "status", { status: "active" })}>
                        <UserCheck /> Reactivate
                      </Button>
                    ) : (
                      <Button variant="ghost" size="sm" className="text-rose-600" onClick={() => setSuspendTarget(u)}>
                        <Ban /> Suspend
                      </Button>
                    ))}
                </td>
              </tr>
            )
          })}
        </TableShell>
      )}
      {meta && <Pagination page={meta.page} totalPages={meta.totalPages} total={meta.total} onChange={setPage} />}

      <ConfirmDialog
        open={Boolean(suspendTarget)}
        title="Suspend this account?"
        message={suspendTarget ? `${suspendTarget.name} will lose access to bookings and dashboards until you reactivate them.` : ""}
        confirmLabel="Suspend"
        destructive
        loading={Boolean(busyId)}
        onConfirm={() => suspendTarget && patch(suspendTarget, "status", { status: "suspended" })}
        onCancel={() => setSuspendTarget(null)}
      />
    </div>
  )
}
