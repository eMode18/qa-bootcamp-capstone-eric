import { test } from '@playwright/test';

// The rest of the Thursday automation list, in build order (see docs/automation-list.md).
// Each is marked fixme until it's built, so the CI report shows what's still to do.

test('S7: all products show by default', async () => {
  test.fixme(true, 'Not built yet: next UI case; Q4 (default price range) is still unanswered');
});

test('S11: category, price and sort used together through the API', async () => {
  test.fixme(true, 'Not built yet: planned for this afternoon');
});

test('S27: a category filter shows only that category', async () => {
  test.fixme(true, 'Not built yet: planned for this afternoon');
});

test('S18: every product in a price range is inside it, and none are missing', async () => {
  test.fixme(true, 'Not built yet: planned for this afternoon');
});

test('S28: sort by price is right across all pages', async () => {
  test.fixme(true, 'Not built yet: planned for this afternoon');
});

test('S22: an invalid sort value gets a 4xx, not a 500', async () => {
  test.fixme(true, 'Not built yet: planned for this afternoon (expected to fail today, DEF-004)');
});
