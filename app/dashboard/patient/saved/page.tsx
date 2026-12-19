"use client"

import { EmptyState, ErrorNotice, PageHeader, Skeleton } from "@/components/dashboard/widgets"
import DoctorCard from "@/components/doctors/DoctorCard"
import { buttonVariants } from "@/components/ui/button"
import type { Doctor } from "@/features/types"
import { useApi } from "@/hooks/useApi"
import { api, errorMessage } from "@/lib/api"
import { Heart } from "lucide-react"
import Link from "next/link"
import { toast } from "react-toastify"

export default function SavedSpecialistsPage() {
  const { data, loading, error, refetch } = useApi<Doctor[]>("/favorites")

  const remove = async (id: string) => {
    try {
      const res = await api(`/favorites/${id}`, { method: "POST" })
      toast.success(res.message)
      void refetch()
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  return (
    <div>
      <PageHeader title="Saved Specialists" description="Your bookmarked doctors for quick booking." />
      {error && <ErrorNotice message={error} onRetry={refetch} />}
      {loading && !data ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-[260px]" />)}
        </div>
      ) : !data?.length ? (
        <EmptyState
          icon={Heart}
          title="No saved specialists"
          message="Tap the heart on any doctor card to keep them here."
          action={
            <Link href="/doctors" className={buttonVariants({ size: "lg" })}>
              Browse specialists
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {data.map((d) => (
            <DoctorCard key={d._id} doctor={d} saved onToggleSave={remove} />
          ))}
        </div>
      )}
    </div>
  )
}
