"use client"

import { EmptyState, ErrorNotice, Skeleton } from "@/components/dashboard/widgets"
import { Button, buttonVariants } from "@/components/ui/button"
import { Textarea } from "@/components/ui/field"
import type { Doctor, Slot } from "@/features/types"
import { useApi } from "@/hooks/useApi"
import { useFavorites } from "@/hooks/useFavorites"
import { api, errorMessage } from "@/lib/api"
import { authClient } from "@/lib/auth-client"
import { formatBDT, formatDate, formatTime } from "@/lib/format"
import {
  ArrowLeft,
  BadgeCheck,
  Briefcase,
  CalendarX2,
  CreditCard,
  GraduationCap,
  Heart,
  Hospital,
  Languages,
  Loader2,
  MapPin,
  ShieldCheck,
  Star,
  Video,
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { useMemo, useState } from "react"
import { toast } from "react-toastify"

type DoctorWithSlots = Doctor & { slots: Slot[] }

interface Review {
  _id: string
  patientName: string
  date: string
  review: { rating: number; comment?: string }
}

export default function DoctorProfilePage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const { data: session } = authClient.useSession()
  const { ids, toggle } = useFavorites()
  const { data: doctor, loading, error, refetch } = useApi<DoctorWithSlots>(`/doctors/${id}`, { auth: false })
  const reviews = useApi<Review[]>(`/doctors/${id}/reviews`, { auth: false })

  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [slotId, setSlotId] = useState<string | null>(null)
  const [symptoms, setSymptoms] = useState("")
  const [paying, setPaying] = useState(false)

  const byDate = useMemo(() => {
    const map = new Map<string, Slot[]>()
    for (const s of doctor?.slots ?? []) map.set(s.date, [...(map.get(s.date) ?? []), s])
    return map
  }, [doctor?.slots])
  const dates = [...byDate.keys()]
  const activeDate = selectedDate && byDate.has(selectedDate) ? selectedDate : dates[0]
  const slot = doctor?.slots.find((s) => s._id === slotId)

  const handleBook = async () => {
    if (!slot) {
      toast.error("Choose a consultation slot first.")
      return
    }
    if (!session?.user) {
      toast.info("Please sign in to book this consultation.")
      router.push(`/login?redirect=${encodeURIComponent(`/doctors/${id}`)}`)
      return
    }
    const role = (session.user as { role?: string }).role ?? "patient"
    if (role !== "patient") {
      toast.error("Bookings are made from a patient account.")
      return
    }
    setPaying(true)
    try {
      const res = await api<{ url: string }>("/payments/checkout", {
        method: "POST",
        body: { slotId: slot._id, symptoms },
      })
      toast.info("Redirecting to secure Stripe checkout...")
      window.location.href = res.data.url
    } catch (err) {
      toast.error(errorMessage(err))
      setPaying(false)
      void refetch()
    }
  }

  if (loading && !doctor) {
    return (
      <div className="mx-auto max-w-7xl space-y-4 px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="h-56" />
        <Skeleton className="h-96" />
      </div>
    )
  }

  if (error || !doctor) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          icon={CalendarX2}
          title="Specialist not found"
          message={error || "This profile is not available. The doctor may no longer be accepting bookings."}
          action={
            <Link href="/doctors" className={buttonVariants({ size: "lg" })}>
              Browse specialists
            </Link>
          }
        />
      </div>
    )
  }

  const saved = ids.has(doctor._id)

  return (
    <div className="bg-slate-50/70 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          href="/doctors"
          className="inline-flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-teal-700 dark:text-slate-400"
        >
          <ArrowLeft className="h-4 w-4" /> All specialists
        </Link>

        <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-col gap-5 sm:flex-row">
                {doctor.image ? (
                  <Image
                    src={doctor.image}
                    alt={doctor.name}
                    width={140}
                    height={140}
                    priority
                    className="h-36 w-36 shrink-0 rounded-2xl object-cover"
                  />
                ) : (
                  <div className="flex h-36 w-36 shrink-0 items-center justify-center rounded-2xl bg-teal-600 text-4xl font-bold text-white">
                    {doctor.name.replace(/^Dr\.?\s*/i, "")[0]}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                        {doctor.name}
                        {doctor.isVerified && (
                          <BadgeCheck className="h-6 w-6 text-teal-600 dark:text-teal-400" aria-label="Verified specialist" />
                        )}
                      </h1>
                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{doctor.specialization}</p>
                    </div>
                    <Button
                      variant="outline"
                      size="lg"
                      onClick={() => toggle(doctor._id)}
                      aria-pressed={saved}
                    >
                      <Heart className={saved ? "fill-rose-500 text-rose-500" : ""} />
                      {saved ? "Saved" : "Save"}
                    </Button>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <span className="rounded-full bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-800 dark:bg-teal-950/60 dark:text-teal-300">
                      {doctor.department}
                    </span>
                    {doctor.isVerified && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                        <ShieldCheck className="h-3.5 w-3.5" /> BMDC {doctor.registrationNo}
                      </span>
                    )}
                  </div>
                  <dl className="mt-4 grid grid-cols-1 gap-2 text-sm text-slate-600 sm:grid-cols-2 dark:text-slate-400">
                    <div className="flex items-center gap-2">
                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden="true" />
                      <dd>
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {doctor.rating ? doctor.rating.toFixed(1) : "New"}
                        </span>{" "}
                        · {doctor.reviewCount} patient review{doctor.reviewCount === 1 ? "" : "s"}
                      </dd>
                    </div>
                    <div className="flex items-center gap-2">
                      <Briefcase className="h-4 w-4" aria-hidden="true" />
                      <dd>{doctor.experienceYears} years of experience</dd>
                    </div>
                    <div className="flex items-start gap-2 sm:col-span-2">
                      <GraduationCap className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <dd>{doctor.qualifications}</dd>
                    </div>
                    <div className="flex items-start gap-2 sm:col-span-2">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <dd>
                        {doctor.clinic}
                        {doctor.address ? ` — ${doctor.address}` : `, ${doctor.city}`}
                      </dd>
                    </div>
                    {doctor.languages?.length > 0 && (
                      <div className="flex items-center gap-2 sm:col-span-2">
                        <Languages className="h-4 w-4" aria-hidden="true" />
                        <dd>{doctor.languages.join(", ")}</dd>
                      </div>
                    )}
                  </dl>
                </div>
              </div>
              {doctor.bio && (
                <div className="mt-6 border-t border-slate-100 pt-5 dark:border-slate-800">
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">About</h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{doctor.bio}</p>
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">Patient reviews</h2>
              {reviews.loading ? (
                <Skeleton className="mt-4 h-24" />
              ) : !reviews.data?.length ? (
                <p className="mt-3 text-sm text-slate-500">No reviews yet.</p>
              ) : (
                <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
                  {reviews.data.map((r) => (
                    <li key={r._id} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">{r.patientName}</p>
                        <div className="flex gap-0.5" aria-label={`${r.review.rating} out of 5 stars`}>
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              aria-hidden="true"
                              className={`h-3.5 w-3.5 ${i < r.review.rating ? "fill-amber-400 text-amber-400" : "text-slate-300 dark:text-slate-700"}`}
                            />
                          ))}
                        </div>
                      </div>
                      {r.review.comment && (
                        <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{r.review.comment}</p>
                      )}
                      <p className="mt-1 text-xs text-slate-400">Consulted {formatDate(r.date)}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <aside id="book" className="lg:col-span-1">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-20 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">Book a consultation</h2>
              <p className="mt-0.5 text-xs text-slate-500">Each slot is reserved for one patient only.</p>

              {dates.length === 0 ? (
                <div className="mt-4 rounded-xl border border-dashed border-slate-300 p-5 text-center text-sm text-slate-500 dark:border-slate-700">
                  No open slots in the next two weeks. Save this specialist and check back soon.
                </div>
              ) : (
                <>
                  <div className="mt-4 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Choose a date">
                    {dates.map((d) => (
                      <button
                        key={d}
                        type="button"
                        role="tab"
                        aria-selected={d === activeDate}
                        onClick={() => {
                          setSelectedDate(d)
                          setSlotId(null)
                        }}
                        className={`shrink-0 rounded-xl border px-3 py-2 text-center ${
                          d === activeDate
                            ? "border-teal-600 bg-teal-600 text-white"
                            : "border-slate-200 text-slate-700 hover:border-teal-400 dark:border-slate-700 dark:text-slate-300"
                        }`}
                      >
                        <span className="block text-[11px] font-medium opacity-80">
                          {formatDate(d, { weekday: "short" })}
                        </span>
                        <span className="block text-sm font-bold">{formatDate(d, { day: "numeric", month: "short" })}</span>
                      </button>
                    ))}
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2">
                    {(byDate.get(activeDate!) ?? []).map((s) => (
                      <button
                        key={s._id}
                        type="button"
                        aria-pressed={s._id === slotId}
                        onClick={() => setSlotId(s._id)}
                        className={`rounded-xl border px-2 py-2 text-left transition ${
                          s._id === slotId
                            ? "border-teal-600 bg-teal-50 ring-2 ring-teal-600/30 dark:bg-teal-950/50"
                            : "border-slate-200 hover:border-teal-400 dark:border-slate-700"
                        }`}
                      >
                        <span className="block text-sm font-semibold text-slate-900 tabular-nums dark:text-white">
                          {formatTime(s.startTime)}
                        </span>
                        <span className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500">
                          {s.mode === "Online" ? <Video className="h-3 w-3" /> : <Hospital className="h-3 w-3" />}
                          {s.mode} · {formatBDT(s.fee)}
                        </span>
                      </button>
                    ))}
                  </div>
                </>
              )}

              <label htmlFor="symptoms" className="mt-4 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Describe your symptoms (shared with the doctor)
              </label>
              <Textarea
                id="symptoms"
                className="mt-1.5 min-h-20"
                maxLength={1000}
                placeholder="e.g. Chest tightness while walking for two weeks"
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
              />

              {slot && (
                <dl className="mt-4 space-y-1.5 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/60">
                  <div className="flex justify-between">
                    <dt className="text-slate-500">When</dt>
                    <dd className="font-medium text-slate-900 dark:text-white">
                      {formatDate(slot.date)}, {formatTime(slot.startTime)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Mode</dt>
                    <dd className="font-medium text-slate-900 dark:text-white">{slot.mode}</dd>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 pt-1.5 dark:border-slate-700">
                    <dt className="font-semibold text-slate-700 dark:text-slate-300">Total</dt>
                    <dd className="font-bold text-slate-900 dark:text-white">{formatBDT(slot.fee)}</dd>
                  </div>
                </dl>
              )}

              <Button
                size="lg"
                className="mt-4 h-10 w-full"
                disabled={!slot || paying}
                onClick={handleBook}
              >
                {paying ? <Loader2 className="animate-spin" /> : <CreditCard />}
                {slot ? `Pay ${formatBDT(slot.fee)} & confirm` : "Select a slot"}
              </Button>
              <p className="mt-2 text-center text-[11px] text-slate-500">
                Secure payment by Stripe. Free cancellation before the appointment date.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
