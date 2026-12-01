import { defineConfig, devices } from "@playwright/test";
import { BASE_URL } from "./src/env";

/**
 * Every test runs against the public practice site.
 * Each browser context gets its own shop sandbox (a `shop_session` cookie), and every API test
 * sends its own `X-Session-Id`, so tests never see each other's carts or orders.
 */
const browserTests = { testIgnore: [/module-1\//, /module-6\//, /\.api\.spec\.ts$/, /with-cart\.spec\.ts$/] };

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // In CI every shard writes a blob report; one job merges them into HTML, JSON and JUnit (module 8).
  reporter: process.env.CI
    ? [["list"], ["blob"]]
    : [
        ["list"],
        ["html", { open: "never" }],
        ["json", { outputFile: "test-results/results.json" }],
        ["junit", { outputFile: "test-results/junit.xml" }],
      ],
  // One baseline per screenshot, without the platform in the name: baselines are only made on Linux (module 6).
  snapshotPathTemplate: "{testDir}/__screenshots__/{testFilePath}/{arg}{ext}",
  use: {
    baseURL: BASE_URL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    // Tests without a browser run once, not once per browser.
    { name: "unit", testMatch: /module-1\/.*\.spec\.ts$/ },
    { name: "api", testMatch: /\.api\.spec\.ts$/ },
    // Module 4, lesson 3: a setup project saves a session; `with-cart` starts every test from it.
    { name: "setup", testMatch: /\.setup\.ts$/, use: { ...devices["Desktop Chrome"] } },
    {
      name: "with-cart",
      testMatch: /with-cart\.spec\.ts$/,
      dependencies: ["setup"],
      use: { ...devices["Desktop Chrome"], storageState: "playwright/.auth/shop-with-cart.json" },
    },
    // Module 6: visual tests, Chromium only, in the Playwright Docker image.
    { name: "visual", testMatch: /module-6\/.*\.spec\.ts$/, use: { ...devices["Desktop Chrome"] } },
    { name: "chromium", use: { ...devices["Desktop Chrome"] }, ...browserTests },
    { name: "firefox", use: { ...devices["Desktop Firefox"] }, ...browserTests },
    { name: "webkit", use: { ...devices["Desktop Safari"] }, ...browserTests },
  ],
});
