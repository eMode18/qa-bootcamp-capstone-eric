# Release recommendation: Toolshop release 2.4, product search, filter and sort

**Recommendation: HOLD.** Two hold conditions from my release criteria are confirmed:
- search misses products that contain the search term
- sorting after a search changes which products are shown

Both break the brief's core promise that shoppers can find products quickly and accurately. A third hold condition, products over $100 hidden by default, is met unless the product owner tells us that default is intended.

**Based on:** the live site https://practicesoftwaretesting.com and its API, tested 9 to 11 December 2026. It's valid for release 2.4 only if 2.4 behaves the same as the live site. Q13 is unanswered, so I couldn't confirm this.

---

## 1. The decision against my release criteria

The criteria are in [section 7 of the test plan](test-plan.md#7-release-criteria). "Confirmed" means seen in two separate runs at least 10 minutes apart, with the evidence saved. Every failure below was seen on at least two different days, most recently on 11 December 2026. The [CI runs](https://github.com/eMode18/qa-bootcamp-capstone-eric/actions/workflows/playwright.yml) show the automated checks on every push. The latest green run is listed in [section 7](#7-evidence-appendix).

| Hold condition | Status | Evidence |
|---|---|---|
| 1. Search misses products whose name contains the term | **Met, confirmed.** Searching "hammer" returns 6 products and misses "Sledgehammer" | [DEF-001](defects.md#defect-def-001-search-for-hammer-doesnt-return-sledgehammer), test [S1](../tests/api/s01-search-contains-term.spec.ts), [saved response](evidence/def-001-search-hammer.json) |
| 2. The default view hides products the shopper hasn't filtered out | **Met, conditional on Q4.** With nothing touched, 45 of 50 products show. The 5 over $100 are hidden by the 1–100 price default | [S7 manual run and screenshot](evidence/s07-default-list.png), [open question](defects.md#open-question-not-a-defect-products-over-100-are-hidden-by-default-s7) |
| 3. The list changes when a shopper sorts after searching | **Met, confirmed.** "hammer" shows 6 products, then 7 after sorting by price, with "Sledgehammer" added | [DEF-002](defects.md#defect-def-002-sorting-after-a-search-changes-which-products-are-shown), test [S8](../tests/ui/s08-search-then-sort.spec.ts), [saved response from the sort route](evidence/def-002-sort-after-search.json) |
| 4. A combined, category or price filter shows a product outside it | **Not met.** Every product returned meets every filter, and none are missing | tests [S11](../tests/api/s11-combined-filters.spec.ts), [S27](../tests/api/s27-category-filter.spec.ts), [S18](../tests/api/s18-price-range.spec.ts), all passing |
| 5. A price sort is wrong across pages | **Not met.** Ascending, descending and with a category filter, including at page breaks | test [S28](../tests/api/s28-sort-by-price.spec.ts), passing |
| 6. A shopper can cause a server error from the normal controls | **Not met from the UI.** Run by hand on 11 Dec: every sort option, 8 unusual searches (including symbols and 300 characters) and 6 categories made 126 requests, with no server error and no error page. The dropdown only offers valid sort values. The API's own 500 (DEF-004) can't be reached from the UI | [manual run record](evidence/hold6-controls-run.json) and [screenshot](evidence/hold6-controls-run.png), [DEF-004](defects.md#defect-def-004-an-invalid-sort-value-returns-500-instead-of-a-4xx), test [S22](../tests/api/s22-invalid-sort.spec.ts) |

Holds 1 and 3 are enough on their own. Hold 2 doesn't change the decision. It only adds to the list of things to settle before release.

## 2. What I tested, and why

I chose the areas from the brief and from my [risk table](test-plan.md#4-risks), riskiest first.

| Area | How | Why |
|---|---|---|
| **Search accuracy** (does it find everything that matches?) | Automated (S1). The expected list comes from the full catalogue at run time | Highest risk: shoppers who can't find a product don't buy it |
| **Search followed by sort** | Automated through the UI (S8), with a page object and role-based locators | The UI changes API routes when you sort, so only a UI test catches it |
| **Category, price and sort, alone and combined** | Automated through the API (S11, S18, S27, S28) on every page | The product owner said all filters apply together and sort covers all results. Page breaks are where sort bugs hide |
| **Bad input** | Automated (S22) | A server error on bad input can hide other faults |
| **Default view and empty search** | By hand (S7, S15), with screenshots | S7 depends on an unanswered question, so it can't be an automated defect check yet |

All 8 cases on my [automation list](automation-list.md) were built or run. 7 are automated and run in CI: 4 pass (S11, S18, S27, S28), and 3 (S1, S8, S22) fail on known defects. Those 3 are marked as expected failures with their defect reference, so any new failure stands out. S7 is run by hand until Q4 is answered. A smoke test also runs, so CI shows 10 tests passed in total.

## 3. What I didn't test, and the risk the business accepts

| Not tested | Risk accepted if we ship without it |
|---|---|
| Mobile screen sizes and keyboard-only use (S33, S34). The product owner hasn't decided whether they're in scope | Shoppers on phones, or who use the keyboard only, may be unable to search or filter |
| Speed. I didn't measure response times systematically, and not under load | Search may be slower than the product owner's "about 2 seconds". On 10 December one API call took 9 seconds and caused a test timeout ([AI log, review 4](ai-log.md)) |
| Other browsers. I used Chromium only | Behaviour in Firefox and Safari is unknown |
| Search terms beyond "hammer": case, spaces, one letter, special characters, long input (S2–S5, A21) | The partial-match fault (DEF-001) may affect other terms in ways I haven't measured |
| Parent categories, tied prices across pages, out-of-stock items (S16, S26, S32) | Wrong or repeated products in less common views |
| Whether the live site is release 2.4 (Q13) | Everything above may not hold for the real release |
| A stable catalogue. The live catalogue is shared and changes daily: 55 products on 10 Dec, 50 on 11 Dec, and test products priced 0 and -50 appeared and then disappeared | Shoppers could see test data. Each result is a snapshot of the day it ran, which is why my tests work their expected results out at run time |

The full list of scenarios left for later is in the [automation list](automation-list.md#left-for-later-or-manual).

## 4. Open questions for the product owner

- **Q4:** should every product show before the price filter is touched? If yes, hold 2 stands. If the 1–100 default is intended, it's dropped.
- **Q13:** does the live site match release 2.4?
- Others that would refine the plan, but not the decision: Q6 (parent categories), Q7a (two categories together), Q11 (out of stock) and Q12 (CO₂ sort).

## 5. What would change this to "ship with known risks"

1. **Fix DEF-001 and DEF-002.** They probably share one root cause. Search uses `/products/search`, which misses "Sledgehammer". Sorting after a search switches to `/products?q=`, which finds it. If search and sort use the same matching, both problems should go. When fixed, S1 and S8 will report "unexpected pass", which is the signal to remove their expected-failure marks.
2. **Answer Q4,** or widen the default price range so no product is hidden.
3. **Accept the remaining Medium defects** as known risks, each with a workaround:
   - [DEF-003](defects.md#defect-def-003-an-empty-search-keeps-the-old-results-instead-of-showing-the-full-catalogue): an empty search keeps the old results. Workaround: reload the page.
   - [DEF-004](defects.md#defect-def-004-an-invalid-sort-value-returns-500-instead-of-a-4xx): the API returns 500 for an invalid sort value. Shoppers can't reach it from the UI.

## 6. What I'd do next

- Re-run S1 and S8 against the fix for DEF-001 and DEF-002, then run the whole suite.
- Automate S7 once Q4 is answered.
- Add the next search cases: case, spaces and special characters (S2, S3, S5).
- Add S10, search with category and price through the UI.
- Run the key search and filter checks on a mobile size and in Firefox.

## 7. Evidence appendix

| Evidence | What it shows |
|---|---|
| Green CI run on 11 Dec: https://github.com/eMode18/qa-bootcamp-capstone-eric/actions/runs/48733686896 | The whole suite on the commit that added this recommendation: 10 passed, including the 3 expected failures |
| [def-001-search-hammer.json](evidence/def-001-search-hammer.json) | `GET /products/search?q=hammer` on 11 Dec: total 6, no Sledgehammer |
| [def-002-sort-after-search.json](evidence/def-002-sort-after-search.json) | The route the UI uses after sorting, `/products?q=hammer&sort=price,desc`, on 11 Dec: total 7, including Sledgehammer |
| [def-004-invalid-sort.json](evidence/def-004-invalid-sort.json) | `GET /products?sort=foo,asc` on 11 Dec: status 500 |
| [s07-default-list.png](evidence/s07-default-list.png) | The default view on 11 Dec, with the 1–100 price range |
| [def-003-empty-search.png](evidence/def-003-empty-search.png) | After an empty search on 11 Dec, the hammer results and the "Searched for" label are still there |
| [hold6-controls-run.json](evidence/hold6-controls-run.json) | The manual check of the normal controls for server errors on 11 Dec |
