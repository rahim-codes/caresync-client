import { getServerSession, ROLE_HOME } from "@/lib/session"
import type { Metadata } from "next"
import { redirect } from "next/navigation"

export const metadata: Metadata = { title: "Specialist Dashboard | CareSync" }

export default async function OperatorLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession()
  if (!session) redirect("/login?redirect=/dashboard/operator")
  if (session.user.role !== "operator") redirect(ROLE_HOME[session.user.role])
  return <>{children}</>
}
