// =============================================================================
// CONFIGURATION PLAYWRIGHT
// -----------------------------------------------------------------------------
// - Auto-démarre `npm run dev` (sauf si déjà lancé) ou `npm run start` (E2E_PROD)
// - 5 projets : warm, setup, visitor, auth, merchant
// - Workers = 1 : évite les conflits DB
// - Retry 2x en local ET en CI : absorbe les pics de latence Supabase
// =============================================================================

import { defineConfig, devices } from "@playwright/test"
import { config as loadEnv } from "dotenv"

loadEnv({ path: ".env.test" })

const BASE_URL = process.env.E2E_BASE_URL || "http://localhost:3000"

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  // ✅ Retry 2x partout : les pics Supabase (2-9s/requête) rendent les runs
  //    non déterministes sans retry.
  retries: 2,
  workers: 1,
  reporter: [["list"], ["html", { open: "never" }]],

  // ✅ Timeout global large : couvre Supabase lent + compilation à froid
  timeout: 180_000,

  use: {
    baseURL: BASE_URL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    actionTimeout: 45_000,         // 45s par action (fill, click…)
    navigationTimeout: 120_000,    // 120s par navigation (page.goto, waitForURL)
  },

  expect: {
    timeout: 45_000,               // 45s par assertion toBeVisible
  },

  webServer: {
    command: process.env.E2E_PROD === "1" ? "npm run start" : "npm run dev",
    url: BASE_URL,
    // ✅ En mode E2E_PROD, on NE réutilise JAMAIS un serveur existant
    //    (sinon on récupère un npm run dev avec l'overlay Next.js)
    reuseExistingServer: !process.env.CI && process.env.E2E_PROD !== "1",
    timeout: 180_000,
    stdout: "pipe",
    stderr: "pipe",
  },

  projects: [
    {
      name: "warm",
      testMatch: /warm\.spec\.ts$/,
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "setup",
      testMatch: /.*\.setup\.ts/,
      dependencies: ["warm"],
    },
    {
      name: "visitor",
      testMatch: /visitor\/.*\.spec\.ts/,
      use: { ...devices["Desktop Chrome"] },
      dependencies: ["warm"],
    },
    {
      name: "auth",
      testMatch: /auth\/.*\.spec\.ts/,
      use: { ...devices["Desktop Chrome"] },
      dependencies: ["warm"],
    },
    {
      name: "merchant",
      testMatch: /merchant\/.*\.spec\.ts/,
      use: {
        ...devices["Desktop Chrome"],
        storageState: "e2e/.auth/merchant.json",
      },
      dependencies: ["warm", "setup"],
    },
  ],
})