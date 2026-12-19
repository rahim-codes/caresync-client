"use client"

import { buttonVariants } from "@/components/ui/button"
import { api } from "@/lib/api"
import { CircleSlash } from "lucide-react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useEffect, useRef } from "react"
import { toast } from "react-toastify"

export default function PaymentCancelled() {
  const sessionId = useSearchParams().get("session_id")
  const done = useRef(false)

  useEffect(() => {
    if (done.current || !sessionId) return
    done.current = true
    // Release the slot hold so other patients can book it.
    api("/payments/cancel", { method: "POST", body: { sessionId } })
      .then(() => toast.info("Payment cancelled. No money was taken."))
      .catch(() => undefined)
  }, [sessionId])

  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-slate-50/70 px-4 py-12 dark:bg-slate-950">
      <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <CircleSlash className="mx-auto h-14 w-14 text-amber-500" />
        <h1 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">Payment cancelled</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          You left the checkout before paying, so nothing was charged. Your booking is saved as
          <span className="font-semibold"> Pending</span>. You can pay for it from your dashboard or pick a different slot.
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <Link href="/dashboard/patient" className={buttonVariants({ variant: "outline", size: "lg", className: "h-10 flex-1" })}>
            My appointments
          </Link>
          <Link href="/doctors" className={buttonVariants({ size: "lg", className: "h-10 flex-1" })}>
            Find another slot
          </Link>
        </div>
      </div>
    </div>
  )
}
