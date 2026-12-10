import { test, expect } from '@playwright/test';
import { PAGE_SIZE, fetchAllPages, fetchSubcategories, pricesInOrder, sortedIds } from '../support/api';

// S28: sort by price is right across all pages.
// Expected: with sort=price,asc each price is no lower than the one before,
// and with price,desc no higher, including where one page ends and the next
// starts. The same holds with a category filter applied.
// Source: the product owner's answers ("Does sort apply to all results? All
// results.") and the API docs (sort=price,asc|desc).
// Read-only: nothing to clean up.

for (const direction of ['asc', 'desc'] as const) {
  test(`S28: sort by price ${direction} is right across all pages`, async ({ request }) => {
    const results = await fetchAllPages(request, `/products?sort=price,${direction}`);
    expect(results.length, 'more than one page, so page breaks are checked').toBeGreaterThan(PAGE_SIZE);
    // Sorting must reorder the catalogue, not change it.
    const catalogue = await fetchAllPages(request, '/products');
    expect(sortedIds(results), 'the sorted list holds the same products as the catalogue').toEqual(sortedIds(catalogue));
    expect(pricesInOrder(results.map((p) => p.price), direction), `prices in ${direction} order`).toBe(true);
  });
}

test('S28: sort by price still works with a category filter', async ({ request }) => {
  const subcategories = await fetchSubcategories(request);
  let categoriesChecked = 0;
  for (const category of subcategories) {
    const results = await fetchAllPages(request, `/products?by_category=${category.id}&sort=price,asc`);
    expect(pricesInOrder(results.map((p) => p.price), 'asc'), `"${category.name}" prices go up`).toBe(true);
    if (results.length > 1) categoriesChecked++;
  }
  // Guard: a list of 0 or 1 products is always "in order", so make sure real lists were checked.
  expect(categoriesChecked, 'categories with more than one product').toBeGreaterThan(1);
});
