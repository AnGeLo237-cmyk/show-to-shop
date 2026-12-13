import Link from "next/link"
import { getTranslations } from "next-intl/server"

export async function LandingHeader({
  isAuthenticated,
}: {
  isAuthenticated: boolean
}) {
  const t = await getTranslations("landing.nav")

  return (
    <header className="border-b border-border bg-surface/80 backdrop-blur sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="text-lg font-bold text-on-surface hover:opacity-80"
        >
          ShowToShop
        </Link>

        <nav className="flex items-center gap-2 sm:gap-3">
          {isAuthenticated ? (
            <Link
              href="/dashboard"
              className="px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium hover:opacity-90 transition"
            >
              {t("dashboard")}
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="px-3 py-2 text-sm font-medium text-on-surface-muted hover:text-on-surface transition"
              >
                {t("login")}
              </Link>
              <Link
                href="/register"
                className="px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium hover:opacity-90 transition"
              >
                {t("register")}
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}