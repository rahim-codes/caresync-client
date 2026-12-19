import { buttonVariants } from "@/components/ui/button"
import { SearchX } from "lucide-react"
import Link from "next/link"

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <SearchX className="h-14 w-14 text-teal-600" />
      <p className="mt-4 text-sm font-semibold text-teal-700 dark:text-teal-400">404</p>
      <h1 className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">We couldn&apos;t find that page</h1>
      <p className="mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">The link may be outdated, or the doctor profile is no longer listed.</p>
      <div className="mt-6 flex gap-3">
        <Link href="/" className={buttonVariants({ size: "lg" })}>Go home</Link>
        <Link href="/doctors" className={buttonVariants({ size: "lg", variant: "outline" })}>Find a doctor</Link>
      </div>
    </main>
  )
}
