# Toolshop release 2.4: product search, filter and sort. Analysis (Capstone day 1)

Status: draft, before the product owner's answers. Every open point has a matching assumption in section 5. I'll check them against the answers on Thursday.

---

## 1. Requirements in my own words, and what I need to know

Written from the brief only, before opening the site or using AI.

| # | Requirement (my words) | What I need to know before I can test it |
|---|---|---|
| R1 | A shopper can type a product name, or part of one, and get the products that match. | Does it match part of a name or only whole words? Is it case-sensitive? Does it search the name only, or also the description or category? What happens with an empty search, extra spaces, special characters or very long text? |
| R2 | A shopper can narrow the list by category. *(Choosing more than one category at a time is my assumption; the brief says only "by category".)* | Can more than one category be chosen, and do they combine as "either" or "both"? Does a parent category include its subcategories? |
| R3 | A shopper can narrow the list to a price range. | Are the end prices included? What are the lowest and highest values allowed? Is a range applied before the shopper touches the control? What happens if the minimum is above the maximum, or a value is negative or not a number? |
| R4 | A shopper can sort the results by name. *(A–Z and Z–A is my assumption; the brief says only "by name".)* | Is the sort case-insensitive? Does it apply across all pages or only the page on screen? |
| R5 | A shopper can sort the results by price. *(Low–high and high–low is my assumption.)* | How are equal prices ordered? Does sorting keep the current search and filters? |
| R9 | Search, category, price and sort work together to narrow the same list. *(Implied by "narrow the results".)* | Must every condition match at once? Do the filters reset when the search changes? |
| R10 | Results stay correct across pages, and when filters are changed or cleared. *(Implied by "accurate".)* | Does a filter change go back to page 1? Does clearing a filter bring back the full list? Do the filters survive a page reload or the back button? |
| R6 | Results are accurate: every product shown matches the search and filters, and no matching product is missing. | Which source is the truth: the product data, the API, or the brief? Do out-of-stock products count as results? |
| R7 | Results are quick. | What is "quick" in numbers, and measured where: in the API or on the screen? |
| R8 | Results are easy to understand. | What should a shopper see when nothing matches, when the search is empty, and which search or filters are active? |

---

## 2. Exploration notes (UI and API)

### 2.1 UI: what I tried
Practicesoftwaretesting.com, Chromium, driven with a Playwright script so each action and the request behind it are recorded.

**What works**
- **Search:** "hammer" and "HAMMER" give the same 6 results, so search is case-insensitive. Typing "ham" works as a partial match.
- **No-results search:** "zzzzqqq" shows an empty list and "Searched for: zzzzqqq".
- **`<script>alert(1)</script>`:** shown as plain text. Nothing ran.
- **Sort options:** Name (A–Z), Name (Z–A), Price (High–Low), Price (Low–High), CO₂ Rating (A–E) and (E–A). On a fresh home page, all four name and price sorts were in the right order on the first page, and Name A–Z carried on correctly onto page 2.
- **Filters:** category checkboxes grouped under Hand Tools, Power Tools and Other, plus brand checkboxes and a price slider.

**What surprised me**
1. **Searching "hammer" misses "Sledgehammer"**, but searching "ham" or "sledgehammer" finds it. The partial match is inconsistent. Seen in both the UI and the API.
2. **Search, then sort, changes the results.**
   - After "hammer" (6 results), choosing Price (High–Low) shows 7. Sledgehammer appears, and "Searched for: hammer" stays on screen.
   - The sort sends a different request (`/products` instead of `/products/search`), which matches differently.
3. **The price slider starts at 1–100 even though prices run above 100.**
   - On a fresh home page, the UI lists 57 products and the API lists 62.
   - The products over $100 (workbenches, cordless drills) are hidden before the shopper has touched the price filter.
4. **An empty search keeps the old search's label.** Searching nothing after "zzzzqqq" sends no request and still says "Searched for: zzzzqqq".
5. **The brand list has eight "Cypress Test Brand" entries**, and products named like "TDO 69f018fe" appear in the catalogue. This is test data visible to shoppers on the shared site.
6. **Out-of-stock products appear in results.** 13 products have `in_stock: false`.

**What I wonder about**
- Ticking a parent category ("Hand Tools") didn't visibly change the list. The API returns 0 products for the parent category's id. Does the UI send the subcategories instead?
- Should search plus a category give fewer results than search alone? With "hammer" plus the Hammer category, I got 7, which is more than "hammer" alone.

