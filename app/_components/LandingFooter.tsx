import Link from "next/link"
import { getTranslations } from "next-intl/server"

export async function LandingFooter() {
  const t = await getTranslations("landing.footer")
  const year = new Date().getFullYear()

  return (
    <footer className="bg-surface">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-on-surface-muted">
            © {year} ShowToShop. {t("rights")}
          </p>
          <nav className="flex items-center gap-4 text-xs">
            <Link
              href="/login"
              className="text-on-surface-muted hover:text-on-surface transition"
            >
              {t("login")}
            </Link>
            <Link
              href="/register"
              className="text-on-surface-muted hover:text-on-surface transition"
            >
              {t("register")}
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  )
}