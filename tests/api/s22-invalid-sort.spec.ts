import { test, expect } from '@playwright/test';
import { API_URL } from '../support/api';

// S22: an invalid sort value gets a 4xx, not a 500.
// Expected: sort=foo,asc is rejected with a 4xx status, never a server error.
// Source: assumption A12 in the test plan (bad input is the client's error, so
// the API answers 4xx). The product owner hasn't answered this, so it rests on
// the stated assumption.
// Read-only: nothing to clean up.

test('S22: an invalid sort value gets a 4xx, not a 500', async ({ request }) => {
  const response = await request.get(`${API_URL}/products?sort=foo,asc`);

  // Known defect, seen in two runs at least 10 minutes apart: the API returns 500.
  // Marked here, right before the assertion it affects, so a failure anywhere
  // else in the test still shows as a real failure.
  test.fail(true, 'DEF-004: an invalid sort value returns 500 instead of a 4xx (docs/defects.md)');
  expect(response.status(), 'status for an invalid sort value').toBeGreaterThanOrEqual(400);
  expect(response.status(), 'status for an invalid sort value').toBeLessThan(500);
});
