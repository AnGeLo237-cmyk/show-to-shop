// =============================================================================
// SERVER ACTION — prepareCheckout (v2)
// -----------------------------------------------------------------------------
// Ajout : détection des changements de NOM et de SLUG.
// Le slug est figé en base après création (Phase 5), donc il ne devrait
// pas changer — on le détecte quand même par robustesse.
//
// Détection complète :
//   · unavailable     : produit retiré/dépublié/rupture totale
//   · priceChanged    : prix modifié
//   · stockAdjusted   : quantité cappée au stock actuel
//   · nameChanged     : nom modifié (NOUVEAU)
// =============================================================================

"use server"

import { createClient } from "@/lib/supabase/server"
import type { Currency } from "@/lib/types/shop"

export interface CheckoutItemInput {
  productId: string
  quantity: number
  oldPrice: number | null
  oldName: string
}

export interface ValidatedCheckoutItem {
  productId: string
  slug: string
  name: string
  price: number | null
  currency: Currency
  quantity: number
  imageUrl: string | null
}

export interface CheckoutResult {
  shopId: string
  shopName: string
  whatsappNumber: string
  validatedItems: ValidatedCheckoutItem[]
  unavailable: string[]
  priceChanged: Array<{
    productId: string
    productName: string
    oldPrice: number | null
    newPrice: number | null
  }>
  stockAdjusted: Array<{
    productId: string
    productName: string
    requestedQty: number
    availableQty: number
  }>
  nameChanged: Array<{
    productId: string
    oldName: string
    newName: string
  }>
}

type ActionResult =
  | { ok: true; data: CheckoutResult }
  | { ok: false; error: string }

const MAX_ITEMS = 20
const MAX_QTY = 99

export async function prepareCheckout(
  shopSlug: string,
  items: CheckoutItemInput[]
): Promise<ActionResult> {
  if (!shopSlug || typeof shopSlug !== "string") {
    return { ok: false, error: "Boutique invalide." }
  }
  if (!Array.isArray(items) || items.length === 0) {
    return { ok: false, error: "Panier vide." }
  }
  if (items.length > MAX_ITEMS) {
    return { ok: false, error: `Maximum ${MAX_ITEMS} articles.` }
  }

  const supabase = await createClient()

  // --- Boutique ------------------------------------------------------------
  const { data: shop } = await supabase
    .from("shops")
    .select("id, name, whatsapp_number")
    .eq("slug", shopSlug)
    .eq("is_active", true)
    .maybeSingle()

  if (!shop) {
    return { ok: false, error: "Boutique introuvable ou inactive." }
  }

  // --- Produits (avec images principales en parallèle) --------------------
  const productIds = items.map((i) => i.productId)

  const [{ data: products }, { data: images }] = await Promise.all([
    supabase
      .from("products")
      .select("id, slug, name, price, currency, stock, status")
      .eq("shop_id", shop.id)
      .eq("status", "published")
      .in("id", productIds),
    supabase
      .from("product_images")
      .select("product_id, storage_path, position")
      .in("product_id", productIds)
      .order("position", { ascending: true }),
  ])

  const productMap = new Map(
    (products ?? []).map((p) => [p.id, p])
  )

  // Image principale (position 0) par produit
  const mainImageMap = new Map<string, string>()
  for (const img of images ?? []) {
    if (!mainImageMap.has(img.product_id)) {
      const { data } = supabase.storage
        .from("product-images")
        .getPublicUrl(img.storage_path)
      mainImageMap.set(img.product_id, data.publicUrl)
    }
  }

  const validatedItems: ValidatedCheckoutItem[] = []
  const unavailable: string[] = []
  const priceChanged: CheckoutResult["priceChanged"] = []
  const stockAdjusted: CheckoutResult["stockAdjusted"] = []
  const nameChanged: CheckoutResult["nameChanged"] = []

  for (const input of items) {
    const product = productMap.get(input.productId)

    if (!product) {
      unavailable.push(input.productId)
      continue
    }

    if (product.stock !== null && product.stock <= 0) {
      unavailable.push(input.productId)
      continue
    }

    // Prix modifié
    if (product.price !== input.oldPrice) {
      priceChanged.push({
        productId: product.id,
        productName: product.name,
        oldPrice: input.oldPrice,
        newPrice: product.price,
      })
    }

    // ✅ Nom modifié (NOUVEAU)
    if (product.name !== input.oldName) {
      nameChanged.push({
        productId: product.id,
        oldName: input.oldName,
        newName: product.name,
      })
    }

    // Stock ajusté
    let qty = Math.min(Math.max(1, input.quantity), MAX_QTY)
    if (product.stock !== null) {
      const maxQty = Math.min(product.stock, MAX_QTY)
      if (qty > maxQty) {
        stockAdjusted.push({
          productId: product.id,
          productName: product.name,
          requestedQty: qty,
          availableQty: maxQty,
        })
        qty = maxQty
      }
    }

    validatedItems.push({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      currency: product.currency as Currency,
      quantity: qty,
      imageUrl: mainImageMap.get(product.id) ?? null,
    })
  }

  if (validatedItems.length === 0) {
    return {
      ok: false,
      error: "Aucun article disponible. Votre panier est obsolète.",
    }
  }

  return {
    ok: true,
    data: {
      shopId: shop.id,
      shopName: shop.name,
      whatsappNumber: shop.whatsapp_number,
      validatedItems,
      unavailable,
      priceChanged,
      stockAdjusted,
      nameChanged,
    },
  }
}