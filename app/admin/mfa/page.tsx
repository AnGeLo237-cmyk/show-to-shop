// =============================================================================
// PAGE ADMIN — Challenge 2FA à chaque login
// -----------------------------------------------------------------------------
// 🔒 Guard : requireAdminAal1() — vérifie admin + aal1 minimum.
//
//    Si aal2 déjà → redirect /admin (rien à faire).
//    Si aucun facteur enrôlé → redirect /admin/securite (enrôlement obligatoire).
//    Sinon → affiche le challenge TOTP.
// =============================================================================

import { connection } from "next/server"
import { redirect } from "next/navigation"
import { getTranslations } from "next-intl/server"
import { requireAdminAal1 } from "@/lib/auth/require-admin"
import { createClient } from "@/lib/supabase/server"
import { MfaChallenge } from "./_components/MfaChallenge"

export const instant = false

export default async function MfaChallengePage() {
  await connection()

  // 🔒 Guard aal1 (PAS aal2) — sinon boucle avec cette page
  await requireAdminAal1()

  const supabase = await createClient()

  // --- 1. Déjà aal2 ? → rien à faire, retour dashboard admin -------------
  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
  if (aal?.currentLevel === "aal2") {
    redirect("/admin")
  }

  // --- 2. Aucun facteur enrôlé ? → enrôlement obligatoire ---------------
  const { data: factors } = await supabase.auth.mfa.listFactors()
  const hasFactor = factors?.totp.some((f) => f.status === "verified") ?? false
  if (!hasFactor) {
    redirect("/admin/securite")
  }

  // --- 3. Sinon → afficher le challenge ---------------------------------
  const t = await getTranslations("admin.security")

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50 dark:bg-slate-900">
      <div className="w-full max-w-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-lg">
        <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          {t("challengeTitle")}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 mb-6">
          {t("challengeSubtitle")}
        </p>
        <MfaChallenge />
      </div>
    </div>
  )
}