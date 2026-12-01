import { test as base, type APIRequestContext } from "@playwright/test";
import { randomUUID } from "node:crypto";

/**
 * `api` talks to the Shop API in a sandbox of its own: a fresh X-Session-Id per test,
 * so tests can run in parallel without seeing each other's carts, orders or stock.
 * The worker index in the id shows, in the server's logs, which worker made a request.
 */
export const test = base.extend<{ sandboxId: string; api: APIRequestContext }>({
  sandboxId: async ({}, use, testInfo) => {
    await use(`pw-w${testInfo.workerIndex}-${randomUUID()}`);
  },
  api: async ({ playwright, baseURL, sandboxId }, use) => {
    const api = await playwright.request.newContext({
      // The trailing slash matters: "products" then resolves to /api/shop/products.
      baseURL: `${baseURL}/api/shop/`,
      extraHTTPHeaders: { "X-Session-Id": sandboxId },
    });
    await use(api);
    await api.dispose();
  },
});

export { expect } from "@playwright/test";
