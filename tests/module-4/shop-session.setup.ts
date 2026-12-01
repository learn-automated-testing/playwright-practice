import { expect, test as setup } from "@playwright/test";

// Module 4, lesson 3: prepare a session once and save it.
// The shop keeps your sandbox in a `shop_session` cookie, so the saved state carries the cart along.
const stateFile = "playwright/.auth/shop-with-cart.json";

setup("prepare a session with one product in the cart", async ({ page }) => {
  await page.goto("/shopping");
  await expect(page.getByTestId("products-loading")).toBeHidden();
  await page.getByTestId(/^product-\d+$/).filter({ hasText: "Bluetooth Headphones" })
    .getByRole("button", { name: "Add to Cart" }).click();
  await expect(page.getByTestId("cart-button")).toContainText("1 items");

  await page.context().storageState({ path: stateFile });
});
