import { test, expect } from "@playwright/test"

test.describe("Mot de passe oublié", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/forgot-password", {
      waitUntil: "domcontentloaded",
      timeout: 60_000,
    })
  })

  test("affiche le formulaire", async ({ page }) => {
    await expect(page.getByLabel(/^email$/i)).toBeVisible()
    await expect(
      page.getByRole("button", { name: /^envoyer le lien$/i })
    ).toBeVisible()
    await expect(
      page.getByRole("link", { name: /retour à la connexion/i }).first()
    ).toBeVisible()
  })

  test("validation : email requis", async ({ page }) => {
    await page.getByRole("button", { name: /^envoyer le lien$/i }).click()
    await expect(page.getByText(/l'email est requis/i)).toBeVisible({
      timeout: 10_000,
    })
  })

  test("validation : email invalide", async ({ page }) => {
    await page.getByLabel(/^email$/i).fill("pas-un-email")
    await page.getByRole("button", { name: /^envoyer le lien$/i }).click()
    await expect(page.getByText(/format d'email invalide/i)).toBeVisible({
      timeout: 10_000,
    })
  })

  test("succès : message neutre (anti-énumération)", async ({ page }) => {
    test.setTimeout(60_000)
    // ✅ Avec un email inexistant, l'anti-énumération garantit
    //    que le message de succès s'affiche quand même.
    await page.getByLabel(/^email$/i).fill(`random-${Date.now()}@example.com`)
    await page.getByRole("button", { name: /^envoyer le lien$/i }).click()
    await expect(page.getByText(/si un compte existe/i)).toBeVisible({
      timeout: 30_000,
    })
  })
})