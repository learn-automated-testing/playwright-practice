import { CartSchema, ErrorSchema, ProductSchema } from "../../src/schemas";
import { TAX_RATE, toCents } from "../../src/cart";
import { expect, test } from "../fixtures/api";

test.beforeEach(async ({ api }) => {
  // Start clean, even if this sandbox id was ever used before.
  expect((await api.post("reset")).ok()).toBeTruthy();
});

test("a new sandbox has an empty cart", async ({ api }) => {
  const cart = CartSchema.parse(await (await api.get("cart")).json());
  expect(cart).toMatchObject({ items: [], itemCount: 0, total: 0 });
});

test("adding a product returns the whole cart, with 21% tax", async ({ api }) => {
  const response = await api.post("cart/items", { data: { productId: 5, quantity: 2 } });
  expect(response.status()).toBe(201);

  const cart = CartSchema.parse(await response.json());
  expect(cart.items).toEqual([expect.objectContaining({ productId: 5, quantity: 2, lineTotal: 119.98 })]);
  expect(cart.itemCount).toBe(2);
  expect(cart.subtotal).toBe(119.98);
  expect(cart.tax).toBe(toCents(119.98 * TAX_RATE));
  expect(cart.total).toBe(toCents(cart.subtotal + cart.shipping + cart.tax));
});

test("changing the quantity to 0 removes the line", async ({ api }) => {
  await api.post("cart/items", { data: { productId: 9 } });
  const response = await api.patch("cart/items/9", { data: { quantity: 0 } });
  expect(response.ok()).toBeTruthy();
  expect(CartSchema.parse(await response.json()).items).toHaveLength(0);
});

test("an out-of-stock product cannot be added", async ({ api }) => {
  // Product 3 (HD Monitor) starts with no stock in every new sandbox.
  const product = ProductSchema.parse(await (await api.get("products/3")).json());
  expect(product.inStock).toBe(false);

  const response = await api.post("cart/items", { data: { productId: 3 } });
  expect(response.status()).toBe(409);
  expect(ErrorSchema.parse(await response.json()).error.code).toBe("OUT_OF_STOCK");
});

test("you cannot add more than the stock", async ({ api }) => {
  const { stock } = ProductSchema.parse(await (await api.get("products/5")).json());
  const response = await api.post("cart/items", { data: { productId: 5, quantity: stock + 1 } });
  expect(response.status()).toBe(409);
  expect(ErrorSchema.parse(await response.json()).error.code).toBe("INSUFFICIENT_STOCK");
});

test("a missing productId is a 400", async ({ api }) => {
  const response = await api.post("cart/items", { data: { quantity: 1 } });
  expect(response.status()).toBe(400);
  ErrorSchema.parse(await response.json());
});

test("two sandboxes do not share a cart", async ({ api, playwright, baseURL }) => {
  await api.post("cart/items", { data: { productId: 5 } });

  const other = await playwright.request.newContext({
    baseURL: `${baseURL}/api/shop/`,
    extraHTTPHeaders: { "X-Session-Id": `pw-other-${Date.now()}` },
  });
  const otherCart = CartSchema.parse(await (await other.get("cart")).json());
  expect(otherCart.itemCount).toBe(0);
  await other.dispose();
});
