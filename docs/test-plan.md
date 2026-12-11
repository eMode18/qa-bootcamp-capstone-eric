# Test plan: Toolshop release 2.4, product search, filter and sort

**Goal:** a release recommendation for Friday (ship, hold, or ship with known risks) for product search, category filter, price filter and sort.

**Status:** final, 11 Dec 2026. Updated after the product owner's answers and the test runs; each scenario is marked automated, run by hand, or skipped (see section 5). Every expected result names its source. Where the source is still an assumption (A1–A21), section 3 says so.

**Condition:** I'm testing the live site, not the 2.4 build. The recommendation rests on the live site matching the release (A14).

**Background work:** [analysis.md](analysis.md) has the requirements (R1–R10), exploration notes and the questions for the product owner (Q1–Q14).

### Changes after the product owner's answers (Day 19)
- **Settled assumptions:** A1, A3, A5, A8, A10, A17 and A19 are now settled by the product owner's answers, and the matching scenarios name the product owner as their source.
- **Still assumptions:** A9 (equal prices) and A20 (mobile and accessibility) are "not decided", so they stay as assumptions. New A21 covers the maximum search length, also "not decided".
- **Speed:** "quick" is now about 2 seconds for both the API and the screen (S31). This replaces my 1 s / 2 s split.
- **Confirmed defects:** risks 1, 3 and 6 are now confirmed against the answers. Search misses Sledgehammer (DEF-001). Sorting after a search changes the results (DEF-002). An empty search keeps the old results instead of showing the full catalogue (DEF-003). See [defects.md](defects.md).
- **Hold 1** in the release criteria no longer waits on an answer.
- **Mobile and keyboard checks** (S33, S34) moved to "nice to have", because mobile and accessibility aren't decided for this release.
- **Still unanswered:** Q4 (default price range), Q6, Q7a, Q8b, Q11, Q12, Q13 and Q14. Their assumptions stand, and S7 is not reported as a defect until Q4 is answered.

---

## 1. Scope

- **R1–R5 and R9 in the UI and API:** search, category filter, price filter, and name and price sort, including combinations of them.
- **R10:** pagination after a search or filter, clearing filters, and reload or back.
- **Accuracy (R6):**
  - every product shown matches the conditions
  - no matching product is missing
  - sort order holds across pages
  - the UI shows the same results as the API
- **Boundaries and bad input:** price boundaries, empty and no-results searches, special characters, and invalid API parameters.
- **Ease of understanding (R8):** the labels, the empty and no-results states, and whether the active search and filters are visible.
- **Speed (R7):** response time measured against the threshold in A8.
- **Two cheap extra checks:**
  - one run at a mobile screen size in Chromium, because filters often collapse on small screens
  - a keyboard-only pass over the search box, filters and sort control

---

## 2. Exclusions

| Excluded | Reason |
|---|---|
| Load and performance testing | It's a shared public site, so load testing would affect other users. I only time single requests. |
| Full accessibility audit | Not in the brief, and three days isn't enough. I do one keyboard pass (see In scope) and note obvious issues only. |
| Browsers other than Chromium, and real mobile devices | The brief names no browsers or devices. One mobile-size check in Chromium covers the layout risk; a full browser and device matrix would take more time than the risk justifies. |
| Brand filter, rental filter, CO₂ Rating sort | Not in the brief. The CO₂ sort waits on Q12. |
| Cart, checkout and login | Not part of finding products. I open a product page only to check whether an out-of-stock item can be bought (risk 18). |
| Cleaning up test data on the live site | I can't change the product. I report it (risk 16) and don't fix it. |
| Security testing beyond basic input handling | Out of the brief's scope. Risk 15 covers only the basics. |

---

## 3. Assumptions

Each assumption is what I test against until the product owner answers the linked question.

