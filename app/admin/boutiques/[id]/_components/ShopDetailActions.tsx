"use client"

import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import { useTranslations } from "next-intl"
import { toggleShopActive } from "../actions"

export function ShopDetailActions({
  shopId,
  shopSlug,
  shopName,
  isActive,
}: {
  shopId: string
  shopSlug: string
  shopName: string
  isActive: boolean
}) {
  const t = useTranslations("admin.shopDetail")
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [typedSlug, setTypedSlug] = useState("")

  function handleConfirm() {
    if (typedSlug !== shopSlug) return
    setError(null)
    startTransition(async () => {
      const result = await toggleShopActive(shopId, !isActive)
      if (!result.success) setError(result.error)
      else {
        setModalOpen(false)
        setTypedSlug("")
        router.refresh()
      }
    })
  }

  return (
    <>
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-5">
        <p className="text-xs text-slate-600 dark:text-slate-400 mb-3">
          {isActive ? t("deactivateWarning") : t("activateWarning")}
        </p>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className={`px-4 py-2 rounded-lg text-sm font-medium ${
            isActive
              ? "bg-red-600 text-white hover:bg-red-700"
              : "bg-green-600 text-white hover:bg-green-700"
          }`}
        >
          {isActive ? t("deactivate") : t("activate")}
        </button>
        {error && <p role="alert" className="text-sm text-red-600 mt-2">{error}</p>}
      </div>

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-slate-800 rounded-xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {isActive ? t("deactivate") : t("activate")}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {isActive ? t("deactivateWarning") : t("activateWarning")}
            </p>
            <p className="text-sm">
              {t("confirmTyping")} <code className="font-mono bg-slate-100 dark:bg-slate-900 px-1.5 py-0.5 rounded">{shopSlug}</code>
            </p>
            <input
              type="text"
              value={typedSlug}
              onChange={(e) => setTypedSlug(e.target.value)}
              placeholder={shopSlug}
              className="w-full px-3 py-2 border rounded-lg text-sm font-mono"
              autoFocus
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="flex-1 px-4 py-2 rounded-lg text-sm border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700"
              >
                {t("cancel")}
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                disabled={typedSlug !== shopSlug || isPending}
                className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium text-white ${
                  isActive ? "bg-red-600 hover:bg-red-700" : "bg-green-600 hover:bg-green-700"
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {isPending ? "…" : isActive ? t("deactivate") : t("activate")}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}