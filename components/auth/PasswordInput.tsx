// =============================================================================
// PASSWORD INPUT — Input mot de passe avec icône œil (show/hide)
// -----------------------------------------------------------------------------
// ⚠️ Structure importante : le bouton œil est HORS du <label>.
//
//    Si le bouton est DANS le <label>, le nom accessible de l'input devient
//    la concaténation du label + de l'aria-label du bouton
//    (ex: "Mot de passe Afficher le mot de passe"), ce qui casse :
//      · l'accessibilité (lecteurs d'écran)
//      · les sélecteurs Playwright getByLabel()
//
//    Le <label> ne contient donc QUE le texte, associé à l'input via htmlFor.
// =============================================================================

"use client"

import { useState, type InputHTMLAttributes } from "react"
import { useTranslations } from "next-intl"

interface PasswordInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: string
  errorCode?: string | null
  hint?: string
  autoComplete?: "new-password" | "current-password"
}

export function PasswordInput({
  label,
  errorCode,
  hint,
  id = "password",
  name,
  autoComplete = "current-password",
  ...props
}: PasswordInputProps) {
  const tErrors = useTranslations("auth.errors")
  const tPassword = useTranslations("auth.passwordInput")
  const [visible, setVisible] = useState(false)

  const finalName = name ?? id

  return (
    <div className="block">
      {/* ✅ <label> SÉPARÉ — ne contient QUE le texte, pas le bouton */}
      <label
        htmlFor={id}
        className="block text-sm font-medium mb-1 text-on-surface"
      >
        {label}
      </label>

      {/* ✅ Wrapper visuel (input + bouton) hors du <label> */}
      <div className="relative">
        <input
          id={id}
          name={finalName}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          aria-invalid={!!errorCode}
          aria-describedby={
            errorCode ? `${id}-error` : hint ? `${id}-hint` : undefined
          }
          className={`w-full pl-3 pr-10 py-2.5 rounded-lg border bg-surface text-on-surface text-sm
                     focus:outline-none focus:ring-2 focus:ring-primary/50
                     ${
                       errorCode
                         ? "border-red-400 focus:border-red-500"
                         : "border-border focus:border-primary"
                     }`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? tPassword("hide") : tPassword("show")}
          aria-pressed={visible}
          tabIndex={-1}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-on-surface-muted hover:text-on-surface rounded"
        >
          {visible ? (
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
              <line x1="1" y1="1" x2="23" y2="23" />
            </svg>
          ) : (
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          )}
        </button>
      </div>

      {hint && !errorCode && (
        <span
          id={`${id}-hint`}
          className="block text-xs text-on-surface-muted mt-1"
        >
          {hint}
        </span>
      )}
      {errorCode && (
        <span
          id={`${id}-error`}
          role="alert"
          className="block text-xs text-red-600 mt-1"
        >
          {tErrors(errorCode)}
        </span>
      )}
    </div>
  )
}