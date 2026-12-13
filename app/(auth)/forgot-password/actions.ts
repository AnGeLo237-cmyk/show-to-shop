// =============================================================================
// SERVER ACTION — Mot de passe oublié
// -----------------------------------------------------------------------------
// ⚠️ Anti-énumération : retourne TOUJOURS succès, même si l'email n'existe pas.
//    Cela empêche un attaquant de deviner quels comptes existent.
//
// Le lien envoyé pointe vers /auth/callback?type=recovery.
// =============================================================================

"use server"

import { createClient } from "@/lib/supabase/server"
import { buildAuthCallbackUrl } from "@/lib/auth/build-callback-url"
import {
  validateForgotPasswordForm,
  type AuthFormErrors,
} from "@/lib/auth/validation"

export type ActionResult =
  | { success: true }
  | {
      success: false
      errors?: AuthFormErrors
      errorCode?: string
      values?: { email?: string }
    }

export async function forgotPassword(
  _prev: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const emailRaw = String(formData.get("email") ?? "")

  const validation = validateForgotPasswordForm(formData)
  if (!validation.ok || !validation.data) {
    return {
      success: false,
      errors: validation.errors,
      values: { email: emailRaw },
    }
  }

  const { email } = validation.data
  const supabase = await createClient()
  const redirectTo = await buildAuthCallbackUrl("/auth/confirm")

  // Erreur éventuelle ignorée volontairement (anti-énumération)
  await supabase.auth.resetPasswordForEmail(email, { redirectTo })

  return { success: true }
}