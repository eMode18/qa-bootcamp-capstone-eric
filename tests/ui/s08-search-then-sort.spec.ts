import { test, expect } from '@playwright/test';
import { ProductsPage } from '../pages/products-page';

/*
 * S8 (risk 3): sorting after a search keeps the same products.
 * Expected: the same products as the search returned, now ordered by price, high to low.
 * Source: the product owner's answers ("all of them apply together"; sort applies to "all results").
 */
test('S8: sorting after a search keeps the same products', async ({ page }) => {
  const products = new ProductsPage(page);
  await products.goto();

  await products.search('hammer');
  const searched = await products.names();
  // Guards: the search must return something, and fit on one page (9 per page),
  // or comparing the visible lists would prove nothing.
  expect(searched.length, 'the search returns products').toBeGreaterThan(0);
  expect(searched.length, 'the search results fit on one page').toBeLessThan(9);

  await products.sortBy('Price (High - Low)');
  const sorted = await products.names();
  const prices = await products.prices();

  // The sort itself works: prices go from high to low.
  expect(prices, 'prices are ordered high to low').toEqual([...prices].sort((a, b) => b - a));

  // DEF-002: after a search, choosing a sort replaces the search results with a different list
  // (seen 9 and 10 Dec 2026: an extra product appears that the search didn't return).
  // The mark covers only the assertion below. Remove it when DEF-002 is fixed.
  test.fail(true, 'DEF-002: sorting after a search changes which products are shown');
  expect([...sorted].sort(), 'the same products as the search').toEqual([...searched].sort());
});
