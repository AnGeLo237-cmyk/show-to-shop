import Link from "next/link"
import { getTranslations } from "next-intl/server"

export async function LandingExample() {
  const t = await getTranslations("landing.example")

  // Grille de produits factices pour l'aperçu (indépendant de la DB)
  const fakeProducts = [
    { name: "Robe en wax", color: "#e5a3b8", price: "15 000 XOF" },
    { name: "Sac en cuir", color: "#8b6f47", price: "25 000 XOF" },
    { name: "Bracelet doré", color: "#d4af37", price: "8 000 XOF" },
    { name: "Foulard soie", color: "#7b68ee", price: "12 000 XOF" },
  ]

  return (
    <section className="border-b border-border bg-surface-muted">
      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-on-surface">
              {t("title")}
            </h2>
            <p className="mt-3 text-sm text-on-surface-muted leading-relaxed">
              {t("description")}
            </p>
            <ul className="mt-5 space-y-2 text-sm text-on-surface">
              <li className="flex items-start gap-2">
                <span className="text-primary font-bold">✓</span>
                <span>{t("bullet1")}</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary font-bold">✓</span>
                <span>{t("bullet2")}</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary font-bold">✓</span>
                <span>{t("bullet3")}</span>
              </li>
            </ul>
            <Link
              href="/e2e-boutique"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mt-6 px-5 py-2.5 rounded-lg bg-primary text-white text-sm font-medium hover:opacity-90 transition"
            >
              {t("cta")} ↗
            </Link>
          </div>

          <div className="relative">
            {/* Aperçu stylisé d'une grille produits */}
            <div className="rounded-xl border border-border bg-surface shadow-lg overflow-hidden">
              {/* Header factice de boutique */}
              <div
                className="px-5 py-6 text-white"
                style={{ backgroundColor: "var(--primary)" }}
              >
                <p className="text-lg font-bold">Boutique Marie</p>
                <p className="text-xs opacity-90 mt-0.5">
                  {t("fakeSubtitle")}
                </p>
              </div>
              {/* Grille produits */}
              <div className="p-4 grid grid-cols-2 gap-3">
                {fakeProducts.map((p) => (
                  <div
                    key={p.name}
                    className="rounded-lg overflow-hidden border border-border bg-surface-muted"
                  >
                    <div
                      className="aspect-square"
                      style={{ backgroundColor: p.color }}
                    />
                    <div className="p-2">
                      <p className="text-xs font-semibold text-on-surface truncate">
                        {p.name}
                      </p>
                      <p className="text-[10px] text-on-surface-muted mt-0.5">
                        {p.price}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}