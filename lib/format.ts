export function formatBDT(amount: number | undefined | null) {
  return `৳${Math.round(amount || 0).toLocaleString("en-IN")}`
}

export function formatDate(date: string | Date | undefined | null, opts?: Intl.DateTimeFormatOptions) {
  if (!date) return "—"
  const d = typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date)
    ? new Date(`${date}T00:00:00`)
    : new Date(date)
  return d.toLocaleDateString("en-GB", opts ?? { day: "numeric", month: "short", year: "numeric" })
}

export function formatTime(hhmm: string | undefined) {
  if (!hhmm) return "—"
  const [h, m] = hhmm.split(":").map(Number)
  const suffix = h >= 12 ? "PM" : "AM"
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${suffix}`
}

export function formatMonth(yyyymm: string) {
  const [y, m] = yyyymm.split("-").map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString("en-GB", { month: "short", year: "2-digit" })
}

/** Today's date (YYYY-MM-DD) in Dhaka time, matching the API. */
export function todayDhaka() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" })
}

export function initials(name?: string | null) {
  return (name || "CS")
    .trim()
    .split(/\s+/)
    .filter((p) => !/^dr\.?$/i.test(p))
    .map((p) => p[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}
