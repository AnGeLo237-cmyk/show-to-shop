// =============================================================================
// FORMULAIRE D'INSCRIPTION
// -----------------------------------------------------------------------------
// - Validation client : feedback immédiat
// - Validation serveur : autorité finale
// - Après succès : router.push(redirectTo) (verify-email ou dashboard)
//
// ⚠️ `ActionResult` est IMPORTÉ depuis actions.ts — plus de redéfinition
//    locale, qui causait une incompatibilité de types avec useActionState.
// =============================================================================

"use client"

import { useActionState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"
import { signup, type ActionResult } from "./actions"
import { EmailInput } from "@/components/auth/EmailInput"
import { PasswordInput } from "@/components/auth/PasswordInput"

const initialState: ActionResult | null = null

export function RegisterForm() {
  const t = useTranslations("auth.register")
  const tErrors = useTranslations("auth.errors")
  const router = useRouter()

  const [state, formAction, isPending] = useActionState(
    async (_prev: ActionResult | null, formData: FormData): Promise<ActionResult> =>
      signup(formData),
    initialState
  )

  useEffect(() => {
    if (state?.success && state.redirectTo) {
      router.push(state.redirectTo)
    }
  }, [state, router])

  const fieldErrors = state && !state.success ? state.errors : undefined
  const globalErrorCode =
    state && !state.success && state.errorCode ? state.errorCode : null

  // ✅ Préserve l'email précédemment saisi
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
        required
        disabled={isPending}
      />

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

      <p className="text-xs text-on-surface-muted text-center pt-1">
        {t("termsNotice")}
      </p>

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