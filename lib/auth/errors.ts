// =============================================================================
// ERREURS SUPABASE → CODES INTERNES
// -----------------------------------------------------------------------------
// Supabase renvoie des messages d'erreur en anglais, variables selon la
// version. Ce module les normalise en codes stables, traduits par l'UI.
//
// ⚠️ Ne JAMAIS afficher directement le message Supabase : il est en anglais,
//    parfois technique, et peut changer entre versions.
//
// Utilisation :
//   const code = classifyAuthError(error.message)
//   setError(t(`auth.errors.${code}`))
// =============================================================================

export type AuthErrorCode =
  | "invalid_credentials"
  | "email_not_confirmed"
  | "email_exists"
  | "weak_password"
  | "email_not_authorized"
  | "rate_limit"
  | "same_password"
  | "invalid_token"
  | "generic"
  | "email_invalid"

/**
 * Table de correspondance entre messages Supabase (fragments) et codes
 * internes. L'ordre importe : on teste du plus spécifique au plus générique.
 */
const SUPABASE_ERROR_MAP: Array<{ fragment: string; code: AuthErrorCode }> = [
  { fragment: "invalid login credentials", code: "invalid_credentials" },
  { fragment: "email not confirmed", code: "email_not_confirmed" },
  { fragment: "user already registered", code: "email_exists" },
  { fragment: "email already in use", code: "email_exists" },
  { fragment: "user already exists", code: "email_exists" },
  { fragment: "password should be at least", code: "weak_password" },
  { fragment: "password is too weak", code: "weak_password" },
  { fragment: "rate limit", code: "rate_limit" },
  { fragment: "email rate limit exceeded", code: "rate_limit" },
  { fragment: "over email send rate limit", code: "rate_limit" },
  {
    fragment: "new password should be different",
    code: "same_password",
  },
  { fragment: "token has expired", code: "invalid_token" },
  { fragment: "invalid token", code: "invalid_token" },
  { fragment: "token is invalid", code: "invalid_token" },
  { fragment: "email address not authorized", code: "email_not_authorized" },
  { fragment: "you can only send testing emails", code: "email_not_authorized" },
  { fragment: "invalid email", code: "email_invalid" },  
]

/**
 * Classifie un message d'erreur Supabase en code interne.
 * Retourne "generic" si aucun fragment ne correspond.
 */
export function classifyAuthError(
  errorMessage: string | undefined | null
): AuthErrorCode {
  if (!errorMessage) return "generic"
  const lower = errorMessage.toLowerCase()
  for (const { fragment, code } of SUPABASE_ERROR_MAP) {
    if (lower.includes(fragment)) return code
  }
  return "generic"
}