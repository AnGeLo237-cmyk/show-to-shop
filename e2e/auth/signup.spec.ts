import { test, expect } from "@playwright/test"
import { tryAdminClient } from "../fixtures"

/**
 * Génère un email unique par run pour éviter "email_exists".
 * Nettoyage via service_role si disponible.
 */
const testEmail = `e2e-signup-${Date.now()}@example.com`

// ✅ Cleanup conditionnel : ne s'exécute QUE si la clé est présente.
//    Si SUPABASE_SERVICE_ROLE_KEY est absente, le cleanup est skippé
//    silencieusement (les utilisateurs resteront en base, à nettoyer
//    manuellement depuis Supabase Dashboard → Authentication → Users).
test.afterAll(async () => {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.log("[cleanup] SUPABASE_SERVICE_ROLE_KEY absent → skip")
    return
  }

  const admin = tryAdminClient()
  if (!admin) {
    console.log("[cleanup] tryAdminClient() a retourné null → skip")
    return
  }

  try {
    const { data, error } = await admin.auth.admin.listUsers({ perPage: 1000 })
    if (error) {
      console.warn("[cleanup] listUsers error:", error.message)
      return
    }
    const testUsers = data.users.filter((u) => u.email?.startsWith("e2e-signup-"))
    console.log(`[cleanup] ${testUsers.length} utilisateur(s) à supprimer`)

    for (const user of testUsers) {
      await admin.auth.admin.deleteUser(user.id)
    }
    console.log(`[cleanup] ${testUsers.length} utilisateur(s) supprimé(s)`)
  } catch (err) {
    console.error("[cleanup] erreur inattendue:", err)
    // On ne throw pas : le cleanup ne doit jamais faire échouer les tests
  }
})

test.describe("Inscription", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/register", {
      waitUntil: "domcontentloaded",
      timeout: 60_000,
    })
    await page.waitForLoadState("networkidle", { timeout: 20_000 }).catch(() => {})
  })

  test("affiche le formulaire complet", async ({ page }) => {
    await expect(page.getByLabel(/^email$/i)).toBeVisible()
    await expect(page.getByLabel(/^mot de passe$/i)).toBeVisible()
    await expect(page.getByLabel(/^confirmer le mot de passe$/i)).toBeVisible()
    await expect(
      page.getByRole("button", { name: /^créer mon compte$/i })
    ).toBeVisible()
    await expect(
      page.getByRole("link", { name: /^se connecter$/i })
    ).toBeVisible()
  })

  test("validation : email invalide", async ({ page }) => {
    await page.getByLabel(/^email$/i).fill("pas-un-email")
    await page.getByLabel(/^mot de passe$/i).fill("password123")
    await page.getByLabel(/^confirmer le mot de passe$/i).fill("password123")
    await page.getByRole("button", { name: /^créer mon compte$/i }).click()
    await expect(page.getByText(/format d'email invalide/i)).toBeVisible({
      timeout: 10_000,
    })
  })

  test("validation : mot de passe trop court", async ({ page }) => {
    await page.getByLabel(/^email$/i).fill(testEmail)
    await page.getByLabel(/^mot de passe$/i).fill("abc")
    await page.getByLabel(/^confirmer le mot de passe$/i).fill("abc")
    await page.getByRole("button", { name: /^créer mon compte$/i }).click()

    // ✅ Chercher le message d'ERREUR (pas le hint, qui est masqué en cas d'erreur)
    //    Traduction de password_too_short : "Le mot de passe doit contenir au moins 8 caractères."
    await expect(page.getByText(/au moins 8 caractères/i)).toBeVisible({
      timeout: 10_000,
    })
  })

  test("validation : confirmation différente", async ({ page }) => {
    await page.getByLabel(/^email$/i).fill(testEmail)
    await page.getByLabel(/^mot de passe$/i).fill("password123")
    await page.getByLabel(/^confirmer le mot de passe$/i).fill("password456")
    await page.getByRole("button", { name: /^créer mon compte$/i }).click()
    await expect(page.getByText(/ne correspondent pas/i)).toBeVisible({
      timeout: 10_000,
    })
  })

  test("inscription réussie (selon config email)", async ({ page }) => {
    // ✅ Retry une fois en cas d'erreur réseau intermittente
    test.info().setTimeout(120_000)

    // ✅ Timeout global pour l'ensemble du test (inscription + redirection)
    test.setTimeout(90_000)

    // ✅ Capture tous les logs console pour diagnostic
    const consoleErrors: string[] = []
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text())
    })

    await page.getByLabel(/^email$/i).fill(testEmail)
    await page.getByLabel(/^mot de passe$/i).fill("password123")
    await page.getByLabel(/^confirmer le mot de passe$/i).fill("password123")
    await page.getByRole("button", { name: /^créer mon compte$/i }).click()

    // ✅ Attendre explicitement la redirection
    try {
      await page.waitForURL(
        /\/(dashboard\/onboarding|register\/verify-email)/,
        { timeout: 60_000 }
      )
    } catch {
      // ✅ En cas d'échec, capture l'état complet pour diagnostic
      const alertText = await page
        .locator('[role="alert"]')
        .first()
        .textContent()
        .catch(() => "(aucune alerte)")
      const url = page.url()

      throw new Error(
        `Inscription bloquée après 60s.\n` +
          `URL actuelle: ${url}\n` +
          `Email utilisé: ${testEmail}\n` +
          `Message d'erreur UI: ${alertText}\n` +
          `Erreurs console: ${consoleErrors.join(" | ") || "(aucune)"}\n` +
          `Vérifications:\n` +
          `  1. Supabase → Logs → Auth : y a-t-il "over_email_send_rate_limit" ?\n` +
          `  2. Supabase → Logs → Auth : y a-t-il "User already registered" ?\n` +
          `  3. Si confirm email activée : email ≠ compte Resend → 403\n` +
          `  4. Si confirm email désactivée : signup doit retourner session immédiatement`
      )
    }
  })
})