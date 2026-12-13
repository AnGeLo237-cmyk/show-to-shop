import { test } from "@playwright/test"
import { SHOP } from "./fixtures"

test("warm up — réveille les routes critiques + Supabase", async ({ page }) => {
  test.setTimeout(300_000)  // 5 min — au cas où

  const targets = ["/login", "/register", `/${SHOP.slug}`]

  for (const path of targets) {
    try {
      await page.goto(path, {
        waitUntil: "domcontentloaded",
        timeout: 90_000,
      })
      // Attendre networkidle en best-effort (ne pas bloquer si timeout)
      await page
        .waitForLoadState("networkidle", { timeout: 30_000 })
        .catch(() => {})
    } catch (err) {
      console.warn(`[warm] ${path} lent:`, err)
    }
  }
})