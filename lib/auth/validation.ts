// =============================================================================
// VALIDATION — Authentification
// -----------------------------------------------------------------------------
// Fonctions pures, sans effet de bord, testables unitairement.
//
// ⚠️ Les validateurs retournent des CODES d'erreur ("email_invalid",
//    "password_too_short"…), jamais du texte. L'UI traduit via
//    t(`auth.errors.${code}`). Cela garantit la cohérence FR/EN et permet
//    de changer les messages sans modifier la logique.
//
// Règles appliquées :
//   · Email       : format RFC basique, 254 caractères max
//   · Mot de passe: 8 à 72 caractères (limite bcrypt), 1 lettre + 1 chiffre
//   · Confirmation: identique au mot de passe
// =============================================================================

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const EMAIL_MAX_LENGTH = 254
const PASSWORD_MIN_LENGTH = 8
const PASSWORD_MAX_LENGTH = 72 // limite bcrypt

// --- Types -----------------------------------------------------------------

export type FieldErrorCode = string | null

export interface AuthFormErrors {
  email?: string
  password?: string
  confirmPassword?: string
}

export interface AuthValidationResult {
  ok: boolean
  errors: AuthFormErrors
  data?: {
    email: string
    password: string
    confirmPassword?: string
  }
}

// --- Validateurs primitifs -------------------------------------------------

/**
 * Vérifie un email. Retourne un code d'erreur ou null si valide.
 * Codes possibles : email_required, email_invalid, email_too_long
 */
export function checkEmail(email: string): FieldErrorCode {
  const trimmed = email.trim()
  if (!trimmed) return "email_required"
  if (trimmed.length > EMAIL_MAX_LENGTH) return "email_too_long"
  if (!EMAIL_REGEX.test(trimmed)) return "email_invalid"
  return null
}

/**
 * Vérifie un mot de passe. Retourne un code d'erreur ou null si valide.
 * Codes : password_required, password_too_short, password_too_long,
 *         password_no_letter, password_no_digit
 */
export function checkPassword(password: string): FieldErrorCode {
  if (!password) return "password_required"
  if (password.length < PASSWORD_MIN_LENGTH) return "password_too_short"
  if (password.length > PASSWORD_MAX_LENGTH) return "password_too_long"
  if (!/[a-zA-Z]/.test(password)) return "password_no_letter"
  if (!/[0-9]/.test(password)) return "password_no_digit"
  return null
}

/**
 * Vérifie que la confirmation correspond au mot de passe.
 * Codes : confirm_required, confirm_mismatch
 */
export function checkPasswordConfirmation(
  password: string,
  confirm: string
): FieldErrorCode {
  if (!confirm) return "confirm_required"
  if (password !== confirm) return "confirm_mismatch"
  return null
}

// --- Validateurs de formulaire (FormData) ----------------------------------

/**
 * Validation du formulaire de connexion.
 * Champs : email, password
 */
export function validateLoginForm(formData: FormData): AuthValidationResult {
  const email = String(formData.get("email") ?? "")
  const password = String(formData.get("password") ?? "")

  const errors: AuthFormErrors = {}

  const emailError = checkEmail(email)
  if (emailError) errors.email = emailError

  const passwordError = checkPassword(password)
  if (passwordError) errors.password = passwordError

  if (Object.keys(errors).length > 0) return { ok: false, errors }

  return {
    ok: true,
    errors: {},
    data: {
      email: email.trim().toLowerCase(),
      password,
    },
  }
}

/**
 * Validation du formulaire d'inscription.
 * Champs : email, password, confirmPassword
 */
export function validateSignupForm(formData: FormData): AuthValidationResult {
  const email = String(formData.get("email") ?? "")
  const password = String(formData.get("password") ?? "")
  const confirmPassword = String(formData.get("confirmPassword") ?? "")

  const errors: AuthFormErrors = {}

  const emailError = checkEmail(email)
  if (emailError) errors.email = emailError

  const passwordError = checkPassword(password)
  if (passwordError) errors.password = passwordError

  const confirmError = checkPasswordConfirmation(password, confirmPassword)
  if (confirmError) errors.confirmPassword = confirmError

  if (Object.keys(errors).length > 0) return { ok: false, errors }

  return {
    ok: true,
    errors: {},
    data: {
      email: email.trim().toLowerCase(),
      password,
      confirmPassword,
    },
  }
}

/**
 * Validation du formulaire « mot de passe oublié ».
 * Champ : email uniquement
 */
export function validateForgotPasswordForm(
  formData: FormData
): AuthValidationResult {
  const email = String(formData.get("email") ?? "")
  const errors: AuthFormErrors = {}

  const emailError = checkEmail(email)
  if (emailError) errors.email = emailError

  if (Object.keys(errors).length > 0) return { ok: false, errors }

  return {
    ok: true,
    errors: {},
    data: {
      email: email.trim().toLowerCase(),
      password: "",
    },
  }
}

/**
 * Validation du formulaire de réinitialisation du mot de passe.
 * Champs : password, confirmPassword (pas d'email, la session le porte)
 */
export function validateResetPasswordForm(
  formData: FormData
): AuthValidationResult {
  const password = String(formData.get("password") ?? "")
  const confirmPassword = String(formData.get("confirmPassword") ?? "")

  const errors: AuthFormErrors = {}

  const passwordError = checkPassword(password)
  if (passwordError) errors.password = passwordError

  const confirmError = checkPasswordConfirmation(password, confirmPassword)
  if (confirmError) errors.confirmPassword = confirmError

  if (Object.keys(errors).length > 0) return { ok: false, errors }

  return {
    ok: true,
    errors: {},
    data: {
      email: "",
      password,
      confirmPassword,
    },
  }
}