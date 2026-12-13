// =============================================================================
// PAGE /forgot-password
// =============================================================================

import { connection } from "next/server"
import { redirect } from "next/navigation"
import { getTranslations } from "next-intl/server"
import { createClient } from "@/lib/supabase/server"
import { AuthCard } from "@/components/auth/AuthCard"
import { ForgotPasswordForm } from "./ForgotPasswordForm"

export const instant = false

export async function generateMetadata() {
  const t = await getTranslations("auth.forgotPassword")
  return { title: t("title") }
}

export default async function ForgotPasswordPage() {
  await connection()

  // Déjà connecté → inutile de réinitialiser
  const supabase = await createClient()
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()
  if (!authError && user) redirect("/dashboard")

  const t = await getTranslations("auth.forgotPassword")

  return (
    <AuthCard title={t("title")} subtitle={t("subtitle")}>
      <ForgotPasswordForm />
    </AuthCard>
  )
}