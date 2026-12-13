// =============================================================================
// PAGE /register
// =============================================================================

import { connection } from "next/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { getTranslations } from "next-intl/server"
import { createClient } from "@/lib/supabase/server"
import { AuthCard } from "@/components/auth/AuthCard"
import { RegisterForm } from "./RegisterForm"

export const instant = false

export async function generateMetadata() {
  const t = await getTranslations("auth.register")
  return { title: t("title") }
}

export default async function RegisterPage() {
  await connection()

  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()

  // ✅ Ignore l'erreur de refresh token obsolète (cookies périmés après
  //    une ancienne session). L'utilisateur n'est simplement pas connecté.
  if (!error && user) redirect("/dashboard")

  const t = await getTranslations("auth.register")

  return (
    <AuthCard
      title={t("title")}
      subtitle={t("subtitle")}
      footer={
        <span>
          {t("hasAccount")}{" "}
          {/* ✅ Link au lieu de <a> pour la navigation interne */}
          <Link
            href="/login"
            className="text-primary font-medium hover:underline"
          >
            {t("loginLink")}
          </Link>
        </span>
      }
    >
      <RegisterForm />
    </AuthCard>
  )
}