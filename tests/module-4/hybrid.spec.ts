import { expect, test } from "@playwright/test";

// Module 4, lesson 4: set up through the API, check in the UI.
// The browser and the API share a sandbox when the API call sends the browser's sandbox id.

test("a cart filled through the API shows up in the shop", async ({ page, request }) => {
  // The first visit creates the browser's sandbox (the shop_session cookie). Reload once,
  // so every request from here on uses that one cookie and the page shows its id.
  await page.goto("/shopping");
  const sandboxIdLabel = page.getByTestId("sandbox-id");
  await expect(sandboxIdLabel).toHaveText(/^[\w-]{8,}$/);
  await page.reload();
  // The page shows "…" until it knows the id: wait for the real value before reading it.
  await expect(sandboxIdLabel).toHaveText(/^[\w-]{8,}$/);
  const sandboxId = (await sandboxIdLabel.textContent())!.trim();

  // Three products in one go, without clicking through the UI.
  for (const productId of [5, 9, 10]) {
    const response = await request.post("/api/shop/cart/items", {
      headers: { "X-Session-Id": sandboxId },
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