**A lesson from my own exploration:** an early script run made "Price (Low - High)" look like it sorted high to low. When I rechecked, my script had picked the wrong option: "low" also matches "Price (High - **Low**)". The sort is correct. From now on, I'll confirm with the exact option label and the request it sends before writing anything down as a defect.

### 2.2 API: endpoints and parameters
Source: the API documentation (Swagger, v5.0.0) at `https://api.practicesoftwaretesting.com/api/documentation`.

| Endpoint | Parameter | What the docs say | What I saw |
|---|---|---|---|
| `GET /products/search` | `q` | "A query phrase" | Case-insensitive and partial, but "hammer" misses "Sledgehammer". An empty or missing `q` gives 0 results. `%` and `'` give 0 results and no error. |
| | `page` | page number | 9 per page |
| `GET /products` | `by_category` | Id of category | Correct for a subcategory. **0 results for a parent category** (Hand Tools). An unknown id gives 200 with 0 results. |
| | `between` | price range, `price,10,30` | Inclusive at the bottom (min,min returned the cheapest product). **Reversed (30,10), negative or text values give 200 with 0 results, with no error.** |
| | `sort` | `name,asc`, `name,desc`, `price,asc`, `price,desc` | All four correct across all 7 pages. **`sort=foo,asc` gives 500 "Something went wrong".** |
| | `by_brand`, `is_rental`, `page` | | Not in the brief |
| | `q` (**not documented**) | | Works, but matches differently from `/products/search`: "hammer" gives 7 results, including Sledgehammer. The UI uses this when you sort after a search. |
| `GET /categories/tree` | `by_category_slug` | categories with subcategories | 3 parent categories, 16 subcategories |

- **What the UI sends:** it calls these endpoints with the HTTP `QUERY` method, so the parameters aren't visible in the URL.
- **API response time:** 0.5–0.7 s for every call above.

### 2.3 UI vs API: one comparison
- **Search "hammer":** the UI showed 6 products, and `GET /products/search?q=hammer` returned the same 6 in the same order. **They agree.**
- **After sorting by price:** the UI shows 7, because it switches to `/products?q=hammer`. Now the UI no longer matches its own search. **They disagree.**

---

## 3. Questions for the product owner

| # | Question | Requirement | Why it changes my testing |
|---|---|---|---|
| Q1 | Should a search match the term anywhere in a product name, including inside a word? For example, should "hammer" find "Sledgehammer"? | R1, R6 | Decides whether the Sledgehammer result is a defect. |
| Q2 | Should search look only at the product name, or also at the description, category or brand? | R1 | Decides which products are correct for a given term. |
| Q3 | When a shopper sorts or filters after searching, should the list keep exactly the same matching products, only reordered or narrowed? | R1, R4, R5, R6 | Today the list changes from 6 to 7 products when you sort. |
| Q4 | Should all products show before the shopper touches the price filter, or is 1–100 the intended default? | R3, R6 | Today, products over $100 are hidden by default. |
| Q5 | Are the minimum and maximum prices included in the range? What are the lowest and highest values a shopper can choose? | R3 | Decides the boundary tests. |
| Q6 | When a shopper ticks a parent category, such as Hand Tools, should they see all products in its subcategories? | R2 | The API returns nothing for a parent category. |
| Q7a | When a shopper ticks two categories, such as Hammer and Pliers, should a product appear if it's in either one? | R2 | Decides the expected results for multiple categories. |
| Q7b | Must the search term, the category and the price range all match for a product to show? | R9 | Decides the expected results for combinations. |
| Q8a | When two products have the same price, should they be ordered by name? | R5 | Several products share a price today, for example four at $49.99. |
| Q8b | Should name sorting ignore upper and lower case, so that "cross-head screws" sorts with the Cs? | R4 | Decides how strict the name-sort check is. |
| Q9 | Should results appear within a set number of seconds after the click (for example, 2 seconds for 95% of searches)? What number should I use? | R7 | Gives me a pass/fail number. |
| Q10a | After an empty search, should the shopper see all products, the previous results, or a message? | R8 | Today an empty search leaves the old "Searched for" label on screen. |
| Q10b | When a search has no matches, what message should the shopper see, and should it show which search and filters are active? | R8 | Decides what "easy to understand" means for an empty result. |
| Q11 | Should out-of-stock products appear in search and filter results? If so, how should they be marked? | R6, R8 | 13 products are out of stock today. |
| Q12 | Is the CO₂ Rating sort part of release 2.4, or out of scope? | R4, R5 | Decides whether I test it. |
| Q13 | Which of these differ between the live site and the 2.4 build: the product data, the API, or the UI? | All | My recommendation rests on the live site matching the release. |
| Q14 | When a shopper changes the search, should the category and price filters they've already set stay, or reset? | R9 | Decides the expected results when the search changes with filters set. |

