import { expect, test } from "@playwright/test";
import { existsSync } from "node:fs";

// Module 5, lesson 3: record the products API once into a HAR file, then replay it.
// Record (or refresh) it with:   UPDATE_HAR=1 npx playwright test har.spec.ts --project=chromium
const har = "tests/module-5/hars/products.har";
const recording = !!process.env.UPDATE_HAR;

test("the product list from a recorded HAR", async ({ page }) => {
  test.skip(!recording && !existsSync(har), `No ${har} yet: record it once with UPDATE_HAR=1`);

  await page.routeFromHAR(har, {
    url: "**/api/shop/products**",
    update: recording,
    updateContent: "embed",
    // A request that is not in the HAR fails instead of quietly reaching the real server.
    notFound: "abort",
  });
  await page.goto("/shopping");

  await expect(page.getByTestId(/^product-\d+$/).filter({ hasText: "Bluetooth Headphones" })).toBeVisible();
  await expect(page.getByTestId("results-count")).toHaveText("10");
});
