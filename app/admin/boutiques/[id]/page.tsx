import { connection } from "next/server"
import Link from "next/link"
import { notFound } from "next/navigation"
import { getTranslations } from "next-intl/server"
import { requireAdmin } from "@/lib/auth/require-admin"
import { createClient } from "@/lib/supabase/server"
import { ShopDetailActions } from "./_components/ShopDetailActions"

export const instant = false

export default async function AdminShopDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await connection()
  await requireAdmin()

  const { id } = await params
  const supabase = await createClient()

  const { data: shop } = await supabase
    .from("shops")
    .select("id, name, slug, description, is_active, created_at, updated_at, owner_id, whatsapp_number, contact_email")
    .eq("id", id)
    .maybeSingle()

  if (!shop) notFound()

  // Email propriétaire via RPC
  const { data: ownerData } = await supabase.rpc("admin_get_user_emails", {
    p_user_ids: [shop.owner_id],
  })
  const ownerEmail = ownerData?.[0]?.email ?? "—"

  // Compteurs produits + dernières demandes
  const [{ count: totalProducts }, { count: publishedProducts }, { data: inquiries }] =
    await Promise.all([
      supabase.from("products").select("id", { count: "exact", head: true }).eq("shop_id", shop.id),
      supabase.from("products").select("id", { count: "exact", head: true }).eq("shop_id", shop.id).eq("status", "published"),
      supabase.from("inquiries").select("id, sender_name, sender_email, message, created_at").eq("shop_id", shop.id).order("created_at", { ascending: false }).limit(5),
    ])

  const t = await getTranslations("admin.shopDetail")

  return (
    <section className="space-y-6">
      <div>
        <Link href="/admin/boutiques" className="text-xs text-slate-500 hover:underline">
          ← {t("back")}
        </Link>
        <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mt-2">{shop.name}</h1>
        <p className="text-xs font-mono text-slate-500">{shop.slug}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Infos */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-5 space-y-3">
          <h2 className="text-sm font-semibold">{t("info")}</h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-[11px] uppercase text-slate-500">{t("owner")}</dt>
              <dd className="text-slate-900 dark:text-slate-100">{ownerEmail}</dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase text-slate-500">{t("status")}</dt>
              <dd>
                <span className={`text-[10px] px-1.5 py-0.5 rounded ${shop.is_active ? "bg-green-100 text-green-800" : "bg-slate-200 text-slate-700"}`}>
                  {shop.is_active ? "Active" : "Inactive"}
                </span>
              </dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase text-slate-500">{t("createdAt")}</dt>
              <dd className="tabular-nums">{new Date(shop.created_at).toLocaleString("fr-FR")}</dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase text-slate-500">{t("lastUpdated")}</dt>
              <dd className="tabular-nums">{new Date(shop.updated_at).toLocaleString("fr-FR")}</dd>
            </div>
          </dl>
          {shop.description && (
            <p className="text-sm text-slate-600 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-700">
              {shop.description}
            </p>
          )}
          <a
            href={`/${shop.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-sm text-blue-600 hover:underline"
          >
            {t("viewShop")}
          </a>
        </div>

        {/* Catalogue */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-5">
          <h2 className="text-sm font-semibold">{t("catalog")}</h2>
          <p className="text-2xl font-bold tabular-nums mt-2">{totalProducts ?? 0}</p>
          <p className="text-xs text-slate-500">
            {t("products", { count: publishedProducts ?? 0, total: totalProducts ?? 0 })}
          </p>
        </div>
      </div>

      {/* Actions */}
    <ShopDetailActions
    shopId={shop.id}
    shopSlug={shop.slug}
    shopName={shop.name}
    isActive={shop.is_active}
    />

      {/* Demandes récentes */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-5">
        <h2 className="text-sm font-semibold mb-3">{t("inquiries")}</h2>
        {inquiries && inquiries.length > 0 ? (
          <ul className="space-y-2 text-sm">
            {inquiries.map((i) => (
              <li key={i.id} className="border-b border-slate-100 dark:border-slate-700 pb-2 last:border-0">
                <p className="text-xs text-slate-500">{new Date(i.created_at).toLocaleString("fr-FR")}</p>
                <p className="text-slate-900 dark:text-slate-100">{i.sender_name ?? "—"} {i.sender_email && <span className="text-xs text-slate-500">({i.sender_email})</span>}</p>
                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">{i.message}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-slate-500">{t("noInquiries")}</p>
        )}
      </div>
    </section>
  )
}