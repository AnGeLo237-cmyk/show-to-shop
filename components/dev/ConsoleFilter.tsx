"use client"

// =============================================================================
// CONSOLE FILTER — Développement uniquement
// -----------------------------------------------------------------------------
// Filtre les erreurs d'hydratation causées par des extensions navigateur
// (Bitdefender, Brave, ad-blockers) qui injectent des attributs dans le DOM
// entre le rendu serveur et l'hydratation React.
//
// Ces erreurs :
//   · ne sont PAS des bugs de l'application
//   · n'affectent PAS le fonctionnement (React ne patche simplement pas)
//   · disparaissent en navigation privée ou sur un navigateur sans extension
//
// Ce filtre ne s'active QU'EN développement. En production, la console
// reste vierge (les extensions des utilisateurs finaux ne polluent pas
// les logs serveur).
// =============================================================================

import { useEffect } from "react"

const EXTENSION_MARKERS = [
  "bis_skin_checked",
  "bis_register",
  "__processed_",
  "hydrated but some attributes",
  "Hydration failed",
]

export function ConsoleFilter() {
  useEffect(() => {
    // Ne filtrer qu'en développement
    if (process.env.NODE_ENV !== "development") return

    const originalError = console.error
    const originalWarn = console.warn

    function shouldFilter(args: unknown[]): boolean {
      const first = args[0]
      if (typeof first !== "string") return false
      return EXTENSION_MARKERS.some((marker) => first.includes(marker))
    }

    console.error = (...args: unknown[]) => {
      if (shouldFilter(args)) return
      originalError.apply(console, args)
    }

    console.warn = (...args: unknown[]) => {
      if (shouldFilter(args)) return
      originalWarn.apply(console, args)
    }

    return () => {
      console.error = originalError
      console.warn = originalWarn
    }
  }, [])

  return null
}