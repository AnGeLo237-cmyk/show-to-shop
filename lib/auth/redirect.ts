// =============================================================================
// SÉCURITÉ — Validation des redirects
// -----------------------------------------------------------------------------
// Empêche les open-redirects (vulnérabilité où un attaquant forge une URL
// ?redirectTo=//evil.com pour rediriger l'utilisateur vers un site tiers
// après le login).
//
// Règles :
//   · Le chemin doit commencer par "/" (chemin interne)
//   · Il ne doit PAS commencer par "//" (URL protocol-relative)
//   · Il ne doit PAS contenir de ":" (schéma d'URL)
//   · Sinon → fallback (/dashboard)
// =============================================================================

export function safeRedirectPath(
  path: string | null | undefined,
  fallback = "/dashboard"
): string {
  if (!path) return fallback
  if (!path.startsWith("/")) return fallback
  if (path.startsWith("//")) return fallback
  if (path.includes(":")) return fallback
  return path
}