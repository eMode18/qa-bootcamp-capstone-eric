# Test plan: Toolshop release 2.4, product search, filter and sort

**Status:** draft 1, for the 14:00 workshop. Written before the product owner's answers. Every expected result names its source. Where the source is an assumption (A1–A16), I'll recheck it against the answers on Thursday.

**Background work:** [analysis.md](analysis.md) has the requirements (R1–R10), exploration notes, the product-owner questions (Q1–Q14), the full risk table (risks 1–18) and the assumptions.

---

## 1. Goal
Give the product owner a release recommendation for Friday (ship, hold, or ship with known risks) for search, category filter, price filter and sort.

The recommendation rests on the live site matching release 2.4 (A14). If Q13 isn't answered, the recommendation will be conditional.

## 2. What is being tested
- **The site:** the live Toolshop site, https://practicesoftwaretesting.com, in Chromium.
- **The API:** https://api.practicesoftwaretesting.com
  - `GET /products/search` with `q` and `page`
  - `GET /products` with `by_category`, `between`, `sort` and `page`
  - `GET /categories/tree`

## 3. Scope

### In scope
| Area | Requirements | Main risks covered |
|---|---|---|
| Search by name | R1, R6 | 1, 15 |
| Category filter, including parent categories | R2, R6 | 7, 13 |
| Price filter, including boundaries and the default range | R3, R6 | 2, 8 |
| Sort by name and by price, across pages | R4, R5 | 12, 14 |
| Search, filters and sort used together | R9 | 3, 4 |
| Pagination, clearing filters, reload and back | R10 | 5, 10, 11 |
| Empty and no-results states, and labels | R8 | 6 |
| Invalid API input | R6 | 9 |
| Response time (single requests only) | R7 | 17 |
| One mobile-size check and one keyboard-only check | R8 | (cheap extra checks) |

### Out of scope
| Excluded | Reason |
|---|---|
| Load and performance testing | It's a shared public site, so load testing would affect other users. |
| Full accessibility audit | Not in the brief. One keyboard check only. |
| Other browsers and real mobile devices | The brief names none. One mobile-size check covers the layout risk. |
| Brand filter, rental filter, CO₂ Rating sort | Not in the brief. The CO₂ sort waits on Q12. |
| Cart, checkout, login | Not part of finding products. |
| Cleaning up test data on the live site | I can't change the product. I'll report it. |
| Security beyond basic input handling | Not in the brief. |

## 4. Approach
- **Test levels:**
  - **API tests** prove the rules: matching, filtering, sort order and validation. They're fast and stable, and they can read the whole catalogue.
  - **UI tests** prove what the shopper sees, and that the UI asks the API for the right thing.
- **No hard-coded data:**
  - Expected values come from the API at run time. For example: "every product whose name contains the term", or "the cheapest price in the catalogue".
  - Never a fixed count or id, because the catalogue went from 50 to 62 products in three days.
- **Failures:**
  - A failing test is re-run once before I report it, because others change data on the shared site.
  - Defects are reported with evidence: steps, expected result and its source, the actual result, and a screenshot or API response.
- **Tools:**
  - Playwright with TypeScript, for both the UI and API tests.
  - Tests run in CI on every push to `main`.

## 5. Entry and exit criteria
- **Entry:** the site and API respond (the smoke test passes), and the CI pipeline is green.
- **Exit, for the recommendation:**
  - every scenario marked "Automate" runs in CI
  - every failure is either reported as a defect with evidence, or explained as a test or environment problem
  - every assumption has been checked against the product owner's answers

---

## 6. Test scenarios (first set)

**Source key:** B = the brief · D = the API documentation · A# = my assumption (see analysis section 5) · Q# = the question that will confirm it

