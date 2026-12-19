import { Skeleton } from "@/components/dashboard/widgets"
import { Suspense } from "react"
import PaymentSuccess from "./PaymentSuccess"

export const metadata = { title: "Payment successful" }

export default function Page() {
  return (
    <Suspense fallback={<Skeleton className="mx-auto my-16 h-96 max-w-lg" />}>
      <PaymentSuccess />
    </Suspense>
  )
}
