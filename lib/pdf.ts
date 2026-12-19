"use client"

import type { Appointment, Payment } from "@/features/types"

const TEAL: [number, number, number] = [13, 148, 136]
const SLATE: [number, number, number] = [71, 85, 105]

const bdt = (n: number) => `BDT ${Math.round(n || 0).toLocaleString("en-IN")}`
const longDate = (d?: string | Date) =>
  d
    ? new Date(typeof d === "string" && d.length === 10 ? `${d}T00:00:00` : d).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "-"
const time12 = (t?: string) => {
  if (!t) return "-"
  const [h, m] = t.split(":").map(Number)
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`
}

async function load() {
  const [{ jsPDF }, { autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")])
  return { jsPDF, autoTable }
}

type Doc = InstanceType<Awaited<ReturnType<typeof load>>["jsPDF"]> & { lastAutoTable?: { finalY: number } }

function header(doc: Doc, title: string, subtitle: string) {
  doc.setFillColor(...TEAL)
  doc.rect(0, 0, 210, 34, "F")
  doc.setTextColor(255, 255, 255)
  doc.setFont("helvetica", "bold")
  doc.setFontSize(20)
  doc.text("CareSync", 15, 16)
  doc.setFont("helvetica", "normal")
  doc.setFontSize(9)
  doc.text("Telehealth & Specialist Care · support@caresync.health", 15, 23)
  doc.setFont("helvetica", "bold")
  doc.setFontSize(14)
  doc.text(title, 195, 16, { align: "right" })
  doc.setFont("helvetica", "normal")
  doc.setFontSize(9)
  doc.text(subtitle, 195, 23, { align: "right" })
  doc.setTextColor(...SLATE)
}

function footer(doc: Doc, note: string) {
  doc.setDrawColor(226, 232, 240)
  doc.line(15, 278, 195, 278)
  doc.setFontSize(8)
  doc.setTextColor(100, 116, 139)
  doc.text(note, 15, 284, { maxWidth: 180 })
}

/** Downloadable consultation invoice / payment receipt. */
export async function downloadInvoice(payment: Payment, appt?: Appointment | null) {
  const { jsPDF, autoTable } = await load()
  const doc = new jsPDF() as Doc
  header(doc, "PAYMENT RECEIPT", `Issued ${longDate(payment.paidAt || payment.createdAt)}`)

  doc.setFontSize(10)
  doc.setFont("helvetica", "bold")
  doc.text("Billed to", 15, 48)
  doc.text("Consulting specialist", 110, 48)
  doc.setFont("helvetica", "normal")
  doc.text([payment.patientName, payment.patientEmail], 15, 54)
  doc.text(
    [
      payment.doctorName,
      `${payment.department}`,
      `BMDC Reg. No: ${payment.registrationNo || appt?.registrationNo || "-"}`,
      appt?.clinic ? appt.clinic : "",
    ].filter(Boolean),
    110,
    54
  )

  autoTable(doc, {
    startY: 78,
    head: [["Appointment details", ""]],
    body: [
      ["Booking reference", appt?._id ? String(appt._id).toUpperCase() : "-"],
      ["Date & time", appt ? `${longDate(appt.date)}, ${time12(appt.startTime)} - ${time12(appt.endTime)}` : "-"],
      ["Consultation mode", appt?.mode || "-"],
      ["Appointment status", appt?.status || "-"],
    ],
    theme: "grid",
    headStyles: { fillColor: TEAL },
    styles: { fontSize: 9 },
    columnStyles: { 0: { cellWidth: 55, fontStyle: "bold" } },
  })

  const fee = payment.amount
  autoTable(doc, {
    startY: (doc.lastAutoTable?.finalY ?? 110) + 8,
    head: [["Fee breakdown", "Amount"]],
    body: [
      ["Specialist consultation fee", bdt(fee)],
      ["Platform service charge", bdt(0)],
      ["VAT (healthcare services exempt)", bdt(0)],
    ],
    foot: [["Total paid", bdt(payment.amountReceived ?? fee)]],
    theme: "striped",
    headStyles: { fillColor: TEAL },
    footStyles: { fillColor: [240, 253, 250], textColor: [15, 23, 42], fontStyle: "bold" },
    styles: { fontSize: 9 },
    columnStyles: { 1: { halign: "right" } },
  })

  const y = (doc.lastAutoTable?.finalY ?? 170) + 10
  doc.setFillColor(240, 253, 250)
  doc.roundedRect(15, y, 180, 30, 3, 3, "F")
  doc.setFontSize(10)
  doc.setFont("helvetica", "bold")
  doc.setTextColor(...TEAL)
  doc.text(`Payment ${payment.status.toUpperCase()}`, 20, y + 9)
  doc.setFont("helvetica", "normal")
  doc.setTextColor(...SLATE)
  doc.setFontSize(9)
  doc.text(
    [
      `Gateway: ${payment.gateway} (${payment.cardBrand || "card"})`,
      `Transaction ID: ${payment.transactionId}`,
      `Paid on: ${payment.paidAt ? new Date(payment.paidAt).toLocaleString("en-GB") : "-"}`,
    ],
    20,
    y + 15
  )

  footer(doc, "This is a computer-generated receipt and does not require a signature. Keep it for insurance or reimbursement claims.")
  doc.save(`CareSync-Receipt-${payment.transactionId.slice(-10)}.pdf`)
}

/** Downloadable digital prescription. */
export async function downloadPrescription(appt: Appointment) {
  const rx = appt.prescription
  if (!rx) return
  const { jsPDF, autoTable } = await load()
  const doc = new jsPDF() as Doc
  header(doc, "PRESCRIPTION", `Issued ${longDate(rx.issuedAt || appt.date)}`)

  doc.setFontSize(12)
  doc.setFont("helvetica", "bold")
  doc.setTextColor(15, 23, 42)
  doc.text(appt.doctorName, 15, 48)
  doc.setFont("helvetica", "normal")
  doc.setFontSize(9)
  doc.setTextColor(...SLATE)
  doc.text([`${appt.department} · ${appt.clinic || ""}`, `BMDC Reg. No: ${appt.registrationNo || "-"}`], 15, 54)

  doc.setFont("helvetica", "bold")
  doc.text("Patient", 130, 48)
  doc.setFont("helvetica", "normal")
  doc.text([appt.patientName, `Consultation: ${longDate(appt.date)}`, `Mode: ${appt.mode}`], 130, 54)

  doc.setDrawColor(226, 232, 240)
  doc.line(15, 70, 195, 70)

  doc.setFont("helvetica", "bold")
  doc.setFontSize(10)
  doc.setTextColor(15, 23, 42)
  doc.text("Diagnosis", 15, 79)
  doc.setFont("helvetica", "normal")
  doc.setTextColor(...SLATE)
  doc.text(rx.diagnosis || "-", 15, 85, { maxWidth: 180 })

  doc.setFont("helvetica", "bold")
  doc.setFontSize(22)
  doc.setTextColor(...TEAL)
  doc.text("Rx", 15, 100)

  autoTable(doc, {
    startY: 104,
    head: [["#", "Medicine", "Dose", "Frequency", "Duration"]],
    body: (rx.medicines?.length ? rx.medicines : [{ name: "No medicines prescribed", dosage: "", frequency: "", duration: "" }]).map(
      (m, i) => [String(i + 1), m.name, m.dosage, m.frequency, m.duration]
    ),
    theme: "striped",
    headStyles: { fillColor: TEAL },
    styles: { fontSize: 9 },
    columnStyles: { 0: { cellWidth: 10 } },
  })

  let y = (doc.lastAutoTable?.finalY ?? 130) + 10
  const block = (label: string, value?: string) => {
    if (!value) return
    doc.setFont("helvetica", "bold")
    doc.setFontSize(10)
    doc.setTextColor(15, 23, 42)
    doc.text(label, 15, y)
    doc.setFont("helvetica", "normal")
    doc.setFontSize(9)
    doc.setTextColor(...SLATE)
    const lines = doc.splitTextToSize(value, 180)
    doc.text(lines, 15, y + 6)
    y += 10 + lines.length * 4.5
  }
  block("Investigations", rx.tests)
  block("Advice", rx.advice)
  block("Follow-up", rx.followUpDate ? longDate(rx.followUpDate) : undefined)

  doc.setFont("helvetica", "italic")
  doc.setFontSize(10)
  doc.setTextColor(15, 23, 42)
  doc.text(appt.doctorName, 195, 262, { align: "right" })
  doc.setFont("helvetica", "normal")
  doc.setFontSize(8)
  doc.text("Digitally issued via CareSync", 195, 267, { align: "right" })

  footer(doc, "Take medicines only as prescribed. If symptoms worsen or you experience a medical emergency, call 999 or visit the nearest hospital.")
  doc.save(`CareSync-Prescription-${appt.date}.pdf`)
}
