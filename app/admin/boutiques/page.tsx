// =============================================================================
// PAGE ADMIN — Liste des boutiques
// -----------------------------------------------------------------------------
// Charge toutes les boutiques (RLS admin), enrichit avec email propriétaire
// (via RPC) et compteur de produits (via requête groupée).
//
// ⚠️ Les résultats de RPC sont castés explicitement (`as AdminUserEmail[]`)
//    car Supabase ne peut pas inférer le type de retour d'une fonction SQL
//    custom sans génération de types.
// =============================================================================

import { connection } from "next/server"
import { getTranslations } from "next-intl/server"
import { requireAdmin } from "@/lib/auth/require-admin"
import { createClient } from "@/lib/supabase/server"
import { ShopsTable } from "./_components/ShopsTable"
import type { AdminShopRow, AdminUserEmail } from "@/lib/types/admin"

export const instant = false

const PAGE_SIZE = 20

interface ShopRaw {
  id: string
  name: string
  slug: string
  is_active: boolean
  created_at: string
  owner_id: string
}

interface ProductRow {
  shop_id: string
}

export default async function AdminShopsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>
}) {
  await connection()
  await requireAdmin()

  const params = await searchParams
  const search = (params.q ?? "").trim()
  const status = params.status ?? "all"
  const page = Math.max(1, parseInt(params.page ?? "1", 10) || 1)

  const supabase = await createClient()

  // --- Requête principale : boutiques avec count total ---------------------
  let query = supabase
    .from("shops")
    .select("id, name, slug, is_active, created_at, owner_id", { count: "exact" })
    .order("created_at", { ascending: false })

  if (search) {
    query = query.or(`name.ilike.%${search}%,slug.ilike.%${search}%`)
  }
  if (status === "active") query = query.eq("is_active", true)
  else if (status === "inactive") query = query.eq("is_active", false)

  const from = (page - 1) * PAGE_SIZE
  const to = from + PAGE_SIZE - 1
  const { data: shopsRaw, count } = await query.range(from, to)

  // ✅ Cast explicite pour lever l'ambiguïté de typage
  const shops = (shopsRaw ?? []) as ShopRaw[]

  // --- Enrichissement : email propriétaire + nb produits -------------------
  const ownerIds = [...new Set(shops.map((s) => s.owner_id))]
  const shopIds = shops.map((s) => s.id)

  // RPC typée explicitement via `as`
  const { data: ownersRaw } = ownerIds.length > 0
    ? await supabase.rpc("admin_get_user_emails", { p_user_ids: ownerIds })
    : { data: [] as AdminUserEmail[] }

  const owners = (ownersRaw ?? []) as AdminUserEmail[]

  // Requête produits : typée explicitement
  const { data: productCountsRaw } = shopIds.length > 0
    ? await supabase.from("products").select("shop_id").in("shop_id", shopIds)
    : { data: [] as ProductRow[] }

  const productCounts = (productCountsRaw ?? []) as ProductRow[]

  // Maps typées
  const ownerMap = new Map<string, string>(
    owners.map((o) => [o.id, o.email])
  )
  const countMap = new Map<string, number>()
  for (const p of productCounts) {
    countMap.set(p.shop_id, (countMap.get(p.shop_id) ?? 0) + 1)
  }

  // ✅ Construction typée des lignes
  const rows: AdminShopRow[] = shops.map((s) => ({
    id: s.id,
    name: s.name,
    slug: s.slug,
    is_active: s.is_active,
    created_at: s.created_at,
    owner_id: s.owner_id,
    owner_email: ownerMap.get(s.owner_id) ?? null,
    product_count: countMap.get(s.id) ?? 0,
  }))

  const totalPages = Math.ceil((count ?? 0) / PAGE_SIZE)
  const t = await getTranslations("admin.shops")

  return (
    <section className="space-y-6">
      <header>
        <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
          {t("title")}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          {t("subtitle")}
        </p>
      </header>

      <ShopsTable
        rows={rows}
        page={page}
        totalPages={totalPages}
        initialSearch={search}
        initialStatus={status}
      />
    </section>
  )
}