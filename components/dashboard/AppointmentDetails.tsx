"use client"

import { Button } from "@/components/ui/button"
import { Modal } from "@/components/ui/modal"
import { StatusBadge } from "@/components/ui/status-badge"
import type { Appointment } from "@/features/types"
import { formatBDT, formatDate, formatTime } from "@/lib/format"
import { downloadPrescription } from "@/lib/pdf"
import { Download, FileText, Paperclip } from "lucide-react"

export default function AppointmentDetails({
  appointment: a, onClose,
}: { appointment: Appointment | null; onClose: () => void }) {
  return (
    <Modal
      open={Boolean(a)}
      onClose={onClose}
      size="lg"
      title={a ? `Consultation with ${a.doctorName}` : ""}
      description={a ? `${a.department} · ${formatDate(a.date)} at ${formatTime(a.startTime)}` : ""}
      footer={
        a?.prescription ? (
          <Button size="lg" onClick={() => downloadPrescription(a)}>
            <Download /> Download prescription PDF
          </Button>
        ) : undefined
      }
    >
      {a && (
        <div className="space-y-5 text-sm">
          <div className="flex flex-wrap gap-2">
            <StatusBadge status={a.status} />
            <StatusBadge status={a.paymentStatus} />
            <span className="text-xs text-slate-500">
              {a.mode} · {formatBDT(a.fee)} · {a.clinic}
            </span>
          </div>
          {a.symptoms && (
            <section>
              <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Symptoms you reported</h3>
              <p className="mt-1 text-slate-700 dark:text-slate-300">{a.symptoms}</p>
            </section>
          )}
          {a.prescription ? (
            <section className="rounded-xl border border-teal-200 bg-teal-50/50 p-4 dark:border-teal-900 dark:bg-teal-950/30">
              <h3 className="flex items-center gap-1.5 text-sm font-semibold text-teal-900 dark:text-teal-200">
                <FileText className="h-4 w-4" /> Digital prescription
              </h3>
              <p className="mt-2 text-slate-700 dark:text-slate-300">
                <span className="font-medium">Diagnosis:</span> {a.prescription.diagnosis}
              </p>
              {a.prescription.medicines && a.prescription.medicines.length > 0 && (
                <ul className="mt-3 space-y-1.5">
                  {a.prescription.medicines.map((m, i) => (
                    <li key={i} className="rounded-lg bg-white px-3 py-2 text-xs dark:bg-slate-900">
                      <span className="font-semibold text-slate-900 dark:text-white">{m.name}</span>
                      <span className="text-slate-600 dark:text-slate-400">
                        {" "}— {[m.dosage, m.frequency, m.duration].filter(Boolean).join(" · ")}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              {a.prescription.tests && (
                <p className="mt-3 text-xs text-slate-700 dark:text-slate-300">
                  <span className="font-medium">Investigations:</span> {a.prescription.tests}
                </p>
              )}
              {a.prescription.advice && (
                <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                  <span className="font-medium">Advice:</span> {a.prescription.advice}
                </p>
              )}
              {a.prescription.followUpDate && (
                <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                  <span className="font-medium">Follow-up:</span> {formatDate(a.prescription.followUpDate)}
                </p>
              )}
            </section>
          ) : (
            <p className="text-xs text-slate-500">The doctor has not issued a prescription for this consultation yet.</p>
          )}
          {a.notes?.text && (
            <section>
              <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Consultation notes</h3>
              <p className="mt-1 whitespace-pre-line text-slate-700 dark:text-slate-300">{a.notes.text}</p>
              {a.notes.attachmentUrl && (
                <a
                  href={a.notes.attachmentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:underline dark:text-teal-400"
                >
                  <Paperclip className="h-3.5 w-3.5" /> Download attached notes
                </a>
              )}
            </section>
          )}
        </div>
      )}
    </Modal>
  )
}
