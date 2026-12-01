import { expect, test } from "@playwright/test";

// Runs in the `with-cart` project: every test starts from the session the setup project saved.

test("starts with the prepared cart", async ({ page }) => {
  await page.goto("/shopping");
  await expect(page.getByTestId("cart-button")).toContainText("1 items");
  await expect(page.getByTestId("cart-button")).toContainText("$59.99");
});

test("the saved state is a cookie, not a login", async ({ page, context }) => {
  await page.goto("/shopping");
  const cookies = await context.cookies();
  expect(cookies.map((c) => c.name)).toContain("shop_session");

  // The login page keeps nothing between page loads, so there is no login to save.
  await page.goto("/login");
  await expect(page.getByRole("button", { name: "Log in" })).toBeVisible();
});
