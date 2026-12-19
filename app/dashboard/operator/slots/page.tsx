"use client"

import { EmptyState, ErrorNotice, PageHeader, Panel, Skeleton } from "@/components/dashboard/widgets"
import { Button, buttonVariants } from "@/components/ui/button"
import { Field, Select } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { ConfirmDialog, Modal } from "@/components/ui/modal"
import type { ConsultationMode, Doctor, Slot } from "@/features/types"
import { useApi } from "@/hooks/useApi"
import { api, errorMessage } from "@/lib/api"
import { formatBDT, formatDate, formatTime, todayDhaka } from "@/lib/format"
import {
  CalendarPlus,
  CalendarX2,
  Hospital,
  Loader2,
  Lock,
  Pencil,
  Trash2,
  Video,
} from "lucide-react"
import Link from "next/link"
import { useMemo, useState } from "react"
import { toast } from "react-toastify"

interface SlotForm {
  date: string
  startTime: string
  endTime: string
  fee: string
  mode: ConsultationMode
}

function SlotFields({
  form, onChange, modes,
}: {
  form: SlotForm
  onChange: (f: SlotForm) => void
  modes: ConsultationMode[]
}) {
  const set = <K extends keyof SlotForm>(k: K, v: SlotForm[K]) => onChange({ ...form, [k]: v })
  return (
    <>
      <Field label="Date" htmlFor="slot-date">
        <Input id="slot-date" type="date" required min={todayDhaka()} className="h-9"
          value={form.date} onChange={(e) => set("date", e.target.value)} />
      </Field>
      <Field label="Start time" htmlFor="slot-start">
        <Input id="slot-start" type="time" required className="h-9"
          value={form.startTime} onChange={(e) => set("startTime", e.target.value)} />
      </Field>
      <Field label="End time" htmlFor="slot-end">
        <Input id="slot-end" type="time" required className="h-9"
          value={form.endTime} onChange={(e) => set("endTime", e.target.value)} />
      </Field>
      <Field label="Fee (BDT)" htmlFor="slot-fee">
        <Input id="slot-fee" type="number" min={100} max={20000} step={50} required className="h-9"
          value={form.fee} onChange={(e) => set("fee", e.target.value)} />
      </Field>
      <Field label="Mode" htmlFor="slot-mode">
        <Select id="slot-mode" value={form.mode} onChange={(e) => set("mode", e.target.value as ConsultationMode)}>
          {modes.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </Select>
      </Field>
    </>
  )
}

function slotState(slot: Slot) {
  if (slot.isBooked) return { label: "Booked", cls: "bg-sky-50 text-sky-800 ring-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:ring-sky-900" }
  if (slot.heldUntil && new Date(slot.heldUntil) > new Date())
    return { label: "Payment in progress", cls: "bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:ring-amber-900" }
  return { label: "Open", cls: "bg-emerald-50 text-emerald-800 ring-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:ring-emerald-900" }
}

export default function OperatorSlotsPage() {
  const [scope, setScope] = useState<"upcoming" | "all">("upcoming")
  const profile = useApi<Doctor | null>("/doctors/me")
  const slots = useApi<Slot[]>("/slots", { query: { scope: scope === "all" ? "all" : undefined } })

  const doctor = profile.data
  const modes = doctor?.consultationModes?.length ? doctor.consultationModes : (["In-Person"] as ConsultationMode[])
  const blank = (): SlotForm => ({
    date: todayDhaka(),
    startTime: "17:00",
    endTime: "17:20",
    fee: doctor ? String(doctor.fee) : "",
    mode: modes[0],
  })

  const [form, setForm] = useState<SlotForm | null>(null)
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<{ id: string; form: SlotForm } | null>(null)
  const [savingEdit, setSavingEdit] = useState(false)
  const [toDelete, setToDelete] = useState<Slot | null>(null)
  const [deleting, setDeleting] = useState(false)

  const createForm = form ?? blank()

  const grouped = useMemo(() => {
    const map = new Map<string, Slot[]>()
    for (const s of slots.data ?? []) {
      map.set(s.date, [...(map.get(s.date) ?? []), s])
    }
    return [...map.entries()]
  }, [slots.data])

  const payload = (f: SlotForm) => ({ ...f, fee: Number(f.fee) })

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setCreating(true)
    try {
      await api<Slot>("/slots", { method: "POST", body: payload(createForm) })
      toast.success(`Slot added for ${formatDate(createForm.date)} at ${formatTime(createForm.startTime)}`)
      // Advance to the next consecutive slot for fast schedule entry.
      setForm({ ...createForm, startTime: createForm.endTime, endTime: addMinutes(createForm.endTime, duration(createForm)) })
      void slots.refetch()
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setCreating(false)
    }
  }

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editing) return
    setSavingEdit(true)
    try {
      await api<Slot>(`/slots/${editing.id}`, { method: "PATCH", body: payload(editing.form) })
      toast.success("Slot updated")
      setEditing(null)
      void slots.refetch()
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setSavingEdit(false)
    }
  }

  const handleDelete = async () => {
    if (!toDelete) return
    setDeleting(true)
    try {
      await api(`/slots/${toDelete._id}`, { method: "DELETE" })
      toast.success("Slot removed")
      setToDelete(null)
      void slots.refetch()
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setDeleting(false)
    }
  }

  const approved = doctor?.verificationStatus === "approved"

  return (
    <div>
      <PageHeader
        title="Schedule & Slots"
        description="Publish consultation times. Overlapping slots are rejected automatically."
      />

      {profile.loading && !profile.data ? (
        <Skeleton className="h-40" />
      ) : !approved ? (
        <EmptyState
          icon={Lock}
          title={doctor ? "Slots unlock after verification" : "Create your professional profile first"}
          message={
            doctor
              ? "An admin is reviewing your BMDC registration. You'll be able to publish slots as soon as it's approved."
              : "Your doctor ID, name and clinic are attached to every slot from your verified profile."
          }
          action={
            <Link href="/dashboard/operator/profile" className={buttonVariants({ size: "lg" })}>
              {doctor ? "View profile" : "Create profile"}
            </Link>
          }
        />
      ) : (
        <Panel
          title="Create a slot"
          description={`Doctor, clinic (${doctor.clinic}) and department are filled in from your session.`}
        >
          <form onSubmit={handleCreate} className="grid grid-cols-1 items-end gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <SlotFields form={createForm} onChange={setForm} modes={modes} />
            <Button type="submit" size="lg" disabled={creating} className="h-9">
              {creating ? <Loader2 className="animate-spin" /> : <CalendarPlus />}
              Add slot
            </Button>
          </form>
        </Panel>
      )}

      <div className="mt-6 mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Your slots</h2>
        <div className="inline-flex rounded-lg border border-slate-200 p-0.5 text-xs dark:border-slate-700">
          {(["upcoming", "all"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setScope(s)}
              aria-pressed={scope === s}
              className={`rounded-md px-3 py-1 font-medium capitalize ${
                scope === s ? "bg-teal-600 text-white" : "text-slate-600 dark:text-slate-300"
              }`}
            >
              {s === "all" ? "Including past" : "Upcoming"}
            </button>
          ))}
        </div>
      </div>

      {slots.error && <ErrorNotice message={slots.error} onRetry={slots.refetch} />}
      {slots.loading && !slots.data ? (
        <Skeleton className="h-48" />
      ) : grouped.length === 0 ? (
        <EmptyState
          icon={CalendarX2}
          title="No slots yet"
          message="Add your first consultation slot above. Patients see open slots on your public profile instantly."
        />
      ) : (
        <div className="space-y-4">
          {grouped.map(([date, list]) => (
            <Panel
              key={date}
              title={formatDate(date, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
              description={`${list.length} slot${list.length > 1 ? "s" : ""} · ${list.filter((s) => s.isBooked).length} booked`}
            >
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {list.map((slot) => {
                  const state = slotState(slot)
                  const locked = state.label !== "Open" || date < todayDhaka()
                  return (
                    <li
                      key={slot._id}
                      className="flex h-full flex-col justify-between rounded-xl border border-slate-200 p-3 dark:border-slate-800"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-slate-900 tabular-nums dark:text-white">
                            {formatTime(slot.startTime)} – {formatTime(slot.endTime)}
                          </p>
                          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                            {slot.mode === "Online" ? <Video className="h-3.5 w-3.5" /> : <Hospital className="h-3.5 w-3.5" />}
                            {slot.mode} · {formatBDT(slot.fee)}
                          </p>
                        </div>
                        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ring-1 ring-inset ${state.cls}`}>
                          {state.label}
                        </span>
                      </div>
                      <div className="mt-3 flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={locked}
                          onClick={() =>
                            setEditing({
                              id: slot._id,
                              form: { date: slot.date, startTime: slot.startTime, endTime: slot.endTime, fee: String(slot.fee), mode: slot.mode },
                            })
                          }
                        >
                          <Pencil /> Edit
                        </Button>
                        <Button variant="destructive" size="sm" disabled={locked} onClick={() => setToDelete(slot)}>
                          <Trash2 /> Remove
                        </Button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </Panel>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit slot"
        description="Changes are checked against your other slots for overlaps."
      >
        {editing && (
          <form onSubmit={handleEdit} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <SlotFields form={editing.form} onChange={(f) => setEditing({ ...editing, form: f })} modes={modes} />
            <div className="flex items-end">
              <Button type="submit" size="lg" disabled={savingEdit} className="h-9 w-full">
                {savingEdit && <Loader2 className="animate-spin" />} Save changes
              </Button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Remove this slot?"
        message={
          toDelete
            ? `The ${formatTime(toDelete.startTime)} slot on ${formatDate(toDelete.date)} will disappear from your public profile.`
            : ""
        }
        confirmLabel="Remove slot"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  )
}

function duration(f: SlotForm) {
  const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5))
  return Math.max(10, toMin(f.endTime) - toMin(f.startTime))
}

function addMinutes(hhmm: string, minutes: number) {
  const total = Math.min(23 * 60 + 59, Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5)) + minutes)
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`
}
