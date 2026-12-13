"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"
import { createClient } from "@/lib/supabase/client"

export function MfaDisable({ factorId }: { factorId: string }) {
  const t = useTranslations("admin.security")
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleDisable() {
    if (!confirm(t("disableConfirm"))) return
    setLoading(true)
    setError(null)
    const { error: unenrollError } = await supabase.auth.mfa.unenroll({ factorId })
    if (unenrollError) {
      setError(unenrollError.message)
      setLoading(false)
      return
    }
    router.refresh()
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-green-700 dark:text-green-400 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-green-500" />
        {t("mfaEnabled")}
      </p>
      <button
        type="button"
        onClick={handleDisable}
        disabled={loading}
        className="text-xs px-3 py-1.5 rounded border border-red-300 text-red-600 hover:bg-red-50 disabled:opacity-50"
      >
        {t("disableMfa")}
      </button>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  )
}