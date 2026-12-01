import { expect, type Locator } from "@playwright/test";
import { ProductDetail } from "./ProductDetail";

/**
 * One product card in the shop grid. A component object: it gets its root locator from the page
 * and finds everything else *inside* that root, so it works for any card, on any page that shows one.
 */
export class ProductCard {
  readonly name: Locator;
  /** Every price on the card: the current price, then the original price when the product is on sale. */
  readonly prices: Locator;
  readonly price: Locator;
  readonly originalPrice: Locator;
  readonly saleBadge: Locator;
  readonly addButton: Locator;
  readonly outOfStockButton: Locator;

  constructor(readonly root: Locator) {
    this.name = root.getByRole("heading");
    this.prices = root.getByText(/^\$\d+\.\d{2}$/);
    // Inside one card the order of the prices is part of its design, so nth() is safe here.
    this.price = this.prices.nth(0);
    this.originalPrice = this.prices.nth(1);
    this.saleBadge = root.getByText("SALE", { exact: true });
    this.addButton = root.getByRole("button", { name: "Add to Cart" });
    this.outOfStockButton = root.getByRole("button", { name: "Out of Stock" });
  }

  async add(): Promise<void> {
    await this.addButton.click();
  }

  async openDetails(): Promise<ProductDetail> {
    await this.name.click();
    const detail = new ProductDetail(this.root.page());
    await expect(detail.root).toBeVisible();
    return detail;
  }
}
