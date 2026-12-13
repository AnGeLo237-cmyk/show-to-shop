// =============================================================================
// PAGE ADMIN — Journal d'audit
// -----------------------------------------------------------------------------
// Liste append-only de toutes les actions admin.
//
// ⚠️ Les résultats de RPC sont castés explicitement (`as AdminUserEmail[]`).
// =============================================================================

import { connection } from "next/server"
import { getTranslations } from "next-intl/server"
import { requireAdmin } from "@/lib/auth/require-admin"
import { createClient } from "@/lib/supabase/server"
import type { AdminAction, AdminUserEmail } from "@/lib/types/admin"

export const instant = false

const PAGE_SIZE = 50

interface AuditLogRaw {
  id: string
  admin_id: string | null
  action: AdminAction
  target_type: string
  target_id: string | null
  metadata: Record<string, unknown>
  created_at: string
}

export default async function AdminAuditPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>
}) {
  await connection()
  await requireAdmin()

  const params = await searchParams
  const page = Math.max(1, parseInt(params.page ?? "1", 10) || 1)
  const supabase = await createClient()
  const t = await getTranslations("admin.audit")

  const from = (page - 1) * PAGE_SIZE
  const to = from + PAGE_SIZE - 1

  const { data: logsRaw, count } = await supabase
    .from("admin_audit_log")
    .select(
      "id, admin_id, action, target_type, target_id, metadata, created_at",
      { count: "exact" }
    )
    .order("created_at", { ascending: false })
    .range(from, to)

  // ✅ Cast explicite
  const logs = (logsRaw ?? []) as AuditLogRaw[]

  // --- Emails des admins concernés -----------------------------------------
  const adminIds = [
    ...new Set(logs.map((l) => l.admin_id).filter((id): id is string => id !== null)),
  ]

  const { data: adminEmailsRaw } = adminIds.length > 0
    ? await supabase.rpc("admin_get_user_emails", { p_user_ids: adminIds })
    : { data: [] as AdminUserEmail[] }

  const adminEmails = (adminEmailsRaw ?? []) as AdminUserEmail[]

  const emailMap = new Map<string, string>(
    adminEmails.map((e) => [e.id, e.email])
  )

  // --- Libellés traduits ---------------------------------------------------
  const ACTION_LABELS: Record<AdminAction, string> = {
    shop_activated: t("actionShopActivated"),
    shop_deactivated: t("actionShopDeactivated"),
    admin_granted: t("actionAdminGranted"),
    admin_revoked: t("actionAdminRevoked"),
  }

  const totalPages = Math.ceil((count ?? 0) / PAGE_SIZE)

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

      {logs.length === 0 ? (
        <div className="border border-dashed rounded-lg p-8 text-center text-sm text-slate-500">
          {t("empty")}
        </div>
      ) : (
        <div className="overflow-x-auto bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-slate-900 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="text-left px-4 py-2">{t("colDate")}</th>
                <th className="text-left px-4 py-2">{t("colAdmin")}</th>
                <th className="text-left px-4 py-2">{t("colAction")}</th>
                <th className="text-left px-4 py-2 hidden md:table-cell">
                  {t("colTarget")}
                </th>
              </tr>
            </thead>
            <tbody>
              {logs.map((l) => (
                <tr
                  key={l.id}
                  className="border-t border-slate-100 dark:border-slate-700"
                >
                  <td className="px-4 py-2 text-xs text-slate-500 tabular-nums">
                    {new Date(l.created_at).toLocaleString("fr-FR")}
                  </td>
                  <td className="px-4 py-2 text-slate-700 dark:text-slate-300">
                    {l.admin_id ? emailMap.get(l.admin_id) ?? "—" : "—"}
                  </td>
                  <td className="px-4 py-2">
                    <span className="text-xs px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200">
                      {ACTION_LABELS[l.action] ?? l.action}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-xs font-mono text-slate-500 hidden md:table-cell">
                    {l.target_type} / {l.target_id?.slice(0, 8)}…
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
          {page > 1 && (
            <a
              href={`?page=${page - 1}`}
              className="px-2 py-1 rounded border border-slate-300 hover:bg-slate-50"
            >
              ←
            </a>
          )}
          <span>
            Page {page} / {totalPages}
          </span>
          {page < totalPages && (
            <a
              href={`?page=${page + 1}`}
              className="px-2 py-1 rounded border border-slate-300 hover:bg-slate-50"
            >
              →
            </a>
          )}
        </div>
      )}
    </section>
  )
}