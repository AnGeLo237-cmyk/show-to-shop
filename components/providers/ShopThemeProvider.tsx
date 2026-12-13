// =============================================================================
// SHOP THEME PROVIDER — Provider unifié pour vitrine et dashboard
// -----------------------------------------------------------------------------
// Applique le thème d'une boutique via :
//   · une CSS variable --primary posée sur <html>
//   · une classe .dark posée sur <html> selon le mode
//
// ⚠️ NE PAS utiliser next-themes : le script inline de next-themes entre en
//    conflit avec ce provider et ne se réexécute pas quand les props changent.
//
// ⚠️ NETTOYAGE au démontage : on retire les styles inline et la classe .dark
//    pour éviter que la vitrine "contamine" le dashboard (ou inversement).
// =============================================================================

"use client"

import { useEffect, type ReactNode } from "react"
import type { ThemeMode } from "@/lib/types/shop"

interface ShopThemeProviderProps {
  children: ReactNode
  /** Couleur principale en hexadécimal (ex : "#3ecf8e") */
  primaryColor: string
  /** Mode : light | dark | system */
  themeMode: ThemeMode
}

export function ShopThemeProvider({
  children,
  primaryColor,
  themeMode,
}: ShopThemeProviderProps) {
  useEffect(() => {
    const root = document.documentElement

    // --- Couleur principale -------------------------------------------------
    // Style inline : priorité maximale, survit aux re-renders, écrasable
    // explicitement au démontage.
    root.style.setProperty("--primary", primaryColor)

    // --- Mode clair/sombre --------------------------------------------------
    // Applique la classe .dark sur <html>. La variable color-scheme est gérée
    // par globals.css (html.dark { color-scheme: dark; }).
    const applyDark = (isDark: boolean) => {
      root.classList.toggle("dark", isDark)
    }

    if (themeMode === "dark") {
      applyDark(true)
    } else if (themeMode === "light") {
      applyDark(false)
    } else {
      // mode "system" : suit l'OS, avec écoute des changements
      const mq = window.matchMedia("(prefers-color-scheme: dark)")
      applyDark(mq.matches)
      const handler = (e: MediaQueryListEvent) => applyDark(e.matches)
      mq.addEventListener("change", handler)

      // Cleanup spécifique au mode system
      return () => {
        mq.removeEventListener("change", handler)
        root.style.removeProperty("--primary")
        root.classList.remove("dark")
      }
    }

    // --- Cleanup commun (light / dark) -------------------------------------
    // Quand on quitte ce provider (navigation), on retire le style inline et
    // la classe .dark pour ne pas contaminer la page suivante.
    return () => {
      root.style.removeProperty("--primary")
      root.classList.remove("dark")
    }
  }, [themeMode, primaryColor])

  return <>{children}</>
}