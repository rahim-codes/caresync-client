"use client"

import { ErrorNotice, PageHeader, Panel, Skeleton } from "@/components/dashboard/widgets"
import { Button } from "@/components/ui/button"
import { Field, Select, Textarea } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { StatusBadge } from "@/components/ui/status-badge"
import type { ConsultationMode, Department, Doctor } from "@/features/types"
import { useApi } from "@/hooks/useApi"
import { api, errorMessage } from "@/lib/api"
import { authClient } from "@/lib/auth-client"
import { BadgeCheck, FileText, Loader2, Save, Upload } from "lucide-react"
import Image from "next/image"
import { useEffect, useState } from "react"
import { toast } from "react-toastify"

const IMGBB_KEY = process.env.NEXT_PUBLIC_IMGBB_API_KEY
const MODES: ConsultationMode[] = ["In-Person", "Online"]

interface FormState {
  department: string
  specialization: string
  qualifications: string
  registrationNo: string
  experienceYears: string
  fee: string
  clinic: string
  city: string
  address: string
  languages: string
  consultationModes: ConsultationMode[]
  licenseDocUrl: string
  bio: string
}

const EMPTY: FormState = {
  department: "",
  specialization: "",
  qualifications: "",
  registrationNo: "",
  experienceYears: "",
  fee: "",
  clinic: "",
  city: "",
  address: "",
  languages: "Bangla, English",
  consultationModes: ["In-Person", "Online"],
  licenseDocUrl: "",
  bio: "",
}

function fromDoctor(d: Doctor): FormState {
  return {
    department: d.department,
    specialization: d.specialization,
    qualifications: d.qualifications,
    registrationNo: d.registrationNo,
    experienceYears: String(d.experienceYears),
    fee: String(d.fee),
    clinic: d.clinic,
    city: d.city,
    address: d.address || "",
    languages: (d.languages || []).join(", "),
    consultationModes: d.consultationModes || [],
    licenseDocUrl: d.licenseDocUrl || "",
    bio: d.bio || "",
  }
}

