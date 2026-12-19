"use client"

import { DEPARTMENT_ICONS, DepartmentIcon } from "@/components/doctors/DepartmentIcon"
import { EmptyState, ErrorNotice, PageHeader, Skeleton } from "@/components/dashboard/widgets"
import { Button } from "@/components/ui/button"
import { Field, Select, Textarea } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { ConfirmDialog, Modal } from "@/components/ui/modal"
import type { Department } from "@/features/types"
import { useApi } from "@/hooks/useApi"
import { api, errorMessage } from "@/lib/api"
import { Building2, Loader2, Pencil, Plus, Trash2 } from "lucide-react"
import { useState } from "react"
import { toast } from "react-toastify"

const EMPTY = { name: "", description: "", icon: "Stethoscope", conditions: "" }

export default function AdminDepartmentsPage() {
  const { data, loading, error, refetch } = useApi<Department[]>("/departments", { auth: false })
  const [editing, setEditing] = useState<Department | "new" | null>(null)
  const [form, setForm] = useState(EMPTY)
  const [busy, setBusy] = useState(false)
  const [removeTarget, setRemoveTarget] = useState<Department | null>(null)

  const open = (d: Department | "new") => {
    setEditing(d)
    setForm(d === "new" ? EMPTY : { name: d.name, description: d.description, icon: d.icon, conditions: d.conditions.join(", ") })
  }

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      const isNew = editing === "new"
      const res = await api(isNew ? "/admin/departments" : `/admin/departments/${(editing as Department)._id}`, {
        method: isNew ? "POST" : "PATCH",
        body: form,
      })
      toast.success(res.message)
      setEditing(null)
      void refetch()
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const remove = async () => {
    if (!removeTarget) return
    setBusy(true)
    try {
      const res = await api(`/admin/departments/${removeTarget._id}`, { method: "DELETE" })
      toast.success(res.message)
      void refetch()
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setBusy(false)
      setRemoveTarget(null)
    }
  }

  return (
    <div>
      <PageHeader
        title="Departments"
        description="Specialties patients can browse and filter by."
        action={
          <Button size="lg" onClick={() => open("new")}>
            <Plus /> Add department
          </Button>
        }
      />
      {error && <ErrorNotice message={error} onRetry={refetch} />}
      {loading && !data ? (
        <Skeleton className="h-72" />
      ) : !data?.length ? (
        <EmptyState icon={Building2} title="No departments" message="Add the first specialty." />
      ) : (
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.map((d) => (
            <li key={d._id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300">
                  <DepartmentIcon name={d.icon} className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-slate-900 dark:text-white">{d.name}</p>
                  <p className="text-xs text-slate-500">{d.doctorCount ?? 0} verified doctors</p>
                </div>
                <Button variant="ghost" size="icon-sm" aria-label={`Edit ${d.name}`} onClick={() => open(d)}>
                  <Pencil />
                </Button>
                <Button variant="ghost" size="icon-sm" aria-label={`Remove ${d.name}`} className="text-rose-600" onClick={() => setRemoveTarget(d)}>
                  <Trash2 />
                </Button>
              </div>
              <p className="mt-3 line-clamp-3 text-sm text-slate-600 dark:text-slate-400">{d.description}</p>
              {d.conditions.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {d.conditions.slice(0, 5).map((c) => (
                    <span key={c} className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">{c}</span>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing === "new" ? "Add department" : "Edit department"}
        footer={
          <>
            <Button variant="outline" size="lg" onClick={() => setEditing(null)}>Cancel</Button>
            <Button size="lg" type="submit" form="dept-form" disabled={busy}>
              {busy && <Loader2 className="animate-spin" />} Save
            </Button>
          </>
        }
      >
        <form id="dept-form" onSubmit={save} className="space-y-4">
          <Field label="Name" htmlFor="d-name">
            <Input id="d-name" required minLength={3} maxLength={40} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label="Icon" htmlFor="d-icon">
            <Select id="d-icon" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })}>
              {Object.keys(DEPARTMENT_ICONS).map((i) => <option key={i} value={i}>{i}</option>)}
            </Select>
          </Field>
          <Field label="Description" htmlFor="d-desc">
            <Textarea id="d-desc" required minLength={10} maxLength={300} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </Field>
          <Field label="Common conditions" htmlFor="d-cond" hint="Comma separated, up to 10">
            <Input id="d-cond" placeholder="Migraine, Epilepsy, Stroke" value={form.conditions} onChange={(e) => setForm({ ...form, conditions: e.target.value })} />
          </Field>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(removeTarget)}
        title="Remove department?"
        message={removeTarget ? `${removeTarget.name} will no longer appear in search filters. Departments with listed doctors cannot be removed.` : ""}
        confirmLabel="Remove"
        destructive
        loading={busy}
        onConfirm={remove}
        onCancel={() => setRemoveTarget(null)}
      />
    </div>
  )
}
