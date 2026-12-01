import type { Locator, Page } from "@playwright/test";

/** The product detail modal that opens when you click a product's name. */
export class ProductDetail {
  readonly root: Locator;
  readonly name: Locator;
  readonly savings: Locator;
  readonly addButton: Locator;
  readonly closeButton: Locator;

  constructor(page: Page) {
    // The modal has no role="dialog", so the test id is the only stable handle for its root.
    this.root = page.getByTestId("product-detail-modal");
    this.name = this.root.getByRole("heading", { level: 2 });
    this.savings = this.root.getByText(/^Save \$\d+\.\d{2}!$/);
    this.addButton = this.root.getByRole("button", { name: "Add to Cart" });
    this.closeButton = this.root.getByRole("button", { name: "Close product details" });
  }

  async add(): Promise<void> {
    await this.addButton.click();
  }

  async close(): Promise<void> {
    await this.closeButton.click();
  }
}
