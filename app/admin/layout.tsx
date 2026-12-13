// =============================================================================
// LAYOUT ADMIN (/admin/*)
// -----------------------------------------------------------------------------
// Rôle : shell visuel (sidebar + header) commun à toutes les pages admin.
//
// 🔒 Guard : requireAdminAal1() → vérifie que l'utilisateur est admin actif,
//    SANS exiger la 2FA. C'est volontaire :
//      · /admin/mfa et /admin/securite doivent être accessibles à aal1
//        (sinon boucle infinie : l'admin ne pourrait jamais enrôler sa 2FA).
//      · Les autres pages appliquent requireAdmin() (aal2) de leur côté.
//
// ⚠️ Ne JAMAIS importer createClient ou headers ici : le layout ne lit
//    aucune donnée métier, uniquement l'utilisateur (déjà chargé par le guard).
// =============================================================================

import { connection } from "next/server"
import Link from "next/link"
import { getTranslations } from "next-intl/server"
import { requireAdminAal1 } from "@/lib/auth/require-admin"
import { AdminSidebar } from "./_components/AdminSidebar"
import { logout } from "@/app/dashboard/actions"

export const instant = false

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await connection()

  // 🔒 Guard admin (aal1) — voir commentaire ci-dessus
  const { user } = await requireAdminAal1()

  const t = await getTranslations("admin.sidebar")

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-900">
      <AdminSidebar />

      <div className="flex-1 min-w-0">
        <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-6 py-3 flex items-center justify-between">
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            Administration plateforme —{" "}
            <span className="font-semibold">{user.email ?? "Admin"}</span>
          </p>
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="text-xs text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            >
              {t("backToSite")}
            </Link>
            <form action={logout}>
              <button
                type="submit"
                className="text-xs px-3 py-1.5 rounded border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
              >
                {t("logout")}
              </button>
            </form>
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="p-4 md:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}