import { Skeleton } from "@/components/dashboard/widgets"
import { Suspense } from "react"
import PaymentFailed from "./PaymentFailed"

export const metadata = { title: "Payment failed" }

export default function Page() {
  return (
    <Suspense fallback={<Skeleton className="mx-auto my-16 h-80 max-w-lg" />}>
      <PaymentFailed />
    </Suspense>
  )
}
