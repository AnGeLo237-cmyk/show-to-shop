import { getTranslations } from "next-intl/server"

export async function LandingFeatures() {
  const t = await getTranslations("landing.features")

  const features = [
    { icon: "📦", title: t("f1.title"), description: t("f1.description") },
    { icon: "💬", title: t("f2.title"), description: t("f2.description") },
    { icon: "📊", title: t("f3.title"), description: t("f3.description") },
    { icon: "🌐", title: t("f4.title"), description: t("f4.description") },
  ]

  return (
    <section className="border-b border-border">
      <div className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-2xl sm:text-3xl font-bold text-on-surface text-center">
          {t("title")}
        </h2>
        <p className="mt-2 text-sm text-on-surface-muted text-center max-w-xl mx-auto">
          {t("subtitle")}
        </p>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map((f) => (
            <div
              key={f.title}
              className="p-5 rounded-xl border border-border bg-surface hover:border-primary transition-colors"
            >
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="text-sm font-semibold text-on-surface">
                {f.title}
              </h3>
              <p className="mt-1.5 text-xs text-on-surface-muted leading-relaxed">
                {f.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}