"use client"

import { api, errorMessage } from "@/lib/api"
import { authClient } from "@/lib/auth-client"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useState } from "react"
import { toast } from "react-toastify"

/** Saved specialists for the signed-in patient. */
export function useFavorites() {
  const router = useRouter()
  const { data: session } = authClient.useSession()
  const role = (session?.user as { role?: string } | undefined)?.role
  const isPatient = Boolean(session?.user) && (role ?? "patient") === "patient"
  const [ids, setIds] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (!isPatient) return
    api<string[]>("/favorites/ids")
      .then((res) => setIds(new Set(res.data)))
      .catch(() => undefined)
  }, [isPatient])

  const toggle = useCallback(
    async (doctorId: string) => {
      if (!session?.user) {
        toast.info("Sign in as a patient to save specialists.")
        router.push(`/login?redirect=${encodeURIComponent(window.location.pathname)}`)
        return
      }
      if (!isPatient) {
        toast.info("Only patient accounts can save specialists.")
        return
      }
      try {
        const res = await api<{ saved: boolean }>(`/favorites/${doctorId}`, { method: "POST" })
        setIds((prev) => {
          const next = new Set(prev)
          if (res.data.saved) next.add(doctorId)
          else next.delete(doctorId)
          return next
        })
        toast.success(res.message)
      } catch (err) {
        toast.error(errorMessage(err))
      }
    },
    [session?.user, isPatient, router]
  )

  return { ids, toggle, isPatient }
}
