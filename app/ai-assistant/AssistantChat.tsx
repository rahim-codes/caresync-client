"use client"

import { Button } from "@/components/ui/button"
import type { Doctor } from "@/features/types"
import { api, errorMessage } from "@/lib/api"
import { formatBDT } from "@/lib/format"
import { AlertTriangle, ArrowRight, BadgeCheck, Bot, Info, Loader2, Phone, SendHorizontal, Sparkles, Star, User } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { toast } from "react-toastify"

type Urgency = "emergency" | "urgent" | "routine" | "informational"
interface Triage {
  reply: string
  department: string | null
  urgency: Urgency
  followUpQuestions: string[]
  specialists: Pick<Doctor, "_id" | "name" | "image" | "specialization" | "department" | "fee" | "rating" | "reviewCount" | "clinic" | "city" | "isVerified">[]
  disclaimer: string
  source: "gemini" | "fallback"
}
interface Message { role: "user" | "assistant"; content: string; triage?: Triage }

const STARTERS = [
  "I've had a pounding headache on one side for three days",
  "My 4-year-old has a fever of 102°F since last night",
  "Itchy red rash on both arms after a new soap",
  "Knee pain when climbing stairs, worse in the morning",
]

const URGENCY: Record<Urgency, { label: string; className: string }> = {
  emergency: { label: "Emergency: call 999 now", className: "bg-rose-600 text-white" },
  urgent: { label: "See a doctor within 24 hours", className: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200" },
  routine: { label: "Routine consultation", className: "bg-teal-50 text-teal-800 dark:bg-teal-950 dark:text-teal-200" },
  informational: { label: "General information", className: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300" },
}

export default function AssistantChat() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" })
  }, [messages, loading])

  const send = async (text: string) => {
    const content = text.trim()
    if (!content || loading) return
    const next: Message[] = [...messages, { role: "user", content }]
    setMessages(next)
    setInput("")
    setLoading(true)
    try {
      const res = await api<Triage>("/ai/chat", {
        method: "POST",
        auth: false,
        body: { messages: next.slice(-12).map(({ role, content }) => ({ role, content })) },
      })
      setMessages([...next, { role: "assistant", content: res.data.reply, triage: res.data }])
    } catch (err) {
      toast.error(errorMessage(err))
      setMessages(messages)
      setInput(content)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-4xl flex-col px-4 py-8">
      <header className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700 dark:bg-teal-950 dark:text-teal-300">
          <Sparkles className="h-3.5 w-3.5" /> AI Health Assistant
        </span>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Not sure which specialist to see?</h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600 dark:text-slate-400">
          Describe what you&apos;re feeling. The assistant asks a few questions, suggests the right department and shows verified doctors you can book.
        </p>
      </header>

      <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          This assistant gives general guidance only and does not diagnose. In an emergency, call{" "}
          <a href="tel:999" className="font-bold underline">999</a> or go to the nearest hospital.
        </p>
      </div>

      <section aria-live="polite" className="mt-6 flex-1 space-y-5">
        {messages.length === 0 && (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {STARTERS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => send(s)}
                className="rounded-xl border border-slate-200 bg-white p-4 text-left text-sm text-slate-700 shadow-sm transition hover:border-teal-300 hover:bg-teal-50/50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-teal-800"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                m.role === "user" ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900" : "bg-teal-600 text-white"
              }`}
              aria-hidden="true"
            >
              {m.role === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
            </span>
            <div className={`max-w-[85%] space-y-3 ${m.role === "user" ? "items-end text-right" : ""}`}>
              <div
                className={`inline-block rounded-2xl px-4 py-3 text-left text-sm leading-relaxed whitespace-pre-line ${
                  m.role === "user"
                    ? "rounded-tr-sm bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                    : "rounded-tl-sm border border-slate-200 bg-white text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                }`}
              >
                {m.content}
              </div>
              {m.triage && <TriageCard triage={m.triage} isLast={i === messages.length - 1} />}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-3 text-sm text-slate-500">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-600 text-white">
              <Bot className="h-4 w-4" />
            </span>
            <Loader2 className="h-4 w-4 animate-spin" /> Thinking about your symptoms…
          </div>
        )}
        <div ref={endRef} />
      </section>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          void send(input)
        }}
        className="sticky bottom-4 mt-6 flex items-end gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-lg dark:border-slate-800 dark:bg-slate-900"
      >
        <label htmlFor="ai-input" className="sr-only">Describe your symptoms</label>
        <textarea
          id="ai-input"
          rows={1}
          maxLength={1500}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault()
              void send(input)
            }
          }}
          placeholder="e.g. Chest tightness when I walk fast, for two weeks"
          className="max-h-40 min-h-10 flex-1 resize-none bg-transparent px-3 py-2 text-sm outline-none placeholder:text-slate-400"
        />
        <Button type="submit" size="icon-lg" aria-label="Send" disabled={loading || !input.trim()}>
          <SendHorizontal />
        </Button>
      </form>
    </main>
  )
}

function TriageCard({ triage, isLast }: { triage: Triage; isLast: boolean }) {
  const u = URGENCY[triage.urgency]
  return (
    <div className="space-y-3 text-left">
      <div className="flex flex-wrap items-center gap-2">
        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${u.className}`}>
          {triage.urgency === "emergency" && <AlertTriangle className="h-3.5 w-3.5" />} {u.label}
        </span>
        {triage.department && (
          <span className="rounded-full border border-teal-200 px-2.5 py-1 text-xs font-semibold text-teal-700 dark:border-teal-800 dark:text-teal-300">
            Suggested: {triage.department}
          </span>
        )}
      </div>

      {triage.urgency === "emergency" && (
        <a href="tel:999" className="flex items-center justify-center gap-2 rounded-xl bg-rose-600 py-3 text-sm font-bold text-white hover:bg-rose-700">
          <Phone className="h-4 w-4" /> Call 999 emergency
        </a>
      )}

      {triage.specialists.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Recommended specialists</p>
          {triage.specialists.map((d) => (
            <Link
              key={d._id}
              href={`/doctors/${d._id}`}
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 transition hover:border-teal-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-800"
            >
              {d.image && <Image src={d.image} alt={d.name} width={44} height={44} className="h-11 w-11 rounded-lg object-cover" />}
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1 truncate text-sm font-semibold text-slate-900 dark:text-white">
                  {d.name} {d.isVerified && <BadgeCheck className="h-4 w-4 text-teal-600" aria-label="Verified" />}
                </p>
                <p className="truncate text-xs text-slate-500">{d.specialization} · {d.clinic}, {d.city}</p>
                <p className="flex items-center gap-2 text-xs">
                  <span className="flex items-center gap-0.5 font-semibold text-amber-600"><Star className="h-3 w-3 fill-current" /> {d.rating.toFixed(1)}</span>
                  <span className="text-slate-600 dark:text-slate-400">{formatBDT(d.fee)}</span>
                </p>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </Link>
          ))}
          {triage.department && (
            <Link href={`/doctors?department=${encodeURIComponent(triage.department)}`} className="inline-block text-xs font-semibold text-teal-700 hover:underline dark:text-teal-400">
              See all {triage.department} doctors →
            </Link>
          )}
        </div>
      )}

      {isLast && triage.followUpQuestions.length > 0 && (
        <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50">
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">To narrow it down, tell me:</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-4 text-xs text-slate-600 dark:text-slate-400">
            {triage.followUpQuestions.map((q) => <li key={q}>{q}</li>)}
          </ul>
        </div>
      )}

      <p className="text-[11px] leading-relaxed text-slate-400">{triage.disclaimer}</p>
    </div>
  )
}
