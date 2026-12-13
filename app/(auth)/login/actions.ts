// =============================================================================
// SERVER ACTION — Connexion
// -----------------------------------------------------------------------------
// - Login : email + mot de passe via Supabase
// - En succès : redirect() côté serveur (Next.js gère la navigation)
// - En échec : retourne le code d'erreur + l'email préservé
//
// ⚠️ `redirectTo` est passé en argument (lié via bind côté page), ce qui
//    garantit qu'il est contrôlé côté serveur et validé (safeRedirectPath).
// =============================================================================

"use server"

import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { validateLoginForm, type AuthFormErrors } from "@/lib/auth/validation"
import { classifyAuthError } from "@/lib/auth/errors"

export type ActionResult =
  | { success: true }
  | {
      success: false
      errors?: AuthFormErrors
      errorCode?: string
      values?: { email?: string }
    }

export async function login(
  redirectTo: string,
  _prev: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const emailRaw = String(formData.get("email") ?? "")

  const validation = validateLoginForm(formData)
  if (!validation.ok || !validation.data) {
    return {
      success: false,
      errors: validation.errors,
      values: { email: emailRaw },
    }
  }

  const { email, password } = validation.data
  const supabase = await createClient()

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    const code = classifyAuthError(error.message)
    return {
      success: false,
      errorCode: code,
      values: { email },
    }
  }

  // ✅ Succès : redirect() lève une exception NEXT_REDIRECT que Next.js
  //    intercepte. Le client navigue automatiquement vers la cible.
  redirect(redirectTo)
}