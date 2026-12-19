import DepartmentsSection from "@/components/Home/DepartmentsSection"
import HowItWorks from "@/components/Home/HowItWorks"
import PageHero from "@/components/shared/PageHero"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Clinics & Departments",
  description: "Browse CareSync specialties and find verified doctors in each department.",
}

export default function DepartmentsPage() {
  return (
    <main>
      <PageHero
        eyebrow="Clinics & departments"
        title="Specialist care, organised by department"
        description="Every doctor listed under a department has had their BMDC registration checked by our clinical team before taking bookings."
      />
      <DepartmentsSection />
      <HowItWorks />
    </main>
  )
}
