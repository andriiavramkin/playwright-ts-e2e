import { test, expect } from '@fixtures';

test.describe('Cart API', () => {
  let cartId: string;

  test.beforeEach(async ({ api }) => {
    cartId = await api.createCart();
  });

  test.afterEach(async ({ api }) => {
    await api.deleteCart(cartId);
  });

  test('new cart is empty', async ({ api }) => {
    const cart = await api.getCart(cartId);

    expect(cart.id).toBe(cartId);
    expect(cart.cart_items).toHaveLength(0);
  });

  test('added product is stored with quantity and catalogue price @smoke', async ({
    api,
    purchasableProduct,
  }) => {
    const response = await api.addToCart(cartId, purchasableProduct.id, 2);
    expect(response.status()).toBe(200);

    const cart = await api.getCart(cartId);
    expect(cart.cart_items).toHaveLength(1);
    const [item] = cart.cart_items;
    expect(item.product_id).toBe(purchasableProduct.id);
    expect(item.quantity).toBe(2);
    expect(item.product.price).toBe(purchasableProduct.price);
  });

  test('adding the same product twice updates quantity instead of duplicating', async ({
    api,
    purchasableProduct,
  }) => {
    await api.addToCart(cartId, purchasableProduct.id, 1);
    await api.addToCart(cartId, purchasableProduct.id, 1);

    const cart = await api.getCart(cartId);
    expect(cart.cart_items).toHaveLength(1);
    expect(cart.cart_items[0].quantity).toBe(2);
  });
});
