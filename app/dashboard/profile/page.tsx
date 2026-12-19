"use client"

import { PageHeader, Panel, Skeleton } from "@/components/dashboard/widgets"
import { Button } from "@/components/ui/button"
import { Field, Textarea } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { authClient } from "@/lib/auth-client"
import { clearApiToken } from "@/lib/api"
import { initials } from "@/lib/format"
import { uploadImage } from "@/lib/upload"
import { Camera, Loader2, Mail, ShieldCheck } from "lucide-react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "react-toastify"

type SessionUser = { name: string; email: string; image?: string | null; phone?: string | null; bio?: string | null; role?: string }

const ROLE_LABEL: Record<string, string> = { patient: "Patient", operator: "Doctor / Operator", admin: "Administrator" }

export default function ProfileSettingsPage() {
  const { data: session, isPending } = authClient.useSession()
  if (isPending || !session) {
    return (
      <div>
        <PageHeader title="My Profile" />
        <Skeleton className="h-96" />
      </div>
    )
  }
  return <ProfileForm key={session.user.id} user={session.user as SessionUser} />
}

function ProfileForm({ user }: { user: SessionUser }) {
  const router = useRouter()
  const [name, setName] = useState(user.name)
  const [phone, setPhone] = useState(user.phone ?? "")
  const [bio, setBio] = useState(user.bio ?? "")
  const [image, setImage] = useState(user.image ?? "")
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)

  const onFile = async (file?: File) => {
    if (!file) return
    setUploading(true)
    try {
      setImage(await uploadImage(file))
      toast.success("Photo uploaded. Save to apply it.")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed")
    } finally {
      setUploading(false)
    }
  }

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    if (name.trim().length < 2) return toast.error("Name must be at least 2 characters")
    if (phone && !/^\+?[0-9\s-]{8,16}$/.test(phone)) return toast.error("Enter a valid phone number")
    setSaving(true)
    const { error } = await authClient.updateUser({
      name: name.trim(),
      image: image || undefined,
      phone: phone.trim(),
      bio: bio.trim().slice(0, 500),
    } as Parameters<typeof authClient.updateUser>[0])
    setSaving(false)
    if (error) return toast.error(error.message || "Could not update profile")
    clearApiToken()
    toast.success("Profile updated")
    router.refresh()
  }

  return (
    <div>
      <PageHeader title="My Profile" description="Your personal information across CareSync." />
      <form onSubmit={save} className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Panel title="Photo" className="lg:col-span-1">
          <div className="flex flex-col items-center text-center">
            <div className="relative">
              {image ? (
                <Image src={image} alt={name} width={128} height={128} className="h-32 w-32 rounded-full object-cover ring-4 ring-teal-50 dark:ring-teal-950" />
              ) : (
                <span className="flex h-32 w-32 items-center justify-center rounded-full bg-teal-600 text-3xl font-bold text-white">{initials(name)}</span>
              )}
              <label className="absolute right-1 bottom-1 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white text-slate-700 shadow ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700">
                {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
                <span className="sr-only">Upload new photo</span>
                <input type="file" accept="image/*" className="sr-only" disabled={uploading} onChange={(e) => onFile(e.target.files?.[0])} />
              </label>
            </div>
            <p className="mt-4 font-semibold text-slate-900 dark:text-white">{user.name}</p>
            <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-700 dark:bg-teal-950 dark:text-teal-300">
              <ShieldCheck className="h-3.5 w-3.5" /> {ROLE_LABEL[user.role ?? "patient"]}
            </p>
            <p className="mt-3 text-xs text-slate-500">JPG, PNG or WebP up to 5 MB. Hosted on ImgBB.</p>
          </div>
        </Panel>

        <Panel title="Personal information" className="lg:col-span-2">
          <div className="space-y-4">
            <Field label="Full name" htmlFor="p-name">
              <Input id="p-name" required minLength={2} maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
            </Field>
            <Field label="Email" htmlFor="p-email" hint="Email is your sign-in ID and cannot be changed here.">
              <div className="relative">
                <Mail className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                <Input id="p-email" className="pl-9" value={user.email} disabled readOnly />
              </div>
            </Field>
            <Field label="Phone" htmlFor="p-phone">
              <Input id="p-phone" type="tel" placeholder="+880 1712 345678" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </Field>
            <Field label="Bio" htmlFor="p-bio" hint={`${bio.length}/500. Allergies, chronic conditions or anything your doctor should know.`}>
              <Textarea id="p-bio" maxLength={500} value={bio} onChange={(e) => setBio(e.target.value)} />
            </Field>
            <div className="flex justify-end">
              <Button type="submit" size="lg" disabled={saving || uploading}>
                {saving && <Loader2 className="animate-spin" />} Save changes
              </Button>
            </div>
          </div>
        </Panel>
      </form>
    </div>
  )
}
