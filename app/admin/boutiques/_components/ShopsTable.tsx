"use client"

import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useState, useTransition } from "react"
import { useTranslations } from "next-intl"
import type { AdminShopRow } from "@/lib/types/admin"
import { toggleShopActive } from "../[id]/actions"

export function ShopsTable({
  rows,
  page,
  totalPages,
  initialSearch,
  initialStatus,
}: {
  rows: AdminShopRow[]
  page: number
  totalPages: number
  initialSearch: string
  initialStatus: string
}) {
  const t = useTranslations("admin.shops")
  const router = useRouter()
  const searchParams = useSearchParams()
  const [search, setSearch] = useState(initialSearch)
  const [status, setStatus] = useState(initialStatus)
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  function applyFilters(updates: { q?: string; status?: string }) {
    const params = new URLSearchParams(searchParams.toString())
    if (updates.q !== undefined) {
      if (updates.q) params.set("q", updates.q)
      else params.delete("q")
    }
    if (updates.status !== undefined) {
      if (updates.status && updates.status !== "all") params.set("status", updates.status)
      else params.delete("status")
    }
    params.delete("page")
    router.push(`/admin/boutiques?${params.toString()}`)
  }

  function handleToggle(shopId: string, currentActive: boolean) {
    const message = currentActive ? t("deactivateConfirm") : t("activateConfirm")
    if (!confirm(message)) return
    setError(null)
    startTransition(async () => {
      const result = await toggleShopActive(shopId, !currentActive)
      if (!result.success) setError(result.error)
      else router.refresh()
    })
  }

  return (
    <div className="space-y-4">
      {/* Filtres */}
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") applyFilters({ q: search }) }}
          placeholder={t("search")}
          className="flex-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm"
        />
        <select
          value={status}
          onChange={(e) => { setStatus(e.target.value); applyFilters({ status: e.target.value }) }}
          className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm"
        >
          <option value="all">{t("filterAll")}</option>
          <option value="active">{t("filterActive")}</option>
          <option value="inactive">{t("filterInactive")}</option>
        </select>
      </div>

      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

      {rows.length === 0 ? (
        <div className="border border-dashed rounded-lg p-8 text-center text-sm text-slate-500">
          {t("empty")}
        </div>
      ) : (
        <div className="overflow-x-auto bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-slate-900 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <tr>
                <th className="text-left px-4 py-2">{t("colName")}</th>
                <th className="text-left px-4 py-2 hidden md:table-cell">{t("colOwner")}</th>
                <th className="text-left px-4 py-2">{t("colStatus")}</th>
                <th className="text-right px-4 py-2 hidden sm:table-cell">{t("colProducts")}</th>
                <th className="text-left px-4 py-2 hidden lg:table-cell">{t("colCreated")}</th>
                <th className="text-right px-4 py-2">{t("colActions")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.id} className="border-t border-slate-100 dark:border-slate-700">
                  <td className="px-4 py-2">
                    <Link href={`/admin/boutiques/${s.id}`} className="font-medium hover:underline text-slate-900 dark:text-slate-100">
                      {s.name}
                    </Link>
                    <p className="text-[11px] text-slate-500 font-mono">{s.slug}</p>
                  </td>
                  <td className="px-4 py-2 hidden md:table-cell text-slate-600 dark:text-slate-400 text-xs">
                    {s.owner_email ?? "—"}
                  </td>
                  <td className="px-4 py-2">
                    <span className={`text-[10px] px-1.5 py-0.5 rounded ${s.is_active ? "bg-green-100 text-green-800" : "bg-slate-200 text-slate-700"}`}>
                      {s.is_active ? t("statusActive") : t("statusInactive")}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-right tabular-nums hidden sm:table-cell">{s.product_count}</td>
                  <td className="px-4 py-2 hidden lg:table-cell text-xs text-slate-500 tabular-nums">
                    {new Date(s.created_at).toLocaleDateString("fr-FR")}
                  </td>
                  <td className="px-4 py-2 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/boutiques/${s.id}`}
                        className="text-xs px-2 py-1 rounded border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700"
                      >
                        {t("view")}
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleToggle(s.id, s.is_active)}
                        disabled={isPending}
                        className={`text-xs px-2 py-1 rounded border ${
                          s.is_active
                            ? "border-red-300 text-red-600 hover:bg-red-50"
                            : "border-green-300 text-green-700 hover:bg-green-50"
                        } disabled:opacity-50`}
                      >
                        {s.is_active ? t("deactivate") : t("activate")}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>{t("page", { current: page, total: totalPages })}</span>
          <div className="flex gap-2">
            {page > 1 && (
              <Link
                href={`/admin/boutiques?page=${page - 1}`}
                className="px-2 py-1 rounded border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700"
              >
                ←
              </Link>
            )}
            {page < totalPages && (
              <Link
                href={`/admin/boutiques?page=${page + 1}`}
                className="px-2 py-1 rounded border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700"
              >
                →
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  )
}