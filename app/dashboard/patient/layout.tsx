import { getServerSession, ROLE_HOME } from "@/lib/session"
import type { Metadata } from "next"
import { redirect } from "next/navigation"

export const metadata: Metadata = { title: "Patient Dashboard" }

export default async function PatientLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession()
  if (!session) redirect("/login?redirect=/dashboard/patient")
  if (session.user.role !== "patient") redirect(ROLE_HOME[session.user.role])
  return <>{children}</>
}
