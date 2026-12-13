// =============================================================================
// LAYOUT (auth) — pages d'authentification centrées
// -----------------------------------------------------------------------------
// S'applique à /login, /register, /forgot-password, /reset-password.
// Le RootLayout parent fournit déjà NextIntlClientProvider + skip link.
//
// ⚠️ `instant = false` car on lit la locale (cookies) à chaque requête.
// =============================================================================

import { connection } from "next/server"

export const instant = false

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await connection()

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-surface-muted">
      {children}
    </div>
  )
}