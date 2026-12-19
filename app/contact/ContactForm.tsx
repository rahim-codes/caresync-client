"use client"

import { Button } from "@/components/ui/button"
import { Field, Select, Textarea } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { authClient } from "@/lib/auth-client"
import { api, errorMessage } from "@/lib/api"
import { CheckCircle2, Loader2, Send } from "lucide-react"
import { useState } from "react"
import { toast } from "react-toastify"

const SUBJECTS = ["Booking or rescheduling", "Payment or refund", "Prescription or records", "Listing my practice", "Technical problem", "Other"]

export default function ContactForm() {
  const { data: session } = authClient.useSession()
  const [sending, setSending] = useState(false)
  const [ticket, setTicket] = useState<string | null>(null)

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)
    const topic = String(fd.get("topic") || "")
    const subject = String(fd.get("subject") || "").trim()
    setSending(true)
    try {
      const res = await api<{ ticketNo: string }>("/contact", {
        method: "POST",
        auth: false,
        body: {
          name: fd.get("name"),
          email: fd.get("email"),
          subject: topic && topic !== "Other" ? `${topic}: ${subject}` : subject,
          message: fd.get("message"),
        },
      })
      setTicket(res.data.ticketNo)
      toast.success(res.message || "Ticket submitted")
      form.reset()
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setSending(false)
    }
  }

  if (ticket) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-emerald-200 bg-emerald-50 p-10 text-center dark:border-emerald-900 dark:bg-emerald-950/30">
        <CheckCircle2 className="h-12 w-12 text-emerald-600" />
        <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">Ticket received</h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Your reference is <span className="font-mono font-bold text-slate-900 dark:text-white">{ticket}</span>. Keep it handy; we&apos;ll reply to your email.
        </p>
        <Button variant="outline" size="lg" className="mt-6" onClick={() => setTicket(null)}>Send another message</Button>
      </div>
    )
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
      <div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Open a support ticket</h2>
        <p className="text-sm text-slate-500">All fields are required.</p>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Name" htmlFor="c-name">
          <Input id="c-name" name="name" required minLength={2} maxLength={80} defaultValue={session?.user.name ?? ""} key={session?.user.id ?? "anon-n"} />
        </Field>
        <Field label="Email" htmlFor="c-email">
          <Input id="c-email" name="email" type="email" required maxLength={120} defaultValue={session?.user.email ?? ""} key={session?.user.id ?? "anon-e"} />
        </Field>
      </div>
      <Field label="Topic" htmlFor="c-topic">
        <Select id="c-topic" name="topic" defaultValue={SUBJECTS[0]}>
          {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
        </Select>
      </Field>
      <Field label="Subject" htmlFor="c-subject">
        <Input id="c-subject" name="subject" required minLength={3} maxLength={120} placeholder="e.g. Refund for cancelled appointment" />
      </Field>
      <Field label="Message" htmlFor="c-message">
        <Textarea id="c-message" name="message" required minLength={10} maxLength={3000} className="min-h-36" placeholder="Include your booking reference or transaction ID if this is about an appointment." />
      </Field>
      <Button type="submit" size="lg" disabled={sending} className="w-full sm:w-auto">
        {sending ? <Loader2 className="animate-spin" /> : <Send />} Submit ticket
      </Button>
    </form>
  )
}
