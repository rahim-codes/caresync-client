import "server-only"

import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import type { UserRole } from "@/features/auth/types/auth.types"

export const ROLE_HOME: Record<UserRole, string> = {
  admin: "/dashboard/admin",
  operator: "/dashboard/operator",
  patient: "/dashboard/patient",
}

export function normalizeRole(role?: string | null): UserRole {
  return role === "admin" || role === "operator" ? role : "patient"
}

export async function getServerSession() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) return null
  const user = session.user as typeof session.user & {
    role?: string
    status?: string
  }
  return { ...session, user: { ...user, role: normalizeRole(user.role) } }
}
