"use client"

import { Button } from "@/components/ui/button"
import { Field, Textarea } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Modal } from "@/components/ui/modal"
import type { Appointment, Medicine } from "@/features/types"
import { api, errorMessage } from "@/lib/api"
import { downloadPrescription } from "@/lib/pdf"
import { uploadImage } from "@/lib/upload"
import { Download, FileUp, Loader2, Paperclip, Plus, Trash2 } from "lucide-react"
import { useState } from "react"
import { toast } from "react-toastify"

const EMPTY_MED: Medicine = { name: "", dosage: "", frequency: "", duration: "" }

/** Prescription + consultation notes editor for one appointment (operator side). */
export default function ConsultationRecord({
  appointment, onClose, onSaved,
}: { appointment: Appointment | null; onClose: () => void; onSaved: () => void }) {
  return (
    <Modal
      open={Boolean(appointment)}
      onClose={onClose}
      size="lg"
      title={appointment ? `Consultation record · ${appointment.patientName}` : ""}
      description="Issue a digital prescription and attach downloadable consultation notes."
    >
      {appointment && <Editor key={appointment._id} appt={appointment} onSaved={onSaved} />}
    </Modal>
  )
}

function Editor({ appt, onSaved }: { appt: Appointment; onSaved: () => void }) {
  const canPrescribe = appt.status === "In-Progress" || appt.status === "Completed"
  const p = appt.prescription
  const [rx, setRx] = useState({
    diagnosis: p?.diagnosis ?? "",
    tests: p?.tests ?? "",
    advice: p?.advice ?? "",
    followUpDate: p?.followUpDate ?? "",
  })
  const [meds, setMeds] = useState<Medicine[]>(p?.medicines?.length ? p.medicines : [{ ...EMPTY_MED }])
  const [notes, setNotes] = useState(appt.notes?.text ?? "")
  const [attachment, setAttachment] = useState(appt.notes?.attachmentUrl ?? "")
  const [saving, setSaving] = useState<"rx" | "notes" | null>(null)
  const [uploading, setUploading] = useState(false)
  const [current, setCurrent] = useState(appt)

  const setMed = (i: number, key: keyof Medicine, value: string) =>
    setMeds((list) => list.map((m, j) => (j === i ? { ...m, [key]: value } : m)))

  const saveRx = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving("rx")
    try {
      const res = await api<Appointment>(`/appointments/${appt._id}/prescription`, {
        method: "PUT",
        body: { ...rx, medicines: meds.filter((m) => m.name.trim()) },
      })
      toast.success(res.message || "Prescription saved")
      if (res.data) setCurrent(res.data)
      onSaved()
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setSaving(null)
    }
  }

  const saveNotes = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving("notes")
    try {
      const res = await api<Appointment>(`/appointments/${appt._id}/notes`, {
        method: "PUT",
        body: { text: notes, attachmentUrl: attachment },
      })
      toast.success(res.message || "Notes saved")
      if (res.data) setCurrent(res.data)
      onSaved()
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setSaving(null)
    }
  }

  const onFile = async (file?: File) => {
    if (!file) return
    setUploading(true)
    try {
      setAttachment(await uploadImage(file))
      toast.success("Attachment uploaded")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed")
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="space-y-8">
      <form onSubmit={saveRx} className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Digital prescription</h3>
          {current.prescription?.diagnosis && (
            <Button type="button" variant="outline" size="sm" onClick={() => downloadPrescription(current)}>
              <Download /> PDF
            </Button>
          )}
        </div>
        {!canPrescribe && (
          <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
            Start the consultation first. Prescriptions can be issued once the appointment is In-Progress.
          </p>
        )}
        <fieldset disabled={!canPrescribe} className="space-y-4 disabled:opacity-60">
          <Field label="Diagnosis" htmlFor="rx-diagnosis">
            <Input id="rx-diagnosis" required maxLength={300} value={rx.diagnosis} onChange={(e) => setRx({ ...rx, diagnosis: e.target.value })} placeholder="e.g. Stage 1 essential hypertension" />
          </Field>
          <div>
            <p className="mb-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">Medicines</p>
            <div className="space-y-2">
              {meds.map((m, i) => (
                <div key={i} className="grid grid-cols-2 gap-2 sm:grid-cols-[2fr_1fr_1fr_1fr_auto]">
                  <Input aria-label={`Medicine ${i + 1} name`} placeholder="Amlodipine 5mg" value={m.name} onChange={(e) => setMed(i, "name", e.target.value)} className="col-span-2 sm:col-span-1" />
                  <Input aria-label="Dosage" placeholder="1 tablet" value={m.dosage} onChange={(e) => setMed(i, "dosage", e.target.value)} />
                  <Input aria-label="Frequency" placeholder="1+0+0" value={m.frequency} onChange={(e) => setMed(i, "frequency", e.target.value)} />
                  <Input aria-label="Duration" placeholder="30 days" value={m.duration} onChange={(e) => setMed(i, "duration", e.target.value)} />
                  <Button type="button" variant="ghost" size="icon" aria-label="Remove medicine" disabled={meds.length === 1} onClick={() => setMeds(meds.filter((_, j) => j !== i))}>
                    <Trash2 />
                  </Button>
                </div>
              ))}
            </div>
            {meds.length < 15 && (
              <Button type="button" variant="link" size="sm" className="mt-1 px-0" onClick={() => setMeds([...meds, { ...EMPTY_MED }])}>
                <Plus /> Add medicine
              </Button>
            )}
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Tests advised" htmlFor="rx-tests">
              <Input id="rx-tests" value={rx.tests} onChange={(e) => setRx({ ...rx, tests: e.target.value })} placeholder="Lipid profile, ECG" />
            </Field>
            <Field label="Follow-up date" htmlFor="rx-follow">
              <Input id="rx-follow" type="date" value={rx.followUpDate} onChange={(e) => setRx({ ...rx, followUpDate: e.target.value })} />
            </Field>
          </div>
          <Field label="Advice" htmlFor="rx-advice">
            <Textarea id="rx-advice" className="min-h-16" value={rx.advice} onChange={(e) => setRx({ ...rx, advice: e.target.value })} placeholder="Reduce salt, walk 30 minutes daily" />
          </Field>
          <div className="flex justify-end">
            <Button type="submit" size="lg" disabled={saving === "rx"}>
              {saving === "rx" && <Loader2 className="animate-spin" />} Save prescription
            </Button>
          </div>
        </fieldset>
      </form>

      <form onSubmit={saveNotes} className="space-y-4 border-t border-slate-200 pt-6 dark:border-slate-800">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Consultation notes</h3>
        <Field label="Notes for the patient" htmlFor="c-notes">
          <Textarea id="c-notes" required value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Summary of findings, discussion and next steps" />
        </Field>
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileUp className="h-4 w-4" />}
            Attach report image
            <input type="file" accept="image/*" className="sr-only" disabled={uploading} onChange={(e) => onFile(e.target.files?.[0])} />
          </label>
          {attachment && (
            <span className="flex items-center gap-2 text-xs">
              <a href={attachment} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 font-medium text-teal-700 hover:underline dark:text-teal-400">
                <Paperclip className="h-3.5 w-3.5" /> View attachment
              </a>
              <button type="button" className="text-rose-600 hover:underline" onClick={() => setAttachment("")}>Remove</button>
            </span>
          )}
          <Button type="submit" size="lg" className="ml-auto" disabled={saving === "notes" || uploading}>
            {saving === "notes" && <Loader2 className="animate-spin" />} Save notes
          </Button>
        </div>
      </form>
    </div>
  )
}
