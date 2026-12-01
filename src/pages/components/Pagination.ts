import type { Locator, Page } from "@playwright/test";

/** The shop's page buttons. Solution of the exercise in "Page objects in depth". */
export class Pagination {
  readonly root: Locator;
  readonly previous: Locator;
  readonly next: Locator;
  readonly current: Locator;

  constructor(page: Page) {
    this.root = page.getByRole("navigation", { name: "Product pagination" });
    this.previous = this.root.getByRole("button", { name: "Previous page" });
    this.next = this.root.getByRole("button", { name: "Next page" });
    // Role locators have no option for aria-current, so an attribute selector inside the scoped root.
    this.current = this.root.locator('[aria-current="page"]');
  }

  page(n: number): Locator {
    return this.root.getByRole("button", { name: `Page ${n}`, exact: true });
  }

  async goTo(n: number): Promise<void> {
    await this.page(n).click();
  }
}
