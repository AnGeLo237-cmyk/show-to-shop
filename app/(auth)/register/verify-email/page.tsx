// =============================================================================
// PAGE /register/verify-email
// -----------------------------------------------------------------------------
// Affichée après inscription. Indique à l'utilisateur de vérifier sa boîte mail.
// Affiche l'email passé en query param (?email=...).
// =============================================================================

import { connection } from "next/server"
import Link from "next/link"
import { getTranslations } from "next-intl/server"
import { AuthCard } from "@/components/auth/AuthCard"
import { VerifyEmailActions } from "./VerifyEmailActions"

export const instant = false

export async function generateMetadata() {
  const t = await getTranslations("auth.verifyEmail")
  return { title: t("title") }
}

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string }>
}) {
  await connection()
  const { email } = await searchParams

  const t = await getTranslations("auth.verifyEmail")

  return (
    <AuthCard
      title={t("title")}
      subtitle={t("subtitle")}
      footer={
        // ✅ Link au lieu de <a>
        <Link
          href="/login"
          className="text-primary font-medium hover:underline"
        >
          {t("backToLogin")}
        </Link>
      }
    >
      <div className="space-y-4">
        {email && (
          <div className="text-center">
            <p className="text-xs uppercase tracking-wider text-on-surface-muted mb-1">
              {t("emailLabel")}
            </p>
            <p className="text-sm font-medium text-on-surface break-all">
              {email}
            </p>
          </div>
        )}

        <p className="text-sm text-on-surface-muted text-center">
          {t("checkSpam")}
        </p>

        <VerifyEmailActions email={email ?? ""} />
      </div>
    </AuthCard>
  )
}