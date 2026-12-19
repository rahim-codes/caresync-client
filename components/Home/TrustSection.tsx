"use client"

import { useApi } from "@/hooks/useApi"
import { AnimatePresence, motion } from "framer-motion"
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react"
import { useEffect, useState } from "react"
import SectionHeading from "./SectionHeading"

interface Stats {
  consultations: number
  doctors: number
  patients: number
  departments: number
  averageRating: number
  satisfaction: number
  reviews: number
}

interface Testimonial {
  _id: string
  patientName: string
  doctorName: string
  department: string
  review: { rating: number; comment: string }
}

export default function TrustSection() {
  const stats = useApi<Stats>("/stats", { auth: false })
  const reviews = useApi<Testimonial[]>("/stats/testimonials", { auth: false })
  const [index, setIndex] = useState(0)
  const list = reviews.data ?? []

  useEffect(() => {
    if (list.length < 2) return
    const id = setInterval(() => setIndex((i) => (i + 1) % list.length), 6000)
    return () => clearInterval(id)
  }, [list.length])

  const s = stats.data
  const metrics = [
    { value: s ? `${s.consultations.toLocaleString("en-IN")}+` : "—", label: "Consultations booked" },
    { value: s ? `${s.satisfaction}%` : "—", label: "Patient satisfaction" },
    { value: s ? `${s.doctors}` : "—", label: "Verified specialists" },
    { value: s ? `${s.averageRating} / 5` : "—", label: `Average rating${s ? ` (${s.reviews} reviews)` : ""}` },
  ]
  const current = list[index % Math.max(1, list.length)]

  return (
    <section className="bg-gradient-to-b from-teal-700 to-teal-800 py-16 text-white sm:py-20 dark:from-teal-950 dark:to-slate-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {metrics.map((m) => (
            <div key={m.label} className="rounded-2xl border border-white/15 bg-white/10 p-5 text-center backdrop-blur">
              <p className="text-2xl font-extrabold tracking-tight tabular-nums sm:text-3xl">{m.value}</p>
              <p className="mt-1 text-xs text-teal-100">{m.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-14 [&_h2]:text-white [&_p]:text-teal-100">
          <SectionHeading eyebrow="Patient feedback" title="What patients say after their consultation" />
        </div>

        <div className="relative mx-auto mt-8 max-w-3xl">
          <div className="min-h-[220px] rounded-3xl bg-white p-8 text-slate-800 shadow-xl sm:p-10 dark:bg-slate-900 dark:text-slate-100">
            <Quote className="h-8 w-8 text-teal-200 dark:text-teal-800" aria-hidden="true" />
            <AnimatePresence mode="wait">
              {current ? (
                <motion.div
                  key={current._id}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="mt-3 flex gap-0.5" aria-label={`${current.review.rating} out of 5 stars`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${i < current.review.rating ? "fill-amber-400 text-amber-400" : "text-slate-300"}`}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <p className="mt-3 text-base leading-relaxed sm:text-lg">“{current.review.comment}”</p>
                  <p className="mt-5 text-sm font-semibold">{current.patientName}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Consulted {current.doctorName} · {current.department}
                  </p>
                </motion.div>
              ) : (
                <p className="mt-3 text-sm text-slate-500">Reviews from completed consultations will appear here.</p>
              )}
            </AnimatePresence>
          </div>
          {list.length > 1 && (
            <div className="mt-5 flex items-center justify-center gap-3">
              <button
                type="button"
                aria-label="Previous testimonial"
                onClick={() => setIndex((i) => (i - 1 + list.length) % list.length)}
                className="rounded-full border border-white/30 p-2 hover:bg-white/10"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <div className="flex gap-1.5">
                {list.map((t, i) => (
                  <button
                    key={t._id}
                    type="button"
                    aria-label={`Show testimonial ${i + 1}`}
                    onClick={() => setIndex(i)}
                    className={`h-2 rounded-full transition-all ${i === index ? "w-6 bg-white" : "w-2 bg-white/40"}`}
                  />
                ))}
              </div>
              <button
                type="button"
                aria-label="Next testimonial"
                onClick={() => setIndex((i) => (i + 1) % list.length)}
                className="rounded-full border border-white/30 p-2 hover:bg-white/10"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
