import { test, expect } from '@playwright/test';
import { fetchAllPages, sortedNames } from '../support/api';

/*
 * S1 (risk 1): search finds every product whose name contains the term.
 * Expected: exactly the catalogue products whose name contains "hammer", ignoring case,
 * including where it's inside a longer word.
 * Source: the brief ("search for a product by name") and the product owner's answers
 * (search matches "anywhere in the name"; capital letters don't matter).
 * The expected list comes from the catalogue at run time, never from a fixed count or id.
 * The test only reads data, so there is nothing to clean up.
 */
test('S1: search finds every product whose name contains the term', async ({ request }) => {
  const term = 'hammer';

  const catalogue = await fetchAllPages(request, '/products');
  const expected = sortedNames(catalogue.filter((p) => p.name.toLowerCase().includes(term)));
  expect(expected.length, `the catalogue has products containing "${term}"`).toBeGreaterThan(0);

  // fetchAllPages also checks that every page of the search returns 200.
  const found = sortedNames(await fetchAllPages(request, `/products/search?q=${term}`));

  // Search must never return a product that doesn't contain the term.
  const extra = found.filter((name) => !name.toLowerCase().includes(term));
  expect(extra, 'products returned that do not contain the term').toEqual([]);

  // Guard: the case behind DEF-001 (the term inside a longer word) must still exist in the
  // catalogue, or the expected failure below would happen for the wrong reason.
  const insideAWord = expected.filter((name) => !new RegExp(`\\b${term}`, 'i').test(name));
  expect(insideAWord.length, `a product has "${term}" inside a longer word`).toBeGreaterThan(0);

  // DEF-001: search misses products whose name has the term inside a longer word
  // (seen 9 and 10 Dec 2026: "hammer" doesn't return "Sledgehammer").
  // The mark covers only the assertion below. Remove it when DEF-001 is fixed.
  test.fail(true, 'DEF-001: search misses products with the term inside a word');
  const missing = expected.filter((name) => !found.includes(name));
  expect(missing, 'products containing the term that search did not return').toEqual([]);
});
