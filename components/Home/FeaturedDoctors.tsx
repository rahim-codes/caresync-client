"use client"

import { Skeleton } from "@/components/dashboard/widgets"
import DoctorCard from "@/components/doctors/DoctorCard"
import { buttonVariants } from "@/components/ui/button"
import type { Doctor } from "@/features/types"
import { useApi } from "@/hooks/useApi"
import { useFavorites } from "@/hooks/useFavorites"
import { motion } from "framer-motion"
import { ArrowRight } from "lucide-react"
import Link from "next/link"
import SectionHeading from "./SectionHeading"

export default function FeaturedDoctors() {
  const { data, loading, error } = useApi<Doctor[]>("/doctors/featured", { auth: false })
  const { ids, toggle } = useFavorites()

  return (
    <section className="bg-white py-16 sm:py-20 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <SectionHeading
            align="left"
            eyebrow="Featured specialists"
            title="Top-rated verified doctors"
            description="Every specialist below has passed BMDC registration checks and is rated by patients after real consultations."
          />
          <Link href="/doctors" className={buttonVariants({ variant: "outline", size: "lg" })}>
            View all specialists <ArrowRight />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {loading &&
            Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-[260px]" />)}
          {error && (
            <p className="col-span-full rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
              Specialists could not be loaded right now. Please refresh in a moment.
            </p>
          )}
          {data?.map((doctor, i) => (
            <motion.div
              key={doctor._id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.35, delay: (i % 4) * 0.06 }}
              className="h-full"
            >
              <DoctorCard doctor={doctor} saved={ids.has(doctor._id)} onToggleSave={toggle} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
