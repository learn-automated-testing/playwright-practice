import { expect, test } from "@playwright/test";

// Module 2, "Locator strategy in depth": every rule in the lesson, checked against the real page.
// Several tests assert that a locator finds *nothing* or *too much*: that is the point they make.

test.describe("the shop", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/shopping");
    await expect(page.getByTestId("products-loading")).toBeHidden();
  });

  test("a role name matches a substring unless you ask for exact", async ({ page }) => {
    // The button's accessible name is "Sort by Name ▲": the arrow is part of the text.
    await expect(page.getByRole("button", { name: "Sort by Name" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Sort by Name", exact: true })).toHaveCount(0);
    await expect(page.getByRole("button", { name: /^Sort by Name/ })).toBeVisible();
  });

  test("getByLabel only works when the label is connected to its field", async ({ page }) => {
    // "In Stock Only" is a <label> wrapped around its checkbox: connected.
    await expect(page.getByLabel("In Stock Only")).toBeVisible();
    // "Category" is a label next to the <select>, not connected to it: no accessible name.
    await expect(page.getByLabel("Category")).toHaveCount(0);
    await expect(page.getByTestId("category-filter")).toBeVisible();
  });

  test("hidden icon text is not part of the accessible name", async ({ page }) => {
    const cart = page.getByTestId("cart-button");
    // The icon is a font ligature, <span aria-hidden="true">shopping_cart</span>: textContent includes it...
    await expect(cart).toContainText("shopping_cart");
    // ...the accessible name does not, because aria-hidden takes it out.
    await expect(cart).toHaveAccessibleName(/^0 items\s*\$0\.00$/);
    await expect(page.getByRole("button", { name: "shopping_cart" })).toHaveCount(0);
  });

  test("filter cards by their heading, not by any text", async ({ page }) => {
    await page.getByRole("button", { name: "Sort by Price" }).click();
    const cards = page.getByTestId(/^product-\d+$/);
    // Order matters in a sort test, so .first() is the right tool here.
    await expect(cards.first().getByRole("heading")).toHaveText("Smartphone Stand");

    // "Enjoy wireless freedom" (the headphones) also contains "wireless".
    await expect(cards.filter({ hasText: "Wireless" })).toHaveCount(2);
    await expect(cards.filter({ has: page.getByRole("heading", { name: "Wireless Mouse" }) })).toHaveCount(1);
  });

  test("role options: disabled and level", async ({ page }) => {
    await page.getByRole("checkbox", { name: "In Stock Only" }).uncheck();
    await expect(page.getByRole("button", { name: "Out of Stock", disabled: true })).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("E-commerce Testing Practice");
  });

  test("pagination buttons are found by their aria-label", async ({ page }) => {
    const page2 = page.getByRole("button", { name: "Page 2" });
    await page2.click();
    await expect(page2).toHaveAttribute("aria-current", "page");
    await expect(page.getByRole("button", { name: "Previous page" })).toBeEnabled();
    await expect(page.getByRole("heading", { name: "Wireless Mouse" })).toBeVisible();
  });
});

test.describe("web elements", () => {
  test("a row by its content, a cell by its column", async ({ page }) => {
    await page.goto("/webelements?el=webtables");
    const table = page.getByTestId("web-table");
    const headers = table.getByRole("columnheader");
    await expect(headers).toHaveText(["ID", "Name", "Email", "Role"]);

    // hasText is a substring: "John" is in "John Doe" and in "Bob Johnson".
    await expect(table.getByRole("row").filter({ hasText: "John" })).toHaveCount(2);

    // A whole cell, matched exactly, finds one row.
    const jane = table.getByRole("row").filter({ has: page.getByRole("cell", { name: "Jane Smith", exact: true }) });
    await expect(jane).toHaveCount(1);

    // Read the column position from the header, so the test survives a new column.
    const email = (await headers.allTextContents()).indexOf("Email");
    await expect(jane.getByRole("cell").nth(email)).toHaveText("jane@example.com");
  });

  test("an accordion button exposes its state", async ({ page }) => {
    await page.goto("/webelements");
    await page.getByRole("button", { name: "Widgets", expanded: false }).click();
    await expect(page.getByRole("button", { name: "Widgets" })).toHaveAttribute("aria-expanded", "true");
  });

  test("CSS and role locators pierce shadow DOM, XPath does not", async ({ page }) => {
    await page.goto("/webelements?el=shadowdom");
    // Next.js renders its route announcer (role="alert") inside a shadow root.
    await expect(page.getByRole("alert")).toHaveCount(1);
    await expect(page.locator("[role=alert]")).toHaveCount(1);
    await expect(page.locator("//*[@role='alert']")).toHaveCount(0);
  });
});
