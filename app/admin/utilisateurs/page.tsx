import { connection } from "next/server"
import { getTranslations } from "next-intl/server"
import { requireAdmin } from "@/lib/auth/require-admin"
import { createClient } from "@/lib/supabase/server"
import type { AdminUserListRow, PlatformAdmin } from "@/lib/types/admin"

export const instant = false

export default async function AdminUsersPage() {
  await connection()
  await requireAdmin()

  const supabase = await createClient()
  const t = await getTranslations("admin.users")

  const [{ data: adminsRaw }, { data: usersRaw }] = await Promise.all([
    supabase.from("platform_admins").select("user_id").is("revoked_at", null),
    supabase.rpc("admin_list_users", { p_limit: 200 }),
  ])

  // ✅ Casts explicites
  const admins = (adminsRaw ?? []) as Array<Pick<PlatformAdmin, "user_id">>
  const users = (usersRaw ?? []) as AdminUserListRow[]

  const adminIds = new Set(admins.map((a) => a.user_id))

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

      {users.length === 0 ? (
        <div className="border border-dashed rounded-lg p-8 text-center text-sm text-slate-500">
          {t("empty")}
        </div>
      ) : (
        <div className="overflow-x-auto bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-slate-900 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="text-left px-4 py-2">{t("colEmail")}</th>
                <th className="text-right px-4 py-2">{t("colShops")}</th>
                <th className="text-left px-4 py-2">{t("colCreated")}</th>
                <th className="text-left px-4 py-2">{t("colAdmin")}</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr
                  key={u.id}
                  className="border-t border-slate-100 dark:border-slate-700"
                >
                  <td className="px-4 py-2 text-slate-900 dark:text-slate-100">
                    {u.email}
                  </td>
                  <td className="px-4 py-2 text-right tabular-nums">
                    {u.shop_count}
                  </td>
                  <td className="px-4 py-2 text-xs text-slate-500 tabular-nums">
                    {new Date(u.created_at).toLocaleDateString("fr-FR")}
                  </td>
                  <td className="px-4 py-2">
                    {adminIds.has(u.id) ? (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-100 text-blue-800">
                        {t("isAdmin")}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">
                        {t("notAdmin")}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}