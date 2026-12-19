"use client"

import { motion } from "framer-motion"
import { CalendarClock, CreditCard, Search, Video } from "lucide-react"
import SectionHeading from "./SectionHeading"

const STEPS = [
  {
    icon: Search,
    title: "Find a doctor",
    text: "Search by specialty, city or fee, or describe your symptoms to the AI assistant for a department suggestion.",
  },
  {
    icon: CalendarClock,
    title: "Pick a slot",
    text: "Choose an open in-person or online slot. Each slot can be booked by one patient only, so there is no overbooking.",
  },
  {
    icon: CreditCard,
    title: "Instant payment",
    text: "Pay the consultation fee securely through Stripe. Your booking is confirmed the moment payment is verified.",
  },
  {
    icon: Video,
    title: "Get consultation",
    text: "Visit the chamber or join a video call at your time, then download your digital prescription and receipt.",
  },
]

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-white py-16 sm:py-20 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="How CareSync works"
          title="From symptom to consultation in four steps"
          description="A clear booking flow with guaranteed slots and verified payments, built for clinics and patients across Bangladesh."
        />
        <ol className="relative mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div
            className="pointer-events-none absolute top-7 right-[12%] left-[12%] hidden h-px bg-gradient-to-r from-teal-200 via-teal-400 to-teal-200 lg:block dark:from-teal-900 dark:via-teal-700 dark:to-teal-900"
            aria-hidden="true"
          />
          {STEPS.map((step, i) => (
            <motion.li
              key={step.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: i * 0.08 }}
              className="relative flex h-full flex-col items-center rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-600 text-white shadow-md shadow-teal-600/25">
                <step.icon className="h-6 w-6" aria-hidden="true" />
                <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-slate-900 text-[11px] font-bold text-white dark:border-slate-900 dark:bg-white dark:text-slate-900">
                  {i + 1}
                </span>
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">{step.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{step.text}</p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  )
}
