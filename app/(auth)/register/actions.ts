// =============================================================================
// SERVER ACTIONS — Inscription et renvoi d'email
// -----------------------------------------------------------------------------
// - signup         : crée un compte, envoie l'email de confirmation
// - resendConfirm  : renvoie l'email de confirmation
//
// ⚠️ Ne révèle JAMAIS si un email existe déjà dans resendConfirm.
// ⚠️ Si la confirmation email est désactivée côté Supabase, signUp retourne
//    une session → l'utilisateur est connecté immédiatement.
// =============================================================================

"use server"

import { headers } from "next/headers"
import { createClient } from "@/lib/supabase/server"
import {
  validateSignupForm,
  checkEmail,
  type AuthFormErrors,
} from "@/lib/auth/validation"
import { classifyAuthError } from "@/lib/auth/errors"

// ✅ Ajout de `values` pour préserver l'email en cas d'erreur
export type ActionResult =
  | { success: true; redirectTo: string }
  | {
      success: false
      errors?: AuthFormErrors
      errorCode?: string
      values?: { email?: string }
    }

async function buildConfirmUrl(): Promise<string> {
  const headersList = await headers()
  const origin = headersList.get("origin")
  const host = headersList.get("host")
  const proto = headersList.get("x-forwarded-proto") ?? "http"

  const base =
    origin ??
    (host ? `${proto}://${host}` : process.env.NEXT_PUBLIC_SITE_URL ?? "")

  return `${base.replace(/\/$/, "")}/auth/confirm`
}

export async function signup(formData: FormData): Promise<ActionResult> {
  const emailRaw = String(formData.get("email") ?? "")

  const validation = validateSignupForm(formData)
  if (!validation.ok || !validation.data) {
    // ✅ Préserve l'email (jamais le mot de passe) pour ne pas le re-saisir
    return {
      success: false,
      errors: validation.errors,
      values: { email: emailRaw },
    }
  }

  const { email, password } = validation.data
  const supabase = await createClient()
  const emailRedirectTo = await buildConfirmUrl()

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo },
  })

  if (error) {
    // 🔍 Log temporaire pour diagnostiquer
    console.error("[signup] Supabase error:", {
      message: error.message,
      code: error.code,
      status: error.status,
    })
    const code = classifyAuthError(error.message)
    return { success: false, errorCode: code, values: { email } }
  }

  if (data.session) {
    return { success: true, redirectTo: "/dashboard/onboarding" }
  }

  return {
    success: true,
    redirectTo: `/register/verify-email?email=${encodeURIComponent(email)}`,
  }
}

export async function resendConfirmation(
  email: string
): Promise<ActionResult> {
  if (checkEmail(email) !== null) {
    return { success: false, errorCode: "email_invalid" }
  }

  const supabase = await createClient()
  const emailRedirectTo = await buildConfirmUrl()

  const { error } = await supabase.auth.resend({
    type: "signup",
    email: email.trim().toLowerCase(),
    options: { emailRedirectTo },
  })

  if (error) {
    const code = classifyAuthError(error.message)
    return { success: false, errorCode: code }
  }

  return { success: true, redirectTo: "" }
}