import { expect, test } from "@playwright/test";

// The practice accounts are published on the login page itself; nothing is sent to a server.
const PASSWORD = "SuperSecretPassword!";

test.beforeEach(async ({ page }) => {
  await page.goto("/login");
});

test("the practice user logs in and out", { tag: "@smoke" }, async ({ page }) => {
  await page.getByLabel("Username").fill("practice");
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();

  // The site waits ~0.8 s before it answers: the assertion waits with it.
  await expect(page.getByTestId("welcome-message")).toHaveText("Welcome, Practice User! You are logged in.");

  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page.getByRole("button", { name: "Log in" })).toBeVisible();
});

// One test per case, generated from data (module 7 comes back to data-driven tests).
const cases = [
  { name: "wrong password", username: "practice", password: "wrong", error: "Invalid username or password." },
  { name: "locked account", username: "locked_user", password: PASSWORD, error: "This account is locked. Please contact support." },
  { name: "unknown user", username: "nobody", password: PASSWORD, error: "Invalid username or password." },
  { name: "empty username", username: "", password: PASSWORD, error: "Username is required." },
  { name: "empty password", username: "practice", password: "", error: "Password is required." },
];

for (const c of cases) {
  test(`login fails: ${c.name}`, async ({ page }) => {
    await page.getByLabel("Username").fill(c.username);
    await page.getByLabel("Password", { exact: true }).fill(c.password);
    await page.getByRole("button", { name: "Log in" }).click();
    await expect(page.getByRole("alert").filter({ hasText: c.error })).toBeVisible();
    await expect(page.getByTestId("welcome-message")).toHaveCount(0);
  });
}

test("Show reveals the password", async ({ page }) => {
  const password = page.getByLabel("Password", { exact: true });
  await expect(password).toHaveAttribute("type", "password");
  await page.getByTestId("btn-toggle-password").click();
  await expect(password).toHaveAttribute("type", "text");
});
