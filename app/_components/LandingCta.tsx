import Link from "next/link"
import { getTranslations } from "next-intl/server"

export async function LandingCta({
  isAuthenticated,
}: {
  isAuthenticated: boolean
}) {
  const t = await getTranslations("landing.cta")

  return (
    <section className="border-b border-border">
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl sm:text-3xl font-bold text-on-surface">
          {t("title")}
        </h2>
        <p className="mt-3 text-sm text-on-surface-muted max-w-xl mx-auto">
          {t("subtitle")}
        </p>
        {isAuthenticated ? (
          <Link
            href="/dashboard"
            className="inline-block mt-6 px-6 py-3 rounded-lg bg-primary text-white text-sm font-medium hover:opacity-90 transition shadow-sm"
          >
            {t("dashboardCta")}
          </Link>
        ) : (
          <Link
            href="/register"
            className="inline-block mt-6 px-6 py-3 rounded-lg bg-primary text-white text-sm font-medium hover:opacity-90 transition shadow-sm"
          >
            {t("primaryCta")}
          </Link>
        )}
      </div>
    </section>
  )
}