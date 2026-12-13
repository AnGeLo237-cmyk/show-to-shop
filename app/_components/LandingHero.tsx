import Link from "next/link"
import { getTranslations } from "next-intl/server"

export async function LandingHero({
  isAuthenticated,
}: {
  isAuthenticated: boolean
}) {
  const t = await getTranslations("landing.hero")

  return (
    <section className="relative overflow-hidden border-b border-border">
      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, var(--on-surface) 1px, transparent 0)",
          backgroundSize: "32px 32px",
        }}
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 opacity-40"
        style={{
          background:
            "linear-gradient(135deg, color-mix(in srgb, var(--primary) 12%, transparent) 0%, transparent 60%)",
        }}
        aria-hidden="true"
      />

      <div className="relative max-w-6xl mx-auto px-4 py-20 sm:py-28 text-center">
        <span className="inline-block text-xs font-semibold uppercase tracking-wider text-primary mb-4 px-3 py-1 rounded-full border border-primary/30 bg-primary/5">
          {t("badge")}
        </span>

        <h1 className="text-3xl sm:text-5xl font-bold text-on-surface tracking-tight leading-tight max-w-3xl mx-auto">
          {t("title")}
        </h1>

        <p className="mt-5 text-base sm:text-lg text-on-surface-muted max-w-2xl mx-auto leading-relaxed">
          {t("subtitle")}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {isAuthenticated ? (
            <Link
              href="/dashboard"
              className="px-6 py-3 rounded-lg bg-primary text-white text-sm font-medium hover:opacity-90 transition shadow-sm"
            >
              {t("dashboardCta")}
            </Link>
          ) : (
            <Link
              href="/register"
              className="px-6 py-3 rounded-lg bg-primary text-white text-sm font-medium hover:opacity-90 transition shadow-sm"
            >
              {t("primaryCta")}
            </Link>
          )}
          <Link
            href="/e2e-boutique"
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 rounded-lg border border-border text-sm font-medium text-on-surface hover:border-primary hover:text-primary transition"
          >
            {t("secondaryCta")} ↗
          </Link>
        </div>

        <p className="mt-4 text-xs text-on-surface-muted">{t("hint")}</p>
      </div>
    </section>
  )
}