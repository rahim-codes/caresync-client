"use client"

import { formatMonth } from "@/lib/format"
import { useTheme } from "next-themes"
import { useState } from "react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

interface Props<T> {
  data: T[]
  dataKey: keyof T & string
  label: string
  format?: (value: number) => string
}

/** Single-series monthly bar chart with hover tooltip and a table view. */
export default function MonthlyBarChart<T extends { month: string }>({
  data, dataKey, label, format = (v) => v.toLocaleString("en-IN"),
}: Props<T>) {
  const { resolvedTheme } = useTheme()
  const [showTable, setShowTable] = useState(false)
  const dark = resolvedTheme === "dark"
  const bar = dark ? "#2dd4bf" : "#0d9488"
  const axis = dark ? "#94a3b8" : "#64748b"
  const grid = dark ? "#1e293b" : "#e2e8f0"

  const rows = data.map((d) => ({ ...d, label: formatMonth(d.month) }))

  return (
    <div>
      {showTable ? (
        <div className="max-h-56 overflow-auto rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
              <tr>
                <th className="px-3 py-2 font-medium">Month</th>
                <th className="px-3 py-2 text-right font-medium">{label}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.month} className="border-t border-slate-100 dark:border-slate-800">
                  <td className="px-3 py-1.5 text-slate-700 dark:text-slate-300">{r.label}</td>
                  <td className="px-3 py-1.5 text-right text-slate-900 tabular-nums dark:text-white">
                    {format(Number(r[dataKey]))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rows} margin={{ top: 8, right: 4, left: -8, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke={grid} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: axis, fontSize: 11 }} />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={56}
                allowDecimals={false}
                tick={{ fill: axis, fontSize: 11 }}
                tickFormatter={(v: number) => format(v)}
              />
              <Tooltip
                cursor={{ fill: dark ? "rgba(148,163,184,0.12)" : "rgba(100,116,139,0.08)" }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null
                  const row = payload[0].payload as (typeof rows)[number]
                  return (
                    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-md dark:border-slate-700 dark:bg-slate-900">
                      <p className="font-medium text-slate-500 dark:text-slate-400">{row.label}</p>
                      <p className="mt-0.5 font-semibold text-slate-900 dark:text-white">
                        {label}: {format(Number(row[dataKey]))}
                      </p>
                    </div>
                  )
                }}
              />
              <Bar dataKey={dataKey as string} fill={bar} radius={[4, 4, 0, 0]} maxBarSize={32} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
      <button
        type="button"
        onClick={() => setShowTable((s) => !s)}
        className="mt-2 text-[11px] font-medium text-teal-700 hover:underline dark:text-teal-400"
      >
        {showTable ? "Show chart" : "View as table"}
      </button>
    </div>
  )
}
