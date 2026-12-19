import { Skeleton } from "@/components/dashboard/widgets"
import type { Metadata } from "next"
import { Suspense } from "react"
import DoctorsCatalog from "./DoctorsCatalog"

export const metadata: Metadata = {
  title: "Find Specialists",
  description: "Search verified specialists by department, city, fee and consultation mode.",
}

export default function DoctorsPage() {
  return (
    <Suspense fallback={<Skeleton className="mx-auto my-10 h-[600px] max-w-7xl" />}>
      <DoctorsCatalog />
    </Suspense>
  )
}
