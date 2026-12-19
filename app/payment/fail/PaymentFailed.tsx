"use client"

import { buttonVariants } from "@/components/ui/button"
import { XCircle } from "lucide-react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"

export default function PaymentFailed() {
  const reason = useSearchParams().get("reason")
  const message =
    !reason || reason === "missing"
      ? "We could not find your payment session."
      : reason

  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-slate-50/70 px-4 py-12 dark:bg-slate-950">
      <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <XCircle className="mx-auto h-14 w-14 text-rose-500" />
        <h1 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">Payment not completed</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{message}</p>
        <p className="mt-2 text-xs text-slate-500">
          If money was deducted, it is refunded automatically. Contact support with your transaction ID if it does not
          appear within 5–7 working days.
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <Link href="/contact" className={buttonVariants({ variant: "outline", size: "lg", className: "h-10 flex-1" })}>
            Contact support
          </Link>
          <Link href="/dashboard/patient" className={buttonVariants({ size: "lg", className: "h-10 flex-1" })}>
            My appointments
          </Link>
        </div>
      </div>
    </div>
  )
}
