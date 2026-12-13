// =============================================================================
// FORMULAIRE RÉINITIALISATION DU MOT DE PASSE
// -----------------------------------------------------------------------------
// - Pas d'email demandé (la session le porte)
// - Validation client + serveur
// - Après succès : redirect géré côté serveur par signOut + redirect()
//
// ⚠️ Utilise <Link> (pas <a>) pour les navigations internes — règle
//    @next/next/no-html-link-for-pages.
// =============================================================================

"use client"

import { useActionState } from "react"
import Link from "next/link"
import { useTranslations } from "next-intl"
import { resetPassword, type ActionResult } from "./actions"
import { PasswordInput } from "@/components/auth/PasswordInput"

const initialState: ActionResult | null = null

export function ResetPasswordForm() {
  const t = useTranslations("auth.resetPassword")
  const tErrors = useTranslations("auth.errors")

  const [state, formAction, isPending] = useActionState(
    async (_prev: ActionResult | null, formData: FormData): Promise<ActionResult> =>
      resetPassword(_prev, formData),
    initialState
  )

  const fieldErrors = state && !state.success ? state.errors : undefined
  const globalErrorCode =
    state && !state.success && state.errorCode ? state.errorCode : null

  // Cas particulier : session invalide (token expiré avant l'accès)
  if (globalErrorCode === "invalid_token") {
    return (
      <div className="space-y-4">
        <div
          role="alert"
          className="rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 p-4 text-sm text-red-800 dark:text-red-200"
        >
          {t("expired")}
        </div>
        {/* ✅ Link au lieu de <a> */}
        <Link
          href="/forgot-password"
          className="block text-center text-sm text-primary font-medium hover:underline"
        >
          {t("requestNewLink")}
        </Link>
      </div>
    )
  }

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <PasswordInput
        id="password"
        name="password"
        label={t("passwordLabel")}
        placeholder={t("passwordPlaceholder")}
        autoComplete="new-password"
        hint={t("passwordHint")}
        errorCode={fieldErrors?.password ?? null}
        required
        disabled={isPending}
        minLength={8}
      />

      <PasswordInput
        id="confirmPassword"
        name="confirmPassword"
        label={t("confirmPasswordLabel")}
        placeholder={t("confirmPasswordPlaceholder")}
        autoComplete="new-password"
        errorCode={fieldErrors?.confirmPassword ?? null}
        required
        disabled={isPending}
        minLength={8}
      />

      {globalErrorCode && (
        <p role="alert" className="text-sm text-red-600 text-center">
          {tErrors(globalErrorCode)}
        </p>
      )}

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
    </form>
  )
}