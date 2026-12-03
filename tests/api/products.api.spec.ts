import { test, expect } from '@fixtures';
import { searchTerms } from '@data/products';

test.describe('Products API', () => {
  test('product list is paginated and well-formed @smoke', async ({ api }) => {
    const page = await api.listProducts(1);

    expect(page.current_page).toBe(1);
    expect(page.data.length).toBeGreaterThan(0);
    expect(page.data.length).toBeLessThanOrEqual(page.per_page);
    for (const product of page.data) {
      expect(product.id).toBeTruthy();
      expect(product.name).toBeTruthy();
      expect(product.price).toBeGreaterThan(0);
    }
  });

  test('pages do not overlap', async ({ api }) => {
    const [first, second] = await Promise.all([api.listProducts(1), api.listProducts(2)]);
    const firstIds = new Set(first.data.map((p) => p.id));

    expect(second.data.some((p) => firstIds.has(p.id))).toBe(false);
  });

  test('search returns only matching products', async ({ api }) => {
    const result = await api.searchProducts(searchTerms.existing);

    expect(result.total).toBeGreaterThan(0);
    for (const product of result.data) {
      expect(product.name.toLowerCase()).toContain(searchTerms.existing);
    }
  });

  test('search with no matches returns an empty list', async ({ api }) => {
    const result = await api.searchProducts(searchTerms.nonExisting);

    expect(result.total).toBe(0);
    expect(result.data).toHaveLength(0);
  });

  test('product details match the list entry', async ({ api, purchasableProduct }) => {
    const details = await api.getProduct(purchasableProduct.id);

    expect(details).toMatchObject({
      id: purchasableProduct.id,
      name: purchasableProduct.name,
      price: purchasableProduct.price,
    });
  });

  test('unknown product id returns 404', async ({ api }) => {
    const response = await api.getProductRaw('00000000000000000000000000');

    expect(response.status()).toBe(404);
  });
});
