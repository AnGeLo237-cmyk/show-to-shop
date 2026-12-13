// =============================================================================
// PAGE /login
// -----------------------------------------------------------------------------
// - Redirige les utilisateurs déjà connectés
// - Lit les query params (redirectTo, confirmed, reset, error) côté serveur
// - Bind l'action login avec redirectTo validé (sécurité)
// =============================================================================

import { connection } from "next/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { getTranslations } from "next-intl/server"
import { createClient } from "@/lib/supabase/server"
import { safeRedirectPath } from "@/lib/auth/redirect"
import { AuthCard } from "@/components/auth/AuthCard"
import { login } from "./actions"
import { LoginForm } from "./LoginForm"

export const instant = false

export async function generateMetadata() {
  const t = await getTranslations("auth.login")
  return { title: t("title") }
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{
    redirectTo?: string
    confirmed?: string
    reset?: string
    error?: string
  }>
}) {
  await connection()
  const params = await searchParams

  // ✅ Sécurité : valide redirectTo (anti open-redirect)
  const safeRedirect = safeRedirectPath(params.redirectTo)

  // Déjà connecté → redirection vers la cible
  const supabase = await createClient()
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  // Ignore silencieusement les erreurs de refresh token obsolète
  if (!authError && user) {
    redirect(safeRedirect)
  }

  // Détermine le message initial à afficher
  let initialMessage:
    | { type: "success"; code: "confirmed" | "reset" }
    | { type: "error"; code: string }
    | null = null

  if (params.confirmed === "1") {
    initialMessage = { type: "success", code: "confirmed" }
  } else if (params.reset === "1") {
    initialMessage = { type: "success", code: "reset" }
  } else if (params.error) {
    initialMessage = { type: "error", code: params.error }
  }

  // ✅ Bind du redirectTo côté serveur (sécurité + clarté)
  const boundLogin = login.bind(null, safeRedirect)

  const t = await getTranslations("auth.login")

  return (
    <AuthCard
      title={t("title")}
      subtitle={t("subtitle")}
      footer={
        <span>
          {t("noAccount")}{" "}
          <Link
            href="/register"
            className="text-primary font-medium hover:underline"
          >
            {t("registerLink")}
          </Link>
        </span>
      }
    >
      <LoginForm action={boundLogin} initialMessage={initialMessage} />
    </AuthCard>
  )
}