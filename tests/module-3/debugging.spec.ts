import { expect, test } from "@playwright/test";

/**
 * Module 3: five tests that are broken on the branch `exercise/debugging`, each for a different reason.
 * This is the fixed version. Compare with: git diff main exercise/debugging -- tests/module-3
 */

test.beforeEach(async ({ page }) => {
  await page.goto("/shopping");
  await expect(page.getByTestId("products-loading")).toBeHidden();
});

// Broken: clicked every "Add to Cart" button at once (strict mode violation).
test("adds the Desk Lamp to the cart", async ({ page }) => {
  await page.getByTestId(/^product-\d+$/).filter({ hasText: "Desk Lamp" })
    .getByRole("button", { name: "Add to Cart" }).click();
  await expect(page.getByTestId("cart-button")).toContainText("1 items");
});

// Broken: a test id that does not exist on the page (wrong locator).
test("searches for the keyboard", async ({ page }) => {
  await page.getByRole("textbox", { name: "Search for items" }).fill("keyboard");
  await expect(page.getByTestId(/^product-\d+$/)).toHaveCount(1);
});

// Broken: read the count once with textContent(), before the list was filtered (timing).
test("search updates the results count", async ({ page }) => {
  await page.getByRole("textbox", { name: "Search for items" }).fill("webcam");
  await expect(page.getByTestId("results-count")).toHaveText("1");
});

// Broken: expected a total that was calculated by hand, wrongly (wrong expectation).
test("checkout total includes 21% tax", async ({ page }) => {
  await page.getByTestId(/^product-\d+$/).filter({ hasText: "Bluetooth Headphones" })
    .getByRole("button", { name: "Add to Cart" }).click();
  await page.getByTestId("cart-button").click();
  await expect(page.getByTestId("cart-total")).toHaveText("$72.59");
});

// Broken: a slow backend and the default 5-second timeout (environment, not the product).
test("the shop still shows products when the API is slow", async ({ page }) => {
  await page.route("**/api/shop/products**", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 6000));
    await route.continue();
  });
  await page.reload();
  // A slow environment is a fact to handle explicitly, not to hide with a global timeout.
  await expect(page.getByTestId(/^product-\d+$/).first()).toBeVisible({ timeout: 15_000 });
});
