// =============================================================================
// PAGE ADMIN — Sécurité (enrôlement 2FA)
// -----------------------------------------------------------------------------
// 🔒 Guard : requireAdminAal1() — PAS requireAdmin() !
//
//    Cette page est celle où l'admin ENRÔLE sa 2FA. Il est donc forcément
//    en aal1 à ce moment-là (sinon il n'aurait plus besoin d'enrôler).
//    Utiliser requireAdmin() (aal2) créerait une boucle infinie :
//      /admin/mfa (pas de facteur) → /admin/securite (exige aal2) → /admin/mfa → ...
// =============================================================================

import { connection } from "next/server"
import { getTranslations } from "next-intl/server"
import { requireAdminAal1 } from "@/lib/auth/require-admin"
import { createClient } from "@/lib/supabase/server"
import { MfaSetup } from "./_components/MfaSetup"
import { MfaDisable } from "./_components/MfaDisable"

export const instant = false

export default async function AdminSecurityPage() {
  await connection()

  // ✅ Guard aal1 (PAS aal2) — voir commentaire ci-dessus
  await requireAdminAal1()

  const supabase = await createClient()

  // Vérifie si l'admin a déjà enrôlé un facteur TOTP vérifié
  const { data: factors } = await supabase.auth.mfa.listFactors()
  const totpFactor = factors?.totp.find((f) => f.status === "verified") ?? null

  const t = await getTranslations("admin.security")

  return (
    <section className="space-y-6 max-w-2xl">
      <header>
        <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
          {t("title")}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          {t("subtitle")}
        </p>
      </header>

      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-5">
        <h2 className="text-sm font-semibold mb-2">{t("mfaTitle")}</h2>
        <p className="text-xs text-slate-600 dark:text-slate-400 mb-4">
          {t("mfaDescription")}
        </p>

        {totpFactor ? (
          <MfaDisable factorId={totpFactor.id} />
        ) : (
          <MfaSetup />
        )}
      </div>

      <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-lg p-4 text-xs text-amber-800 dark:text-amber-200">
        <p className="font-semibold mb-1">{t("warningTitle")}</p>
        <p>{t("warningBody")}</p>
      </div>
    </section>
  )
}