// =============================================================================
// DASHBOARD DATA — Chargement centralisé
// -----------------------------------------------------------------------------
// Toutes les données affichées sur /dashboard en une seule fonction.
// Utilise le client serveur (RLS appliqué).
//
// ⚠️ Les `count` de Supabase sont typés `number | null`. On les normalise
//    en `number` (fallback 0) dès la sortie de Promise.all pour éviter
//    des vérifications `null` partout dans la logique métier.
//
// Requêtes en parallèle via Promise.all pour minimiser la latence.
// =============================================================================

import { createClient } from "@/lib/supabase/server"
import type { InquiryWithProduct, Product } from "@/lib/types/shop"

export interface DashboardData {
  shop: {
    id: string
    name: string
    slug: string
    logo_url: string | null
    description: string | null
    primary_color: string
    is_active: boolean
  }
  counts: {
    productsTotal: number
    productsPublished: number
    productsDraft: number
    inquiriesUnread: number
  }
  recentInquiries: InquiryWithProduct[]
  recentProducts: Product[]
  alerts: DashboardAlert[]
}

export interface DashboardAlert {
  type: "warning" | "info" | "success"
  message: string
  href?: string
}

export async function getDashboardData(
  userId: string
): Promise<DashboardData | null> {
  const supabase = await createClient()

  // --- 1. Boutique --------------------------------------------------------
  const { data: shop } = await supabase
    .from("shops")
    .select("id, name, slug, logo_url, description, primary_color, is_active")
    .eq("owner_id", userId)
    .maybeSingle()

  if (!shop) return null

  // --- 2. Toutes les données en parallèle ---------------------------------
  const [
    productsTotalResult,
    productsPublishedResult,
    productsDraftResult,
    inquiriesUnreadResult,
    { data: recentInquiriesRaw },
    { data: recentProductsRaw },
    { data: lowStockProducts },
  ] = await Promise.all([
    supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("shop_id", shop.id),
    supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("shop_id", shop.id)
      .eq("status", "published"),
    supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("shop_id", shop.id)
      .eq("status", "draft"),
    supabase
      .from("inquiries")
      .select("id", { count: "exact", head: true })
      .eq("shop_id", shop.id)
      .eq("is_read", false),
    supabase
      .from("inquiries")
      .select("*")
      .eq("shop_id", shop.id)
      .order("created_at", { ascending: false })
      .limit(3),
    supabase
      .from("products")
      .select("*")
      .eq("shop_id", shop.id)
      .order("created_at", { ascending: false })
      .limit(3),
    supabase
      .from("products")
      .select("name, stock")
      .eq("shop_id", shop.id)
      .eq("status", "published")
      .not("stock", "is", null)
      .lte("stock", 0)
      .limit(3),
  ])

  // ✅ NORMALISATION : `count` est `number | null`. On force en `number`.
  const productsTotal = productsTotalResult.count ?? 0
  const productsPublished = productsPublishedResult.count ?? 0
  const productsDraft = productsDraftResult.count ?? 0
  const inquiriesUnread = inquiriesUnreadResult.count ?? 0

  // --- 3. Enrichir les inquiries avec le nom du produit ------------------
  const productIds = (recentInquiriesRaw ?? [])
    .map((i) => i.product_id)
    .filter((id): id is string => id !== null)

  const { data: productsForInquiries } =
    productIds.length > 0
      ? await supabase
          .from("products")
          .select("id, name, slug")
          .in("id", productIds)
      : { data: [] as Array<{ id: string; name: string; slug: string }> }

  const productMap = new Map(
    (productsForInquiries ?? []).map((p) => [p.id, { name: p.name, slug: p.slug }])
  )

  const recentInquiries: InquiryWithProduct[] = (recentInquiriesRaw ?? []).map(
    (i) => ({
      ...i,
      product_name: i.product_id
        ? productMap.get(i.product_id)?.name ?? null
        : null,
      product_slug: i.product_id
        ? productMap.get(i.product_id)?.slug ?? null
        : null,
    })
  )

  // --- 4. Construire les alertes ----------------------------------------
  const alerts: DashboardAlert[] = []

  if (productsTotal === 0) {
    alerts.push({
      type: "info",
      message: "Votre catalogue est vide. Publiez votre premier produit.",
      href: "/dashboard/produits/nouveau",
    })
  } else {
    if (productsPublished === 0) {
      alerts.push({
        type: "warning",
        message:
          "Aucun produit publié. Votre vitrine n'affiche rien pour l'instant.",
        href: "/dashboard/produits",
      })
    }
    if (productsDraft > 0) {
      alerts.push({
        type: "info",
        message: `${productsDraft} produit${productsDraft > 1 ? "s" : ""} en brouillon non publié${productsDraft > 1 ? "s" : ""}.`,
        href: "/dashboard/produits",
      })
    }
  }

  if (lowStockProducts && lowStockProducts.length > 0) {
    const names = lowStockProducts.map((p) => p.name).join(", ")
    alerts.push({
      type: "warning",
      message: `Rupture de stock : ${names}.`,
      href: "/dashboard/produits",
    })
  }

  if (inquiriesUnread > 0) {
    alerts.push({
      type: "info",
      message: `${inquiriesUnread} demande${inquiriesUnread > 1 ? "s" : ""} non lue${inquiriesUnread > 1 ? "s" : ""}.`,
      href: "/dashboard/demandes",
    })
  }

  if (alerts.length === 0) {
    alerts.push({
      type: "success",
      message: "Tout est à jour. Votre boutique est prête.",
    })
  }

  return {
    shop: {
      id: shop.id,
      name: shop.name,
      slug: shop.slug,
      logo_url: shop.logo_url,
      description: shop.description,
      primary_color: shop.primary_color,
      is_active: shop.is_active,
    },
    counts: {
      productsTotal,
      productsPublished,
      productsDraft,
      inquiriesUnread,
    },
    recentInquiries,
    recentProducts: (recentProductsRaw ?? []) as Product[],
    alerts,
  }
}