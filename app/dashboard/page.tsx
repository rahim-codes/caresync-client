import { getServerSession, ROLE_HOME } from "@/lib/session"
import { redirect } from "next/navigation"

export default async function DashboardIndex() {
  const session = await getServerSession()
  redirect(session ? ROLE_HOME[session.user.role] : "/login")
}
