import { test, expect } from '@playwright/test';
import { fetchAllPages, sortedIds } from '../support/api';

// S18: every product in a price range is inside it, and none are missing.
// Expected: with between=price,10,30 every price is from 10 to 30, both ends
// included, and every catalogue product in that range is returned.
// Source: the product owner's answers ("Are both ends of the price range
// included? Yes, both ends.") and the API docs (between=price,min,max).
// Read-only: nothing to clean up.

const MIN = 10;
const MAX = 30;

test('S18: every product in a price range is inside it, and none are missing', async ({ request }) => {
  const results = await fetchAllPages(request, `/products?between=price,${MIN},${MAX}`);
  const catalogue = await fetchAllPages(request, '/products');

  const outside = results.filter((p) => p.price < MIN || p.price > MAX).map((p) => `${p.name} (${p.price})`);
  expect(outside, 'products outside the range').toEqual([]);

  const expected = catalogue.filter((p) => p.price >= MIN && p.price <= MAX);
  expect(expected.length, 'the catalogue has products in the range, so the check means something').toBeGreaterThan(0);
  expect(sortedIds(results), 'every catalogue product in the range is returned').toEqual(sortedIds(expected));
});
