// =============================================================================
// CLIENT SUPABASE — SERVEUR
// -----------------------------------------------------------------------------
// Ce fichier crée une instance Supabase utilisable dans :
//   - les Server Components (fichiers sans "use client")
//   - les Server Actions ("use server")
//   - les Route Handlers (app/api/.../route.ts)
//
// Il lit la session depuis les COOKIES de la requête entrante. C'est ce qui
// permet à RLS de savoir "qui parle" côté serveur, même lors du rendu d'une
// page publique ou de l'exécution d'une action protégée.
//
// Usage type (Server Component) :
//   import { createClient } from '@/lib/supabase/server'
//   const supabase = await createClient()
//   const { data: { user } } = await supabase.auth.getUser()
//
// ⚠️ La fonction est ASYNC : `cookies()` de Next.js 15+ est asynchrone.
//    Toujours faire `await createClient()`.
// =============================================================================

import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"

// ✅ fetch avec timeout plus long + 1 retry pour les erreurs réseau
async function fetchWithRetry(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> {
  const MAX_ATTEMPTS = 2
  const TIMEOUT_MS = 30_000

  let lastError: unknown
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS)

    try {
      const response = await fetch(input, {
        ...init,
        signal: controller.signal,
      })
      clearTimeout(timeout)
      return response
    } catch (err) {
      clearTimeout(timeout)
      lastError = err
      if (attempt < MAX_ATTEMPTS - 1) {
        await new Promise((r) => setTimeout(r, 1000))
      }
    }
  }
  throw lastError
}

export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Silencieux : géré par le middleware
          }
        },
      },
      global: {
        fetch: fetchWithRetry,  // ✅ utilise notre fetch custom
      },
    }
  )
}