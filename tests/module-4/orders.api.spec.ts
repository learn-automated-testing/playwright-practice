import { ErrorSchema, OrderSchema, ProductSchema } from "../../src/schemas";
import { expect, test } from "../fixtures/api";

// Billing data from the API's own example. PayPal needs no card details.
const order = {
  billing: {
    firstName: "Ada",
    lastName: "Lovelace",
    email: "ada@example.com",
    phone: "+31 6 12345678",
    address: "Damrak 1",
    city: "Amsterdam",
    zipCode: "1012 LG",
    country: "Netherlands",
  },
  payment: { method: "paypal" },
};

test.beforeEach(async ({ api }) => {
  await api.post("reset");
});

async function stockOf(api: import("@playwright/test").APIRequestContext, id: number): Promise<number> {
  return ProductSchema.parse(await (await api.get(`products/${id}`)).json()).stock;
}

test("checkout turns the cart into an order and lowers the stock", async ({ api }) => {
  const before = await stockOf(api, 5);
  await api.post("cart/items", { data: { productId: 5, quantity: 2 } });

  const response = await api.post("orders", { data: order });
  expect(response.status()).toBe(201);
  const placed = OrderSchema.parse(await response.json());
  expect(placed.status).toBe("paid");
  expect(placed.itemCount).toBe(2);

  expect(await stockOf(api, 5)).toBe(before - 2);
  const cart = await (await api.get("cart")).json();
  expect(cart.itemCount).toBe(0);
});

test("cancelling an order gives the stock back", async ({ api }) => {
  const before = await stockOf(api, 9);
  await api.post("cart/items", { data: { productId: 9, quantity: 3 } });
  const placed = OrderSchema.parse(await (await api.post("orders", { data: order })).json());

  const cancelled = await api.post(`orders/${placed.id}/cancel`);
  expect(cancelled.ok()).toBeTruthy();
  expect(OrderSchema.parse(await cancelled.json()).status).toBe("cancelled");
  expect(await stockOf(api, 9)).toBe(before);

  // Cancelling twice is a conflict.
  expect((await api.post(`orders/${placed.id}/cancel`)).status()).toBe(409);
});

test("an empty cart cannot be checked out", async ({ api }) => {
  const response = await api.post("orders", { data: order });
  expect(response.status()).toBe(409);
  expect(ErrorSchema.parse(await response.json()).error.code).toBe("CART_EMPTY");
});

test("missing billing fields are reported per field", async ({ api }) => {
  await api.post("cart/items", { data: { productId: 5 } });
  const response = await api.post("orders", {
    data: { ...order, billing: { ...order.billing, email: "", city: undefined } },
  });
  expect(response.status()).toBe(400);
  const body = ErrorSchema.parse(await response.json());
  expect(body.error.code).toBe("VALIDATION_ERROR");
  const fields = body.error.details?.map((d) => d.field) ?? [];
  expect(fields.some((f) => f.includes("email"))).toBeTruthy();
});
