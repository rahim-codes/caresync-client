"use client"

import { Skeleton } from "@/components/dashboard/widgets"
import { DepartmentIcon } from "@/components/doctors/DepartmentIcon"
import type { Department } from "@/features/types"
import { useApi } from "@/hooks/useApi"
import { motion } from "framer-motion"
import { ArrowUpRight } from "lucide-react"
import Link from "next/link"
import SectionHeading from "./SectionHeading"

export default function DepartmentsSection() {
  const { data, loading } = useApi<Department[]>("/departments", { auth: false })

  return (
    <section id="departments" className="border-y border-slate-200/80 bg-slate-50/70 py-16 sm:py-20 dark:border-slate-800 dark:bg-slate-900/40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Browse by department"
          title="Find the right specialty for your concern"
          description="Pick a department to see verified specialists, their fees and their next available slots."
        />
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {loading && Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-36" />)}
          {data?.map((dept, i) => (
            <motion.div
              key={dept._id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.3, delay: (i % 3) * 0.05 }}
              className="h-full"
            >
              <Link
                href={`/doctors?department=${encodeURIComponent(dept.name)}`}
                className="group flex h-full gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-teal-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-700"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 transition group-hover:bg-teal-600 group-hover:text-white dark:bg-teal-950/60 dark:text-teal-300">
                  <DepartmentIcon name={dept.icon} className="h-6 w-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-slate-900 dark:text-white">{dept.name}</h3>
                    <ArrowUpRight className="h-4 w-4 text-slate-400 transition group-hover:text-teal-600" aria-hidden="true" />
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{dept.description}</p>
                  <p className="mt-3 text-xs font-semibold text-teal-700 dark:text-teal-400">
                    {dept.doctorCount ?? 0} verified specialist{dept.doctorCount === 1 ? "" : "s"}
                  </p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
