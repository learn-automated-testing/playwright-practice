import { Pagination } from "../../src/pages/components/Pagination";
import { expect, test } from "../fixtures/shop";

// Module 7, "Page objects in depth": component objects (a product card, the detail modal, the navigation)
// composed into the ShopPage. The tests read like the shop: "the Smartphone Stand is on sale".

test("a product on sale shows a badge and both prices", async ({ shop }) => {
  const stand = shop.product("Smartphone Stand");
  await shop.page.getByRole("button", { name: "Sort by Price" }).click();
  await expect(stand.saleBadge).toBeVisible();
  await expect(stand.price).toHaveText("$14.99");
  await expect(stand.originalPrice).toHaveText("$19.99");
});

test("a product at full price has one price and no badge", async ({ shop }) => {
  const lamp = shop.product("Desk Lamp");
  await expect(lamp.prices).toHaveCount(1);
  await expect(lamp.saleBadge).toHaveCount(0);
});

test("the detail modal adds a product to the cart", async ({ shop }) => {
  const detail = await shop.product("Ergonomic Chair").openDetails();
  await expect(detail.name).toHaveText("Ergonomic Chair");
  await expect(detail.savings).toBeVisible();
  await detail.add();
  await expect(shop.cartButton).toContainText("1 items");
});

test("the same component works for every card", async ({ shop }) => {
  // One class, ten products: the component gets its root, everything else is relative to it.
  for (const name of ["Bluetooth Headphones", "Desk Lamp", "Ergonomic Chair"]) {
    await expect(shop.product(name).name).toHaveText(name);
    await expect(shop.product(name).addButton).toBeEnabled();
  }
  await expect(shop.product("HD Monitor").outOfStockButton).toBeDisabled();
});

test("the navigation is a component every page can have", async ({ shop }) => {
  await shop.nav.goTo("Web Elements");
  await expect(shop.page).toHaveURL(/\/webelements/);
});

test("page 2 becomes the current page", async ({ shop }) => {
  const pagination = new Pagination(shop.page);
  await pagination.goTo(2);
  await expect(pagination.current).toHaveAccessibleName("Page 2");
  await expect(pagination.previous).toBeEnabled();
});
