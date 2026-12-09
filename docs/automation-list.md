# Automation list for Thursday

Chosen from the scenarios in [test-plan.md](test-plan.md). I picked what is repeatable, stable and worth protecting, and what I can finish well in one day: **8 cases, 6 API and 2 UI.**

The API cases share one helper that fetches every page of a request, so each extra API case is cheap once that helper works. Checks that are exploratory or unstable stay manual.

## The list, in build order

| # | Scenario | Level | Why I chose it |
|---|---|---|---|
| 1 | **S1:** search finds every product whose name contains the term | API | Highest risk (risk 1, High/High). It already fails on the live site ("hammer" misses "Sledgehammer"), so this turns that finding into repeatable evidence. Stable, because the expected matches come from the catalogue at run time. |
| 2 | **S8:** sorting after a search keeps the same products | UI | Risk 3 (High/High). It only shows in the UI, because the UI switches API routes when you sort, so an API test can't catch it. Two clicks and a set comparison, so it's stable. |
| 3 | **S7:** all products show by default | UI | Risk 2 (High/High). A one-step UI check against the API's total. Simple, fast, and it protects against high-value products being hidden. |
| 4 | **S11:** category, price and sort together | API | Risk 4 (High impact). It proves the combination rules for every product on every page, faster and more reliably than driving the price slider in the UI. |
| 5 | **S27:** a category filter shows only that category | API | Risk 13 (High impact). It covers every subcategory in one loop, so it protects the filter shoppers trust most. |
| 6 | **S18:** every product in a price range is inside it, and none are missing | API | Risk 8. It checks both directions: nothing outside the range, nothing inside it missing. It uses the same helper as S11. |
| 7 | **S28:** sort by price is right across all pages | API | Risk 14 (High impact). The page breaks are where sort bugs hide, and a person can't check 7 pages by eye every release. |
| 8 | **S22:** an invalid sort value gets a 4xx, not a 500 | API | Risk 9, and my negative case. One request, stable. It already fails today (500), so it keeps a known defect visible. |

**Coverage:**
- **Types:** 6 positive, 1 negative (S22), and 1 that will also cover a boundary. S18's range check is inclusive, so a product priced exactly at 10 or 30 is checked whenever one exists.
- **Expected to fail today:** S1, S8, S7 and S22. Each is marked in the test plan, and each will be reported as a defect with evidence. I won't change the expectation to get a green run.

## The next most important one, and why I left it out
**S10, search with category and price in the UI (risk 4).** The rule it checks is already covered faster by S11 through the API. Driving the price slider reliably in the UI is fiddly enough that, in one day, it would more likely give me a flaky test than a useful one.

## Left for later or manual
- **Later**, once the first eight are stable: S2–S6, S9, S10, S12, S13, S15–S17, S19–S21, S23, S24, S26, S29, S35, S36. Most reuse the same helpers.
- **Manual** (see the test plan for reasons): S25 (reload and back), S30 UI part, S31 UI timing, S32 (out of stock), S33 (mobile size), S34 (keyboard only).
