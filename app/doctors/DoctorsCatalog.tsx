"use client"

import { EmptyState, ErrorNotice, Skeleton } from "@/components/dashboard/widgets"
import DoctorCard from "@/components/doctors/DoctorCard"
import { Button } from "@/components/ui/button"
import { Field, Select } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import type { Department, Doctor } from "@/features/types"
import { useApi } from "@/hooks/useApi"
import { useFavorites } from "@/hooks/useFavorites"
import { ChevronLeft, ChevronRight, RotateCcw, Search, SearchX } from "lucide-react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"

const SORTS = [
  { value: "rating", label: "Top rated" },
  { value: "fee_asc", label: "Fee: low to high" },
  { value: "fee_desc", label: "Fee: high to low" },
  { value: "experience", label: "Most experienced" },
  { value: "newest", label: "Newest" },
]

const FEE_PRESETS = [
  { label: "Any fee", min: "", max: "" },
  { label: "Under ৳800", min: "", max: "800" },
  { label: "৳800 – ৳1,500", min: "800", max: "1500" },
  { label: "Above ৳1,500", min: "1500", max: "" },
]

const PAGE_SIZE = 9

export default function DoctorsCatalog() {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const { ids, toggle } = useFavorites()

  const filters = {
    q: params.get("q") ?? "",
    department: params.get("department") ?? "",
    city: params.get("city") ?? "",
    minFee: params.get("minFee") ?? "",
    maxFee: params.get("maxFee") ?? "",
    mode: params.get("mode") ?? "",
    sort: params.get("sort") ?? "rating",
    page: Number(params.get("page") ?? 1) || 1,
  }

  // Free-text fields are typed locally and pushed to the URL after a pause.
  const [q, setQ] = useState(filters.q)
  const [city, setCity] = useState(filters.city)
  useEffect(() => setQ(filters.q), [filters.q])
  useEffect(() => setCity(filters.city), [filters.city])

  const update = (patch: Record<string, string | number>) => {
    const next = new URLSearchParams(params.toString())
    for (const [k, v] of Object.entries(patch)) {
      if (v === "" || v === undefined) next.delete(k)
      else next.set(k, String(v))
    }
    if (!("page" in patch)) next.delete("page")
    router.replace(`${pathname}?${next.toString()}`, { scroll: false })
  }

  useEffect(() => {
    const id = setTimeout(() => {
      if (q !== filters.q || city !== filters.city) update({ q, city })
    }, 400)
    return () => clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, city])

  const departments = useApi<Department[]>("/departments", { auth: false })
  const doctors = useApi<Doctor[]>("/doctors", {
    auth: false,
    query: { ...filters, limit: PAGE_SIZE },
  })
  const meta = doctors.meta
  const feeKey = `${filters.minFee}|${filters.maxFee}`
  const activeFilters = Boolean(
    filters.q || filters.department || filters.city || filters.minFee || filters.maxFee || filters.mode
  )

  return (
    <div className="bg-slate-50/70 dark:bg-slate-950">
      <div className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/50">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Find specialists</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
            Browse verified doctors, compare fees and book an open slot instantly.
          </p>
          <div className="relative mt-6 max-w-2xl">
            <Search className="absolute top-3 left-3 h-4 w-4 text-slate-400" aria-hidden="true" />
            <Input
              type="search"
              aria-label="Search doctors"
              placeholder="Search by doctor name, specialization or clinic"
              className="h-10 bg-white pl-9 dark:bg-slate-950"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-8 sm:px-6 lg:grid-cols-4 lg:px-8">
        <aside className="lg:col-span-1">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:sticky lg:top-20 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Filters</h2>
              {activeFilters && (
                <button
                  type="button"
                  onClick={() => router.replace(pathname, { scroll: false })}
                  className="flex items-center gap-1 text-xs font-medium text-teal-700 hover:underline dark:text-teal-400"
                >
                  <RotateCcw className="h-3 w-3" /> Reset
                </button>
              )}
            </div>
            <Field label="Department" htmlFor="f-dept">
              <Select id="f-dept" value={filters.department} onChange={(e) => update({ department: e.target.value })}>
                <option value="">All departments</option>
                {departments.data?.map((d) => (
                  <option key={d._id} value={d.name}>
                    {d.name} ({d.doctorCount ?? 0})
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="City or area" htmlFor="f-city">
              <Input
                id="f-city"
                className="h-9"
                placeholder="e.g. Dhaka, Gulshan"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </Field>
            <Field label="Consultation fee" htmlFor="f-fee">
              <Select
                id="f-fee"
                value={FEE_PRESETS.some((p) => `${p.min}|${p.max}` === feeKey) ? feeKey : "custom"}
                onChange={(e) => {
                  const [min, max] = e.target.value.split("|")
                  update({ minFee: min, maxFee: max })
                }}
              >
                {FEE_PRESETS.map((p) => (
                  <option key={p.label} value={`${p.min}|${p.max}`}>
                    {p.label}
                  </option>
                ))}
                {!FEE_PRESETS.some((p) => `${p.min}|${p.max}` === feeKey) && <option value="custom">Custom range</option>}
              </Select>
            </Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Min ৳" htmlFor="f-min">
                <Input
                  id="f-min"
                  type="number"
                  min={0}
                  step={100}
                  className="h-9"
                  value={filters.minFee}
                  onChange={(e) => update({ minFee: e.target.value })}
                />
              </Field>
              <Field label="Max ৳" htmlFor="f-max">
                <Input
                  id="f-max"
                  type="number"
                  min={0}
                  step={100}
                  className="h-9"
                  value={filters.maxFee}
                  onChange={(e) => update({ maxFee: e.target.value })}
                />
              </Field>
            </div>
            <Field label="Mode" htmlFor="f-mode">
              <Select id="f-mode" value={filters.mode} onChange={(e) => update({ mode: e.target.value })}>
                <option value="">In-person or online</option>
                <option value="In-Person">In-person visit</option>
                <option value="Online">Online video</option>
              </Select>
            </Field>
          </div>
        </aside>

        <section className="lg:col-span-3" aria-live="polite">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {meta ? (
                <>
                  <span className="font-semibold text-slate-900 dark:text-white">{meta.total}</span> specialist
                  {meta.total === 1 ? "" : "s"} found
                </>
              ) : (
                "Searching..."
              )}
            </p>
            <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
              Sort by
              <Select className="w-44" value={filters.sort} onChange={(e) => update({ sort: e.target.value })}>
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </Select>
            </label>
          </div>

          {doctors.error && <ErrorNotice message={doctors.error} onRetry={doctors.refetch} />}

          {doctors.loading && !doctors.data ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-[260px]" />
              ))}
            </div>
          ) : doctors.data?.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="No specialists match your filters"
              message="Try another department, widen the fee range or clear the city filter."
              action={
                <Button variant="outline" size="lg" onClick={() => router.replace(pathname)}>
                  Clear filters
                </Button>
              }
            />
          ) : (
            <div
              className={`grid grid-cols-1 gap-5 transition-opacity sm:grid-cols-2 xl:grid-cols-3 ${
                doctors.loading ? "opacity-60" : ""
              }`}
            >
              {doctors.data?.map((d) => (
                <DoctorCard key={d._id} doctor={d} saved={ids.has(d._id)} onToggleSave={toggle} />
              ))}
            </div>
          )}

          {meta && meta.totalPages > 1 && (
            <nav className="mt-8 flex items-center justify-center gap-1" aria-label="Pagination">
              <Button
                variant="outline"
                size="icon-lg"
                aria-label="Previous page"
                disabled={meta.page <= 1}
                onClick={() => update({ page: meta.page - 1 })}
              >
                <ChevronLeft />
              </Button>
              {Array.from({ length: meta.totalPages }, (_, i) => i + 1).map((p) => (
                <Button
                  key={p}
                  variant={p === meta.page ? "default" : "outline"}
                  size="icon-lg"
                  aria-current={p === meta.page ? "page" : undefined}
                  onClick={() => update({ page: p })}
                >
                  {p}
                </Button>
              ))}
              <Button
                variant="outline"
                size="icon-lg"
                aria-label="Next page"
                disabled={meta.page >= meta.totalPages}
                onClick={() => update({ page: meta.page + 1 })}
              >
                <ChevronRight />
              </Button>
            </nav>
          )}
        </section>
      </div>
    </div>
  )
}
