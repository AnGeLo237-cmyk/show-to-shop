import { test, expect } from "@playwright/test"

test.describe("Landing publique", () => {
  test("la page d'accueil affiche le hero et les sections", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded", timeout: 60_000 })

    // Hero
    await expect(page.locator("h1").first()).toBeVisible({ timeout: 30_000 })
    await expect(page.getByRole("link", { name: /créer ma boutique/i }).first()).toBeVisible()

    // Section "Comment ça marche"
    await expect(page.getByText(/comment ça marche/i)).toBeVisible()

    // Section "Fonctionnalités"
    await expect(page.getByText(/tout ce qu'il faut pour vendre/i)).toBeVisible()

    // Footer
    await expect(page.getByText(/tous droits réservés/i)).toBeVisible()
  })

  test("les CTA mènent aux bonnes pages", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded", timeout: 60_000 })

    await page.getByRole("link", { name: /créer ma boutique/i }).first().click()
    await page.waitForURL("**/register", { timeout: 30_000 })
  })
})