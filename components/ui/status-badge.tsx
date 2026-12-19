import { cn } from "cn"
import {
  CheckCircle2,
  CircleDashed,
  Clock,
  Loader,
  XCircle,
  type LucideIcon,
} from "lucide-react"

const STYLES: Record<string, { cls: string; icon: LucideIcon }> = {
  Pending: { cls: "bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:ring-amber-900", icon: Clock },
  Confirmed: { cls: "bg-sky-50 text-sky-800 ring-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:ring-sky-900", icon: CheckCircle2 },
  "In-Progress": { cls: "bg-violet-50 text-violet-800 ring-violet-200 dark:bg-violet-950/40 dark:text-violet-300 dark:ring-violet-900", icon: Loader },
  Completed: { cls: "bg-emerald-50 text-emerald-800 ring-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:ring-emerald-900", icon: CheckCircle2 },
  Cancelled: { cls: "bg-rose-50 text-rose-800 ring-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:ring-rose-900", icon: XCircle },
  Paid: { cls: "bg-emerald-50 text-emerald-800 ring-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:ring-emerald-900", icon: CheckCircle2 },
  Unpaid: { cls: "bg-slate-100 text-slate-700 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700", icon: CircleDashed },
  Refunded: { cls: "bg-slate-100 text-slate-700 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700", icon: CircleDashed },
  approved: { cls: "bg-emerald-50 text-emerald-800 ring-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:ring-emerald-900", icon: CheckCircle2 },
  pending: { cls: "bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:ring-amber-900", icon: Clock },
  rejected: { cls: "bg-rose-50 text-rose-800 ring-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:ring-rose-900", icon: XCircle },
}

const LABELS: Record<string, string> = {
  approved: "Approved",
  pending: "Pending review",
  rejected: "Rejected",
}

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const style = STYLES[status] ?? STYLES.Unpaid
  const Icon = style.icon
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ring-1 ring-inset",
        style.cls,
        className
      )}
    >
      <Icon className="h-3 w-3" aria-hidden="true" />
      {LABELS[status] ?? status}
    </span>
  )
}
