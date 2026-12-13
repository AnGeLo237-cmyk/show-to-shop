import { getTranslations } from "next-intl/server"

export async function LandingHowItWorks() {
  const t = await getTranslations("landing.howItWorks")

  const steps = [
    { number: 1, title: t("step1.title"), description: t("step1.description") },
    { number: 2, title: t("step2.title"), description: t("step2.description") },
    { number: 3, title: t("step3.title"), description: t("step3.description") },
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

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          {steps.map((step) => (
            <div
              key={step.number}
              className="relative p-6 rounded-xl border border-border bg-surface-muted"
            >
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold mb-4"
                style={{ backgroundColor: "var(--primary)" }}
              >
                {step.number}
              </div>
              <h3 className="text-base font-semibold text-on-surface">
                {step.title}
              </h3>
              <p className="mt-2 text-sm text-on-surface-muted leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}