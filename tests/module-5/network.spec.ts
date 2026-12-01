import { expect, test } from "@playwright/test";

// Module 5: decide what the browser gets back from the network.
// Every route is registered before the page loads and lives only as long as this test's page.

const PRODUCTS = "**/api/shop/products**";

async function openShop(page: import("@playwright/test").Page) {
  await page.goto("/shopping");
}

test.describe("stubbing the backend", () => {
  test("an empty result shows the empty state", async ({ page }) => {
    await page.route(PRODUCTS, (route) =>
      route.fulfill({
        json: { items: [], page: 1, limit: 6, total: 0, totalPages: 0, priceRange: { min: 0, max: 0 } },
      }),
    );
    await openShop(page);

    await expect(page.getByText("No products found matching your criteria.")).toBeVisible();
    await expect(page.getByTestId("results-count")).toHaveText("0");
  });

  test("a real response, changed on the way", async ({ page }) => {
    await page.route(PRODUCTS, async (route) => {
      const response = await route.fetch(); // the real API call
      const body = await response.json();
      body.items[0].name = "Changed by the test";
      await route.fulfill({ response, json: body });
    });
    await openShop(page);

    await expect(page.getByTestId(/^product-\d+$/).first()).toContainText("Changed by the test");
  });
});

test.describe("unhappy paths", () => {
  test("a server error while loading products is shown to the user", async ({ page }) => {
    await page.route(PRODUCTS, (route) =>
      route.fulfill({ status: 500, json: { error: { code: "INTERNAL_ERROR", message: "Database unavailable" } } }),
    );
    await openShop(page);

    await expect(page.getByTestId("products-error")).toHaveText("Could not load products: Database unavailable");
  });

  test("a network failure is shown too", async ({ page }) => {
    await page.route(PRODUCTS, (route) => route.abort("failed"));
    await openShop(page);

    // The browser's own wording follows the prefix, and differs per browser.
    await expect(page.getByTestId("products-error")).toContainText("Could not load products:");
  });

  test("a failing checkout shows the error, not a blank page", async ({ page }) => {
    await page.route("**/api/shop/orders", (route) =>
      route.request().method() === "POST"
        ? route.fulfill({
            status: 503,
            json: { error: { code: "SERVICE_UNAVAILABLE", message: "Payment service is down. Please try again later." } },
          })
        : route.fallback(),
    );
    await openShop(page);
    await page.getByTestId(/^product-\d+$/).filter({ hasText: "Desk Lamp" })
      .getByRole("button", { name: "Add to Cart" }).click();
    await page.getByTestId("cart-button").click();
    await page.getByTestId("payment-paypal").click();
    await page.getByTestId("place-order").click();

    await expect(page.getByTestId("checkout-error")).toHaveText("Payment service is down. Please try again later.");
    await expect(page.getByTestId("payment-success")).toHaveCount(0);
  });

  test("without mocking: the real API reports the missing billing fields", async ({ page }) => {
    // No route here: the real backend answers 400 VALIDATION_ERROR, with one detail per field.
    await openShop(page);
    await page.getByTestId(/^product-\d+$/).filter({ hasText: "Desk Lamp" })
      .getByRole("button", { name: "Add to Cart" }).click();
    await page.getByTestId("cart-button").click();
    await page.getByTestId("payment-paypal").click();
    await page.getByTestId("place-order").click();

    await expect(page.getByTestId("error-billing-email")).toHaveText("Email is required.");
    await expect(page.getByTestId("error-billing-city")).toHaveText("City is required.");
  });
});

test.describe("slow responses", () => {
  test("a delay in the route: the loading state is visible", async ({ page }) => {
    await page.route(PRODUCTS, async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      await route.continue();
    });
    await openShop(page);

    await expect(page.getByTestId("products-loading")).toBeVisible();
    await expect(page.getByTestId("products-loading")).toBeHidden();
    await expect(page.getByTestId(/^product-\d+$/).first()).toBeVisible();
  });

  test("a delay on the server: the site's X-Delay-Ms header", async ({ page }) => {
    // Same effect, but the request really goes to the server and waits there.
    await page.route(PRODUCTS, (route) =>
      route.continue({ headers: { ...route.request().headers(), "x-delay-ms": "2000" } }),
    );
    await openShop(page);

    await expect(page.getByTestId("products-loading")).toBeVisible();
    await expect(page.getByTestId(/^product-\d+$/).first()).toBeVisible();
  });
});
