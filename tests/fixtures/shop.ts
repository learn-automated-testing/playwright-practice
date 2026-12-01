import { CheckoutDialog } from "../../src/pages/CheckoutDialog";
import { ShopPage } from "../../src/pages/ShopPage";
import { BASE_URL } from "../../src/env";
import { ProductListSchema, type ApiProduct } from "../../src/schemas";
import { expect, test as apiTest } from "./api";

type ShopFixtures = {
  /** The shop, opened and loaded, in this test's own browser sandbox. */
  shop: ShopPage;
  /** The shop with the Bluetooth Headphones and the Desk Lamp in the cart, and the checkout open. */
  checkoutWithTwo: CheckoutDialog;
};

type WorkerFixtures = {
  /** The product catalogue, fetched once per worker: read-only data that every test may share. */
  catalog: ApiProduct[];
};

export const test = apiTest.extend<ShopFixtures, WorkerFixtures>({
  catalog: [
    async ({ playwright }, use) => {
      const api = await playwright.request.newContext({ baseURL: `${BASE_URL}/api/shop/` });
      const body = ProductListSchema.parse(await (await api.get("products", { params: { limit: 50 } })).json());
      await api.dispose();
      await use(body.items);
    },
    { scope: "worker" },
  ],

  shop: async ({ page }, use) => {
    const shop = new ShopPage(page);
    await shop.goto();
    await use(shop);
  },

  checkoutWithTwo: async ({ shop }, use) => {
    await shop.addToCart("Bluetooth Headphones");
    await shop.addToCart("Desk Lamp");
    await expect(shop.cartButton).toContainText("2 items");
    await use(await shop.openCart());
  },
});

export { expect };
