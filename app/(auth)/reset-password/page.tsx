// =============================================================================
// PAGE /reset-password
// -----------------------------------------------------------------------------
// ⚠️ Accessible uniquement avec une session valide (recovery flow ou normal).
//    Sans session → redirect /forgot-password (cas le plus probable :
//    l'utilisateur a ouvert l'URL directement sans passer par l'email).
// =============================================================================

import { connection } from "next/server"
import { redirect } from "next/navigation"
import { getTranslations } from "next-intl/server"
import { createClient } from "@/lib/supabase/server"
import { AuthCard } from "@/components/auth/AuthCard"
import { ResetPasswordForm } from "./ResetPasswordForm"

export const instant = false

export async function generateMetadata() {
  const t = await getTranslations("auth.resetPassword")
  return { title: t("title") }
}

export default async function ResetPasswordPage() {
  await connection()

  const supabase = await createClient()
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  // Pas de session valide → renvoyer vers forgot-password
  if (authError || !user) redirect("/forgot-password")

  const t = await getTranslations("auth.resetPassword")

  return (
    <AuthCard title={t("title")} subtitle={t("subtitle")}>
      <ResetPasswordForm />
    </AuthCard>
  )
}