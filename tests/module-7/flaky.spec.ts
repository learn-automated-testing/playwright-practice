import { expect, test } from "@playwright/test";

/**
 * Module 7 exercise: this test passes on a fast laptop and fails, or turns flaky, in CI.
 * It is the first version of tests/module-4/hybrid.spec.ts, exactly as it once broke main.
 * Run it with retries and repeats, find out why it is flaky, and fix the cause, not the retry count.
 */
test("a cart filled through the API shows up in the shop (first version)", async ({ page, request }) => {
  await page.goto("/shopping");
  const sandboxId = (await page.getByTestId("sandbox-id").textContent())?.trim();
  expect(sandboxId).toMatch(/^[\w-]{8,}$/);

  for (const productId of [5, 9, 10]) {
    const response = await request.post("/api/shop/cart/items", {
      headers: { "X-Session-Id": sandboxId! },
      data: { productId },
    });
    expect(response.status()).toBe(201);
  }

  await page.reload();
  await expect(page.getByTestId("cart-button")).toContainText("3 items");
});
