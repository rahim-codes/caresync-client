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
import {
  Activity,
  HeartHandshake,
  Image as ImageIcon,
  Lock,
  Mail,
  Stethoscope,
  Upload,
  User,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import React, { useState } from "react"
import { toast } from "react-toastify"
import {
  validatePassword,
  type UserRole,
} from "../../../features/auth/types/auth.types"

const IMGBB_KEY = process.env.NEXT_PUBLIC_IMGBB_API_KEY

export default function RegisterForm() {
  const router = useRouter()
  const [role, setRole] = useState<Exclude<UserRole, "admin">>("patient")
  const [avatarUrl, setAvatarUrl] = useState("")
  const [loading, setLoading] = useState(false)

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !IMGBB_KEY) return

    setLoading(true)
    try {
      const fd = new FormData()
      fd.append("image", file)
      const res = await fetch(
        `https://api.imgbb.com/1/upload?key=${IMGBB_KEY}`,
        {
          method: "POST",
          body: fd,
        }
      )
      const data = await res.json()
      if (data?.success && data?.data?.display_url) {
        setAvatarUrl(data.data.display_url)
        toast.success("Profile image uploaded!")
      } else {
        toast.error("Image upload failed.")
      }
    } catch {
      toast.error("Image upload error.")
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const name = String(fd.get("name") || "").trim()
    const email = String(fd.get("email") || "").trim()

    const password = String(fd.get("password") || "")
    const image = String(fd.get("avatarUrl") || "").trim()

    const passErr = validatePassword(password)
    if (passErr) {
      toast.error(passErr)
      return
    }

    setLoading(true)
    try {
      const { data, error } = await authClient.signUp.email({
        name,
        email,
        password,
        image,
        callbackURL: "/",
        fetchOptions: { body: { role } },
      })

      if (!data) {
        toast.error(error?.message || "Registration failed.")
        return
      }

      toast.success("Account created successfully!")
      router.push(
        role === "operator" ? "/dashboard/operator" : "/dashboard/patient"
      )
      router.refresh()
    } catch {
      toast.error("Network error while registering.")
    } finally {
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
            Create CareSync Account
          </CardTitle>
          <CardDescription className="text-xs">
            Join as a Patient or Doctor / Operator to get started[cite: 3]
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form
            id="register-form"
            onSubmit={handleSubmit}
            className="space-y-3.5"
          >
            <div className="space-y-1">
              <Label htmlFor="name" className="text-xs font-medium">
                Full Name
              </Label>
              <div className="relative">
                <User className="absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="name"
                  name="name"
                  type="text"
                  required
                  placeholder="Dr. Rafiqul Islam"
                  className="h-9 pl-9 text-sm"
                />
              </div>
            </div>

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
              <Label className="text-xs font-medium">Account Role</Label>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant={role === "patient" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setRole("patient")}
                  className={
                    role === "patient"
                      ? "bg-teal-600 text-white hover:bg-teal-700"
                      : ""
                  }
                >
                  <HeartHandshake className="mr-1.5 h-3.5 w-3.5" />
                  Patient
                </Button>

                <Button
                  type="button"
                  variant={role === "operator" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setRole("operator")}
                  className={
                    role === "operator"
                      ? "bg-teal-600 text-white hover:bg-teal-700"
                      : ""
                  }
                >
                  <Stethoscope className="mr-1.5 h-3.5 w-3.5" />
                  Doctor / Operator
                </Button>
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="avatarUrl" className="text-xs font-medium">
                Profile Image URL
              </Label>
              <div className="flex gap-1.5">
                <div className="relative flex-1">
                  <ImageIcon className="absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="avatarUrl"
                    name="avatarUrl"
                    type="url"
                    value={avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    placeholder="https://i.ibb.co/..."
                    className="h-9 pl-9 text-sm"
                  />
                </div>
                <label className="inline-flex h-9 cursor-pointer items-center justify-center rounded-md border border-input bg-background px-2.5 text-sm font-medium whitespace-nowrap shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none">
                  <Upload className="mr-1 h-3.5 w-3.5" />
                  <span className="text-xs">Upload</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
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
                  placeholder="Min 6 chars, 1 uppercase & 1 lowercase"
                  className="h-9 pl-9 text-sm"
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="mt-2 h-9 w-full bg-teal-600 font-semibold text-white hover:bg-teal-700"
            >
              {loading ? "Creating account..." : "Create Account"}
            </Button>
          </form>
        </CardContent>

        <CardFooter className="justify-center border-t pt-4">
          <p className="text-xs text-muted-foreground">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-teal-600 hover:underline dark:text-teal-400"
            >
              Login here
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  )
}
