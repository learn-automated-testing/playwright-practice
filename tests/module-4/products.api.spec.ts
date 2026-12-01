import { ErrorSchema, ProductListSchema, ProductSchema } from "../../src/schemas";
import { expect, test } from "../fixtures/api";

// Module 4: the Shop API, no browser. Every test gets its own sandbox from the `api` fixture.

test("lists products, page by page", { tag: "@smoke" }, async ({ api }) => {
  const response = await api.get("products", { params: { limit: 4, page: 1 } });
  expect(response.status()).toBe(200);

  const body = ProductListSchema.parse(await response.json());
  expect(body.items).toHaveLength(4);
  expect(body.total).toBe(10);
  expect(body.totalPages).toBe(3);
});

test("echoes the sandbox id it used", async ({ api, sandboxId }) => {
  const response = await api.get("products");
  expect(response.headers()["x-session-id"]).toBe(sandboxId);
});

test("search finds products by name", async ({ api }) => {
  const body = ProductListSchema.parse(await (await api.get("products", { params: { search: "lamp" } })).json());
  expect(body.items.map((p) => p.name)).toEqual(["Desk Lamp"]);
});

test("filters by category", async ({ api }) => {
  const body = ProductListSchema.parse(
    await (await api.get("products", { params: { category: "Electronics", limit: 50 } })).json(),
  );
  expect(body.items.length).toBeGreaterThan(0);
  for (const product of body.items) expect(product.category).toBe("Electronics");
});

test("sorts by price, cheapest first", async ({ api }) => {
  const body = ProductListSchema.parse(
    await (await api.get("products", { params: { sort: "price", order: "asc", limit: 50 } })).json(),
  );
  const prices = body.items.map((p) => p.price);
  expect(prices).toEqual([...prices].sort((a, b) => a - b));
});

test("gets one product by id", async ({ api }) => {
  const response = await api.get("products/5");
  expect(response.ok()).toBeTruthy();
  const product = ProductSchema.parse(await response.json());
  expect(product).toMatchObject({ id: 5, name: "Bluetooth Headphones", price: 59.99 });
});

test("an id that is not a number is a 400 with field details", async ({ api }) => {
  const response = await api.get("products/abc");
  expect(response.status()).toBe(400);
  const body = ErrorSchema.parse(await response.json());
  expect(body.error.code).toBe("VALIDATION_ERROR");
  expect(body.error.details?.[0]?.field).toBe("id");
});

test("an unknown product is a 404 in the standard error shape", async ({ api }) => {
  const response = await api.get("products/9999");
  expect(response.status()).toBe(404);
  ErrorSchema.parse(await response.json());
});
