import { defineConfig, devices } from "@playwright/test";

/**
 * Every test runs against the public practice site.
 * Each browser context gets its own shop sandbox, so tests do not see each other's carts.
 */
export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: [
    ["list"],
    ["html", { open: "never" }],
    ["json", { outputFile: "test-results/results.json" }],
    ["junit", { outputFile: "test-results/junit.xml" }],
  ],
  use: {
    baseURL: process.env.BASE_URL ?? "https://practiceautomatedtesting.com",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    // Tests without a browser (module 1) run once, not per browser.
    { name: "unit", testMatch: /module-1\/.*\.spec\.ts/ },
    { name: "chromium", use: { ...devices["Desktop Chrome"] }, testIgnore: /module-1\// },
    { name: "firefox", use: { ...devices["Desktop Firefox"] }, testIgnore: /module-1\// },
    { name: "webkit", use: { ...devices["Desktop Safari"] }, testIgnore: /module-1\// },
  ],
});
