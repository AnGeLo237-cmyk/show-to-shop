"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"
import { createClient } from "@/lib/supabase/client"

export function MfaChallenge() {
  const t = useTranslations("admin.security")
  const router = useRouter()
  const supabase = createClient()
  const [code, setCode] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    // Récupérer le facteur TOTP actif
    const { data: factors } = await supabase.auth.mfa.listFactors()
    const factor = factors?.totp.find((f) => f.status === "verified")
    if (!factor) {
      setError(t("noFactorError"))
      setLoading(false)
      return
    }

    // Challenge + verify
    const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({
      factorId: factor.id,
    })
    if (challengeError || !challenge) {
      setError(challengeError?.message ?? "Erreur challenge.")
      setLoading(false)
      return
    }

    const { error: verifyError } = await supabase.auth.mfa.verify({
      factorId: factor.id,
      challengeId: challenge.id,
      code: code.replace(/\s/g, ""),
    })
    if (verifyError) {
      setError(verifyError.message)
      setLoading(false)
      return
    }

    router.push("/admin")
    router.refresh()
  }

  return (
    <form onSubmit={handleVerify} className="space-y-4">
      <label className="block">
        <span className="block text-sm font-medium mb-1">{t("enterCode")}</span>
        <input
          type="text"
          inputMode="numeric"
          maxLength={6}
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
          autoFocus
          className="w-full px-3 py-3 border rounded-lg text-center text-2xl font-mono tracking-widest"
          placeholder="000000"
        />
      </label>

      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={code.length !== 6 || loading}
        className="w-full px-4 py-3 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-sm font-medium hover:opacity-90 disabled:opacity-50"
      >
        {loading ? "…" : t("verify")}
      </button>
    </form>
  )
}