import { test, expect } from '@fixtures';
import { CartPage } from '@pages/CartPage';

test.describe('Shopping cart', () => {
  test('product added in the UI is stored in the backend cart @smoke', async ({
    productPage,
    cartPage,
    api,
    purchasableProduct,
  }) => {
    await productPage.openById(purchasableProduct.id);
    await expect(productPage.name).toHaveText(purchasableProduct.name);

    await productPage.addToCart();
    await expect(productPage.header.cartQuantity).toHaveText('1');

    await productPage.header.openCart();
    await expect(cartPage.productTitles).toHaveText([purchasableProduct.name]);

    // Cross-layer check: the cart shown in the UI is the same cart the API returns.
    const cartId = await cartPage.getCartId();
    expect(cartId, 'cart id should be stored by the app').toBeTruthy();
    const cart = await api.getCart(cartId!);
    expect(cart.cart_items).toHaveLength(1);
    expect(cart.cart_items[0].product_id).toBe(purchasableProduct.id);
    expect(cart.cart_items[0].quantity).toBe(1);
  });

  test('UI price matches the catalogue price from the API', async ({
    productPage,
    purchasableProduct,
  }) => {
    await productPage.openById(purchasableProduct.id);

    expect(await productPage.getUnitPrice()).toBe(purchasableProduct.price);
  });

  test('cart total equals quantity x unit price', async ({
    productPage,
    cartPage,
    purchasableProduct,
  }) => {
    const quantity = 3;
    await productPage.openById(purchasableProduct.id);
    await productPage.setQuantity(quantity);
    await productPage.addToCart();
    await expect(productPage.header.cartQuantity).toHaveText(String(quantity));

    await productPage.header.openCart();

    const expectedTotal = Number((purchasableProduct.price * quantity).toFixed(2));
    await expect(cartPage.linePrices.first()).toHaveText(new RegExp(expectedTotal.toFixed(2)));
    expect(await cartPage.getTotal()).toBe(expectedTotal);
    expect(CartPage.toNumber(await cartPage.productPrices.first().innerText())).toBe(
      purchasableProduct.price,
    );
  });
});
