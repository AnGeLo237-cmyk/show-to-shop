import Link from "next/link"

export function KpiCard({
  label,
  value,
  href,
  accent = "default",
}: {
  label: string
  value: number
  href?: string
  accent?: "default" | "green" | "orange" | "primary"
}) {
  const accentClass = {
    default: "text-on-surface",
    green: "text-green-600 dark:text-green-400",
    orange: "text-orange-600 dark:text-orange-400",
    primary: "text-primary",
  }[accent]

  const content = (
    <div className="bg-surface border border-border rounded-lg p-4 hover:border-primary transition-colors">
      <p className="text-[11px] uppercase tracking-wider text-on-surface-muted">
        {label}
      </p>
      <p className={`text-3xl font-bold mt-2 tabular-nums ${accentClass}`}>
        {value}
      </p>
    </div>
  )

  return href ? <Link href={href}>{content}</Link> : content
}