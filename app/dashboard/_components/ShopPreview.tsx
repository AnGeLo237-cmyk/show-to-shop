import Link from "next/link"
import { getTranslations } from "next-intl/server"

export async function ShopPreview({
  shop,
}: {
  shop: {
    name: string
    slug: string
    logo_url: string | null
    description: string | null
    is_active: boolean
  }
}) {
  const t = await getTranslations("dashboard.home.shopPreview")

  return (
    <div className="bg-surface border border-border rounded-lg p-5">
      <div className="flex items-start justify-between gap-3 mb-3">
        <h2 className="text-sm font-semibold text-on-surface">
          {t("title")}
        </h2>
        <Link
          href={`/${shop.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-primary hover:underline"
        >
          {t("viewShop")} ↗
        </Link>
      </div>

      <div className="flex items-center gap-4">
        {shop.logo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={shop.logo_url}
            alt=""
            className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
          />
        ) : (
          <div
            className="w-16 h-16 rounded-lg flex items-center justify-center text-2xl font-bold text-white flex-shrink-0"
            style={{ backgroundColor: "var(--primary)" }}
          >
            {shop.name.charAt(0).toUpperCase()}
          </div>
        )}
        <div className="min-w-0">
          <p className="text-sm font-semibold text-on-surface truncate">
            {shop.name}
          </p>
          {shop.description ? (
            <p className="text-xs text-on-surface-muted line-clamp-2 mt-1">
              {shop.description}
            </p>
          ) : (
            <p className="text-xs text-on-surface-muted italic mt-1">
              {t("noDescription")}
            </p>
          )}
          {!shop.is_active && (
            <span className="inline-block mt-2 text-[10px] px-1.5 py-0.5 rounded bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200">
              {t("inactive")}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}