import { cn } from "@/lib/utils"

/** CareSync brand mark: a heart carrying a live pulse. Matches app/icon.svg. */
export default function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={cn("h-10 w-10 shrink-0 rounded-[25%]", className)}>
      <defs>
        <linearGradient id="cs-logo-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2dd4bf" />
          <stop offset="1" stopColor="#0f766e" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#cs-logo-bg)" />
      <path
        d="M32 51C20.5 43.2 11 35.4 11 25.6 11 19.2 15.8 14.5 21.9 14.5c4.3 0 7.9 2.3 10.1 5.9 2.2-3.6 5.8-5.9 10.1-5.9 6.1 0 10.9 4.7 10.9 11.1C53 35.4 43.5 43.2 32 51z"
        fill="#fff"
      />
      <path d="M15 31h9l3.5-7 5 14 3.5-7h13" fill="none" stroke="#0f766e" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="51" cy="13" r="5.5" fill="#a7f3d0" stroke="#0f766e" strokeWidth="2.5" />
    </svg>
  )
}
