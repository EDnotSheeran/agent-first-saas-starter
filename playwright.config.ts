import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:3000";

/**
 * E2E test configuration following the official Playwright project setup for a
 * Next.js App Router application: `webServer` starts the existing dev server and
 * waits until it is reachable; tests run headless against Chromium with a single
 * viewport, per ADR-017 (approved test stack).
 */
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? undefined : 1,
  reporter: [["html", { outputFolder: "playwright-report" }], ["list"]],
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  webServer: {
    // Use the repository's own dev entry so E2E exercises the same boot path as
    // local development. `reuseExistingServer` keeps a running dev server in place
    // outside CI to avoid port conflicts.
    command: "npm run dev",
    url: baseURL,
    stdout: "ignore",
    stderr: "pipe",
    reuseExistingServer: !process.env.CI,
  },
});
