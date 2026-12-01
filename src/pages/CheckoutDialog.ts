import type { Locator, Page } from "@playwright/test";

/** The checkout modal that opens from the cart button. */
export class CheckoutDialog {
  readonly root: Locator;
  readonly subtotal: Locator;
  readonly tax: Locator;
  readonly total: Locator;
  readonly error: Locator;

  constructor(readonly page: Page) {
    this.root = page.getByTestId("checkout-modal");
    this.subtotal = this.root.getByTestId("cart-subtotal");
    this.tax = this.root.getByTestId("cart-tax");
    this.total = this.root.getByTestId("cart-total");
    this.error = this.root.getByTestId("checkout-error");
  }

  line(productId: number): Locator {
    return this.root.getByTestId(`cart-item-${productId}`);
  }

  quantity(productId: number): Locator {
    return this.root.getByTestId(`cart-qty-${productId}`);
  }

  async increase(productId: number): Promise<void> {
    await this.root.getByTestId(`cart-increase-${productId}`).click();
  }

  async remove(productId: number): Promise<void> {
    await this.root.getByTestId(`cart-remove-${productId}`).click();
  }

  async payWithPayPal(): Promise<void> {
    await this.root.getByTestId("payment-paypal").click();
  }

  async placeOrder(): Promise<void> {
    await this.root.getByTestId("place-order").click();
  }
}
