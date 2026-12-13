// =============================================================================
// Tests unitaires — Validation de l'authentification
// =============================================================================

import { describe, it, expect } from "vitest"
import {
  checkEmail,
  checkPassword,
  checkPasswordConfirmation,
  validateLoginForm,
  validateSignupForm,
  validateForgotPasswordForm,
  validateResetPasswordForm,
} from "./validation"

function fd(entries: Record<string, string>): FormData {
  const f = new FormData()
  for (const [k, v] of Object.entries(entries)) f.set(k, v)
  return f
}

// --- checkEmail ------------------------------------------------------------

describe("checkEmail", () => {
  it("accepte un email valide", () => {
    expect(checkEmail("test@example.com")).toBeNull()
    expect(checkEmail("a.b+c@sub.domain.co")).toBeNull()
  })

  it("retourne email_required pour un email vide", () => {
    expect(checkEmail("")).toBe("email_required")
    expect(checkEmail("   ")).toBe("email_required")
  })

  it("retourne email_invalid pour un format invalide", () => {
    expect(checkEmail("not-an-email")).toBe("email_invalid")
    expect(checkEmail("test@")).toBe("email_invalid")
    expect(checkEmail("@test.com")).toBe("email_invalid")
    expect(checkEmail("test@test")).toBe("email_invalid")
    expect(checkEmail("test test@test.com")).toBe("email_invalid")
  })

  it("retourne email_too_long au-delà de 254 caractères", () => {
    const long = "a".repeat(250) + "@x.co"
    expect(checkEmail(long)).toBe("email_too_long")
  })
})

// --- checkPassword ---------------------------------------------------------

describe("checkPassword", () => {
  it("accepte un mot de passe valide", () => {
    expect(checkPassword("password123")).toBeNull()
    expect(checkPassword("Abcdefg1")).toBeNull()
  })

  it("retourne password_required pour vide", () => {
    expect(checkPassword("")).toBe("password_required")
  })

  it("retourne password_too_short en dessous de 8 caractères", () => {
    expect(checkPassword("abc123")).toBe("password_too_short")
    expect(checkPassword("abc1234")).toBe("password_too_short")
  })

  it("retourne password_too_long au-delà de 72 caractères", () => {
    const long = "a1".repeat(40)
    expect(checkPassword(long)).toBe("password_too_long")
  })

  it("retourne password_no_letter si pas de lettre", () => {
    expect(checkPassword("12345678")).toBe("password_no_letter")
  })

  it("retourne password_no_digit si pas de chiffre", () => {
    expect(checkPassword("abcdefgh")).toBe("password_no_digit")
  })
})

// --- checkPasswordConfirmation ---------------------------------------------

describe("checkPasswordConfirmation", () => {
  it("accepte une confirmation identique", () => {
    expect(checkPasswordConfirmation("password123", "password123")).toBeNull()
  })

  it("retourne confirm_required si vide", () => {
    expect(checkPasswordConfirmation("password123", "")).toBe("confirm_required")
  })

  it("retourne confirm_mismatch si différent", () => {
    expect(checkPasswordConfirmation("password123", "password456")).toBe(
      "confirm_mismatch"
    )
  })
})

// --- validateLoginForm -----------------------------------------------------

describe("validateLoginForm", () => {
  it("accepte un formulaire valide et normalise l'email", () => {
    const r = validateLoginForm(
      fd({ email: "  Test@Example.COM  ", password: "password123" })
    )
    expect(r.ok).toBe(true)
    expect(r.data?.email).toBe("test@example.com")
  })

  it("rejette un email invalide", () => {
    const r = validateLoginForm(fd({ email: "abc", password: "password123" }))
    expect(r.ok).toBe(false)
    expect(r.errors.email).toBe("email_invalid")
  })

  it("rejette un mot de passe trop court", () => {
    const r = validateLoginForm(fd({ email: "a@b.co", password: "abc" }))
    expect(r.ok).toBe(false)
    expect(r.errors.password).toBe("password_too_short")
  })

  it("cumule les erreurs email + password", () => {
    const r = validateLoginForm(fd({ email: "", password: "" }))
    expect(r.ok).toBe(false)
    expect(r.errors.email).toBe("email_required")
    expect(r.errors.password).toBe("password_required")
  })
})

// --- validateSignupForm ----------------------------------------------------

describe("validateSignupForm", () => {
  it("accepte un formulaire complet valide", () => {
    const r = validateSignupForm(
      fd({
        email: "test@example.com",
        password: "password123",
        confirmPassword: "password123",
      })
    )
    expect(r.ok).toBe(true)
  })

  it("rejette une confirmation différente", () => {
    const r = validateSignupForm(
      fd({
        email: "test@example.com",
        password: "password123",
        confirmPassword: "password456",
      })
    )
    expect(r.ok).toBe(false)
    expect(r.errors.confirmPassword).toBe("confirm_mismatch")
  })

  it("rejette une confirmation vide", () => {
    const r = validateSignupForm(
      fd({
        email: "test@example.com",
        password: "password123",
        confirmPassword: "",
      })
    )
    expect(r.ok).toBe(false)
    expect(r.errors.confirmPassword).toBe("confirm_required")
  })
})

// --- validateForgotPasswordForm --------------------------------------------

describe("validateForgotPasswordForm", () => {
  it("accepte un email valide", () => {
    const r = validateForgotPasswordForm(fd({ email: "test@example.com" }))
    expect(r.ok).toBe(true)
  })

  it("rejette un email invalide", () => {
    const r = validateForgotPasswordForm(fd({ email: "abc" }))
    expect(r.ok).toBe(false)
    expect(r.errors.email).toBe("email_invalid")
  })
})

// --- validateResetPasswordForm ---------------------------------------------

describe("validateResetPasswordForm", () => {
  it("accepte un nouveau mot de passe valide", () => {
    const r = validateResetPasswordForm(
      fd({ password: "newpass123", confirmPassword: "newpass123" })
    )
    expect(r.ok).toBe(true)
  })

  it("rejette un mot de passe faible", () => {
    const r = validateResetPasswordForm(
      fd({ password: "abc", confirmPassword: "abc" })
    )
    expect(r.ok).toBe(false)
    expect(r.errors.password).toBe("password_too_short")
  })

  it("rejette une confirmation différente", () => {
    const r = validateResetPasswordForm(
      fd({ password: "newpass123", confirmPassword: "newpass456" })
    )
    expect(r.ok).toBe(false)
    expect(r.errors.confirmPassword).toBe("confirm_mismatch")
  })
})