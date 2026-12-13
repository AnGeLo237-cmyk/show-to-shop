// =============================================================================
// FORMULAIRE MOT DE PASSE OUBLIÉ
// -----------------------------------------------------------------------------
// - Affiche le formulaire tant que non soumis
// - Affiche un message neutre de succès après soumission
// - Ne redirige pas (l'utilisateur reste sur la page pour lire le message)
//
// ⚠️ Utilise <Link> (pas <a>) pour les navigations internes — règle
//    @next/next/no-html-link-for-pages. <a> déclencherait un full reload
//    et casserait le client-side routing de Next.js.
// =============================================================================

"use client"

import { useActionState } from "react"
import Link from "next/link"
import { useTranslations } from "next-intl"
import { forgotPassword, type ActionResult } from "./actions"
import { EmailInput } from "@/components/auth/EmailInput"

const initialState: ActionResult | null = null

export function ForgotPasswordForm() {
  const t = useTranslations("auth.forgotPassword")
  const tErrors = useTranslations("auth.errors")

  const [state, formAction, isPending] = useActionState(
    async (_prev: ActionResult | null, formData: FormData): Promise<ActionResult> =>
      forgotPassword(_prev, formData),
    initialState
  )

  // --- État de succès : message neutre (anti-énumération) ---------------
  if (state?.success) {
    return (
      <div className="space-y-4">
        <div
          role="status"
          className="animate-fade-in-up rounded-lg bg-green-50 dark:bg-green-950/40 border border-green-200 dark:border-green-800 p-4 text-sm text-green-800 dark:text-green-200"
        >
          {t("success")}
        </div>
        {/* ✅ Link au lieu de <a> */}
        <Link
          href="/login"
          className="block text-center text-sm text-primary font-medium hover:underline"
        >
          {t("backToLogin")}
        </Link>
      </div>
    )
  }

  const fieldErrors = state && !state.success ? state.errors : undefined
  const preservedEmail =
    state && !state.success ? state.values?.email : undefined

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <EmailInput
        id="email"
        name="email"
        label={t("emailLabel")}
        placeholder={t("emailPlaceholder")}
        defaultValue={preservedEmail}
        errorCode={fieldErrors?.email ?? null}
        autoFocus
        required
        disabled={isPending}
      />

      <button
        type="submit"
        disabled={isPending}
        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg
                   bg-primary text-white text-sm font-medium
                   hover:opacity-90 disabled:opacity-60 disabled:cursor-wait
                   transition-opacity"
      >
        {isPending ? t("submitting") : t("submit")}
      </button>

      {/* ✅ Link au lieu de <a> */}
      <Link
        href="/login"
        className="block text-center text-xs text-on-surface-muted hover:underline pt-2"
      >
        {t("backToLogin")}
      </Link>
    </form>
  )
}