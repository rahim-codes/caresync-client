"use client"

import { Activity, Mail, MapPin, Phone, ShieldAlert } from "lucide-react"
import Link from "next/link"

const QUICK_LINKS = [
  { label: "Home", href: "/" },
  { label: "Find Specialists", href: "/doctors" },
  { label: "Clinics & Departments", href: "/#departments" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "AI Health Assistant", href: "/ai-assistant" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
]

export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="border-t border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* 1. Brand Logo & Summary */}
          <div className="space-y-4 lg:col-span-1">
            <Link href="/" className="group inline-flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white shadow-sm transition-transform group-hover:scale-105">
                <Activity className="h-5 w-5" />
              </div>
              <div className="flex flex-col leading-none">
                <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Care
                  <span className="text-teal-600 dark:text-teal-400">Sync</span>
                </span>
                <span className="text-[10px] font-medium tracking-wider text-slate-500 uppercase dark:text-slate-400">
                  Telehealth &amp; Care
                </span>
              </div>
            </Link>

            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Connect with verified medical specialists, schedule consultation
              slots seamlessly, and get AI-guided health triage in one platform.
            </p>

            {/* Social Links with Modern X Logo */}
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow CareSync on X"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-800 transition hover:border-teal-600 hover:bg-teal-600 hover:text-white dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-teal-500 dark:hover:bg-teal-600 dark:hover:text-white"
              >
                {/* Modern X Logo SVG */}
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4 fill-current"
                  aria-hidden="true"
                >
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
            </div>
          </div>

          {/* 2. Quick Navigation Links */}
          <div>
            <h3 className="text-sm font-semibold tracking-wider text-slate-900 uppercase dark:text-white">
              Quick Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {QUICK_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="transition-colors hover:text-teal-600 dark:hover:text-teal-400"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* 3. Support & Contact Info */}
          <div>
            <h3 className="text-sm font-semibold tracking-wider text-slate-900 uppercase dark:text-white">
              Care Support
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" />
                <span>Dhaka, Bangladesh</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" />
                <span>+880 1700-000000</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" />
                <span>support@caresync.health</span>
              </li>
            </ul>
          </div>

          {/* 4. Health Disclaimer Statement */}
          <div className="rounded-xl border border-amber-200/80 bg-amber-50/70 p-4 dark:border-amber-900/50 dark:bg-amber-950/30">
            <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <h3 className="text-xs font-bold tracking-wider uppercase">
                Health Disclaimer
              </h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-amber-900/90 dark:text-amber-200/80">
              CareSync and its AI Health Assistant provide informational triage
              and specialist scheduling support only. They do not substitute
              professional medical diagnosis, treatment, or emergency care. In a
              medical emergency, call your local emergency service immediately.
            </p>
          </div>
        </div>

        {/* Bottom Copyright Notice */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row dark:border-slate-800 dark:text-slate-400">
          <p>&copy; {currentYear} CareSync. All rights reserved.</p>
          <p>Next-Gen Telehealth &amp; Specialist Care Booking Platform</p>
        </div>
      </div>
    </footer>
  )
}
