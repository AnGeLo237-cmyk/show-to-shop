// =============================================================================
// ROUTE HANDLER — /auth/confirm
// -----------------------------------------------------------------------------
// Point d'entrée des liens d'email Supabase (confirmation inscription,
// réinitialisation mot de passe, changement d'email, magic link).
//
// ✅ Gère DEUX flux :
//   · token_hash + verifyOtp       → RECOMMANDÉ, résiste au préchargement
//                                     des emails (Gmail, Outlook, antivirus)
//                                     qui consommerait un `code` PKCE avant
//                                     que l'utilisateur ne clique.
//   · code + exchangeCodeForSession → FALLBACK pour les templates d'email
//                                     qui utilisent encore {{ .ConfirmationURL }}
//
// ✅ Gère QUATRE types d'email :
//   · signup        → /login?confirmed=1
//   · recovery      → /reset-password
//   · invite        → /dashboard/onboarding
//   · email_change  → /login?email_changed=1
//
// ✅ Sécurité :
//   · Validation du paramètre `next` via safeRedirectPath (anti open-redirect)
//   · Erreurs Supabase logguées côté serveur, jamais exposées au client
//   · Cette route est PUBLIQUE (proxy.ts exclut /auth/*)
//
// ⚠️ CONFIGURATION REQUISE — Templates d'email Supabase
//    (Dashboard → Authentication → Email Templates)
//
//    Le bug `otp_expired` vient de {{ .ConfirmationURL }} qui génère un lien
//    vers /auth/v1/verify?token=...&type=...&redirect_to=... — ce lien est
//    consommé par les scanners email AVANT le clic utilisateur.
//
//    Remplacez le lien dans CHAQUE template par :
//
//    · Confirm signup :
//      {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=signup&next=/login?confirmed=1
//
//    · Reset password :
//      {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/reset-password
//
//    · Invite user :
//      {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=invite&next=/dashboard/onboarding
//
//    · Change email address :
//      {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email_change&next=/login?email_changed=1
// =============================================================================

import { NextResponse, type NextRequest } from "next/server"
import type { EmailOtpType } from "@supabase/supabase-js"
import { createClient } from "@/lib/supabase/server"
import { safeRedirectPath } from "@/lib/auth/redirect"

// -----------------------------------------------------------------------------
// Helpers internes
// -----------------------------------------------------------------------------

/**
 * Retourne la page de destination par défaut selon le type d'email.
 * Utilisé si le paramètre `next` est absent ou invalide.
 */
function getDefaultTarget(type: EmailOtpType | null): string {
  switch (type) {
    case "recovery":
      return "/reset-password"
    case "signup":
      return "/login?confirmed=1"
    case "invite":
      return "/dashboard/onboarding"
    case "email_change":
      return "/login?email_changed=1"
    case "magiclink":
      return "/dashboard"
    default:
      return "/login?confirmed=1"
  }
}

/**
 * Retourne la page d'erreur selon le type.
 *   · recovery → /forgot-password (l'utilisateur peut redemander un lien)
 *   · autres   → /login
 *
 * Le code d'erreur est toujours `invalid_token` (générique, sans fuite
 * d'information) — l'UI le traduit en "Le lien est invalide ou a expiré".
 */
function getErrorTarget(type: EmailOtpType | null): string {
  return type === "recovery"
    ? "/forgot-password?error=invalid_token"
    : "/login?error=invalid_token"
}

/**
 * Extrait un éventuel code d'erreur passé par Supabase dans l'URL.
 * (ex: `?error=access_denied&error_code=otp_expired&...`)
 * On ne le transmet pas au client tel quel — on le loggue seulement.
 */
function extractSupabaseError(searchParams: URLSearchParams): string | null {
  return (
    searchParams.get("error_code") ??
    searchParams.get("error") ??
    searchParams.get("error_description") ??
    null
  )
}

// -----------------------------------------------------------------------------
// Route Handler
// -----------------------------------------------------------------------------

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)

  // --- 1. Extraire les paramètres ------------------------------------------
  const tokenHash = searchParams.get("token_hash")
  const code = searchParams.get("code")
  const type = searchParams.get("type") as EmailOtpType | null
  const next = searchParams.get("next")
  const incomingError = extractSupabaseError(searchParams)

  // --- 2. Déterminer la cible de redirection -------------------------------
  // Le paramètre `next` (fourni par le template d'email) est validé via
  // safeRedirectPath pour empêcher les open-redirects.
  //   · Si présent et sûr      → utilisé
  //   · Sinon                  → cible par défaut selon `type`
  const target = next
    ? safeRedirectPath(next, getDefaultTarget(type))
    : getDefaultTarget(type)

  // --- 3. Si Supabase a déjà signalé une erreur ----------------------------
  // Cas typique : le token a déjà expiré ou a été consommé par un scanner
  // email avant le clic de l'utilisateur. Aucune tentative n'est possible.
  if (incomingError) {
    console.warn(
      "[auth/confirm] Supabase returned error:",
      incomingError,
      "| type:",
      type
    )
    return NextResponse.redirect(`${origin}${getErrorTarget(type)}`)
  }

  const supabase = await createClient()

  // --- 4. Flow RECOMMANDÉ : token_hash + verifyOtp -------------------------
  // Résiste au préchargement : le token_hash n'est consommable qu'une seule
  // fois, et uniquement par le POST de verifyOtp (pas par un GET).
  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type,
    })

    if (!error) {
      return NextResponse.redirect(`${origin}${target}`)
    }

    console.warn(
      "[auth/confirm] verifyOtp failed:",
      error.message,
      "| status:",
      error.status
    )
    // On ne s'arrête pas ici : on tente le fallback `code` si présent.
    // (rare — un email ne devrait pas contenir les deux)
  }

  // --- 5. Flow FALLBACK : code PKCE + exchangeCodeForSession ---------------
  // Utilisé si les templates d'email utilisent encore {{ .ConfirmationURL }}.
  // ⚠️ Vulnérable au préchargement : si un scanner email consomme le code
  //    avant l'utilisateur, on retombe dans le cas d'erreur ci-dessous.
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error) {
      return NextResponse.redirect(`${origin}${target}`)
    }

    console.warn(
      "[auth/confirm] exchangeCodeForSession failed:",
      error.message,
      "| status:",
      error.status
    )
  }

  // --- 6. Échec total ------------------------------------------------------
  // Aucun des flux n'a abouti. On redirige vers la page d'erreur appropriée.
  console.error(
    "[auth/confirm] Confirmation failed — no valid token_hash or code.",
    "| type:",
    type,
    "| has token_hash:",
    !!tokenHash,
    "| has code:",
    !!code
  )
  return NextResponse.redirect(`${origin}${getErrorTarget(type)}`)
}