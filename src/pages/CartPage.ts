import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** First step of the checkout flow (the cart). */
export class CartPage extends BasePage {
  readonly productTitles: Locator;
  readonly productQuantities: Locator;
  readonly productPrices: Locator;
  readonly linePrices: Locator;
  readonly cartTotal: Locator;
  readonly proceedButton: Locator;

  constructor(page: Page) {
    super(page, '/checkout');
    this.productTitles = page.getByTestId('product-title');
    this.productQuantities = page.getByTestId('product-quantity');
    this.productPrices = page.getByTestId('product-price');
    this.linePrices = page.getByTestId('line-price');
    this.cartTotal = page.getByTestId('cart-total');
    this.proceedButton = page.getByTestId('proceed-1');
  }

  /** Converts "$14.15" to 14.15. */
  static toNumber(text: string): number {
    return Number(text.replace(/[^0-9.]/g, ''));
  }

  async getTotal(): Promise<number> {
    return CartPage.toNumber(await this.cartTotal.innerText());
  }

  /** The cart id the app keeps in sessionStorage — lets tests check the same cart via the API. */
  async getCartId(): Promise<string | null> {
    return this.page.evaluate(() => sessionStorage.getItem('cart_id'));
  }
}
