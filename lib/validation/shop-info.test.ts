// lib/validation/shop-info.test.ts
import { describe, it, expect } from "vitest"
import { validateShopInfoInput } from "./shop-info"
import { EMPTY_OPENING_HOURS, type OpeningHours } from "@/lib/types/shop"

function fd(entries: Record<string, string>): FormData {
  const f = new FormData()
  for (const [k, v] of Object.entries(entries)) f.set(k, v)
  return f
}

const base = {
  name: "Boutique Marie",
  whatsapp_number: "+237 690 000 000",
}

// ✅ Helper : construit un JSON valide d'horaires
function hoursJson(overrides: Partial<OpeningHours> = {}): string {
  return JSON.stringify({ ...EMPTY_OPENING_HOURS, ...overrides })
}

describe("validateShopInfoInput", () => {
  it("accepte une saisie minimale valide", () => {
    const r = validateShopInfoInput(fd(base))
    expect(r.ok).toBe(true)
    expect(r.data?.name).toBe("Boutique Marie")
    expect(r.data?.address).toBeNull()
    expect(r.data?.opening_hours).toBeNull()
  })

  it("accepte tous les champs remplis", () => {
    const r = validateShopInfoInput(
      fd({
        ...base,
        description: "Boutique de robes en wax",
        contact_email: "contact@boutique.com",
        address: "123 rue du Marché, Douala",
        opening_hours: hoursJson(),                          // ✅ JSON
        instagram_url: "https://instagram.com/boutique-marie",
        facebook_url: "https://facebook.com/boutiquemarie",
      })
    )
    expect(r.ok).toBe(true)
    expect(r.data?.instagram_url).toBe("https://instagram.com/boutique-marie")
    expect(r.data?.opening_hours).not.toBeNull()
    expect(r.data?.opening_hours?.monday.open).toBe("09:00")
  })

  it("accepte opening_hours vide (null)", () => {
    const r = validateShopInfoInput(fd({ ...base, opening_hours: "" }))
    expect(r.ok).toBe(true)
    expect(r.data?.opening_hours).toBeNull()
  })

  it("rejette un opening_hours JSON invalide", () => {
    const r = validateShopInfoInput(
      fd({ ...base, opening_hours: "{ pas du json }" })
    )
    expect(r.ok).toBe(false)
    expect(r.errors.opening_hours).toBe("opening_hours_invalid")
  })

  it("rejette un opening_hours avec heure mal formatée", () => {
    const bad: OpeningHours = {
      ...EMPTY_OPENING_HOURS,
      monday: { closed: false, open: "9h", close: "18:00" }, // "9h" invalide
    }
    const r = validateShopInfoInput(
      fd({ ...base, opening_hours: JSON.stringify(bad) })
    )
    expect(r.ok).toBe(false)
    expect(r.errors.opening_hours).toBe("opening_hours_invalid")
  })

  it("rejette un nom trop court", () => {
    expect(validateShopInfoInput(fd({ ...base, name: "A" })).ok).toBe(false)
  })

  it("rejette un WhatsApp invalide", () => {
    const r = validateShopInfoInput(fd({ ...base, whatsapp_number: "690" }))
    expect(r.ok).toBe(false)
    expect(r.errors.whatsapp_number).toBe("whatsapp_invalid")
  })

  it("rejette un email invalide", () => {
    const r = validateShopInfoInput(fd({ ...base, contact_email: "abc" }))
    expect(r.errors.contact_email).toBe("email_invalid")
  })

  it("rejette une URL Instagram invalide", () => {
    const r = validateShopInfoInput(
      fd({ ...base, instagram_url: "https://tiktok.com/@marie" })
    )
    expect(r.errors.instagram_url).toBe("instagram_invalid")
  })

  it("rejette une URL Facebook invalide", () => {
    const r = validateShopInfoInput(
      fd({ ...base, facebook_url: "https://twitter.com/marie" })
    )
    expect(r.errors.facebook_url).toBe("facebook_invalid")
  })

  it("accepte Instagram avec www.", () => {
    const r = validateShopInfoInput(
      fd({ ...base, instagram_url: "https://www.instagram.com/marie" })
    )
    expect(r.ok).toBe(true)
  })

  it("convertit les champs vides en null", () => {
    const r = validateShopInfoInput(
      fd({ ...base, address: "  ", opening_hours: "" })
    )
    expect(r.data?.address).toBeNull()
    expect(r.data?.opening_hours).toBeNull()
  })
})