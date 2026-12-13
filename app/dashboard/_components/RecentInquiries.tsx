import Link from "next/link"
import { getTranslations } from "next-intl/server"
import type { InquiryWithProduct } from "@/lib/types/shop"

export async function RecentInquiries({
  inquiries,
}: {
  inquiries: InquiryWithProduct[]
}) {
  const t = await getTranslations("dashboard.home.recentInquiries")

  return (
    <div className="bg-surface border border-border rounded-lg p-5">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-on-surface">
          {t("title")}
        </h2>
        {inquiries.length > 0 && (
          <Link
            href="/dashboard/demandes"
            className="text-xs text-primary hover:underline"
          >
            {t("viewAll")} →
          </Link>
        )}
      </div>

      {inquiries.length === 0 ? (
        <p className="text-xs text-on-surface-muted">{t("empty")}</p>
      ) : (
        <ul className="space-y-3">
          {inquiries.map((i) => (
            <li key={i.id} className="border-b border-border pb-3 last:border-0 last:pb-0">
              <div className="flex items-center gap-2">
                {!i.is_read && (
                  <span className="w-2 h-2 rounded-full bg-primary flex-shrink-0" aria-hidden="true" />
                )}
                <p className="text-sm font-medium text-on-surface truncate">
                  {i.sender_name || t("anonymous")}
                </p>
                <span className="text-xs text-on-surface-muted ml-auto flex-shrink-0">
                  {new Date(i.created_at).toLocaleDateString("fr-FR")}
                </span>
              </div>
              {i.product_name && (
                <p className="text-[11px] text-on-surface-muted mt-0.5">
                  {t("aboutProduct", { product: i.product_name })}
                </p>
              )}
              <p className="text-xs text-on-surface-muted mt-1 line-clamp-2">
                {i.message}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}