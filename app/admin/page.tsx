import { connection } from "next/server"
import Link from "next/link"
import { getTranslations } from "next-intl/server"
import { requireAdmin } from "@/lib/auth/require-admin"
import { createClient } from "@/lib/supabase/server"

export const instant = false

export default async function AdminOverviewPage() {
  await connection()
  await requireAdmin()

  const supabase = await createClient()
  const t = await getTranslations("admin.overview")

  // 5 counts en parallèle — RLS admin permet de tout voir
  const [
    { count: activeShops },
    { count: inactiveShops },
    { count: totalProducts },
    { count: totalInquiries },
    { count: totalAdmins },
    { data: recentShops },
    { data: recentActivity },
  ] = await Promise.all([
    supabase.from("shops").select("id", { count: "exact", head: true }).eq("is_active", true),
    supabase.from("shops").select("id", { count: "exact", head: true }).eq("is_active", false),
    supabase.from("products").select("id", { count: "exact", head: true }),
    supabase.from("inquiries").select("id", { count: "exact", head: true }),
    supabase.from("platform_admins").select("user_id", { count: "exact", head: true }).is("revoked_at", null),
    supabase
      .from("shops")
      .select("id, name, slug, is_active, created_at")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("admin_audit_log")
      .select("id, action, target_id, created_at")
      .order("created_at", { ascending: false })
      .limit(5),
  ])

  const kpis = [
    { label: t("activeShops"), value: activeShops ?? 0, accent: "text-green-600 dark:text-green-400" },
    { label: t("inactiveShops"), value: inactiveShops ?? 0, accent: "text-orange-600 dark:text-orange-400" },
    { label: t("totalProducts"), value: totalProducts ?? 0, accent: "text-slate-900 dark:text-slate-100" },
    { label: t("totalInquiries"), value: totalInquiries ?? 0, accent: "text-slate-900 dark:text-slate-100" },
    { label: t("totalAdmins"), value: totalAdmins ?? 0, accent: "text-blue-600 dark:text-blue-400" },
  ]

  return (
    <section className="space-y-8">
      <header>
        <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">{t("title")}</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{t("subtitle")}</p>
      </header>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {kpis.map((k) => (
          <div
            key={k.label}
            className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-4"
          >
            <p className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">{k.label}</p>
            <p className={`text-3xl font-bold mt-2 tabular-nums ${k.accent}`}>{k.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Boutiques récentes */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-4">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">{t("recentShops")}</h2>
          {recentShops && recentShops.length > 0 ? (
            <ul className="space-y-2">
              {recentShops.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-2 text-sm">
                  <Link href={`/admin/boutiques/${s.id}`} className="truncate hover:underline">
                    {s.name}
                  </Link>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded ${s.is_active ? "bg-green-100 text-green-800" : "bg-slate-200 text-slate-700"}`}>
                    {s.is_active ? "●" : "○"}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-500">—</p>
          )}
        </div>

        {/* Activité récente */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-4">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">{t("recentActivity")}</h2>
          {recentActivity && recentActivity.length > 0 ? (
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
              {recentActivity.map((a) => (
                <li key={a.id} className="flex items-center justify-between">
                  <span>{a.action}</span>
                  <span className="tabular-nums">{new Date(a.created_at).toLocaleDateString("fr-FR")}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-500">{t("noRecentActivity")}</p>
          )}
        </div>
      </div>
    </section>
  )
}