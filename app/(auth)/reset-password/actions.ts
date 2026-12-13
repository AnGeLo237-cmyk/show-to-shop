// =============================================================================
// SERVER ACTION — Réinitialisation du mot de passe
// -----------------------------------------------------------------------------
// ⚠️ Accessible UNIQUEMENT avec une session valide (recovery ou normale).
//    updateUser() modifie le mot de passe de l'utilisateur connecté.
//
// Après succès : signOut() pour invalider toutes les sessions, puis
// redirect /login?reset=1 → l'utilisateur se reconnecte avec son nouveau mdp.
// =============================================================================

"use server"

import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import {
  validateResetPasswordForm,
  type AuthFormErrors,
} from "@/lib/auth/validation"
import { classifyAuthError } from "@/lib/auth/errors"

export type ActionResult =
  | { success: true }
  | { success: false; errors?: AuthFormErrors; errorCode?: string }

export async function resetPassword(
  _prev: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const validation = validateResetPasswordForm(formData)
  if (!validation.ok || !validation.data) {
    return { success: false, errors: validation.errors }
  }

  const { password } = validation.data
  const supabase = await createClient()

  // Vérifier qu'il y a bien une session (sinon updateUser échouera
  // de toute façon avec une erreur, mais on préfère un message clair)
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return { success: false, errorCode: "invalid_token" }
  }

  const { error } = await supabase.auth.updateUser({ password })

  if (error) {
    const code = classifyAuthError(error.message)
    return { success: false, errorCode: code }
  }

  // ✅ Déconnexion pour forcer la reconnexion propre avec le nouveau mdp.
  //    Cela invalide aussi toutes les sessions résiduelles sur d'autres
  //    appareils (recommandation de sécurité).
  await supabase.auth.signOut()

  redirect("/login?reset=1")
}