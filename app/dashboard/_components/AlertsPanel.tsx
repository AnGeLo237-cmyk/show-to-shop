import Link from "next/link"
import type { DashboardAlert } from "@/lib/dashboard/get-dashboard-data"

export function AlertsPanel({ alerts }: { alerts: DashboardAlert[] }) {
  if (alerts.length === 0) return null

  const styles = {
    warning: "border-orange-200 dark:border-orange-800 bg-orange-50 dark:bg-orange-950/40 text-orange-800 dark:text-orange-200",
    info: "border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 text-blue-800 dark:text-blue-200",
    success: "border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/40 text-green-800 dark:text-green-200",
  }

  const icons = {
    warning: "⚠️",
    info: "ℹ️",
    success: "✅",
  }

  return (
    <div className="space-y-2">
      {alerts.map((alert, i) => (
        <div
          key={i}
          role={alert.type === "warning" ? "alert" : "status"}
          className={`rounded-lg border p-3 text-sm flex items-start gap-2 ${styles[alert.type]}`}
        >
          <span aria-hidden="true">{icons[alert.type]}</span>
          <span className="flex-1">{alert.message}</span>
          {alert.href && (
            <Link
              href={alert.href}
              className="text-xs font-medium hover:underline flex-shrink-0"
            >
              →
            </Link>
          )}
        </div>
      ))}
    </div>
  )
}