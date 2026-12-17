import type { Metadata } from "next"
import { ThemeProvider } from "next-themes"
import { ToastContainer } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"

import Footer from "@/components/shared/Footer/Footer"
import Navbar from "@/components/shared/Navber/Navber"
import "./globals.css"

export const metadata: Metadata = {
  title: "CareSync - Next-Gen Telehealth & Specialist Care",
  description:
    "Role-based healthcare booking and telehealth management platform.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning={true}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <Navbar />
          <main>{children}</main>
          <Footer />
          <ToastContainer position="top-right" autoClose={3000} />
        </ThemeProvider>
      </body>
    </html>
  )
}
