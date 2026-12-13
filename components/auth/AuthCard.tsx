// =============================================================================
// AUTH CARD — Carte visuelle réutilisable pour les pages d'authentification
// -----------------------------------------------------------------------------
// Layout commun : logo, titre, sous-titre, contenu (children), pied de page.
// Utilisée par /login, /register, /forgot-password, /reset-password.
// =============================================================================

import Link from "next/link"
import type { ReactNode } from "react"

export function AuthCard({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string
  subtitle?: string
  children: ReactNode
  footer?: ReactNode
}) {
  return (
    <div className="w-full max-w-md">
      {/* Logo (retour à l'accueil) */}
      <div className="text-center mb-6">
        <Link
          href="/"
          className="inline-block text-2xl font-bold text-on-surface hover:opacity-80"
        >
          ShowToShop
        </Link>
      </div>

      {/* Carte */}
      <div className="bg-surface border border-border rounded-2xl shadow-sm p-6 sm:p-8">
        <header className="mb-6 text-center">
          <h1 className="text-xl sm:text-2xl font-bold text-on-surface">
            {title}
          </h1>
          {subtitle && (
            <p className="text-sm text-on-surface-muted mt-1">{subtitle}</p>
          )}
        </header>

        {children}
      </div>

      {/* Pied de page */}
      {footer && (
        <div className="mt-4 text-center text-sm text-on-surface-muted">
          {footer}
        </div>
      )}
    </div>
  )
}