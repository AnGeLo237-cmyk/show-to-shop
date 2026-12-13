// =============================================================================
// ACTIONS « RENVOYER L'EMAIL »
// -----------------------------------------------------------------------------
// - Bouton resend avec loading + feedback succès/erreur
// - Messages neutres (anti-énumération côté serveur)
// =============================================================================

"use client"

import { useState, useTransition } from "react"
import { useTranslations } from "next-intl"
import { resendConfirmation } from "../actions"

export function VerifyEmailActions({ email }: { email: string }) {
  const t = useTranslations("auth.verifyEmail")
  const tErrors = useTranslations("auth.errors")
  const [isPending, startTransition] = useTransition()
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle")
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  function handleResend() {
    setStatus("idle")
    setErrorMsg(null)
    startTransition(async () => {
      const result = await resendConfirmation(email)
      if (result.success) {
        setStatus("success")
      } else {
        setStatus("error")
        setErrorMsg(
          result.errorCode ? tErrors(result.errorCode) : t("resendError")
        )
      }
    })
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleResend}
        disabled={isPending || !email}
        className="w-full px-4 py-2.5 rounded-lg border border-border text-sm font-medium
                   text-on-surface hover:bg-surface-muted transition-colors
                   disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isPending ? t("resending") : t("resend")}
      </button>

      {status === "success" && (
        <p role="status" className="text-xs text-green-600 text-center">
          {t("resendSuccess")}
        </p>
      )}
      {status === "error" && errorMsg && (
        <p role="alert" className="text-xs text-red-600 text-center">
          {errorMsg}
        </p>
      )}
    </div>
  )
}