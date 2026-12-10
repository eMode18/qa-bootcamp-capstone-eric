# Automation list for Thursday

Chosen from the scenarios in [test-plan.md](test-plan.md). I picked what is repeatable, stable and worth protecting, and what I can finish well in one day: **8 cases, 6 API and 2 UI.**

The API cases share one helper that fetches every page of a request, so each extra API case is cheap once that helper works. Checks that are exploratory or unstable stay manual.

## The list, in build order (updated Day 19, after the product owner's answers)

Riskiest first. Where two risks are equally rated, the case whose expected result the product owner has confirmed comes first. That's why S8 comes before S7: both are High/High, but Q4 (the default price range) is still unanswered.

| Order | Scenario | Level | Why I chose it |
|---|---|---|---|
| 1 | **S1:** search finds every product whose name contains the term | API | Highest risk (risk 1, High/High), and the product owner confirmed partial match "anywhere in the name". It fails today (DEF-001), so it's marked `test.fail()` and becomes repeatable evidence. Stable, because the expected matches come from the catalogue at run time. |
| 2 | **S8:** sorting after a search keeps the same products | UI | Risk 3 (High/High), confirmed by "all filters apply together" and "sort applies to all results". It only shows in the UI, because the UI switches API routes when you sort. It fails today (DEF-002). |
| 3 | **S7:** all products show by default | UI | Risk 2 (High/High). A one-step check against the API's total. Built third because Q4 is unanswered, so a failure is an open question, not a defect. |
| 4 | **S11:** category, price and sort together | API | Risk 4 (High impact), confirmed by "all of them apply together". It proves the combination rules for every product on every page. |
| 5 | **S27:** a category filter shows only that category | API | Risk 13 (High impact). It covers every subcategory in one loop. |
| 6 | **S18:** every product in a price range is inside it, and none are missing | API | Risk 8, confirmed by "both ends included". It uses the same helper as S11. |
| 7 | **S28:** sort by price is right across all pages | API | Risk 14, confirmed by "sort applies to all results". The page breaks are where sort bugs hide. |
| 8 | **S22:** an invalid sort value gets a 4xx, not a 500 | API | Risk 9, and my negative case. It fails today (DEF-004). |

**Coverage:**
- **Types:** 6 positive, 1 negative (S22), and 1 that will also cover a boundary. S18's range check is inclusive, so a product priced exactly at 10 or 30 is checked whenever one exists.
- **Expected to fail today:**
- S1 (DEF-001), S8 (DEF-002) and S22 (DEF-004) are marked `test.fail()` with their defect reference.
- S7 also fails, but it's only marked once Q4 is answered. Until then it's an open question, not a defect.
- I won't change any expectation to get a green run.

## Status at the end of Day 19

| Scenario | Result |
|---|---|
| S1 | Automated. Expected to fail (DEF-001) |
| S8 | Automated. Expected to fail (DEF-002) |
| S7 | **Run by hand instead.** It fails against assumption A4, but Q4 is unanswered, so I can't mark it `test.fail()`, and an unmarked failing test would leave an unexplained failure in CI. Result and screenshot are recorded on S7 in the test plan. I'll automate it once Q4 is answered. |
| S11 | Automated. Passes |
| S27 | Automated. Passes |
| S18 | Automated. Passes |
| S28 | Automated. Passes (ascending, descending, and with a category filter) |
| S22 | Automated. Expected to fail (DEF-004) |

I also ran S15 (empty search) by hand to recheck DEF-003.

## The next most important one, and why I left it out
**S10, search with category and price in the UI (risk 4).** The rule it checks is already covered faster by S11 through the API. Driving the price slider reliably in the UI is fiddly enough that, in one day, it would more likely give me a flaky test than a useful one.

## Left for later or manual
- **Later**, once the first eight are stable: S2–S6, S9, S10, S12, S13, S15–S17, S19–S21, S23, S24, S26, S29, S35, S36. Most reuse the same helpers.
- **Manual** (see the test plan for reasons): S25 (reload and back), S30 UI part, S31 UI timing, S32 (out of stock), S33 (mobile size), S34 (keyboard only).