*Note for the report, not a question:* test brands like "Cypress Test Brand" and products like "TDO …" are visible to shoppers on the live site. This doesn't change what I test, so it goes into the report as an observation.

---

## 4. Risk table (riskiest first)

Ratings use the course scale: Low, Medium, High. Order: impact × likelihood, with High = 3, Medium = 2, Low = 1, then impact first.

| # | Risk | Likelihood | Impact | Why | A test idea |
|---|---|---|---|---|---|
| 1 | Search misses products whose name contains the term inside a word | High (seen: "hammer" misses "Sledgehammer") | High | Shoppers can't find products they want, so sales are lost | For several terms, compare search results with every catalogue name that contains the term |
| 2 | The default price range hides products without the shopper choosing it | High (seen: 57 vs 62) | High | Expensive items are invisible, so high-value sales are lost | Fresh home page: compare the UI's total with the API's unfiltered total |
| 3 | Sorting or filtering after a search changes which products are shown | High (seen: 6 → 7) | High | The shopper sees products they didn't search for, in the core search flow | Search, note the products, sort, and compare the sets |
| 4 | Combining search, category, price and sort gives wrong results | Medium (not yet tested; #3 suggests the controls interfere) | High | Shoppers who narrow down are the ones most ready to buy | Apply combinations and check each product shown meets every condition |
| 5 | Pagination is wrong after a search or filter (totals, page count, not going back to page 1) | Medium | High | Products are missed or repeated, and the counts don't add up | Go to page 3, apply a filter, and check the page resets and the totals match the API |
| 6 | Empty and no-results states are unclear or out of date | High (seen: an old label stays on screen) | Medium | The label contradicts the list, which misleads the shopper | Empty search after a search; check the label and the list |
| 7 | A parent category shows nothing or doesn't include its subcategories | Medium (API returns 0) | Medium | Shoppers browsing broadly find nothing | Tick a parent category; the products shown should equal its subcategories' products |
| 8 | Price boundaries are wrong (the end prices are left out or included wrongly) | Medium | Medium | Items at the edge of a range go missing | A range of exactly one product's price must include that product |
| 9 | Invalid input causes server errors (500) instead of a clear message | Medium (seen: bad `sort` gives 500) | Medium | Errors look broken, and they're a sign of missing validation | Send invalid sort, range and category values; expect 4xx, never 500 |
| 10 | Clearing a filter doesn't bring back the full list | Medium | Medium | Shoppers get stuck with a narrowed list | Apply a filter, clear it, and compare with the starting list |
| 11 | Search and filters are lost on page reload or the back button | Medium | Medium | Shoppers lose their place and have to start again | Apply filters, reload, go back; compare the results |
| 12 | Products with equal prices repeat or go missing across pages when sorting | Medium (four products share $49.99 today) | Medium | A product the shopper wants may never be shown | Walk all pages with price sort; check for duplicates and gaps |
| 13 | A category filter includes products from other categories, or misses some | Low (unconfirmed: checked one category only) | High | Shoppers would distrust the filters | For each category, every product's category id equals the filter |
| 14 | Sort order is wrong across pages | Low (unconfirmed: 0 errors across 7 pages, unfiltered only) | High | A broken price sort makes "cheapest" meaningless | Walk every page, also with a filter applied, and check the order holds across page breaks |
| 15 | Search input is not handled safely | Low (unconfirmed: checked only that `<script>` shows as plain text) | High | Security and site stability | Search with `<script>`, `'`, `%` and very long text; expect no error and no script running |
| 16 | Test data ("Cypress Test Brand", "TDO …") is visible to shoppers | High (seen) | Low | Looks unprofessional, and adds noise to results | Note it; check whether search and filters list test items |
| 17 | Search or filtering is slow | Low (unconfirmed: API 0.5–0.7 s) | Medium | Slow results make shoppers leave | Time API responses, and time UI results from click to display |
| 18 | Out-of-stock products are shown without being marked | Medium (13 out of stock appear in results; marking not yet checked) | Low (Medium if they can still be bought) | The shopper picks something they can't buy | Find out-of-stock items in results and check for a label |

### Test risks (risks to my testing, not to shoppers)
| Risk | Likelihood | Impact | How I handle it |
|---|---|---|---|
| The shared catalogue changes during the week (50 → 62 products in three days) | High | High for test reliability | Never hard-code counts or ids. Work out expected values from the API at run time. |
| The live site differs from the 2.4 build | Unknown (Q13) | High for the recommendation | Mark every finding as "on the live site". Make the recommendation conditional if Q13 isn't answered. |
| Other people change data on the shared site while my tests run | Medium | Medium | Re-run a failing test before reporting it. Report only failures I can reproduce. |

---

## 5. Scope, exclusions and assumptions

### In scope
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

### Out of scope, with reasons
| Excluded | Reason |
|---|---|
| Load and performance testing | It's a shared public site, so load testing would affect other users. I only time single requests. |
| Full accessibility audit | Not in the brief, and three days isn't enough. I do one keyboard pass (see In scope) and note obvious issues only. |
| Browsers other than Chromium, and real mobile devices | The brief names no browsers or devices. One mobile-size check in Chromium covers the layout risk; a full browser and device matrix would take more time than the risk justifies. |
| Brand filter, rental filter, CO₂ Rating sort | Not in the brief. The CO₂ sort waits on Q12. |
| Cart, checkout and login | Not part of finding products. I open a product page only to check whether an out-of-stock item can be bought (risk 18). |
| Cleaning up test data on the live site | I can't change the product. I report it (risk 16) and don't fix it. |
| Security testing beyond basic input handling | Out of the brief's scope. Risk 15 covers only the basics. |

### Assumptions (to check against the product owner's answers on Thursday)
| # | Assumption I'll test against | Question |
|---|---|---|
| A1 | Search matches the term anywhere in the product name, case-insensitive, so "hammer" should find "Sledgehammer". | Q1 |
| A2 | Search looks at product names only. | Q2 |
| A3 | Sorting or filtering after a search keeps the same matching products, only reordered or narrowed. | Q3 |
| A4 | Before the shopper touches the price filter, all products are shown. *(This already fails on the live site, 57 vs 62. The test is kept and marked as depending on Q4.)* | Q4 |
| A5 | Both ends of the price range are included. | Q5 |
| A6 | A parent category includes all products in its subcategories. | Q6 |
| A7 | Several categories combine as "any of". Search, category and price combine as "all of". | Q7a, Q7b |
| A8 | "Quick" means API results within 1 second and on-screen results within 2 seconds of the click. | Q9 |
| A9 | Name sorting ignores case. Products with equal prices may appear in any order, but each appears exactly once across pages. | Q8a, Q8b |
| A10 | An empty search shows all products and clears the "Searched for" label. A search with no matches shows a clear "no products found" message. | Q10a, Q10b |
| A11 | Out-of-stock products are shown, and they're clearly marked. | Q11 |
| A12 | Invalid API parameters get a 4xx response with a message, never a 500. | (API good practice; not confirmed by the product owner, so a 500 is reported as a likely defect) |
| A13 | The CO₂ Rating sort is out of scope. | Q12 |
| A14 | The live site matches release 2.4. If the product owner can't confirm this, my recommendation will be conditional. | Q13 |
| A15 | When the search changes, the category and price filters already set stay in place. | Q14 |
| A16 | Changing a search or filter goes back to page 1, and clearing a filter brings back the full list. | (from R10; no question needed) |
| A17 | Spaces before or after a search term are ignored. | (common practice; no question needed) |
| A18 | Asking for a page past the last one returns an empty list, not an error. | (API good practice; no question needed) |
| A19 | Whatever a shopper types into search is shown back as plain text, and never runs as code or causes an error. | (basic web security practice; no question needed) |
| A20 | Search, filters and sort can be used at a mobile screen size and with the keyboard alone. | (basic usability practice; not in the brief, so a failure is reported as Low unless the product owner says otherwise) |
| A21 | A search of up to 300 characters is accepted and never breaks the page. | (PO: maximum search length not decided) |
