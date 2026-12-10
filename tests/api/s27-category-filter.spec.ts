import { test, expect } from '@playwright/test';
import { fetchAllPages, fetchSubcategories, sortedIds } from '../support/api';

// S27: a category filter shows only that category.
// Expected: every product returned for a category belongs to it, and no product
// of that category is left out.
// Source: the brief ("filter products by category") and the API docs (by_category).
// Read-only: the test creates no data, so there is nothing to clean up.

test('S27: a category filter shows only that category', async ({ request }) => {
  const subcategories = await fetchSubcategories(request);
  const catalogue = await fetchAllPages(request, '/products');
  let categoriesWithProducts = 0;

  for (const category of subcategories) {
    const results = await fetchAllPages(request, `/products?by_category=${category.id}`);

    const wrongCategory = results.filter((p) => p.category?.id !== category.id).map((p) => p.name);
    expect(wrongCategory, `products outside "${category.name}"`).toEqual([]);

    const expected = catalogue.filter((p) => p.category?.id === category.id);
    expect(sortedIds(results), `every "${category.name}" product is returned`).toEqual(sortedIds(expected));
    if (expected.length > 0) categoriesWithProducts++;
  }
  // Guard: empty lists everywhere would make every check above pass without meaning anything.
  expect(categoriesWithProducts, 'categories that have products').toBeGreaterThan(1);
});
