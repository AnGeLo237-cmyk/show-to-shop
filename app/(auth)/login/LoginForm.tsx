// =============================================================================
// FORMULAIRE DE CONNEXION
// -----------------------------------------------------------------------------
// - Reçoit l'action (déjà bindée avec redirectTo) et le message initial
// - Affiche les messages de succès (?confirmed, ?reset) et d'erreur (?error)
// - Auto-focus sur l'email
// - Préserve l'email en cas d'erreur (jamais le mot de passe)
// =============================================================================

"use client"

import { useActionState } from "react"
import { useTranslations } from "next-intl"
import type { ActionResult } from "./actions"
import { EmailInput } from "@/components/auth/EmailInput"
import { PasswordInput } from "@/components/auth/PasswordInput"
import Link from "next/link"

type InitialMessage =
  | { type: "success"; code: "confirmed" | "reset" }
  | { type: "error"; code: string }
  | null

export function LoginForm({
  action,
  initialMessage,
}: {
  action: (
    prev: ActionResult | null,
    formData: FormData
  ) => Promise<ActionResult>
  initialMessage: InitialMessage
}) {
  const t = useTranslations("auth.login")
  const tErrors = useTranslations("auth.errors")

  const [state, formAction, isPending] = useActionState(action, null)

  const fieldErrors = state && !state.success ? state.errors : undefined
  const globalErrorCode =
    state && !state.success && state.errorCode ? state.errorCode : null
  const preservedEmail =
    state && !state.success ? state.values?.email : undefined

  return (
    <form action={formAction} className="space-y-4" noValidate>
      {/* Message initial (query params) */}
      {initialMessage?.type === "success" && (
        <div
          role="status"
          className="rounded-lg bg-green-50 dark:bg-green-950/40 border border-green-200 dark:border-green-800 p-3 text-sm text-green-800 dark:text-green-200"
        >
          {initialMessage.code === "confirmed"
            ? t("successConfirmed")
            : t("successReset")}
        </div>
      )}
      {initialMessage?.type === "error" && (
        <div
          role="alert"
          className="rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 p-3 text-sm text-red-800 dark:text-red-200"
        >
          {tErrors(initialMessage.code)}
        </div>
      )}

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

      <PasswordInput
        id="password"
        name="password"
        label={t("passwordLabel")}
        placeholder={t("passwordPlaceholder")}
        autoComplete="current-password"
        errorCode={fieldErrors?.password ?? null}
        required
        disabled={isPending}
      />

      {/* Lien mot de passe oublié (aligné à droite sous le champ) */}
      <div className="-mt-2 flex justify-end">
        <Link
          href="/forgot-password"
          className="text-xs text-primary hover:underline"
        >
          {t("forgotPasswordLink")}
        </Link>
      </div>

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