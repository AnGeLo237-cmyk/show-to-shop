// =============================================================================
// FORMULAIRE — Informations boutique (édition)
// -----------------------------------------------------------------------------
// - Tous les champs texte utilisent htmlFor + id pour l'accessibilité
//   et pour que Playwright getByLabel les trouve sans ambiguïté.
// - Le logo passe par ImageUploader + callback `onCompressed` : le File
//   compressé est injecté dans le FormData côté wrapper (contournement du
//   bug DataTransfer + React 19 Server Actions).
// - Les horaires utilisent OpeningHoursField (7 dropdowns + input hidden JSON).
// - Pas de `encType` : React 19 gère multipart/form-data automatiquement.
// =============================================================================

"use client"

import { useActionState, useState } from "react"
import { useTranslations } from "next-intl"
import { updateShopInfo, type ShopInfoActionResult } from "./actions"
import { ImageUploader } from "@/components/ImageUploader"
import { OpeningHoursField } from "@/components/dashboard/OpeningHoursField"
import {
  EMPTY_OPENING_HOURS,
  type OpeningHours,
  type ShopInfoEditable,
} from "@/lib/types/shop"

const labelClass = "block text-sm font-medium mb-1 text-on-surface"
const fieldClass =
  "w-full px-3 py-2 rounded-lg border bg-surface text-on-surface text-sm border-border focus:outline-none focus:ring-2 focus:ring-primary/50"

export function ShopInfoForm({ shop }: { shop: ShopInfoEditable }) {
  const t = useTranslations("dashboard.shopInfo")
  const tErrors = useTranslations("dashboard.shopInfo.errors")

  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [openingHours, setOpeningHours] = useState<OpeningHours>(
    shop.opening_hours ?? EMPTY_OPENING_HOURS
  )

  const [state, formAction, isPending] = useActionState<
    ShopInfoActionResult | null,
    FormData
  >(async (prev, formData) => {
    if (logoFile) formData.set("logo", logoFile)
    return updateShopInfo(prev, formData)
  }, null)

  const errors = state && !state.success ? state.errors : undefined
  const globalCode =
    state && !state.success && state.errorCode ? state.errorCode : null

  return (
    <form action={formAction} className="space-y-4" data-testid="shop-info-form">
      {/* Slug lecture seule (PAS de name — c'est décoratif) */}
      <div>
        <span className={labelClass}>{t("slugLabel")}</span>
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border bg-surface-muted text-sm font-mono text-on-surface-muted">
          /{shop.slug}
        </div>
        <p className="text-xs text-on-surface-muted mt-1">{t("slugHint")}</p>
      </div>

      {/* Nom */}
      <div>
        <label htmlFor="shop-name" className={labelClass}>
          {t("nameLabel")} *
        </label>
        <input
          id="shop-name"
          type="text"
          name="name"
          required
          maxLength={100}
          defaultValue={shop.name}
          disabled={isPending}
          className={fieldClass}
        />
        {errors?.name && (
          <span role="alert" className="block text-xs text-red-600 mt-1">
            {tErrors(errors.name)}
          </span>
        )}
      </div>

      {/* Description */}
      <div>
        <label htmlFor="shop-description" className={labelClass}>
          {t("descriptionLabel")}
        </label>
        <textarea
          id="shop-description"
          name="description"
          rows={3}
          maxLength={500}
          defaultValue={shop.description ?? ""}
          disabled={isPending}
          className={fieldClass}
        />
        {errors?.description && (
          <span role="alert" className="block text-xs text-red-600 mt-1">
            {tErrors(errors.description)}
          </span>
        )}
      </div>

      {/* WhatsApp */}
      <div>
        <label htmlFor="shop-whatsapp" className={labelClass}>
          {t("whatsappLabel")} *
        </label>
        <input
          id="shop-whatsapp"
          type="tel"
          name="whatsapp_number"
          required
          defaultValue={shop.whatsapp_number}
          placeholder="+237 6XX XXX XXX"
          disabled={isPending}
          className={fieldClass}
        />
        {errors?.whatsapp_number && (
          <span role="alert" className="block text-xs text-red-600 mt-1">
            {tErrors(errors.whatsapp_number)}
          </span>
        )}
      </div>

      {/* Email */}
      <div>
        <label htmlFor="shop-email" className={labelClass}>
          {t("emailLabel")}
        </label>
        <input
          id="shop-email"
          type="email"
          name="contact_email"
          defaultValue={shop.contact_email ?? ""}
          disabled={isPending}
          className={fieldClass}
        />
        {errors?.contact_email && (
          <span role="alert" className="block text-xs text-red-600 mt-1">
            {tErrors(errors.contact_email)}
          </span>
        )}
      </div>

      {/* Adresse */}
      <div>
        <label htmlFor="shop-address" className={labelClass}>
          {t("addressLabel")}
        </label>
        <input
          id="shop-address"
          type="text"
          name="address"
          maxLength={200}
          defaultValue={shop.address ?? ""}
          placeholder={t("addressPlaceholder")}
          disabled={isPending}
          className={fieldClass}
        />
        {errors?.address && (
          <span role="alert" className="block text-xs text-red-600 mt-1">
            {tErrors(errors.address)}
          </span>
        )}
      </div>

      {/* Horaires */}
      <OpeningHoursField
        value={openingHours}
        onChange={setOpeningHours}
        disabled={isPending}
      />

      {/* Instagram */}
      <div>
        <label htmlFor="shop-instagram" className={labelClass}>
          {t("instagramLabel")}
        </label>
        <input
          id="shop-instagram"
          type="url"
          name="instagram_url"
          defaultValue={shop.instagram_url ?? ""}
          placeholder="https://instagram.com/ma-boutique"
          disabled={isPending}
          className={fieldClass}
        />
      </div>

      {/* Facebook */}
      <div>
        <label htmlFor="shop-facebook" className={labelClass}>
          {t("facebookLabel")}
        </label>
        <input
          id="shop-facebook"
          type="url"
          name="facebook_url"
          defaultValue={shop.facebook_url ?? ""}
          placeholder="https://facebook.com/ma-boutique"
          disabled={isPending}
          className={fieldClass}
        />
      </div>

      {/* Logo */}
      <ImageUploader
        name="logo"
        label={t("logoLabel")}
        currentUrl={shop.logo_url}
        aspectRatio="square"
        onCompressed={setLogoFile}
      />

      {/* Erreur globale */}
      {globalCode && (
        <p role="alert" className="text-sm text-red-600">
          {globalCode === "session_expired"
            ? tErrors("session_expired")
            : tErrors("generic")}
        </p>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={isPending}
        className="w-full px-4 py-2.5 rounded-lg bg-primary text-white text-sm font-medium hover:opacity-90 disabled:opacity-60 disabled:cursor-wait"
      >
        {isPending ? t("saving") : t("save")}
      </button>
    </form>
  )
}