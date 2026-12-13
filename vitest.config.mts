// vitest.config.mts
// =============================================================================
// CONFIGURATION VITEST POUR NEXT.JS
// -----------------------------------------------------------------------------
// - `tsconfigPaths()` permet de résoudre les alias comme `@/lib/...`
// - `react()` active le support JSX/TSX pour les tests de composants
// - `environment: "jsdom"` simule un DOM pour tester des composants React
// =============================================================================

import { defineConfig } from "vitest/config"
import react from "@vitejs/plugin-react"

export default defineConfig({
  plugins: [react()],
  resolve: {
    tsconfigPaths: true,
  },  
  test: {
    environment: "jsdom",
    globals: true, // permet d'utiliser describe/it/expect sans import
    setupFiles: ["./vitest.setup.ts"], // fichier de setup optionnel
    //
    include: [
      "**/*.test.ts",
      "**/*.test.tsx",
    ],    
    // ✅ CRUCIAL : exclure les tests Playwright (e2e/) et les dossiers
    //    générés. Sans cela, Vitest tente d'exécuter les .spec.ts de
    //    Playwright, ce qui lève "Playwright Test did not expect test()".
    exclude: [
      "**/node_modules/**",
      "**/dist/**",
      "**/.next/**",
      "**/coverage/**",
      "**/e2e/**",              // ← tests Playwright
      "**/playwright-report/**",
      "**/test-results/**",
    ],    
  },
})