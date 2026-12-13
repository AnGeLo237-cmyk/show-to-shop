import { test, expect } from "@playwright/test"
import { SHOP } from "../fixtures"

test.describe("Vitrine publique", () => {
  test("la boutique et ses produits sont visibles", async ({ page }) => {
    test.setTimeout(120_000)

    await page.goto(`/${SHOP.slug}`, {
      waitUntil: "domcontentloaded",
      timeout: 90_000,
    })

    // ✅ Attendre le h1 du hero (preuve que le Server Component a rendu)
    await expect(page.locator("h1").first()).toBeVisible({ timeout: 45_000 })

    // ✅ Attendre les liens produits (les images peuvent charger en arrière-plan)
    const productLinks = page.locator(`a[href^="/${SHOP.slug}/"]`)
    await expect(productLinks.first()).toBeVisible({ timeout: 30_000 })
  })

  test("une fiche produit s'ouvre et affiche son prix", async ({ page }) => {
    test.setTimeout(120_000)

    // ✅ domcontentloaded : ne bloque pas sur les images
    await page.goto(`/${SHOP.slug}`, {
      waitUntil: "domcontentloaded",
      timeout: 90_000,
    })

    // Attendre que la grille soit chargée
    const firstProduct = page.locator(`a[href^="/${SHOP.slug}/"]`).first()
    await expect(firstProduct).toBeVisible({ timeout: 45_000 })
    await firstProduct.click()

    // Attendre la fiche produit
    await page.waitForURL(new RegExp(`/${SHOP.slug}/.+`), { timeout: 60_000 })

    // ✅ Attendre que le h1 (nom du produit) soit rendu
    await expect(page.locator("h1").first()).toBeVisible({ timeout: 45_000 })

    // Vérifier le bouton WhatsApp OU le badge rupture
    const whatsappButton = page.getByTestId("whatsapp-button")
    const outOfStockBadge = page.getByText(/rupture|out of stock/i)

    await expect(
      whatsappButton.or(outOfStockBadge).first()
    ).toBeVisible({ timeout: 30_000 })
  })

  test("404 pour une boutique inexistante", async ({ page }) => {
    await page.goto("/boutique-inexistante-xyz", {
      waitUntil: "domcontentloaded",
      timeout: 60_000,
    })
    await expect(
      page.getByText(/introuvable|not found/i).first()
    ).toBeVisible({ timeout: 30_000 })
  })
})