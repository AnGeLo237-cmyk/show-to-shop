// =============================================================================
// COMMERÇANT — Création de produit + apparition sur la vitrine
// -----------------------------------------------------------------------------
// Principe : la redirection qui SORT de /nouveau est la PREUVE de succès.
// Aucune vérification d'alerte post-redirection n'est nécessaire (les
// composants d'accessibilité utilisent role="alert" sans être des erreurs).
//
// Si la création échoue, on reste sur /nouveau et `waitForURL` timeout —
// le screenshot révèlera alors le message d'erreur du formulaire.
// =============================================================================

import { test, expect } from "@playwright/test"
import { SHOP, uniqueName, tryAdminClient } from "../fixtures"

test.describe("Commerçant — Produits", () => {
  let productName: string

  test.beforeEach(() => {
    productName = uniqueName("Test E2E")
  })

  test.afterEach(async () => {
    const admin = tryAdminClient()
    if (!admin) return
    await admin.from("products").delete().eq("name", productName)
  })

  test("créer un produit publié et le voir sur la vitrine", async ({ page }) => {
    test.setTimeout(180_000)

    // --- 1. Formulaire de création ---
    await page.goto("/dashboard/produits/nouveau", { timeout: 60_000 })
    await page.waitForURL("**/dashboard/produits/nouveau", { timeout: 30_000 })

    // --- 2. Remplir ---
    await page.getByLabel(/nom du produit|product name/i).fill(productName)
    await page.getByLabel(/statut|status/i).selectOption("published")
    await page.getByLabel(/^prix|^price/i).fill("15000")

    // --- 3. Soumettre ---
    await page.getByRole("button", { name: /enregistrer|save/i }).click()

    // --- 4. Attendre la sortie de /nouveau (timeout 60s) ---
    try {
      await page.waitForURL(
        (url) => !url.pathname.includes("/nouveau"),
        { timeout: 60_000 }
      )
    } catch {
      // ✅ Capture TOUT l'état observable
      const alertText = await page
        .locator('[role="alert"]')
        .first()
        .textContent()
        .catch(() => "(pas d'alerte)")

      // ✅ Vérifier si le bouton est encore en mode loading
      const submitButton = page.getByRole("button", { name: /enregistrer|save/i })
      const buttonText = await submitButton.textContent().catch(() => "?")
      const buttonDisabled = await submitButton.isDisabled().catch(() => null)

      // ✅ Compter les requêtes réseau en cours
      const consoleErrors: string[] = []
      page.on("console", (msg) => {
        if (msg.type() === "error") consoleErrors.push(msg.text())
      })

      throw new Error(
        `Création produit : pas de redirection après 60s.\n` +
          `URL actuelle: ${page.url()}\n` +
          `Alerte affichée: ${alertText}\n` +
          `Bouton submit: "${buttonText}" (disabled: ${buttonDisabled})\n` +
          `Erreurs console: ${consoleErrors.join(" | ") || "(aucune)"}`
      )
    }

    // --- 5. Si on est sur l'édition, revenir à la liste ---
    if (page.url().match(/\/editer/)) {
      await page.goto("/dashboard/produits", { timeout: 60_000 })
    }

    // --- 6. Vérifier présence dans la liste ---
    await expect(page.getByText(productName).first()).toBeVisible({
      timeout: 30_000,
    })

    // --- 7. Vérifier sur la vitrine publique ---
    await page.goto(`/${SHOP.slug}`, { timeout: 60_000 })
    await expect(page.getByText(productName).first()).toBeVisible({
      timeout: 30_000,
    })
  })
})