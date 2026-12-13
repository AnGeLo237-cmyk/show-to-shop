// =============================================================================
// VALIDATION — Informations boutique (édition)
// -----------------------------------------------------------------------------
// Fonction pure, testable. Retourne des CODES d'erreur (pas de texte),
// traduits par l'UI via t(`dashboard.shopInfo.errors.${code}`).
//
// Le champ `opening_hours` est reçu en JSON (via un input hidden) et validé
// comme un objet OpeningHours : 7 jours, chacun avec closed (bool) et, si
// ouvert, open/close au format HH:MM.
// =============================================================================

import type { DayKey, OpeningHours } from "@/lib/types/shop"

// --- Types -----------------------------------------------------------------
export interface ShopInfoInput {
  name: string
  description: string | null
  whatsapp_number: string
  contact_email: string | null
  address: string | null
  opening_hours: OpeningHours | null
  instagram_url: string | null
  facebook_url: string | null
}

export interface ShopInfoFormErrors {
  name?: string
  description?: string
  whatsapp_number?: string
  contact_email?: string
  address?: string
  opening_hours?: string
  instagram_url?: string
  facebook_url?: string
}

export interface ShopInfoValidationResult {
  ok: boolean
  errors: ShopInfoFormErrors
  data?: ShopInfoInput
}

// --- Constantes -----------------------------------------------------------
const PHONE = /^\+[0-9\s-]{6,18}$/
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const INSTAGRAM = /^https:\/\/(www\.)?instagram\.com\/.+$/i
const FACEBOOK = /^https:\/\/(www\.)?facebook\.com\/.+$/i
const TIME_HHMM = /^([01]\d|2[0-3]):[0-5]\d$/

const DAYS: DayKey[] = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
]

// --- Helpers --------------------------------------------------------------

/**
 * Parse et valide le JSON `opening_hours`.
 * Retourne `{ ok: true, value }` si valide, `{ ok: false }` sinon.
 * `value` est `null` si le champ est vide.
 */
function parseOpeningHours(
  raw: FormDataEntryValue | null
): { ok: true; value: OpeningHours | null } | { ok: false } {
  if (raw === null || raw === "") return { ok: true, value: null }
  if (typeof raw !== "string") return { ok: false }

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return { ok: false }
  }

  if (typeof parsed !== "object" || parsed === null) return { ok: false }

  const obj = parsed as Record<string, unknown>
  const result: Partial<OpeningHours> = {}

  for (const day of DAYS) {
    const entry = obj[day]
    if (typeof entry !== "object" || entry === null) return { ok: false }

    const e = entry as Record<string, unknown>
    if (typeof e.closed !== "boolean") return { ok: false }

    if (e.closed) {
      result[day] = { closed: true, open: "", close: "" }
    } else {
      if (
        typeof e.open !== "string" ||
        typeof e.close !== "string" ||
        !TIME_HHMM.test(e.open) ||
        !TIME_HHMM.test(e.close)
      ) {
        return { ok: false }
      }
      result[day] = { closed: false, open: e.open, close: e.close }
    }
  }

  return { ok: true, value: result as OpeningHours }
}

// --- Validateur principal -------------------------------------------------

export function validateShopInfoInput(
  formData: FormData
): ShopInfoValidationResult {
  const errors: ShopInfoFormErrors = {}

  // --- Récupération des champs texte ---------------------------------------
  const name = String(formData.get("name") ?? "").trim()
  const description = String(formData.get("description") ?? "").trim()
  const whatsapp_number = String(formData.get("whatsapp_number") ?? "").trim()
  const contact_email = String(formData.get("contact_email") ?? "").trim()
  const address = String(formData.get("address") ?? "").trim()
  const instagram_url = String(formData.get("instagram_url") ?? "").trim()
  const facebook_url = String(formData.get("facebook_url") ?? "").trim()

  // --- Nom -----------------------------------------------------------------
  if (name.length < 2) errors.name = "name_too_short"
  else if (name.length > 100) errors.name = "name_too_long"

  // --- Description ---------------------------------------------------------
  if (description.length > 500) errors.description = "description_too_long"

  // --- WhatsApp ------------------------------------------------------------
  if (!whatsapp_number) errors.whatsapp_number = "whatsapp_required"
  else if (!PHONE.test(whatsapp_number))
    errors.whatsapp_number = "whatsapp_invalid"

  // --- Email (optionnel) ---------------------------------------------------
  if (contact_email && !EMAIL.test(contact_email)) {
    errors.contact_email = "email_invalid"
  }

  // --- Adresse -------------------------------------------------------------
  if (address.length > 200) errors.address = "address_too_long"

  // --- Horaires (JSONB) ----------------------------------------------------
  const openingHoursResult = parseOpeningHours(
    formData.get("opening_hours")
  )
  if (!openingHoursResult.ok) {
    errors.opening_hours = "opening_hours_invalid"
  }

  // --- Réseaux sociaux (optionnels) ----------------------------------------
  if (instagram_url && !INSTAGRAM.test(instagram_url)) {
    errors.instagram_url = "instagram_invalid"
  }
  if (facebook_url && !FACEBOOK.test(facebook_url)) {
    errors.facebook_url = "facebook_invalid"
  }

  // --- Résultat ------------------------------------------------------------
  if (Object.keys(errors).length > 0) return { ok: false, errors }

  return {
    ok: true,
    errors: {},
    data: {
      name,
      description: description || null,
      whatsapp_number,
      contact_email: contact_email || null,
      address: address || null,
      opening_hours: openingHoursResult.ok ? openingHoursResult.value : null,
      instagram_url: instagram_url || null,
      facebook_url: facebook_url || null,
    },
  }
}