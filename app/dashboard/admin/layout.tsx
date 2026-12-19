import { getServerSession, ROLE_HOME } from "@/lib/session"
import type { Metadata } from "next"
import { redirect } from "next/navigation"

export const metadata: Metadata = { title: "Admin Dashboard" }

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession()
  if (!session) redirect("/login?redirect=/dashboard/admin")
  if (session.user.role !== "admin") redirect(ROLE_HOME[session.user.role])
  return <>{children}</>
}
