"use client"

import { useTranslations } from "next-intl"
import type { InputHTMLAttributes } from "react"

interface EmailInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: string
  errorCode?: string | null
  hint?: string
}

export function EmailInput({
  label,
  errorCode,
  hint,
  id = "email",
  name,
  ...props
}: EmailInputProps) {
  const tErrors = useTranslations("auth.errors")
  const finalName = name ?? id

  return (
    <div className="block">
      <label
        htmlFor={id}
        className="block text-sm font-medium mb-1 text-on-surface"
      >
        {label}
      </label>
      <input
        id={id}
        name={finalName}
        type="email"
        autoComplete="email"
        aria-invalid={!!errorCode}
        aria-describedby={
          errorCode ? `${id}-error` : hint ? `${id}-hint` : undefined
        }
        className={`w-full px-3 py-2.5 rounded-lg border bg-surface text-on-surface text-sm
                   focus:outline-none focus:ring-2 focus:ring-primary/50
                   ${
                     errorCode
                       ? "border-red-400 focus:border-red-500"
                       : "border-border focus:border-primary"
                   }`}
        {...props}
      />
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