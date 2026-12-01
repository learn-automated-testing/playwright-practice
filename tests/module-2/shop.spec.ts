import { expect, test } from "@playwright/test";

// Module 2: first browser tests. Locators by role and label first, data-testid where the page has no better handle.

test.beforeEach(async ({ page }) => {
  await page.goto("/shopping");
  // Web-first assertion: waits until the products have loaded, no sleep needed.
  await expect(page.getByTestId("products-loading")).toBeHidden();
});

test("the shop shows products with an Add to Cart button", { tag: "@smoke" }, async ({ page }) => {
  const cards = page.getByTestId(/^product-\d+$/);
  await expect(cards.first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Add to Cart" }).first()).toBeEnabled();
});

test("searching narrows the results", async ({ page }) => {
  await page.getByRole("textbox", { name: "Search for items" }).fill("lamp");
  const cards = page.getByTestId(/^product-\d+$/);
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText("Desk Lamp");
  await expect(page.getByTestId("results-count")).toHaveText("1");
});

test("adding two products updates the cart button", async ({ page }) => {
  const cart = page.getByTestId("cart-button");
  await expect(cart).toContainText("0 items");

  const headphones = page.getByTestId(/^product-\d+$/).filter({ hasText: "Bluetooth Headphones" });
  const lamp = page.getByTestId(/^product-\d+$/).filter({ hasText: "Desk Lamp" });
  await headphones.getByRole("button", { name: "Add to Cart" }).click();
  await lamp.getByRole("button", { name: "Add to Cart" }).click();

  // Retries until the page shows it: no waitForTimeout.
  await expect(cart).toContainText("2 items");
  await expect(cart).toContainText("$84.98");
});

test("an out-of-stock product cannot be added", async ({ page }) => {
  await page.getByTestId("in-stock-toggle").uncheck();
  const soldOut = page.getByRole("button", { name: "Out of Stock" }).first();
  await expect(soldOut).toBeDisabled();
});

test("the checkout shows subtotal, 21% tax and total", async ({ page }) => {
  await page.getByTestId(/^product-\d+$/).filter({ hasText: "Bluetooth Headphones" })
    .getByRole("button", { name: "Add to Cart" }).click();
  await expect(page.getByTestId("cart-button")).toContainText("1 items");

  await page.getByTestId("cart-button").click();
  const checkout = page.getByTestId("checkout-modal");
  await expect(checkout).toBeVisible();
  await expect(checkout.getByTestId("cart-subtotal")).toHaveText("$59.99");
  await expect(checkout.getByTestId("cart-tax")).toHaveText("$12.60");
  await expect(checkout.getByTestId("cart-total")).toHaveText("$72.59");
});
