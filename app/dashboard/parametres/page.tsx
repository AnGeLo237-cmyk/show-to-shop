// =============================================================================
// PAGE PARAMÈTRES — Informations boutique + Apparence
// -----------------------------------------------------------------------------
// Deux sections :
//   1. Informations métier (nom, description, WhatsApp, adresse, horaires…)
//      → ShopInfoForm + updateShopInfo
//   2. Apparence (thème, langue, disposition)
//      → ParametresClient + updateThemeMode/updateLanguage/…
//
// Le slug reste immuable (URL stable) : affiché en lecture seule.
// =============================================================================

import { connection } from "next/server"
import { redirect } from "next/navigation"
import { getTranslations } from "next-intl/server"
import { createClient } from "@/lib/supabase/server"
import { ParametresClient } from "./ParametresClient"
import { ShopInfoForm } from "./ShopInfoForm"
import type { ShopInfoEditable, ShopSettings } from "@/lib/types/shop"

export const instant = false

export default async function ParametresPage() {
  await connection()

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  // ✅ Select exhaustif : tous les champs nécessaires aux deux formulaires
  const { data: shop } = await supabase
    .from("shops")
    .select(
      "id, slug, name, description, whatsapp_number, contact_email, logo_url, address, opening_hours, instagram_url, facebook_url, theme_mode, primary_color, language, catalog_layout"
    )
    .eq("owner_id", user.id)
    .maybeSingle()

  if (!shop) redirect("/dashboard/onboarding")

  const t = await getTranslations("dashboard.shopInfo")

  // ✅ Construit le payload pour ShopInfoForm
  const infoShop: ShopInfoEditable = {
    id: shop.id,
    slug: shop.slug,
    name: shop.name,
    description: shop.description,
    whatsapp_number: shop.whatsapp_number,
    contact_email: shop.contact_email,
    logo_url: shop.logo_url,
    address: shop.address,
    opening_hours: shop.opening_hours,
    instagram_url: shop.instagram_url,
    facebook_url: shop.facebook_url,
  }

  // ✅ Construit le payload pour ParametresClient
  const settings: ShopSettings = {
    theme_mode: shop.theme_mode,
    primary_color: shop.primary_color,
    language: shop.language,
    catalog_layout: shop.catalog_layout,
  }

  return (
    <section data-testid="parametres-page" className="space-y-10 max-w-2xl">
      <div>
        <h1 className="text-xl font-semibold text-on-surface mb-1">
          {t("title")}
        </h1>
        <p className="text-sm text-on-surface-muted">{t("subtitle")}</p>
      </div>

      {/* Section 1 : Informations boutique */}
      <div className="bg-surface border border-border rounded-xl p-5">
        <h2 className="text-base font-semibold text-on-surface mb-4">
          {t("infoSection")}
        </h2>
        <ShopInfoForm shop={infoShop} />
      </div>

      {/* Section 2 : Apparence (thème, langue, disposition) */}
      <div className="bg-surface border border-border rounded-xl p-5">
        <h2 className="text-base font-semibold text-on-surface mb-4">
          {t("appearanceSection")}
        </h2>
        <ParametresClient
          key={`${settings.theme_mode}-${settings.language}-${settings.catalog_layout}-${settings.primary_color}`}
          shop={settings}
        />
      </div>
    </section>
  )
}