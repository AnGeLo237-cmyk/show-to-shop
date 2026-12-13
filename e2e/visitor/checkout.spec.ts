// =============================================================================
// VISITEUR — Checkout via WhatsApp (avec interception de window.open)
// -----------------------------------------------------------------------------
// On stub `window.open` avant navigation pour capturer l'URL wa.me au lieu
// d'ouvrir un vrai onglet. On vérifie ensuite que l'URL contient le numéro
// et le message de récapitulatif.
// =============================================================================

import { test, expect } from "@playwright/test"
import { SHOP } from "../fixtures"

test.describe("Checkout WhatsApp", () => {
  test("le récapitulatif est envoyé sur WhatsApp", async ({ page }) => {
    test.setTimeout(120_000)

    // Stub window.open AVANT toute navigation
    await page.addInitScript(() => {
      ;(window as unknown as { __openedUrls: string[] }).__openedUrls = []
      window.open = function (url?: string | URL) {
        ;(window as unknown as { __openedUrls: string[] }).__openedUrls.push(
          String(url ?? "")
        )
        return null as unknown as Window
      } as typeof window.open
    })

    await page.goto(`/${SHOP.slug}`, { timeout: 60_000 })

    // --- 1. Ajouter au panier ---
    const addBtn = page
      .getByRole("button", { name: /ajouter au panier|add to cart/i })
      .first()
    await expect(addBtn).toBeVisible({ timeout: 30_000 })
    await addBtn.click()

    const cartButton = page
      .getByRole("button", { name: /ouvrir le panier|open cart/i })
      .first()
    await expect(cartButton).toBeVisible({ timeout: 15_000 })
    await cartButton.click()

    const drawer = page.getByRole("dialog").first()
    await expect(drawer).toBeVisible({ timeout: 15_000 })

    // --- 2. Cliquer "Envoyer sur WhatsApp" ---
    const checkoutBtn = drawer.getByRole("button", {
      name: /envoyer sur whatsapp|send on whatsapp/i,
    })
    await expect(checkoutBtn).toBeVisible({ timeout: 10_000 })
    await checkoutBtn.click()

    // --- 3. Attendre window.open OU le modal de confirmation ---
    // ✅ Cible le modal par son data-testid UNIQUE (ne matche pas le drawer)
    const confirmModal = page.getByTestId("checkout-confirm-modal")

    let outcome: "opened" | "modal" | "timeout" = "timeout"

    // Boucle de polling 60s max (500ms × 120)
    for (let i = 0; i < 120; i++) {
      // Cas A : window.open a été appelé (pas de changement)
      const openedCount = await page.evaluate(
        () => (window as unknown as { __openedUrls?: string[] }).__openedUrls?.length ?? 0
      )
      if (openedCount > 0) {
        outcome = "opened"
        break
      }

      // Cas B : modal de confirmation visible (changements détectés)
      if (await confirmModal.isVisible().catch(() => false)) {
        outcome = "modal"
        break
      }

      // Cas d'erreur : message dans le drawer
      const errorInDrawer = await drawer
        .locator('[role="alert"]')
        .first()
        .textContent()
        .catch(() => null)
      if (errorInDrawer && errorInDrawer.trim().length > 0) {
        throw new Error(`Erreur affichée dans le drawer: ${errorInDrawer}`)
      }

      await page.waitForTimeout(500)
    }

    if (outcome === "timeout") {
      const drawerText = await drawer.textContent().catch(() => "")
      throw new Error(
        `Checkout timeout après 60s.\n` +
          `URL actuelle: ${page.url()}\n` +
          `Extrait drawer: ${drawerText?.slice(0, 300)}`
      )
    }

    // --- 4. Si modal : confirmer ---
    if (outcome === "modal") {
      const confirmBtn = page.getByTestId("checkout-confirm")
      await expect(confirmBtn).toBeVisible({ timeout: 10_000 })
      await confirmBtn.click()

      // Attendre window.open après confirmation
      await expect
        .poll(
          () =>
            page.evaluate(
              () => (window as unknown as { __openedUrls?: string[] }).__openedUrls?.length ?? 0
            ),
          { timeout: 30_000 }
        )
        .toBeGreaterThan(0)
    }

    // --- 5. Vérifier l'URL capturée ---
    const urls = await page.evaluate(
      () => (window as unknown as { __openedUrls?: string[] }).__openedUrls ?? []
    )
    expect(urls).toHaveLength(1)
    expect(urls[0]).toContain("wa.me/")

    const decoded = decodeURIComponent(urls[0])
    expect(decoded).toMatch(/récapitulatif de commande|order summary/i)
    expect(decoded.length).toBeGreaterThan(50)
  })
})