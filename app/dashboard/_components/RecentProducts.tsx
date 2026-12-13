import Link from "next/link"
import { getTranslations } from "next-intl/server"
import type { Product } from "@/lib/types/shop"

export async function RecentProducts({ products }: { products: Product[] }) {
  const t = await getTranslations("dashboard.home.recentProducts")

  return (
    <div className="bg-surface border border-border rounded-lg p-5">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-on-surface">
          {t("title")}
        </h2>
        {products.length > 0 && (
          <Link
            href="/dashboard/produits"
            className="text-xs text-primary hover:underline"
          >
            {t("viewAll")} →
          </Link>
        )}
      </div>

      {products.length === 0 ? (
        <p className="text-xs text-on-surface-muted">{t("empty")}</p>
      ) : (
        <ul className="space-y-2">
          {products.map((p) => (
            <li key={p.id} className="flex items-center gap-3 border-b border-border pb-2 last:border-0 last:pb-0">
              <div className="w-10 h-10 rounded bg-surface-muted flex items-center justify-center text-xs text-on-surface-muted flex-shrink-0">
                {p.name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-on-surface truncate">
                  {p.name}
                </p>
                <p className="text-xs text-on-surface-muted">
                  {p.status === "published"
                    ? t("statusPublished")
                    : p.status === "draft"
                    ? t("statusDraft")
                    : t("statusArchived")}
                </p>
              </div>
              <Link
                href={`/dashboard/produits/${p.id}/editer`}
                className="text-xs text-primary hover:underline flex-shrink-0"
              >
                {t("edit")} →
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}