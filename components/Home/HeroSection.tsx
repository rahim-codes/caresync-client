"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { motion } from "framer-motion"
import {
  Clock,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import React, { useState } from "react"

const SPECIALTIES = [
  "Cardiology",
  "Dermatology",
  "Pediatrics",
  "Neurology",
  "Orthopedics",
  "General Medicine",
]

const CITIES = [
  "Dhaka",
  "Chattogram",
  "Sylhet",
  "Cumilla",
  "Rajshahi",
  "Khulna",
]

export default function HeroSection() {
  const router = useRouter()
  const [specialty, setSpecialty] = useState("")
  const [city, setCity] = useState("Dhaka")

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (specialty.trim()) params.set("specialty", specialty.trim())
    if (city.trim()) params.set("city", city.trim())

    const query = params.toString()
    router.push(query ? `/doctors?${query}` : "/doctors")
  }

  return (
    <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-teal-50/70 via-white to-white dark:border-slate-800 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900">
      {/* Subtle Decorative Glow */}
      <div className="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full bg-teal-400/15 blur-3xl dark:bg-teal-500/10" />
      <div className="pointer-events-none absolute bottom-0 -left-20 h-72 w-72 rounded-full bg-sky-400/15 blur-3xl dark:bg-sky-500/10" />

      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Copy + Search Bar */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="space-y-6 lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1.5 text-xs font-semibold text-teal-700 dark:border-teal-800 dark:bg-teal-950/70 dark:text-teal-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Verified Specialists &amp; Real-Time Slot Booking</span>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl dark:text-white">
              Find Trusted Specialists &amp;{" "}
              <span className="text-teal-600 dark:text-teal-400">
                Book Care Fast
              </span>
            </h1>

            <p className="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              Search verified doctors by department or city, avoid double-booked
              queues, and get AI-guided triage before your consultation.
            </p>

            {/* Search Bar */}
            <form
              onSubmit={handleSearch}
              className="rounded-2xl border border-slate-200 bg-white p-2.5 shadow-lg shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-950"
            >
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                <div className="relative sm:col-span-5">
                  <Stethoscope className="absolute top-3 left-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="text"
                    list="specialty-options"
                    value={specialty}
                    onChange={(e) => setSpecialty(e.target.value)}
                    placeholder="Specialty (e.g. Cardiology)"
                    className="h-10 border-0 bg-slate-50 pl-9 text-sm shadow-none focus-visible:ring-1 focus-visible:ring-teal-600 dark:bg-slate-900"
                  />
                  <datalist id="specialty-options">
                    {SPECIALTIES.map((item) => (
                      <option key={item} value={item} />
                    ))}
                  </datalist>
                </div>

                <div className="relative sm:col-span-4">
                  <MapPin className="absolute top-3 left-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="text"
                    list="city-options"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City (e.g. Dhaka)"
                    className="h-10 border-0 bg-slate-50 pl-9 text-sm shadow-none focus-visible:ring-1 focus-visible:ring-teal-600 dark:bg-slate-900"
                  />
                  <datalist id="city-options">
                    {CITIES.map((item) => (
                      <option key={item} value={item} />
                    ))}
                  </datalist>
                </div>

                <Button
                  type="submit"
                  className="h-10 w-full bg-teal-600 font-semibold text-white hover:bg-teal-700 sm:col-span-3"
                >
                  <Search className="mr-1.5 h-4 w-4" />
                  Search
                </Button>
              </div>
            </form>

            {/* Quick Specialty Chips */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-medium text-slate-500 dark:text-slate-400">
                Popular:
              </span>
              {SPECIALTIES.slice(0, 4).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() =>
                    router.push(
                      `/doctors?specialty=${encodeURIComponent(item)}&city=${encodeURIComponent(city)}`
                    )
                  }
                  className="rounded-full border border-slate-200 bg-white px-3 py-1 font-medium text-slate-700 transition hover:border-teal-600 hover:text-teal-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-teal-500 dark:hover:text-teal-300"
                >
                  {item}
                </button>
              ))}
            </div>

            {/* Trust Indicators */}
            <div className="flex flex-wrap items-center gap-5 pt-1 text-xs text-slate-600 dark:text-slate-400">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                <span>BMDC-Verified Doctors</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                <span>Zero Slot Collisions</span>
              </div>
              <Link
                href="/ai-assistant"
                className="font-semibold text-teal-600 hover:underline dark:text-teal-400"
              >
                Try AI Triage &rarr;
              </Link>
            </div>
          </motion.div>

          {/* Right Column: Hero Visual from /public */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.1, ease: "easeOut" }}
            className="relative lg:col-span-5"
          >
            <div className="relative overflow-hidden rounded-3xl border border-slate-200/90 bg-slate-100 shadow-xl dark:border-slate-800 dark:bg-slate-900">
              <Image
                src="/hero-doctor.jpg"
                alt="CareSync specialist consultation"
                width={640}
                height={520}
                priority
                className="h-[360px] w-full object-cover sm:h-[430px]"
              />
            </div>

            {/* Floating Status Card */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="mt-4 flex items-center justify-between rounded-2xl border border-slate-200 bg-white/95 px-4 py-3 shadow-md backdrop-blur sm:absolute sm:-bottom-5 sm:-left-5 sm:mt-0 sm:w-64 dark:border-slate-800 dark:bg-slate-950/95"
            >
              <div>
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Live Consultation Slots
                </p>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  24/7 Clinic &amp; Telehealth
                </p>
              </div>
              <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                Available
              </span>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
