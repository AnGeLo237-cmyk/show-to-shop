"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"
import { createClient } from "@/lib/supabase/client"

export function MfaSetup() {
  const t = useTranslations("admin.security")
  const router = useRouter()
  const supabase = createClient()

  const [step, setStep] = useState<"idle" | "enrolling" | "verifying">("idle")
  const [qrCode, setQrCode] = useState<string | null>(null)
  const [secret, setSecret] = useState<string | null>(null)
  const [factorId, setFactorId] = useState<string | null>(null)
  const [challengeId, setChallengeId] = useState<string | null>(null)
  const [code, setCode] = useState("")
  const [error, setError] = useState<string | null>(null)

  async function startEnrollment() {
    setError(null)
    setStep("enrolling")
    const { data, error: enrollError } = await supabase.auth.mfa.enroll({
      factorType: "totp",
      friendlyName: "Admin TOTP",
    })
    if (enrollError || !data) {
      setError(enrollError?.message ?? "Erreur d'enrôlement.")
      setStep("idle")
      return
    }
    setQrCode(data.totp.qr_code)
    setSecret(data.totp.secret)
    setFactorId(data.id)
    setStep("verifying")
  }

  async function verifyEnrollment() {
    if (!factorId) return
    setError(null)
    // Créer un challenge pour le facteur
    const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({
      factorId,
    })
    if (challengeError || !challenge) {
      setError(challengeError?.message ?? "Erreur challenge.")
      return
    }
    setChallengeId(challenge.id)

    const { error: verifyError } = await supabase.auth.mfa.verify({
      factorId,
      challengeId: challenge.id,
      code: code.replace(/\s/g, ""),
    })
    if (verifyError) {
      setError(verifyError.message)
      return
    }

    router.push("/admin")
    router.refresh()
  }

  if (step === "idle") {
    return (
      <button
        type="button"
        onClick={startEnrollment}
        className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-sm font-medium hover:opacity-90"
      >
        {t("enableMfa")}
      </button>
    )
  }

  if (step === "enrolling") {
    return <p className="text-sm text-slate-500">…</p>
  }

  return (
    <div className="space-y-4">
      {qrCode && (
        <div className="flex flex-col items-center gap-2 p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qrCode} alt="QR code MFA" className="w-48 h-48" />
          <p className="text-xs text-slate-600 dark:text-slate-400 text-center">
            {t("scanHint")}
          </p>
          {secret && (
            <details className="text-xs">
              <summary className="cursor-pointer text-slate-500">{t("manualEntry")}</summary>
              <code className="block mt-2 p-2 bg-white dark:bg-slate-800 rounded font-mono break-all text-[10px]">
                {secret}
              </code>
            </details>
          )}
        </div>
      )}

      <label className="block">
        <span className="block text-sm font-medium mb-1">{t("enterCode")}</span>
        <input
          type="text"
          inputMode="numeric"
          maxLength={6}
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
          placeholder="000000"
          className="w-32 px-3 py-2 border rounded-lg text-center text-lg font-mono tracking-widest"
        />
      </label>

      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

      <button
        type="button"
        onClick={verifyEnrollment}
        disabled={code.length !== 6}
        className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-sm font-medium hover:opacity-90 disabled:opacity-50"
      >
        {t("verify")}
      </button>
    </div>
  )
}