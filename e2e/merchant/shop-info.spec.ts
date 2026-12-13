// =============================================================================
// E2E — Édition des informations boutique
// -----------------------------------------------------------------------------
// ⚠️ Vérifie la boutique du MERCHANT CONNECTÉ (récupérée via owner_id),
//    pas `SHOP.slug` (e2e-boutique) qui peut être une autre boutique.
// =============================================================================

import { test, expect } from "@playwright/test"
import { MERCHANT, tryAdminClient } from "../fixtures"

test.describe("Commerçant — Paramètres boutique", () => {
  test("édition des informations boutique", async ({ page }) => {
    test.setTimeout(120_000)

    // --- 1. Navigation ------------------------------------------------
    await page.goto("/dashboard/parametres", {
      waitUntil: "domcontentloaded",
      timeout: 60_000,
    })

    if (page.url().includes("/login")) {
      await page.getByLabel(/^email$/i).fill(MERCHANT.email)
      await page.getByLabel(/^mot de passe$|^password$/i).fill(MERCHANT.password)
      await page.getByRole("button", { name: /^se connecter$|^sign in$/i }).click()
      await page.waitForURL(/\/dashboard/, { timeout: 30_000 })
      await page.goto("/dashboard/parametres", {
        waitUntil: "domcontentloaded",
        timeout: 60_000,
      })
    }

    // --- 2. Attendre le formulaire -----------------------------------
    await page.waitForURL("**/dashboard/parametres", { timeout: 30_000 })
    await expect(page.getByTestId("parametres-page")).toBeVisible({ timeout: 30_000 })
    await expect(page.getByTestId("shop-info-form")).toBeVisible({ timeout: 30_000 })

    // --- 3. Modifier les champs --------------------------------------
    const stamp = Date.now()
    const newDesc = `Description ${stamp}`
    const newAddress = `123 rue du Test ${stamp}, Douala`

    await page.locator("#shop-description").fill(newDesc)
    await page.locator("#shop-address").fill(newAddress)

    // ✅ Vérifier que les valeurs sont bien posées AVANT le submit
    await expect(page.locator("#shop-description")).toHaveValue(newDesc)
    await expect(page.locator("#shop-address")).toHaveValue(newAddress)

    // --- 4. Cibler le bon formulaire et soumettre --------------------
    const shopInfoForm = page.getByTestId("shop-info-form")
    const submitButton = shopInfoForm.locator('button[type="submit"]')
    await submitButton.click()
    await expect(submitButton).toBeEnabled({ timeout: 60_000 })

    // --- 5. Vérifier absence d'erreur UI ----------------------------
    const alerts = shopInfoForm.locator('[role="alert"]')
    if ((await alerts.count()) > 0) {
      const errText = await alerts.first().textContent()
      throw new Error(`Server Action a échoué : ${errText}`)
    }

    // --- 6. Récupérer le slug réel du merchant ----------------------
    const admin = tryAdminClient()
    expect(admin, "SUPABASE_SERVICE_ROLE_KEY manquant").not.toBeNull()

    const { data: usersData } = await admin!.auth.admin.listUsers()
    const merchantUser = usersData.users.find((u) => u.email === MERCHANT.email)
    expect(merchantUser).toBeDefined()

    const { data: shopData } = await admin!
      .from("shops")
      .select("slug")
      .eq("owner_id", merchantUser!.id)
      .single()
    const realShopSlug = shopData!.slug

    // --- 7. Vérifier la persistance ---------------------------------
    await expect
      .poll(
        async () => {
          const { data } = await admin!
            .from("shops")
            .select("description, address")
            .eq("slug", realShopSlug)
            .single()
          return data
        },
        { timeout: 15_000, intervals: [500, 1000, 2000] }
      )
      .toMatchObject({ description: newDesc, address: newAddress })
  })
})