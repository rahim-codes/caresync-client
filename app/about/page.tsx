import PageHero from "@/components/shared/PageHero"
import { buttonVariants } from "@/components/ui/button"
import { BadgeCheck, Building2, ClipboardCheck, Eye, FileLock2, HeartHandshake, Target, Timer } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = {
  title: "About Us",
  description: "CareSync's vision, mission, advisory team, partner centers and clinical standards.",
}

const ADVISORS = [
  { name: "Prof. Dr. Shahana Akter", role: "Chief Medical Advisor", detail: "Former Head of Medicine, a public medical college hospital, Dhaka", initials: "SA" },
  { name: "Dr. Imtiaz Chowdhury", role: "Telemedicine Lead", detail: "15 years in remote care programmes across rural Bangladesh", initials: "IC" },
  { name: "Dr. Nusrat Jahan", role: "Patient Safety Advisor", detail: "Clinical governance and quality improvement specialist", initials: "NJ" },
  { name: "Arif Hasan", role: "Health Data & Privacy", detail: "Builds secure record systems for hospitals and clinics", initials: "AH" },
]

const PARTNERS = [
  { name: "Green Life Diagnostic Centre", city: "Dhanmondi, Dhaka" },
  { name: "Chattogram City Care Clinic", city: "GEC Circle, Chattogram" },
  { name: "Sylhet Specialist Hub", city: "Zindabazar, Sylhet" },
  { name: "Rajshahi Family Health Point", city: "Shaheb Bazar, Rajshahi" },
  { name: "Khulna Medicare Centre", city: "Sonadanga, Khulna" },
  { name: "Uttara Women & Child Clinic", city: "Sector 7, Uttara" },
]

const STANDARDS = [
  { icon: BadgeCheck, title: "Licence verification", text: "Every doctor's BMDC registration and degree certificates are reviewed by an admin before their profile goes live." },
  { icon: FileLock2, title: "Private by design", text: "Prescriptions and notes are visible only to the patient and the treating doctor. Card details never touch our servers." },
  { icon: ClipboardCheck, title: "Structured prescriptions", text: "Doctors issue digital prescriptions with diagnosis, dosage and follow-up dates, downloadable as PDF." },
  { icon: Timer, title: "Honest scheduling", text: "A slot is held while you pay and released if checkout fails, so two patients are never booked into the same time." },
]

export default function AboutPage() {
  return (
    <main>
      <PageHero
        eyebrow="About CareSync"
        title="Making specialist care reachable from anywhere in Bangladesh"
        description="CareSync connects patients with verified specialists for in-person and video consultations, with transparent fees and digital records."
      />

      <section className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-16 sm:px-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <Eye className="h-8 w-8 text-teal-600" />
          <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">Our vision</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            A country where a patient in Kurigram can see a cardiologist as easily as someone in Gulshan, without a day of travel or a stack of paper files.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <Target className="h-8 w-8 text-teal-600" />
          <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">Our mission</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Verify every specialist, show real availability and fees up front, and keep each patient&apos;s prescriptions and history in one secure place.
          </p>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-slate-50/70 py-16 dark:border-slate-800 dark:bg-slate-900/40">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-center text-2xl font-bold text-slate-900 dark:text-white">Medical advisory team</h2>
          <p className="mx-auto mt-2 max-w-xl text-center text-sm text-slate-600 dark:text-slate-400">
            Clinicians and specialists who review our verification rules, triage guidance and patient safety policies.
          </p>
          <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ADVISORS.map((a) => (
              <li key={a.name} className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-teal-600 text-lg font-bold text-white">{a.initials}</span>
                <p className="mt-4 font-semibold text-slate-900 dark:text-white">{a.name}</p>
                <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">{a.role}</p>
                <p className="mt-2 text-xs text-slate-500">{a.detail}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="text-center text-2xl font-bold text-slate-900 dark:text-white">Partner medical centers</h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-sm text-slate-600 dark:text-slate-400">
          In-person consultations take place at partner clinics that meet our hygiene and record-keeping checklist.
        </p>
        <ul className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PARTNERS.map((p) => (
            <li key={p.name} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <Building2 className="h-6 w-6 shrink-0 text-teal-600" />
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{p.name}</p>
                <p className="text-xs text-slate-500">{p.city}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-t border-slate-200 bg-slate-50/70 py-16 dark:border-slate-800 dark:bg-slate-900/40">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-center text-2xl font-bold text-slate-900 dark:text-white">Clinical standards</h2>
          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2">
            {STANDARDS.map((s) => (
              <div key={s.title} className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                <s.icon className="h-7 w-7 shrink-0 text-teal-600" />
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white">{s.title}</h3>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{s.text}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-12 flex flex-col items-center gap-3 text-center">
            <HeartHandshake className="h-8 w-8 text-teal-600" />
            <p className="text-lg font-semibold text-slate-900 dark:text-white">Ready to see a specialist?</p>
            <Link href="/doctors" className={buttonVariants({ size: "lg" })}>Find a doctor</Link>
          </div>
        </div>
      </section>
    </main>
  )
}
