import PageHero from "@/components/shared/PageHero"
import type { Metadata } from "next"
import { Clock, Headset, Mail, MapPin, Phone, Siren } from "lucide-react"
import ContactForm from "./ContactForm"

export const metadata: Metadata = {
  title: "Contact & Support",
  description: "Reach CareSync support, hotlines and emergency contacts, or open a support ticket.",
}

const HOTLINES = [
  { icon: Headset, label: "Patient support", value: "09610-123456", href: "tel:+8809610123456" },
  { icon: Phone, label: "Doctor onboarding", value: "+880 1711-000222", href: "tel:+8801711000222" },
  { icon: Mail, label: "Email", value: "support@caresync.com", href: "mailto:support@caresync.com" },
  { icon: Clock, label: "Support hours", value: "Every day, 8 AM – 11 PM", href: undefined },
]

export default function ContactPage() {
  return (
    <main>
      <PageHero
        eyebrow="Contact & support"
        title="We're here to help"
        description="Questions about a booking, a refund or listing your practice? Send us a ticket and we'll reply by email, usually within a few hours."
      />

      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-14 sm:px-6 lg:grid-cols-5">
        <section className="lg:col-span-3">
          <ContactForm />
        </section>

        <aside className="space-y-4 lg:col-span-2">
          <a
            href="tel:999"
            className="flex items-center gap-4 rounded-2xl bg-rose-600 p-5 text-white shadow-sm transition hover:bg-rose-700"
          >
            <Siren className="h-8 w-8 shrink-0" />
            <div>
              <p className="text-xs font-semibold tracking-wide uppercase opacity-90">Medical emergency</p>
              <p className="text-2xl font-bold">Call 999</p>
              <p className="text-xs opacity-90">CareSync is not an emergency service. Go to the nearest hospital.</p>
            </div>
          </a>

          <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
            {HOTLINES.map((h) => (
              <li key={h.label} className="flex items-center gap-3 p-4">
                <h.icon className="h-5 w-5 shrink-0 text-teal-600" />
                <div className="min-w-0">
                  <p className="text-xs text-slate-500">{h.label}</p>
                  {h.href ? (
                    <a href={h.href} className="text-sm font-semibold text-slate-900 hover:text-teal-700 dark:text-white">{h.value}</a>
                  ) : (
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{h.value}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>

          <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
            <iframe
              title="CareSync office location map"
              src="https://www.openstreetmap.org/export/embed.html?bbox=90.3700%2C23.7380%2C90.3900%2C23.7520&layer=mapnik&marker=23.7450%2C90.3800"
              className="h-64 w-full"
              loading="lazy"
            />
            <div className="flex items-start gap-2 bg-white p-4 text-xs text-slate-600 dark:bg-slate-900 dark:text-slate-400">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
              House 42, Road 7, Dhanmondi, Dhaka 1205
            </div>
          </div>
        </aside>
      </div>
    </main>
  )
}
