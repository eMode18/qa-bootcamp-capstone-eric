# Defects: Toolshop release 2.4, search, filter and sort

Found on the live site, which stands in for release 2.4. Each defect was seen in at least two separate checks, on 9 and 10 December 2026, before it was logged, and all four were checked again on 11 December 2026 (still present). Every automated check runs in CI: [Playwright workflow runs](https://github.com/eMode18/qa-bootcamp-capstone-eric/actions/workflows/playwright.yml).

| ID | Title | Severity | Status | How it's checked |
|---|---|---|---|---|
| DEF-001 | Search for "hammer" doesn't return "Sledgehammer" | High | Open | Automated, S1 (marked `test.fail()`) |
| DEF-002 | Sorting after a search changes which products are shown | High | Open | Automated, S8 (marked `test.fail()`) |
| DEF-003 | An empty search keeps the old results instead of showing the full catalogue | Medium | Open | Run by hand, S15 |
| DEF-004 | An invalid sort value returns 500 instead of a 4xx | Medium | Open | Automated, S22 (marked `test.fail()`) |

---

## Defect: DEF-001, search for "hammer" doesn't return "Sledgehammer"
- **Where:** the search box on the home page, and the endpoint `GET /products/search?q=hammer`
- **Environment:** Chromium (Playwright) and the API directly. Seen on 9 and 10 December 2026 at https://practicesoftwaretesting.com, API https://api.practicesoftwaretesting.com
- **Steps to repeat:**
  1. Open the home page.
  2. Type `hammer` in the search box and click Search, or call `GET /products/search?q=hammer`.
  3. Compare the results with the catalogue products whose name contains "hammer".
- **Expected:** every product whose name contains "hammer", ignoring case, including "Sledgehammer". (Source: the product owner's answers, "Does search match part of a name? Yes, anywhere in the name." and "Is search case-sensitive? No.")
- **Actual:** 6 products are returned, and "Sledgehammer" isn't one of them. Searching `ham` or `sledgehammer` does return it, so the product exists and can be found by search.
- **Evidence:** the automated test [S1](../tests/api/s01-search-contains-term.spec.ts) fails on this assertion in every run, and it's marked as an expected failure. The API response for `q=hammer` has a total of 6 and no Sledgehammer.
- **Severity:** high. Shoppers can't find a product they searched for, and it affects any product whose name contains the term inside a longer word, so it costs sales.

## Defect: DEF-002, sorting after a search changes which products are shown
- **Where:** the home page: the search box, then the sort dropdown
- **Environment:** Chromium (Playwright). Seen on 9 and 10 December 2026 at https://practicesoftwaretesting.com
- **Steps to repeat:**
  1. Open the home page.
  2. Search `hammer`. 6 products are shown, with the label "Searched for: hammer".
  3. Choose **Price (High - Low)** in the sort dropdown.
- **Expected:** the same 6 products, ordered from the highest price to the lowest. (Source: the product owner's answers, "Can search, category and price filters be combined? Yes, all of them apply together." and "Does sort apply to all results? All results.")
- **Actual:** 7 products are shown, because "Sledgehammer" is added, while "Searched for: hammer" stays on screen. The price order itself is correct. The sort sends its request to `/products` instead of keeping the search on `/products/search`.
- **Evidence:** the automated test [S8](../tests/ui/s08-search-then-sort.spec.ts) fails on the set-equality assertion in every run, and it's marked as an expected failure. Network requests were captured during exploration on 9 December.
- **Severity:** high. Shoppers see products they didn't search for, and the result count changes without them changing the search, so they can't trust the results.
- **Note:** DEF-001 and DEF-002 probably share a root cause. The two routes match the term differently: `/products/search` misses "Sledgehammer", and `/products?q=` finds it.

## Defect: DEF-003, an empty search keeps the old results instead of showing the full catalogue
- **Where:** the search box on the home page
- **Environment:** Chromium (Playwright). Seen on 9 and 10 December 2026 at https://practicesoftwaretesting.com
- **Steps to repeat:**
  1. Open the home page and search `hammer`.
  2. Clear the search box.
  3. Click Search.
- **Expected:** the full catalogue is shown, and the "Searched for" label goes away. (Source: the product owner's answers, "What does an empty search do? It shows the full catalogue.")
- **Actual:** a request is sent, but the 6 hammer products and "Searched for: hammer" stay on screen.
- **Evidence:** [screenshot from the manual run on 11 December](evidence/def-003-empty-search.png) (same result on 10 December), recorded on S15 in the test plan.
- **Severity:** medium. The screen is misleading, because the label says a search is active after the shopper cleared it. The shopper can recover by reloading the page.

## Defect: DEF-004, an invalid sort value returns 500 instead of a 4xx
- **Where:** the endpoint `GET /products?sort=foo,asc`
- **Environment:** the API directly (Playwright `request`). Seen on 9 and 10 December 2026 at https://api.practicesoftwaretesting.com
- **Steps to repeat:**
  1. Call `GET /products?sort=foo,asc`.
- **Expected:** a 4xx response with a message saying the sort value isn't valid. (Source: assumption A12 in the test plan: invalid API parameters get a 4xx, never a 500. The product owner's answer that unusual input "must never break the page" supports it.)
- **Actual:** `500 {"message":"Something went wrong"}`.
- **Evidence:** the automated test [S22](../tests/api/s22-invalid-sort.spec.ts) fails on the status assertion in every run, and it's marked as an expected failure.
- **Severity:** medium. Shoppers can't send this value from the sort dropdown, but the server crashes on bad input instead of rejecting it. That can hide other errors and make the API look down.

---

## Open question, not a defect: products over $100 are hidden by default (S7)
- **What I saw (run by hand on 10 and 11 December 2026):** on the home page with nothing touched, the price slider starts at 1–100. On 11 December the list showed 45 products while the unfiltered API total was 50. The 5 hidden products are all priced over $100: two workbenches, two cordless drills and a sander. (On 10 December it was 48 of 55, including 2 test products priced 0 or below, which have since been removed.) [Screenshot](evidence/s07-default-list.png)
- **Why it isn't a defect yet:** the product owner hasn't answered Q4, "Should all products show before the price filter is touched?". My expected result rests only on assumption A4, so this stays an open question.
- **Side note:** on 10 December the shared catalogue had test products priced 0 and -50, added by other users. They were gone on 11 December. Shoppers would see such data, so test data in the live catalogue is a risk in its own right.
