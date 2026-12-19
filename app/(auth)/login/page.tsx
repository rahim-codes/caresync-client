"use client"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { authClient } from "@/lib/auth-client"
import { Activity, Lock, Mail } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import React, { useState } from "react"
import { toast } from "react-toastify"
import {
  validatePassword,
  type UserRole,
} from "../../../features/auth/types/auth.types"

const ROLE_DASHBOARD: Record<UserRole, string> = {
  admin: "/dashboard/admin",
  operator: "/dashboard/operator",
  patient: "/dashboard/patient",
}

/** Same-origin path from ?redirect=, ignoring anything that could leave the site. */
function safeRedirect(): string | null {
  const r = new URLSearchParams(window.location.search).get("redirect")
  return r && r.startsWith("/") && !r.startsWith("//") && !r.startsWith("/\\") ? r : null
}

export default function LoginForm() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const email = String(fd.get("email") || "").trim()
    const password = String(fd.get("password") || "")

    const passErr = validatePassword(password)
    if (passErr) {
      toast.error(passErr)
      return
    }

    setLoading(true)
    try {
      const { data, error } = await authClient.signIn.email({
        email,
        password,
        callbackURL: "/",
      })

      if (!data) {
        toast.error(error?.message || "Invalid email or password.")
        return
      }

      toast.success("Logged in successfully!")

      const role: UserRole =
        (data.user as { role?: UserRole } | undefined)?.role || "patient"

      router.push(safeRedirect() ?? ROLE_DASHBOARD[role])
      router.refresh()
    } catch {
      toast.error("Unable to connect to server.")
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleSignIn = async () => {
    setLoading(true)
    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}${safeRedirect() ?? "/dashboard"}`,
      })

      if (error) {
        toast.error(error.message || "Google sign-in failed.")
        setLoading(false)
      }
    } catch {
      toast.error("Unable to start Google sign-in.")
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-slate-50/70 px-4 py-10 dark:bg-slate-950">
      <Card className="w-full max-w-md border-slate-200/90 shadow-lg dark:border-slate-800">
        <CardHeader className="space-y-1.5 pb-4 text-center">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white shadow-sm">
            <Activity className="h-5 w-5" />
          </div>
          <CardTitle className="text-xl font-bold tracking-tight">
            Welcome Back to CareSync
          </CardTitle>
          <CardDescription className="text-xs">
            Sign in to access your appointments, schedules, or dashboard
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="space-y-1">
              <Label htmlFor="email" className="text-xs font-medium">
                Email Address
              </Label>
              <div className="relative">
                <Mail className="absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  name="email"
                  type="email"
                  required
                  placeholder="name@example.com"
                  className="h-9 pl-9 text-sm"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="password" className="text-xs font-medium">
                Password
              </Label>
              <div className="relative">
                <Lock className="absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  name="password"
                  type="password"
                  required
                  placeholder="Enter your password"
                  className="h-9 pl-9 text-sm"
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="mt-2 h-9 w-full bg-teal-600 font-semibold text-white hover:bg-teal-700"
            >
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-slate-200 dark:border-slate-800" />
            </div>
            <div className="relative flex justify-center text-[11px] uppercase">
              <span className="bg-card px-2 text-muted-foreground">
                Or continue with
              </span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            disabled={loading}
            onClick={handleGoogleSignIn}
            className="h-9 w-full text-sm font-semibold"
          >
            <svg
              className="mr-2 h-4 w-4"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.68z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.28c-.24-.72-.38-1.49-.38-2.28s.14-1.56.38-2.28V6.58H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.42l3.99-3.14z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.58l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
              />
            </svg>
            Continue with Google
          </Button>
        </CardContent>

        <CardFooter className="justify-center border-t pt-4">
          <p className="text-xs text-muted-foreground">
            New to CareSync?{" "}
            <Link
              href="/register"
              className="font-semibold text-teal-600 hover:underline dark:text-teal-400"
            >
              Register an account
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  )
}