export default function OperatorProfilePage() {
  const { data: session } = authClient.useSession()
  const profile = useApi<Doctor | null>("/doctors/me")
  const depts = useApi<Department[]>("/departments", { auth: false })

  const [form, setForm] = useState<FormState>(EMPTY)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    if (profile.data) setForm(fromDoctor(profile.data))
  }, [profile.data])

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }))

  const toggleMode = (mode: ConsultationMode) =>
    set(
      "consultationModes",
      form.consultationModes.includes(mode)
        ? form.consultationModes.filter((m) => m !== mode)
        : [...form.consultationModes, mode]
    )

  const uploadLicense = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return
    if (!IMGBB_KEY) {
      toast.error("Image upload is not configured. Paste a document URL instead.")
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Please upload a scan under 5 MB.")
      return
    }
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append("image", file)
      const res = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_KEY}`, { method: "POST", body: fd })
      const json = await res.json()
      if (!json?.success) throw new Error("Upload failed")
      set("licenseDocUrl", json.data.display_url)
      toast.success("Licence document uploaded")
    } catch {
      toast.error("Could not upload the document. Try again.")
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.consultationModes.length) {
      toast.error("Choose at least one consultation mode.")
      return
    }
    setSaving(true)
    try {
      const res = await api<Doctor>("/doctors/me", {
        method: "PUT",
        body: {
          ...form,
          experienceYears: Number(form.experienceYears),
          fee: Number(form.fee),
          languages: form.languages.split(",").map((l) => l.trim()).filter(Boolean),
        },
      })
      toast.success(res.message || "Profile saved")
      void profile.refetch()
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const doctor = profile.data
  const user = session?.user

  return (
    <div>
      <PageHeader
        title="Professional Profile"
        description="These details appear on your public listing and are checked by the CareSync verification team."
      />

      {profile.error && <ErrorNotice message={profile.error} onRetry={profile.refetch} />}

      {profile.loading && !profile.data ? (
        <Skeleton className="h-[640px]" />
      ) : (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="space-y-6 xl:col-span-2">
            <Panel title="Clinical details">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Department" htmlFor="department">
                  <Select
                    id="department"
                    required
                    value={form.department}
                    onChange={(e) => set("department", e.target.value)}
                  >
                    <option value="" disabled>
                      Select department
                    </option>
                    {depts.data?.map((d) => (
                      <option key={d._id} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Specialization" htmlFor="specialization">
                  <Input
                    id="specialization"
                    required
                    className="h-9"
                    placeholder="Interventional Cardiologist"
                    value={form.specialization}
                    onChange={(e) => set("specialization", e.target.value)}
                  />
                </Field>
                <Field label="Qualifications" htmlFor="qualifications" className="sm:col-span-2">
                  <Input
                    id="qualifications"
                    required
                    className="h-9"
                    placeholder="MBBS (DMC), FCPS (Medicine), MD (Cardiology)"
                    value={form.qualifications}
                    onChange={(e) => set("qualifications", e.target.value)}
                  />
                </Field>
                <Field label="BMDC registration no." htmlFor="registrationNo" hint="Format: A-12345">
                  <Input
                    id="registrationNo"
                    required
                    className="h-9 uppercase"
                    placeholder="A-45218"
                    value={form.registrationNo}
                    onChange={(e) => set("registrationNo", e.target.value)}
                  />
                </Field>
                <Field label="Years of experience" htmlFor="experienceYears">
                  <Input
                    id="experienceYears"
                    type="number"
                    min={0}
                    max={60}
                    required
                    className="h-9"
                    value={form.experienceYears}
                    onChange={(e) => set("experienceYears", e.target.value)}
                  />
                </Field>
                <Field label="Default consultation fee (BDT)" htmlFor="fee" hint="Each slot can override this">
                  <Input
                    id="fee"
                    type="number"
                    min={100}
                    max={20000}
                    step={50}
                    required
                    className="h-9"
                    placeholder="1200"
                    value={form.fee}
                    onChange={(e) => set("fee", e.target.value)}
                  />
                </Field>
                <Field label="Languages" htmlFor="languages" hint="Comma separated">
                  <Input
                    id="languages"
                    className="h-9"
                    value={form.languages}
                    onChange={(e) => set("languages", e.target.value)}
                  />
                </Field>
                <div className="space-y-1.5 sm:col-span-2">
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Consultation modes</span>
                  <div className="flex flex-wrap gap-2">
                    {MODES.map((mode) => {
                      const on = form.consultationModes.includes(mode)
                      return (
                        <button
                          key={mode}
                          type="button"
                          aria-pressed={on}
                          onClick={() => toggleMode(mode)}
                          className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition ${
                            on
                              ? "border-teal-600 bg-teal-50 text-teal-800 dark:border-teal-500 dark:bg-teal-950/50 dark:text-teal-200"
                              : "border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                          }`}
                        >
                          {mode === "Online" ? "Online video" : "In-person visit"}
                        </button>
                      )
                    })}
                  </div>
                </div>
                <Field label="Professional bio" htmlFor="bio" className="sm:col-span-2">
                  <Textarea
                    id="bio"
                    maxLength={1200}
                    placeholder="Summarise your clinical focus, procedures you perform and the patients you usually treat."
                    value={form.bio}
                    onChange={(e) => set("bio", e.target.value)}
                  />
                </Field>
              </div>
            </Panel>

            <Panel title="Clinic affiliation">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Clinic / hospital" htmlFor="clinic">
                  <Input
                    id="clinic"
                    required
                    className="h-9"
                    placeholder="Dhanmondi Specialist Clinic"
                    value={form.clinic}
                    onChange={(e) => set("clinic", e.target.value)}
                  />
                </Field>
                <Field label="City" htmlFor="city">
                  <Input
                    id="city"
                    required
                    className="h-9"
                    placeholder="Dhaka"
                    value={form.city}
                    onChange={(e) => set("city", e.target.value)}
                  />
                </Field>
                <Field label="Chamber address" htmlFor="address" className="sm:col-span-2">
                  <Input
                    id="address"
                    className="h-9"
                    placeholder="House 12, Road 7, Dhanmondi, Dhaka 1205"
                    value={form.address}
                    onChange={(e) => set("address", e.target.value)}
                  />
                </Field>
              </div>
            </Panel>
          </div>

          <div className="space-y-6">
            <Panel title="Listing preview">
              <div className="flex items-center gap-3">
                {user?.image ? (
                  <Image
                    src={user.image}
                    alt={user.name}
                    width={56}
                    height={56}
                    className="h-14 w-14 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-teal-600 text-lg font-bold text-white">
                    {user?.name?.[0] ?? "D"}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="flex items-center gap-1 truncate text-sm font-semibold text-slate-900 dark:text-white">
                    {user?.name}
                    {doctor?.isVerified && (
                      <BadgeCheck className="h-4 w-4 shrink-0 text-teal-600" aria-label="Verified specialist" />
                    )}
                  </p>
                  <p className="truncate text-xs text-slate-500">{form.specialization || "Specialization"}</p>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
                <span className="text-slate-500">Verification</span>
                {doctor ? (
                  <StatusBadge status={doctor.verificationStatus} />
                ) : (
                  <span className="font-medium text-slate-500">Not submitted</span>
                )}
              </div>
              {doctor?.verificationNote && doctor.verificationStatus === "rejected" && (
                <p className="mt-3 rounded-lg bg-rose-50 p-2.5 text-xs text-rose-800 dark:bg-rose-950/40 dark:text-rose-300">
                  Reviewer note: {doctor.verificationNote}
                </p>
              )}
              <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
                Name and photo come from your account. Change them in Profile Settings.
              </p>
            </Panel>

            <Panel title="Medical licence" description="BMDC certificate or registration card scan">
              {form.licenseDocUrl ? (
                <a
                  href={form.licenseDocUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mb-3 flex items-center gap-2 rounded-lg border border-slate-200 p-2.5 text-xs font-medium text-teal-700 hover:bg-slate-50 dark:border-slate-700 dark:text-teal-400 dark:hover:bg-slate-800"
                >
                  <FileText className="h-4 w-4 shrink-0" />
                  <span className="truncate">View submitted document</span>
                </a>
              ) : null}
              <Field label="Document URL" htmlFor="licenseDocUrl">
                <Input
                  id="licenseDocUrl"
                  type="url"
                  className="h-9"
                  placeholder="https://i.ibb.co/..."
                  value={form.licenseDocUrl}
                  onChange={(e) => set("licenseDocUrl", e.target.value)}
                />
              </Field>
              <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 px-3 py-2.5 text-xs font-medium text-slate-600 hover:border-teal-600 hover:text-teal-700 dark:border-slate-700 dark:text-slate-300">
                {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                {uploading ? "Uploading..." : "Upload scan (JPG/PNG)"}
                <input type="file" accept="image/*" className="hidden" onChange={uploadLicense} disabled={uploading} />
              </label>
            </Panel>

            <Button type="submit" size="lg" disabled={saving || uploading} className="h-10 w-full">
              {saving ? <Loader2 className="animate-spin" /> : <Save />}
              {doctor ? "Save changes" : "Submit for verification"}
            </Button>
            {doctor?.verificationStatus === "approved" && (
              <p className="text-center text-[11px] text-slate-500">
                Changing registration, qualifications or licence sends the profile back for review.
              </p>
            )}
          </div>
        </form>
      )}
    </div>
  )
}
