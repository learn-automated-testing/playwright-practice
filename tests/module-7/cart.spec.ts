import { totalPrice } from "../../src/cart";
import { expect, test } from "../fixtures/shop";

// Module 7: the same kind of tests as in module 2, now with page objects and fixtures.
// Compare with tests/module-2/shop.spec.ts: the tests say *what* happens; the how lives in src/pages.

test("search finds one product", { tag: "@smoke" }, async ({ shop }) => {
  await shop.searchFor("webcam");
  await expect(shop.cards()).toHaveCount(1);
  await expect(shop.resultsCount).toHaveText("1");
});

test("the checkout total matches the catalogue prices plus tax", async ({ checkoutWithTwo, catalog }) => {
  const price = (name: string) => catalog.find((p) => p.name === name)!;
  const expected = totalPrice([
    { product: price("Bluetooth Headphones"), quantity: 1 },
    { product: price("Desk Lamp"), quantity: 1 },
  ]);
  await expect(checkoutWithTwo.total).toHaveText(`$${expected.toFixed(2)}`);
});

test("increasing a quantity updates the line", async ({ checkoutWithTwo }) => {
  await checkoutWithTwo.increase(5);
  await expect(checkoutWithTwo.quantity(5)).toHaveText("2");
});

test("removing a product leaves the other one", async ({ checkoutWithTwo }) => {
  await checkoutWithTwo.remove(9);
  await expect(checkoutWithTwo.line(9)).toHaveCount(0);
  await expect(checkoutWithTwo.line(5)).toBeVisible();
});

test("an order placed through the UI succeeds", { tag: "@smoke" }, async ({ shop, page }) => {
  // Real billing data in the form, PayPal so no card details are needed.
  await shop.addToCart("Desk Lamp");
  const checkout = await shop.openCart();
  await page.getByTestId("billing-firstname").fill("Ada");
  await page.getByTestId("billing-lastname").fill("Lovelace");
  await page.getByTestId("billing-email").fill("ada@example.com");
  await page.getByTestId("billing-phone").fill("+31 6 12345678");
  await page.getByTestId("billing-address").fill("Damrak 1");
  await page.getByTestId("billing-city").fill("Amsterdam");
  await page.getByTestId("billing-zipcode").fill("1012 LG");
  await checkout.payWithPayPal();
  await checkout.placeOrder();

  await expect(page.getByTestId("payment-success")).toHaveText("Payment Successful!");
  await expect(page.getByTestId("order-id")).toHaveText(/^ORD-\d+$/);
});
