import type { Locator, Page } from "@playwright/test";

/**
 * The main navigation in the header, on every page of the site. Pages *have* a SiteNav (composition)
 * instead of inheriting it from a BasePage.
 */
export class SiteNav {
  readonly root: Locator;

  constructor(page: Page) {
    // Scoped: the footer has links with the same names ("Web Elements", "API", "Shopping").
    this.root = page.getByRole("navigation", { name: "Main navigation" });
  }

  link(name: string): Locator {
    return this.root.getByRole("link", { name, exact: true });
  }

  async goTo(name: string): Promise<void> {
    await this.link(name).click();
  }
}
