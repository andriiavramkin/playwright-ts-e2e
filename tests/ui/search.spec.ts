import { test, expect } from '@fixtures';
import { searchTerms } from '@data/products';

test.describe('Product search', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.open();
  });

  test('UI results match the search API @smoke', async ({ homePage, api }) => {
    const expected = await api.searchProducts(searchTerms.existing);

    await homePage.search(searchTerms.existing);

    await expect(homePage.searchTerm).toHaveText(searchTerms.existing);
    await expect(homePage.productNames).toHaveCount(expected.data.length);
    await expect(homePage.productNames).toHaveText(
      expected.data.map((p) => p.name),
      {
        ignoreCase: true,
      },
    );
  });

  test('every result contains the search term', async ({ homePage }) => {
    await homePage.search(searchTerms.existing);
    await expect(homePage.searchTerm).toBeVisible();

    for (const name of await homePage.productNames.allInnerTexts()) {
      expect(name.toLowerCase()).toContain(searchTerms.existing);
    }
  });

  test('unknown term shows the no-results message', async ({ homePage }) => {
    await homePage.search(searchTerms.nonExisting);

    await expect(homePage.noResults).toBeVisible();
    await expect(homePage.productNames).toHaveCount(0);
  });
});
