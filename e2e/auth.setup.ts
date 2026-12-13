// =============================================================================
// SETUP — Login commerçant (exécuté 1 fois)
// -----------------------------------------------------------------------------
// Réalise le login via le formulaire réel, puis sauvegarde les cookies dans
// e2e/.auth/merchant.json. Les tests merchant réutilisent cet état.
//
// ⚠️ Ce fichier utilise `node:fs` — il nécessite un tsconfig dédié dans e2e/
//    qui inclut les types Node (voir e2e/tsconfig.json).
//
// ⚠️ Regex ANCRÉES (^...$) pour éviter les faux positifs si la page contient
//    plusieurs éléments dont le nom contient "mot de passe".
// =============================================================================

import { test as setup, expect } from "@playwright/test"
import { existsSync, mkdirSync } from "node:fs"
import { MERCHANT } from "./fixtures"

const authFile = "e2e/.auth/merchant.json"

setup("authentification commerçant", async ({ page }) => {
  // --- 1. Validation des credentials --------------------------------------
  if (!MERCHANT.email || !MERCHANT.password) {
    throw new Error(
      "E2E_MERCHANT_EMAIL et E2E_MERCHANT_PASSWORD sont requis dans .env.test"
    )
  }

  // --- 2. S'assurer que le dossier .auth existe ----------------------------
  if (!existsSync("e2e/.auth")) {
    mkdirSync("e2e/.auth", { recursive: true })
  }

  // Timeout large pour le premier hit (cold start Next.js + Supabase)
  setup.setTimeout(60_000)

  // --- 3. Charger /login ---------------------------------------------------
  await page.goto("/login", { waitUntil: "networkidle" })

  // Attendre que le formulaire soit hydraté (input + bouton visibles)
  await expect(page.getByLabel(/^email$/i)).toBeVisible({ timeout: 15_000 })
  await expect(
    page.getByRole("button", { name: /^se connecter$|^sign in$/i })
  ).toBeVisible({ timeout: 15_000 })

  // --- 4. Remplir et soumettre ---------------------------------------------
  await page.getByLabel(/^email$/i).fill(MERCHANT.email)
  await page.getByLabel(/^mot de passe$|^password$/i).fill(MERCHANT.password)

  await page
    .getByRole("button", { name: /^se connecter$|^sign in$/i })
    .click()

  // --- 5. Attendre la redirection OU capturer l'erreur ---------------------
  try {
    await page.waitForURL(/\/dashboard/, { timeout: 30_000 })
  } catch {
    const errorText = await page
      .locator('[role="alert"]')
      .first()
      .textContent()
      .catch(() => "(aucun message d'erreur détecté)")

    throw new Error(
      `Login échoué — URL actuelle: ${page.url()}\n` +
        `Message d'erreur affiché: ${errorText}\n` +
        `Vérifiez :\n` +
        `  1. Le compte ${MERCHANT.email} existe dans Supabase Auth\n` +
        `  2. Le compte est confirmé (Auto Confirm User)\n` +
        `  3. Le mot de passe dans .env.test est correct`
    )
  }

  // --- 6. Vérifier qu'on est bien sur le dashboard -------------------------
  await expect(
    page.getByText(/tableau de bord|dashboard/i).first()
  ).toBeVisible({ timeout: 10_000 })

  // --- 7. Sauvegarder la session -------------------------------------------
  await page.context().storageState({ path: authFile })
})