| # | Assumption I'll test against | Question |
|---|---|---|
| A1 | Search matches the term anywhere in the product name, case-insensitive, so "hammer" should find "Sledgehammer". | ✅ Settled by PO: partial match anywhere in the name, not case-sensitive |
| A2 | Search looks at product names only. | Q2 |
| A3 | Sorting or filtering after a search keeps the same matching products, only reordered or narrowed. | ✅ Settled by PO (indirectly): all filters apply together; sort applies to all results |
| A4 | Before the shopper touches the price filter, all products are shown. *(This fails on the live site: 45 of 50 products shown on 11 Dec 2026. S7 is run by hand until Q4 is answered.)* | Q4 |
| A5 | Both ends of the price range are included. | ✅ Settled by PO: both ends included |
| A6 | A parent category includes all products in its subcategories. | Q6 |
| A7 | Several categories combine as "any of". Search, category and price combine as "all of". | Q7a still open (several categories). ✅ Q7b settled by PO: search, category and price all apply together |
| A8 | "Quick" means results within about 2 seconds of the request or click, for both the API and the screen. | ✅ Settled by PO: within about 2 seconds |
| A9 | Name sorting ignores case. Products with equal prices may appear in any order, but each appears exactly once across pages. | PO: equal prices not decided, so this stays an assumption. Q8b (case) still open |
| A10 | An empty search shows all products and clears the "Searched for" label. A search with no matches shows a clear "no products found" message. | ✅ Settled by PO: an empty search shows the full catalogue; no results gives a clear message, never a blank page |
| A11 | Out-of-stock products are shown, and they're clearly marked. | Q11 |
| A12 | Invalid API parameters get a 4xx response with a message, never a 500. | (API good practice; not confirmed by the product owner, so a 500 is reported as a likely defect) |
| A13 | The CO₂ Rating sort is out of scope. | Q12 |
| A14 | The live site matches release 2.4. If the product owner can't confirm this, my recommendation will be conditional. | Q13 |
| A15 | When the search changes, the category and price filters already set stay in place. | Q14 |
| A16 | Changing a search or filter goes back to page 1, and clearing a filter brings back the full list. | (from R10; no question needed) |
| A17 | Spaces before or after a search term are ignored. | ✅ Settled by PO: spaces at the start or end are ignored |
| A18 | Asking for a page past the last one returns an empty list, not an error. | (API good practice; no question needed) |
| A19 | Whatever a shopper types into search is shown back as plain text, and never runs as code or causes an error. | ✅ Settled by PO: plain text, must never break the page |
| A20 | Search, filters and sort can be used at a mobile screen size and with the keyboard alone. | PO: mobile and accessibility not decided for this release, so this stays an assumption. Checks are nice to have |
| A21 | A search of up to 300 characters is accepted and never breaks the page. | PO: maximum search length not decided, so this stays an assumption |

---

## 4. Risks

Ratings use the course scale: Low, Medium, High. Order: impact × likelihood, with High = 3, Medium = 2, Low = 1, then impact first.

