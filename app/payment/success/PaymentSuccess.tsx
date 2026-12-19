"use client"

import { Button, buttonVariants } from "@/components/ui/button"
import type { Appointment, Payment } from "@/features/types"
import { api, errorMessage } from "@/lib/api"
import { formatBDT, formatDate, formatTime } from "@/lib/format"
import { downloadInvoice } from "@/lib/pdf"
import { motion } from "framer-motion"
import { CheckCircle2, Download, Loader2, Video } from "lucide-react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { toast } from "react-toastify"

export default function PaymentSuccess() {
  const params = useSearchParams()
  const router = useRouter()
  const sessionId = params.get("session_id")
  const [result, setResult] = useState<{ appointment: Appointment; payment: Payment } | null>(null)
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return
    started.current = true
    if (!sessionId) {
      router.replace("/payment/fail?reason=missing")
      return
    }
    api<{ appointment: Appointment; payment: Payment }>("/payments/confirm", {
      method: "POST",
      body: { sessionId },
    })
      .then((res) => {
        setResult(res.data)
        toast.success("Payment verified. Your appointment is confirmed!")
      })
      .catch((err) => {
        router.replace(`/payment/fail?reason=${encodeURIComponent(errorMessage(err))}`)
      })
  }, [sessionId, router])

  if (!result) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-4 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
        <p className="text-sm text-slate-600 dark:text-slate-400">Verifying your payment with Stripe...</p>
      </div>
    )
  }

  const { appointment: a, payment } = result

  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-slate-50/70 px-4 py-12 dark:bg-slate-950">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl dark:border-slate-800 dark:bg-slate-900"
      >
        <motion.div initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 16 }}>
          <CheckCircle2 className="mx-auto h-16 w-16 text-emerald-500" />
        </motion.div>
        <h1 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">Appointment confirmed</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Your payment of {formatBDT(payment.amount)} was received.
        </p>

        <dl className="mt-6 space-y-2 rounded-2xl bg-slate-50 p-4 text-left text-sm dark:bg-slate-800/60">
          {[
            ["Specialist", a.doctorName],
            ["Department", a.department],
            ["Date", `${formatDate(a.date, { weekday: "long", day: "numeric", month: "long" })}`],
            ["Time", `${formatTime(a.startTime)} – ${formatTime(a.endTime)}`],
            ["Mode", a.mode],
            ["Transaction", payment.transactionId.slice(0, 22) + "…"],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4">
              <dt className="text-slate-500">{k}</dt>
              <dd className="text-right font-medium text-slate-900 dark:text-white">{v}</dd>
            </div>
          ))}
        </dl>

        {a.mode === "Online" && (
          <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-sky-700 dark:text-sky-400">
            <Video className="h-4 w-4" /> The video link is available in your dashboard on the appointment day.
          </p>
        )}

        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <Button variant="outline" size="lg" className="h-10 flex-1" onClick={() => downloadInvoice(payment, a)}>
            <Download /> Download receipt
          </Button>
          <Link href="/dashboard/patient" className={buttonVariants({ size: "lg", className: "h-10 flex-1" })}>
            Go to my appointments
          </Link>
        </div>
      </motion.div>
    </div>
  )
}
