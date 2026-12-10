import { test, expect } from '@playwright/test';
import { fetchAllPages, fetchSubcategories, pricesInOrder, sortedIds } from '../support/api';

// S11: category, price and sort used together through the API.
// Expected: every product is in the category and inside the price range, the
// prices go up, and nothing that meets both filters is left out.
// Source: the product owner's answers ("Can search, category and price filters
// be combined? Yes, all of them apply together." and "Are both ends of the
// price range included? Yes.") and the API docs.
// Read-only: nothing to clean up.

const MIN = 10;
const MAX = 30;

test('S11: category, price and sort used together through the API', async ({ request }) => {
  const subcategories = await fetchSubcategories(request);
  const catalogue = await fetchAllPages(request, '/products');

  // Pick, at run time, the subcategory with the most products in the range
  // (ties broken by name, so the choice is the same on every run), so the check
  // never runs against an empty list and no id is hard-coded.
  const inRange = (p: { price: number }) => p.price >= MIN && p.price <= MAX;
  const counts = subcategories.map((c) => ({
    category: c,
    expected: catalogue.filter((p) => p.category?.id === c.id && inRange(p)),
  }));
  const { category, expected } = counts.reduce((best, c) =>
    c.expected.length > best.expected.length ||
    (c.expected.length === best.expected.length && c.category.name < best.category.name)
      ? c
      : best,
  );
  expect(expected.length, 'a category has products in the range').toBeGreaterThan(1);

  const results = await fetchAllPages(
    request,
    `/products?by_category=${category.id}&between=price,${MIN},${MAX}&sort=price,asc`,
  );

  const breaksFilter = results
    .filter((p) => p.category?.id !== category.id || !inRange(p))
    .map((p) => `${p.name} (${p.category?.name}, ${p.price})`);
  expect(breaksFilter, 'products that break a filter').toEqual([]);
  expect(pricesInOrder(results.map((p) => p.price), 'asc'), 'prices go up').toBe(true);
  expect(sortedIds(results), 'nothing that meets both filters is missing').toEqual(sortedIds(expected));
});
