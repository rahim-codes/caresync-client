import { Skeleton } from "@/components/dashboard/widgets"
import { Suspense } from "react"
import PaymentCancelled from "./PaymentCancelled"

export const metadata = { title: "Payment cancelled" }

export default function Page() {
  return (
    <Suspense fallback={<Skeleton className="mx-auto my-16 h-80 max-w-lg" />}>
      <PaymentCancelled />
    </Suspense>
  )
}
