// =============================================================================
// CONSTRUCTION D'URL DE CALLBACK (confirmation, recovery…)
// -----------------------------------------------------------------------------
// Fonctionne en dev (localhost) et en prod (domaine Vercel).
// Lit les headers de la requête pour reconstruire l'origine absolue.
// =============================================================================

import { headers } from "next/headers"

export async function buildAuthCallbackUrl(
  path = "/auth/callback"
): Promise<string> {
  const headersList = await headers()
  const origin = headersList.get("origin")
  const host = headersList.get("host")
  const proto = headersList.get("x-forwarded-proto") ?? "http"

  const base =
    origin ??
    (host ? `${proto}://${host}` : process.env.NEXT_PUBLIC_SITE_URL ?? "")

  return `${base.replace(/\/$/, "")}${path}`
}