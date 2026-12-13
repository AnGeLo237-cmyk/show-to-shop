import { test, expect } from "@playwright/test"
import { MERCHANT } from "../fixtures"

test.describe("Commerçant — Dashboard", () => {
  test("le dashboard affiche les sections attendues", async ({ page }) => {
    test.setTimeout(60_000)

    await page.goto("/dashboard", { waitUntil: "domcontentloaded", timeout: 60_000 })
    await page.waitForURL("**/dashboard", { timeout: 30_000 })

    if (page.url().includes("/login")) {
      await page.getByLabel(/^email$/i).fill(MERCHANT.email)
      await page.getByLabel(/^mot de passe$|^password$/i).fill(MERCHANT.password)
      await page.getByRole("button", { name: /^se connecter$|^sign in$/i }).click()
      await page.waitForURL(/\/dashboard/, { timeout: 30_000 })
    }

    await expect(page.getByTestId("dashboard-home")).toBeVisible({ timeout: 30_000 })
    await expect(page.getByTestId("dashboard-home").locator("h1")).toBeVisible()
  })
})