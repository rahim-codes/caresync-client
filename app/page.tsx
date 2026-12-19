import DepartmentsSection from "@/components/Home/DepartmentsSection"
import FeaturedDoctors from "@/components/Home/FeaturedDoctors"
import HeroSection from "@/components/Home/HeroSection"
import HowItWorks from "@/components/Home/HowItWorks"
import TrustSection from "@/components/Home/TrustSection"

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <FeaturedDoctors />
      <DepartmentsSection />
      <HowItWorks />
      <TrustSection />
    </>
  )
}