| ID | Scenario | Level | Steps | Expected result | Source | Risk | Automate? |
|---|---|---|---|---|---|---|---|
| S1 | Search finds every product whose name contains the term | API | Get all products; search for "hammer" | The results are exactly the products whose name contains "hammer", ignoring case. This includes names where it's inside a word, such as "Sledgehammer". | B (search by name), A1 | 1 | Yes |
| S2 | Search ignores upper and lower case | API | Search "hammer", then "HAMMER" | Both return the same products | A1 | 1 | Yes |
| S3 | Search with no matches | UI | Search a term that matches no product name (checked against the API first) | An empty list, plus a clear message that names the search | A10, Q10b | 6 | Yes |
| S4 | An empty search after an earlier search | UI | Search "hammer", then clear the box and search again | Every product is shown, and the "Searched for" label is gone | A10, Q10a | 6 | Yes |
| S5 | Sorting after a search keeps the same products | UI | Search "hammer", note the products; choose Price (High - Low) | The same set of products, now ordered by price from high to low | A3, Q3 | 3 | Yes |
| S6 | Search input with special characters | UI + API | Search `<script>alert(1)</script>`, `'`, `%`, and 300 characters | No error, no script runs, the search text is shown as plain text, and an empty list or matches appear | A12 | 15 | Yes (API), manual check (UI) |
| S7 | A category filter shows only that category | API | For a subcategory taken from `/categories/tree`, get `/products?by_category=<id>` on every page | Every product's category is that category, and no product in that category is missing | B (narrow by category), D | 13 | Yes |
| S8 | A parent category includes its subcategories | UI + API | Tick "Hand Tools", or call the API with the parent's id | The products of all its subcategories are shown | A6, Q6 | 7 | Yes (API) |
| S9 | All products show by default | UI | Open the home page and touch nothing | The total shown equals the API's unfiltered total | A4, Q4 | 2 | Yes. Expected to fail today (57 vs 62); kept and marked as waiting on Q4 |
| S10 | The price range includes both ends | API | Choose a product's exact price P from the catalogue; call `between=price,P,P` | That product is returned | A5, Q5 | 8 | Yes |
| S11 | Every product in a price range is inside it | API | `between=price,10,30` on every page | Every price is from 10 to 30 inclusive, and every catalogue product in that range is returned | B (narrow by price), D, A5 | 8 | Yes |
| S12 | Sort by price is correct across all pages | API | `sort=price,asc`, then `price,desc`, on every page | Each price is ≤ (or ≥) the next one, including across page breaks | B (sort by price), D | 14 | Yes |
| S13 | Sort by name is correct across all pages | API | `sort=name,asc`, then `name,desc`, on every page | The names are in alphabetical (or reverse) order, ignoring case, across page breaks | B (sort by name), D, A9 | 14 | Yes |
| S14 | Equal prices don't repeat or go missing across pages | API | `sort=price,asc` on every page; collect the ids | Every product appears exactly once, and the count equals the catalogue total | A9 | 12 | Yes |
| S15 | Search, category and price combined | UI | Search "hammer", tick Hammer, move the price slider | Every product shown contains "hammer", is in Hammer, and is within the price range | A7, Q7b | 4 | Yes |
| S16 | Changing a filter goes back to page 1, and the totals add up | UI | Go to page 3, then tick a category | Page 1 is shown, and the count matches the API's count for that filter | A16 | 5 | Later (after S7 and S15) |
| S17 | Clearing a filter brings back the full list | UI | Tick a category, then untick it | The same products as before the filter was ticked | A16 | 10 | Later |
| S18 | Filters survive a reload and the back button | UI | Apply a search and a category; reload; go back | The same search, filters and results | Q14, A15 | 11 | Manual |
| S19 | Invalid input to the API is rejected cleanly | API | `sort=foo,asc`; `between=price,30,10`; `between=price,abc,xyz`; unknown `by_category` | A 4xx response with a message, never a 500 | A12 | 9 | Yes. `sort=foo` is expected to fail today (500) |
| S20 | Results come back quickly | API + UI | Time a search and a filter call; time from the click to the results showing | API within 1 s, and the screen within 2 s | A8, Q9 | 17 | Yes (API), manual (UI) |
| S21 | Search and filters work at a mobile size | UI | 390×844 viewport: search, open the filters, sort | Every control can be reached and used, and the results are correct | A10 | (extra check) | Manual |
| S22 | Search and filters can be used with the keyboard only | UI | Tab to the search box, type, press Enter; tab to a category and press Space; change the sort with the keyboard | Each action works without a mouse | (good practice; not in the brief) | (extra check) | Manual |

---

## 7. What I'll automate, and why

**Automate first (Thursday), in this order:**
1. **S1, S5, S9:** these cover the three highest risks (1–3). Each one already shows a possible defect on the live site, so the tests turn what I saw while exploring into repeatable evidence.
2. **S7, S10–S14, S19:** the API rule checks. They're fast, stable, and cover the whole catalogue without hard-coding anything.
3. **S3, S4, S15:** the UI checks of what the shopper sees for the empty and combined cases.

**Leave for later:** S16 and S17. They need S7 and S15 working first.

**Keep manual, and why:**
| Scenario | Why it stays manual |
|---|---|
| S18 | Reload and back behaviour depends on Q14, and the answer may make it out of scope. |
| S21, S22 | One-off checks that are cheap to do by hand and slow to automate well. |
| The UI part of S6 | Seeing that no script runs is quicker to check by eye. The API part is automated. |
| The UI part of S20 | On-screen timing on a shared site gives unstable numbers. A manual stopwatch check plus the automated API timing is enough. |

## 8. Deliverables
| Deliverable | Where |
|---|---|
| This test plan | `docs/test-plan.md` |
| Analysis: requirements, questions, risks, scope | `docs/analysis.md` |
| AI log | `docs/ai-log.md` |
| Automated UI and API tests (TypeScript) | `tests/` |
| Defect reports with evidence | (Thursday) |
| Release recommendation | (Friday) |

## 9. Open items for the workshop
- Is it right to keep S9 and S19 as tests that are **expected to fail** until the product owner answers, rather than leaving them out?
- Should "accurate" (R6) be judged against the brief and my assumptions alone, or also against the API documentation's examples?
- Are 22 scenarios too many for two days? If I had to cut, I would cut S16 and S17 to manual first.
