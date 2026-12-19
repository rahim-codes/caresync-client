import type { Metadata } from "next"
import { Plus_Jakarta_Sans } from "next/font/google"
import { ThemeProvider } from "next-themes"
import { ToastContainer } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"

import Footer from "@/components/shared/Footer/Footer"
import Navbar from "@/components/shared/Navber/Navber"
import "./globals.css"

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
})

export const metadata: Metadata = {
  title: {
    default: "CareSync - Next-Gen Telehealth & Specialist Care",
    template: "%s | CareSync",
  },
  description:
    "Find BMDC-verified specialists, book guaranteed consultation slots, pay securely and get AI-guided health triage.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={jakarta.variable}>
      <body suppressHydrationWarning={true} className="antialiased">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <Navbar />
          <main className="min-h-[calc(100vh-4rem)]">{children}</main>
          <Footer />
          <ToastContainer position="top-right" autoClose={3500} newestOnTop theme="colored" />
        </ThemeProvider>
      </body>
    </html>
  )
}
