import { test, expect } from "@playwright/test"

test.describe("Réinitialisation du mot de passe", () => {
  test("sans session, redirige vers /forgot-password", async ({ page }) => {
    await page.goto("/reset-password", {
      waitUntil: "domcontentloaded",
      timeout: 60_000,
    })
    await page.waitForURL(/\/forgot-password/, { timeout: 30_000 })
    await expect(page.getByLabel(/^email$/i)).toBeVisible()
  })
})