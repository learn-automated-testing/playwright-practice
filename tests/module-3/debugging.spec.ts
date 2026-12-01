import { expect, test } from "@playwright/test";

/**
 * Module 3 exercise: these five tests fail, each for a different reason.
 * Find out why with the HTML report, UI mode and the trace viewer, then fix the test bugs.
 * Is every failure a test bug? Decide per test before you change anything.
 */

test.beforeEach(async ({ page }) => {
  await page.goto("/shopping");
  await expect(page.getByTestId("products-loading")).toBeHidden();
});

test("adds the Desk Lamp to the cart", async ({ page }) => {
  await page.getByRole("button", { name: "Add to Cart" }).click();
  await expect(page.getByTestId("cart-button")).toContainText("1 items");
});

test("searches for the keyboard", async ({ page }) => {
  await page.getByTestId("search-box").fill("keyboard");
  await expect(page.getByTestId(/^product-\d+$/)).toHaveCount(1);
});

test("search updates the results count", async ({ page }) => {
  await page.getByRole("textbox", { name: "Search for items" }).fill("webcam");
  const count = await page.getByTestId("results-count").textContent();
  expect(count).toBe("1");
});

test("checkout total includes 21% tax", async ({ page }) => {
  await page.getByTestId(/^product-\d+$/).filter({ hasText: "Bluetooth Headphones" })
    .getByRole("button", { name: "Add to Cart" }).click();
  await page.getByTestId("cart-button").click();
  await expect(page.getByTestId("cart-total")).toHaveText("$72.99");
});

test("the shop still shows products when the API is slow", async ({ page }) => {
  await page.route("**/api/shop/products**", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 6000));
    await route.continue();
  });
  await page.reload();
  await expect(page.getByTestId(/^product-\d+$/).first()).toBeVisible();
});