| # | Risk | Likelihood | Impact | Why | A test idea |
|---|---|---|---|---|---|
| 1 | Search misses products whose name contains the term inside a word | High (confirmed against the PO answer: DEF-001) | High | Shoppers can't find products they want, so sales are lost | For several terms, compare search results with every catalogue name that contains the term |
| 2 | The default price range hides products without the shopper choosing it | High (seen: 57 vs 62) | High | Expensive items are invisible, so high-value sales are lost | Fresh home page: compare the UI's total with the API's unfiltered total |
| 3 | Sorting or filtering after a search changes which products are shown | High (confirmed against the PO answer: DEF-002) | High | The shopper sees products they didn't search for, in the core search flow | Search, note the products, sort, and compare the sets |
| 4 | Combining search, category, price and sort gives wrong results | Medium (not yet tested; #3 suggests the controls interfere) | High | Shoppers who narrow down are the ones most ready to buy | Apply combinations and check each product shown meets every condition |
| 5 | Pagination is wrong after a search or filter (totals, page count, not going back to page 1) | Medium | High | Products are missed or repeated, and the counts don't add up | Go to page 3, apply a filter, and check the page resets and the totals match the API |
| 6 | Empty and no-results states are unclear or out of date | High (confirmed against the PO answer: DEF-003) | Medium | The label contradicts the list, which misleads the shopper | Empty search after a search; check the label and the list |
| 7 | A parent category shows nothing or doesn't include its subcategories | Medium (API returns 0) | Medium | Shoppers browsing broadly find nothing | Tick a parent category; the products shown should equal its subcategories' products |
| 8 | Price boundaries are wrong (the end prices are left out or included wrongly) | Medium | Medium | Items at the edge of a range go missing | A range of exactly one product's price must include that product |
| 9 | Invalid input causes server errors (500) instead of a clear message | Medium (seen: bad `sort` gives 500, DEF-004) | Medium | Errors look broken, and they're a sign of missing validation | Send invalid sort, range and category values; expect 4xx, never 500 |
| 10 | Clearing a filter doesn't bring back the full list | Medium | Medium | Shoppers get stuck with a narrowed list | Apply a filter, clear it, and compare with the starting list |
| 11 | Search and filters are lost on page reload or the back button | Medium | Medium | Shoppers lose their place and have to start again | Apply filters, reload, go back; compare the results |
| 12 | Products with equal prices repeat or go missing across pages when sorting | Medium (four products share $49.99 today) | Medium | A product the shopper wants may never be shown | Walk all pages with price sort; check for duplicates and gaps |
| 13 | A category filter includes products from other categories, or misses some | Low (unconfirmed: checked one category only) | High | Shoppers would distrust the filters | For each category, every product's category id equals the filter |
| 14 | Sort order is wrong across pages | Low (unconfirmed: 0 errors across 7 pages, unfiltered only) | High | A broken price sort makes "cheapest" meaningless | Walk every page, also with a filter applied, and check the order holds across page breaks |
| 15 | Search input is not handled safely | Low (unconfirmed: checked only that `<script>` shows as plain text) | High | Security and site stability | Search with `<script>`, `'`, `%` and very long text; expect no error and no script running |
| 16 | Test data ("Cypress Test Brand", "TDO …") is visible to shoppers | High (seen) | Low | Looks unprofessional, and adds noise to results | No scenario. It's reported as an observation with screenshots, because it doesn't need a repeatable test. |
| 17 | Search or filtering is slow | Low (unconfirmed: API 0.5–0.7 s) | Medium | Slow results make shoppers leave | Time API responses, and time UI results from click to display, against the PO's 2 seconds |
| 18 | Out-of-stock products are shown without being marked | Medium (13 out of stock appear in results; marking not yet checked) | Low (Medium if they can still be bought) | The shopper picks something they can't buy | Find out-of-stock items in results and check for a label |

### Test risks (risks to my testing, not to shoppers)
| Risk | Likelihood | Impact | How I handle it |
|---|---|---|---|
| The shared catalogue changes during the week (50 → 62 products in three days) | High | High for test reliability | Never hard-code counts or ids. Work out expected values from the API at run time. |
| The live site differs from the 2.4 build | Unknown (Q13) | High for the recommendation | Mark every finding as "on the live site". Make the recommendation conditional if Q13 isn't answered. |
| Other people change data on the shared site while my tests run | Medium | Medium | Re-run a failing test before reporting it. Report only failures I can reproduce. |

---

## 5. Scenarios

### Status at the end of testing (11 Dec 2026)

| Status | Count | Scenarios |
|---|---|---|
| **Automated** (run in CI on every push) | 7 | S1, S8, S11, S18, S22, S27, S28 |
| **Run by hand** (result and evidence on the row) | 3 | S7, S15, S30 (UI part) |
| **Skipped** (reason on the row) | 26 | S2–S6, S9, S10, S12–S14, S16, S17, S19–S21, S23–S26, S29, S31–S36 |

Results: S11, S18, S27 and S28 pass, and S30 (UI) passes for "no error". S1, S8, S22 and S15 fail on confirmed defects DEF-001, DEF-002, DEF-004 and DEF-003. S7 fails against assumption A4, which stays an open question until Q4 is answered. Each skipped scenario is a gap listed in the [release recommendation](release-recommendation.md#3-what-i-didnt-test-and-the-risk-the-business-accepts).

**Riskiest first.**

**Source key:**
- B = the brief
- D = the API documentation
- A# = an assumption (section 3)
- Q# = the product-owner question that will confirm it

"What the app does today" is never a source. Where today's behaviour differs from the source, the "Automate?" column says the test is expected to fail.

**Type:** + positive · − negative · ◇ boundary

| ID | Scenario | Type | Steps | Expected result | Source | UI / API | Automate? |
|---|---|---|---|---|---|---|---|
| S1 | Search finds every product whose name contains the term | + | Get all products; search "hammer" | Exactly the products whose name contains "hammer" (ignoring case), including where it's inside a word, such as "Sledgehammer" | B, PO: partial match anywhere in the name | API | Automated: [s01](../tests/api/s01-search-contains-term.spec.ts). Marked expected to fail (DEF-001) |
| S2 | Search ignores upper and lower case | + | Search "hammer", then "HAMMER" | The same products for both | PO: not case-sensitive | API | **Skipped.** Not built in the time. Next on the list after the release. |
| S3 | Search ignores spaces before and after the term | ◇ | Search " hammer " | The same products as "hammer" | PO: spaces at the start or end ignored | API | **Skipped.** Not built in the time. Next on the list after the release. |
| S4 | Searching a product's full name finds it | + | Pick any product name from the catalogue at run time; search for it | That product is in the results | B | API | **Skipped.** Not built in the time. Next on the list after the release. |
| S5 | A one-character search | ◇ | Search a single letter, such as "z" | Exactly the products whose name contains that letter | PO: partial match anywhere in the name | API | **Skipped.** Not built in the time. Next on the list after the release. |
| S6 | The UI shows the same search results as the API | + | Search "hammer" in the UI; call the search API | The same products | B ("accurate") | UI + API | **Skipped.** Not built in the time. Next on the list after the release. |
| S7 | All products show by default | + | Open the home page and touch nothing | The total shown equals the API's unfiltered total | A4, Q4 (unconfirmed: the product owner has not answered whether the 1–100 default is intended) | UI | **Run by hand, 10 and 11 Dec 2026: FAIL against A4 both times.** Home page, nothing touched: the price slider defaults to 1–100. On 11 Dec the list showed 45 products while the unfiltered API total was 50; the 5 hidden are all priced over $100 (on 10 Dec: 48 of 55, plus 2 test products priced 0 or below). Q4 is still unanswered, so this is an open question, not a defect. Evidence: [screenshot](evidence/s07-default-list.png) |
| S8 | Sorting after a search keeps the same products | + | Search "hammer" and note the products; choose Price (High - Low) | The same products, ordered by price from high to low | PO: all filters apply together; sort applies to all results | UI | Automated: [s08](../tests/ui/s08-search-then-sort.spec.ts). Marked expected to fail (DEF-002) |
| S9 | A category after a search narrows the results | + | Search "hammer", then tick one category | Only products that contain "hammer" and are in that category; never more products than the search alone | PO: all filters apply together | UI | **Skipped.** Not built in the time. Next on the list after the release. |
| S10 | Search, category and price used together | + | Search "hammer", tick Hammer, set a price range | Every product shown contains "hammer", is in Hammer, and is within the range | PO: all filters apply together | UI | **Skipped.** Not built in the time. Next on the list after the release. |
| S11 | Category, price and sort used together through the API | + | `by_category=<subcategory>&between=price,10,30&sort=price,asc` on every page | Every product meets both filters, and the prices go up in order | D, PO: all filters apply together | API | Automated: [s11](../tests/api/s11-combined-filters.spec.ts). Passes |
| S12 | Changing a filter goes back to page 1, and the totals add up | + | Go to page 3, then tick a category | Page 1 is shown, and the count matches the API's count for that filter | A16 | UI | **Skipped.** Not built in the time. Next on the list after the release. |
| S13 | A page number past the last page, zero or negative | ◇ | Request one page past `last_page`; also `page=0` and `page=-1` | Past the end: 200 with an empty list. Zero or negative: page 1, or a 4xx with a message. Never a 500. | A18 | API | **Skipped.** Not built in the time. Next on the list after the release. |
| S14 | Search with no matches | − | Search a term that matches no product name (checked against the catalogue first) | An empty list, plus a clear message that names the search | PO: no results: a clear message, never a blank page | UI | **Skipped.** Not built in the time. Next on the list after the release. |
| S15 | An empty search after an earlier search | − | Search "hammer", clear the box, search again | Every product is shown, and the "Searched for" label is gone | PO: an empty search shows the full catalogue | UI | **Run by hand, 10 and 11 Dec 2026: FAIL (DEF-003) both times.** After searching "hammer", clearing the box and searching again, the request is sent but the 6 hammer results and the "Searched for" label stay. Evidence: [screenshot](evidence/def-003-empty-search.png) |
| S16 | A parent category includes its subcategories | + | Call the API with a parent category's id; tick the parent category in the UI | The products of all its subcategories | A6, Q6 | API + UI | **Skipped.** Not built in the time. Next on the list after the release. |
| S17 | The price range includes both end prices | ◇ | Take a product's exact price P; call `between=price,P,P` | That product is returned | PO: both ends included | API | **Skipped.** Not built in the time. Next on the list after the release. |
| S18 | Every product in a price range is inside it, and none are missing | + | `between=price,10,30` on every page | Every price is from 10 to 30 inclusive, and every catalogue product in that range is returned | B, D, PO: both ends included | API | Automated: [s18](../tests/api/s18-price-range.spec.ts). Passes |
| S19 | The widest range returns the whole catalogue | ◇ | `between=price,<lowest price>,<highest price>`, using values worked out at run time | Every product | PO: both ends included | API | **Skipped.** Not built in the time. Next on the list after the release. |
| S20 | A reversed, negative or non-numeric price range | − | `between=price,30,10`; `between=price,-5,0`; `between=price,abc,xyz` | A 4xx response with a message | A12 | API | **Skipped.** Not built in the time. Today it returns 200 with an empty list, so it would fail against A12. |
| S21 | A price just outside a product's price | ◇ | Take a product's exact price P; call `between=price,<P+0.01>,<highest>` and `between=price,<lowest>,<P-0.01>` | That product is not returned in either range | PO: both ends included | API | **Skipped.** Not built in the time. Next on the list after the release. |
| S22 | An invalid sort value | − | `sort=foo,asc` | A 4xx response with a message, never a 500 | A12 | API | Automated: [s22](../tests/api/s22-invalid-sort.spec.ts). Marked expected to fail (DEF-004) |
| S23 | An unknown category | − | `by_category=does-not-exist` | A 4xx response with a message | A12 | API | **Skipped.** Not built in the time. Next on the list after the release. |
| S24 | Clearing a filter or search brings back the full list | + | Tick a category, then untick it; set a price range, then reset it; search, then clear the search | The same products as before the filter or search | A16; PO: an empty search shows the full catalogue | UI | **Skipped.** Not built in the time. Next on the list after the release. |
| S25 | Search and filters survive a reload and the back button | + | Apply a search and a category; reload; go back | The same search, filters and results | A15, Q14 | UI | **Skipped.** Planned as a manual check, but not run in the time. |
| S26 | Products with equal prices don't repeat or go missing across pages | ◇ | `sort=price,asc` on every page; collect the ids | Every product appears exactly once, and the count equals the catalogue total | A9 | API | **Skipped.** Not built in the time. Next on the list after the release. |
| S27 | A category filter shows only that category | + | For each subcategory from `/categories/tree`, get `by_category=<id>` on every page | Every product's category is that category | B, D | API | Automated: [s27](../tests/api/s27-category-filter.spec.ts). Passes |
| S28 | Sort by price is right across all pages | + | `sort=price,asc`, then `price,desc`, on every page; repeat with one category filter applied | Each price is ≤ (or ≥) the next, including across page breaks | B, D, PO: sort applies to all results | API | Automated: [s28](../tests/api/s28-sort-by-price.spec.ts). Passes |
| S29 | Sort by name is right across all pages | + | `sort=name,asc`, then `name,desc`, on every page | The names are in alphabetical (or reverse) order, ignoring case | B, D, A9, PO: sort applies to all results | API | **Skipped.** Not built in the time. Next on the list after the release. |
| S30 | Search input with special characters is handled safely | − | Search `<script>alert(1)</script>`, `'`, `%`, and 300 characters | No error, no script runs, and the text is shown as plain text | PO: special characters are plain text and never break the page; A21 | API + UI | **UI part run by hand, 11 Dec 2026: PASS for "no error".** `<script>`, `%`, quotes, an accented letter, spaces only and 300 characters were searched through the normal controls: no error page and no 5xx. Not checked: that the text is shown back as plain text. [Record](evidence/hold6-controls-run.json). **API part: Skipped**, not built in the time. |
| S31 | Results come back quickly | + | Time search and filter calls; time from the click to the results showing | Results within about 2 s, for both the API and the screen | PO: within about 2 seconds | API + UI | **Skipped.** Speed was not measured (API or UI). Not built in the time. |
| S32 | Out-of-stock products are clearly marked | + | Find an out-of-stock product in the results; open its page | It's marked as out of stock and can't be added to the cart | A11, Q11 | UI | **Skipped.** Planned as a manual check, but not run in the time. |
| S33 | Search, filters and sort work at a mobile size | + | 390×844 viewport: search, open the filters, sort | Every control can be reached and used, and the results are correct | A20 (PO: mobile and accessibility not decided) | UI | **Skipped.** Mobile and accessibility are not decided for this release. |
| S34 | Search, filters and sort work with the keyboard only | + | Tab to search, type, Enter; tab to a category, Space; change the sort with the keyboard | Each action works without a mouse | A20 (PO: mobile and accessibility not decided) | UI | **Skipped.** Mobile and accessibility are not decided for this release. |
| S35 | Two categories show products from either one | + | Tick two subcategories, such as Hammer and Pliers (via the UI); call the API for each | The products of both categories together, and nothing else | A7, Q7a | UI + API | **Skipped.** Not built in the time. Next on the list after the release. |
| S36 | A combination that matches nothing | − | Search "hammer" and tick a category with no hammers, such as Drill | An empty list and a clear "no products" message, not the unfiltered list | PO: all filters apply together; no results gives a clear message | UI | **Skipped.** Not built in the time. Next on the list after the release. |

**What gets automated first:** see [automation-list.md](automation-list.md), with reasons.

---

## 6. Test data and environment

### Environment
| What | Where |
|---|---|
| Website | https://practicesoftwaretesting.com (the live site, standing in for release 2.4) |
| API | https://api.practicesoftwaretesting.com (Swagger v5.0.0) |
| Browser | Chromium (Playwright). One check at a mobile size (390×844). |
| Tests | Playwright with TypeScript, in this repo's `tests/` folder |
| CI | GitHub Actions on every push and pull request to `main`. The HTML report is kept for 7 days. |
| Accounts | None needed. Search, filter and sort work without logging in. |

### Test data
The catalogue is shared and changes during the week: it went from 50 to 62 products in three days. **No product count, id or price is hard-coded.** Each test works out its data from the API when it runs:

| Data | How it's found at run time | Used by |
|---|---|---|
| The full catalogue (names, prices, categories, ids) | `GET /products`, every page | S1, S5, S7, S18, S19, S26 |
| A search term that matches several products, including inside a word | "hammer". The expected matches come from the catalogue, not from a fixed list. | S1–S3, S6, S8–S10 |
| A term that matches nothing | Made up (for example "qzxw"), then checked against the catalogue before use | S14 |
| A product's full name | The first product in the catalogue | S4 |
| A subcategory id and a parent category id | `GET /categories/tree` | S11, S16, S27 |
| An exact product price, plus the lowest and highest prices | Worked out from the catalogue | S17, S19 |
| Invalid values | Fixed strings: `foo,asc`, `price,30,10`, `price,abc,xyz`, `does-not-exist` | S20–S23 |

### Rules for flaky results
- A failing test is re-run once before I report it. Other people change data on the shared site.
- Each defect report includes the time it was seen and the API response, so a later change in the data doesn't hide the evidence.

---

## 7. Release criteria

The recommendation is judged against the brief and the product owner's answers. Assumptions that the product owner rejects are dropped, along with the scenarios that rely on them.

**Definitions:**
- **Confirmed:** a failure seen in two separate runs at least 10 minutes apart, with the evidence saved. This rules out someone else changing shared data at that moment.
- **Coverage:** before recommending anything, the 8 scenarios in the automation list have run in CI, and the manual scenarios linked to a hold condition have been run once by hand.

### Hold
I'll recommend **hold** if any of these is confirmed:
1. **Search misses products** whose name contains the term (S1).
2. **The default view hides products** the shopper hasn't filtered out (S7).
3. **The product list changes** when a shopper sorts after searching, showing products they didn't search for (S8).
4. **A combined filter shows a product** that doesn't meet every condition (S11), or a category or price filter shows products outside it (S18, S27).
5. **A price sort is wrong** across pages (S28).
6. **A shopper can trigger a server error or an error page** from the normal search, filter or sort controls. Tested by hand while running the UI scenarios. S22 shows the API's side. *(Run by hand on 11 Dec 2026: not met. Every sort option, 8 unusual searches and 6 categories, 126 requests, no 5xx and no error page. [Record](evidence/hold6-controls-run.json), [screenshot](evidence/hold6-controls-run.png).)*

Hold 1 is confirmed by the product owner's answer (partial match anywhere in the name). Hold 2 still depends on Q4:
- If the product owner says the 1–100 default is intended, the hold is dropped.
- If no answer arrives by Friday, I treat my assumption as the requirement, and the recommendation says it's conditional on that answer.

### Ship with known risks
- No hold condition is met.
- At least one Medium defect is open, and each has a workaround. For example:
  - the stale "Searched for" label (S15)
  - invalid API values returning 500 or an empty list instead of a 4xx (S20, S22), which the UI controls don't let shoppers send
  - a parent category showing nothing (S16)
  - products with equal prices repeating across pages (S26)
- Each known risk is listed with its impact, its workaround and who should fix it.

### Ship
- No hold condition is met.
- No open defect is above Low (for example, test data visible, or out-of-stock items not marked).
- Q13 confirms the live site matches release 2.4.

### Conditional recommendation
If Q13 isn't answered, I can't be sure the live site is the release. The recommendation then says: "Based on the live site on [date]; valid only if 2.4 behaves the same."
