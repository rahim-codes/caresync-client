export default function SectionHeading({
  eyebrow, title, description, align = "center",
}: { eyebrow: string; title: string; description?: string; align?: "center" | "left" }) {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase dark:text-teal-400">{eyebrow}</p>
      <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">{title}</h2>
      {description && (
        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">{description}</p>
      )}
    </div>
  )
}
