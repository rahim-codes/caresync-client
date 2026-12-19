import DashboardSidebar from "@/components/dashboard/Sidebar"
import { getServerSession } from "@/lib/session"
import { redirect } from "next/navigation"

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession()
  if (!session) redirect("/login?redirect=/dashboard")

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50/70 dark:bg-slate-950">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8 lg:py-8">
        <DashboardSidebar role={session.user.role} name={session.user.name} />
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  )
}
