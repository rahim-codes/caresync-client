"use client"

import { buttonVariants } from "@/components/ui/button"
import type { Doctor } from "@/features/types"
import { formatBDT } from "@/lib/format"
import { BadgeCheck, Briefcase, Heart, MapPin, Star, Video } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

interface Props {
  doctor: Doctor
  saved?: boolean
  onToggleSave?: (id: string) => void
}

export default function DoctorCard({ doctor, saved, onToggleSave }: Props) {
  return (
    <article className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-800">
      <div className="flex items-start gap-3">
        <div className="relative shrink-0">
          {doctor.image ? (
            <Image
              src={doctor.image}
              alt={doctor.name}
              width={72}
              height={72}
              className="h-[72px] w-[72px] rounded-xl object-cover"
            />
          ) : (
            <div className="flex h-[72px] w-[72px] items-center justify-center rounded-xl bg-teal-600 text-xl font-bold text-white">
              {doctor.name.replace(/^Dr\.?\s*/i, "")[0]}
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="flex min-w-0 items-center gap-1 text-sm font-semibold text-slate-900 dark:text-white">
              <span className="truncate">{doctor.name}</span>
              {doctor.isVerified && (
                <BadgeCheck className="h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" aria-label="Verified specialist" />
              )}
            </h3>
            {onToggleSave && (
              <button
                type="button"
                onClick={() => onToggleSave(doctor._id)}
                aria-pressed={saved}
                aria-label={saved ? "Remove from saved specialists" : "Save specialist"}
                className="-mt-1 -mr-1 rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
              >
                <Heart className={`h-4 w-4 ${saved ? "fill-rose-500 text-rose-500" : ""}`} />
              </button>
            )}
          </div>
          <p className="mt-0.5 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">{doctor.specialization}</p>
          <span className="mt-1.5 inline-block rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-800 dark:bg-teal-950/60 dark:text-teal-300">
            {doctor.department}
          </span>
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 text-xs text-slate-600 dark:text-slate-400">
        <div className="flex items-center gap-1.5">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
          <dt className="sr-only">Rating</dt>
          <dd>
            <span className="font-semibold text-slate-900 dark:text-white">{doctor.rating ? doctor.rating.toFixed(1) : "New"}</span>
            {doctor.reviewCount > 0 && <span className="ml-1">({doctor.reviewCount})</span>}
          </dd>
        </div>
        <div className="flex items-center gap-1.5">
          <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
          <dt className="sr-only">Experience</dt>
          <dd>{doctor.experienceYears} yrs exp.</dd>
        </div>
        <div className="col-span-2 flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <dt className="sr-only">Clinic</dt>
          <dd className="truncate">
            {doctor.clinic}, {doctor.city}
          </dd>
        </div>
        {doctor.consultationModes?.includes("Online") && (
          <div className="col-span-2 flex items-center gap-1.5 text-sky-700 dark:text-sky-400">
            <Video className="h-3.5 w-3.5" aria-hidden="true" />
            <dd>Online video consultation available</dd>
          </div>
        )}
      </dl>

      <div className="mt-auto flex items-end justify-between gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
        <div>
          <p className="text-[11px] text-slate-500">Consultation fee</p>
          <p className="text-base font-bold text-slate-900 dark:text-white">{formatBDT(doctor.fee)}</p>
        </div>
        <div className="flex gap-2">
          <Link href={`/doctors/${doctor._id}`} className={buttonVariants({ variant: "outline", size: "lg" })}>
            Profile
          </Link>
          <Link href={`/doctors/${doctor._id}#book`} className={buttonVariants({ size: "lg" })}>
            Book now
          </Link>
        </div>
      </div>
    </article>
  )
}
