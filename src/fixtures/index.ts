import { test as base, expect } from '@playwright/test';
import { ApiClient } from '@api/ApiClient';
import { AccountPage } from '@pages/AccountPage';
import { CartPage } from '@pages/CartPage';
import { HomePage } from '@pages/HomePage';
import { LoginPage } from '@pages/LoginPage';
import { ProductPage } from '@pages/ProductPage';
import type { Product } from '@api/types';

type Fixtures = {
  api: ApiClient;
  authedApi: ApiClient;
  purchasableProduct: Product;
  loginPage: LoginPage;
  accountPage: AccountPage;
  homePage: HomePage;
  productPage: ProductPage;
  cartPage: CartPage;
};

/**
 * Custom fixtures: page objects and API clients are injected into tests,
 * so specs stay short and only describe behaviour.
 */
export const test = base.extend<Fixtures>({
  api: async ({ request }, use) => {
    await use(new ApiClient(request));
  },
  authedApi: async ({ request }, use) => {
    const client = new ApiClient(request);
    await client.login();
    await use(client);
  },
  // Test data prepared through the API instead of hard-coded ids.
  purchasableProduct: async ({ api }, use) => {
    await use(await api.findPurchasableProduct());
  },
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  accountPage: async ({ page }, use) => use(new AccountPage(page)),
  homePage: async ({ page }, use) => use(new HomePage(page)),
  productPage: async ({ page }, use) => use(new ProductPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
});

export { expect };
