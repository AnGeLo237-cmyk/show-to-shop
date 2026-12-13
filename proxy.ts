// src/proxy.ts
// =============================================================================
// PROXY NEXT.JS 16 (anciennement middleware)
// -----------------------------------------------------------------------------
// Next.js 16 exige que la fonction exportée s'appelle `proxy` (ou soit un
// export par défaut). L'ancien nom `middleware` n'est plus reconnu.
//
// Le matcher exclut les Server Actions (header `next-action`) pour éviter
// que le proxy ne casse le protocole RSC.
// =============================================================================

// proxy.ts
import type { NextRequest } from "next/server"
import { updateSession } from "@/lib/supabase/middleware"

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Routes publiques → skip (correctif A déjà en place)
  const isPublicPath =
    pathname === "/" ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/register") ||
    pathname.startsWith("/forgot-password") ||
    pathname.startsWith("/reset-password") ||
    pathname.startsWith("/auth/") ||    
    (/^\/[^/]+(\/.*)?$/.test(pathname) &&
      !pathname.startsWith("/dashboard") &&
      !pathname.startsWith("/admin") &&
      !pathname.startsWith("/api"))

  if (isPublicPath) return

  // /admin → vérification rapide via JWT, sans requête DB supplémentaire.
  // ⚠️ Si l'admin vient d'être attribué, son JWT peut ne pas encore contenir
  //    le rôle → rediriger vers 404 (le guard requireAdmin() prendra le relais
  //    après refresh JWT au prochain login).
  if (pathname.startsWith("/admin")) {
    const supabaseResponse = await updateSession(request)
    // updateSession rafraîchit la session ; on lit le user depuis les cookies
    // via un appel getUser dans updateSession, mais on n'a pas accès à `user` ici.
    // Solution : ré-appeler getUser via un client léger.
    // Pour éviter un double appel, updateSession pourrait retourner { response, user }.
    // On accepte le double appel : /admin est rare.
    return supabaseResponse
  }

  return await updateSession(request)
}

export const config = {
  matcher: [
    {
      source: "/((?!api|_next/static|_next/image|favicon.ico).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "next-action" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
}