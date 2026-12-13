import Link from "next/link"
import { getTranslations } from "next-intl/server"

export async function QuickActions() {
  const t = await getTranslations("dashboard.home.quickActions")

  const actions = [
    { href: "/dashboard/produits/nouveau", label: t("addProduct") },
    { href: "/dashboard/categories", label: t("addCategory") },
    { href: "/dashboard/demandes", label: t("viewInquiries") },
    { href: "/dashboard/statistiques", label: t("viewStats") },
  ]

  return (
    <div className="bg-surface border border-border rounded-lg p-5">
      <h2 className="text-sm font-semibold text-on-surface mb-3">
        {t("title")}
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {actions.map((a) => (
          <Link
            key={a.href}
            href={a.href}
            className="flex items-center justify-center text-center px-3 py-3 rounded-lg
                       border border-border text-xs font-medium text-on-surface
                       hover:border-primary hover:bg-surface-muted transition-colors"
          >
            {a.label}
          </Link>
        ))}
      </div>
    </div>
  )
}