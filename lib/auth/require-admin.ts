// =============================================================================
// GARDE — requireAdmin()
// -----------------------------------------------------------------------------
// À appeler en début de chaque Server Component admin.
// Vérifie :
//   1. L'utilisateur est connecté (sinon redirect /login)
//   2. L'utilisateur est admin (sinon notFound — pas de /login pour ne pas
//      révéler l'existence de /admin)
//   3. (Défense en profondeur) RLS filtre déjà côté DB, mais on refuse
//      explicitement côté UI.
//
// ⚠️ Ne jamais se fier uniquement au middleware : le middleware redirige
//    pour l'UX, mais la vraie sécurité vient de RLS + ce guard.
// =============================================================================

import { notFound, redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

export async function requireAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  // Vérifier admin (aal1 suffit pour cette vérification)
  const { data: isAdmin, error } = await supabase.rpc("is_platform_admin")
  if (error || !isAdmin) notFound()

  // Vérifier MFA
  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
  if (aal?.currentLevel !== "aal2") {
    // Pas encore MFA → redirection vers le challenge
    redirect("/admin/mfa")
  }

  return { user }
}

/**
 * Version allégée qui n'exige PAS aal2.
 * Utile pour /admin/mfa et /admin/securite (où l'utilisateur doit pouvoir
 * accéder AVANT d'avoir vérifié son MFA).
 */
export async function requireAdminAal1() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: isAdmin, error } = await supabase.rpc("is_platform_admin")
  if (error || !isAdmin) notFound()

  return { user }
}