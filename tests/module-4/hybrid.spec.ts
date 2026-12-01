import { expect, test } from "@playwright/test";

// Module 4, lesson 4: set up through the API, check in the UI.
// The browser and the API share a sandbox when the API call sends the browser's sandbox id.

test("a cart filled through the API shows up in the shop", async ({ page, request }) => {
  await page.goto("/shopping");
  const sandboxId = (await page.getByTestId("sandbox-id").textContent())?.trim();
  expect(sandboxId).toMatch(/^[\w-]{8,}$/);

  // Three products in one go, without clicking through the UI.
  for (const productId of [5, 9, 10]) {
    const response = await request.post("/api/shop/cart/items", {
      headers: { "X-Session-Id": sandboxId! },
      data: { productId },
    });
    expect(response.status()).toBe(201);
  }

  await page.reload();
  await expect(page.getByTestId("cart-button")).toContainText("3 items");

  await page.getByTestId("cart-button").click();
  const checkout = page.getByTestId("checkout-modal");
  for (const productId of [5, 9, 10]) {
    await expect(checkout.getByTestId(`cart-item-${productId}`)).toBeVisible();
  }
});
