import { expect, type Locator, type Page } from "@playwright/test";
import { CheckoutDialog } from "./CheckoutDialog";
import { ProductCard } from "./components/ProductCard";
import { SiteNav } from "./components/SiteNav";

/**
 * The shop page, kept thin: locators and the actions a user takes. No assertions about behaviour:
 * those stay in the tests, where the reader can see what is checked (module 7, lesson 1).
 */
export class ShopPage {
  readonly search: Locator;
  readonly resultsCount: Locator;
  readonly cartButton: Locator;
  readonly productsError: Locator;
  readonly nav: SiteNav;

  constructor(readonly page: Page) {
    this.search = page.getByRole("textbox", { name: "Search for items" });
    this.resultsCount = page.getByTestId("results-count");
    this.cartButton = page.getByTestId("cart-button");
    this.productsError = page.getByTestId("products-error");
    this.nav = new SiteNav(page);
  }

  async goto(): Promise<void> {
    await this.page.goto("/shopping");
    // Waiting for the page to be ready is part of "opening the shop", not a check of behaviour.
    await expect(this.page.getByTestId("products-loading")).toBeHidden();
  }

  /** All product cards on the current page of results. */
  cards(): Locator {
    return this.page.getByTestId(/^product-\d+$/);
  }

  /** The card whose heading is exactly this product name (not any card that mentions it). */
  card(name: string): Locator {
    return this.cards().filter({ has: this.page.getByRole("heading", { name, exact: true }) });
  }

  product(name: string): ProductCard {
    return new ProductCard(this.card(name));
  }

  async searchFor(text: string): Promise<void> {
    await this.search.fill(text);
  }

  async addToCart(name: string): Promise<void> {
    await this.card(name).getByRole("button", { name: "Add to Cart" }).click();
  }

  async openCart(): Promise<CheckoutDialog> {
    await this.cartButton.click();
    const dialog = new CheckoutDialog(this.page);
    await expect(dialog.root).toBeVisible();
    return dialog;
  }
}
