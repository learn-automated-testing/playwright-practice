import { expect, test } from "@playwright/test";

// Module 6: screenshot comparison. Baselines are made in the Playwright Docker image (Linux, amd64),
// the same image CI runs in, so a baseline never differs from a run because of the operating system.
//   npm run test:visual:update   make or refresh the baselines
//   npm run test:visual          compare
test.skip(process.platform !== "linux", "Visual tests run in the Playwright Docker image: npm run test:visual");

test("the login form", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByTestId("login-form")).toHaveScreenshot("login-form.png");
});

test("the login form with an error", async ({ page }) => {
  await page.goto("/login");
  // On a slow machine (Docker under emulation) the test can type before React has hydrated the form:
  // the text is in the field, but not in React's state, and the form answers "Username is required."
  // toPass repeats the whole interaction until the form gives the answer this test is about.
  await expect(async () => {
    await page.getByLabel("Username").fill("practice");
    await page.getByLabel("Password", { exact: true }).fill("wrong");
    await page.getByRole("button", { name: "Log in" }).click();
    // Not getByRole("alert"): Next.js puts an invisible role="alert" (its route announcer) on every page,
    // so that wait succeeded at once and the first baseline showed the button saying "Logging in…".
    await expect(page.getByTestId("login-error")).toHaveText("Invalid username or password.", { timeout: 3000 });
  }).toPass({ timeout: 20_000 });

  await expect(page.getByTestId("login-form")).toHaveScreenshot("login-form-error.png");
});

test("a product card, with the image and price masked", async ({ page }) => {
  await page.goto("/shopping");
  await expect(page.getByTestId("products-loading")).toBeHidden();
  const card = page.getByTestId(/^product-\d+$/).filter({ hasText: "Desk Lamp" });

  await expect(card).toHaveScreenshot("desk-lamp-card.png", {
    // The photo comes from an image service, the price may change: neither is what this test is about.
    mask: [card.locator("img"), card.getByText(/^\$\d+\.\d{2}$/)],
  });
});

test("the empty shop (stubbed)", async ({ page }) => {
  await page.route("**/api/shop/products**", (route) =>
    route.fulfill({ json: { items: [], page: 1, limit: 6, total: 0, totalPages: 0, priceRange: { min: 0, max: 0 } } }),
  );
  await page.goto("/shopping");
  await expect(page.getByText("No products found matching your criteria.")).toBeVisible();

  await expect(page.getByTestId("product-grid")).toHaveScreenshot("empty-shop.png");
});

test("the whole login page", async ({ page }) => {
  await page.goto("/login");
  await expect(page).toHaveScreenshot("login-page.png", { fullPage: true, maxDiffPixelRatio: 0.01 });
});
