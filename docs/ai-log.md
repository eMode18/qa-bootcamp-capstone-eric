# AI log

The capstone rules: write my own notes on each task first, then ask the AI assistant. I decide what stays. Every expected result comes from a named source, never from the AI.

---

## Day 18. Review 1: requirements and questions for the product owner

**When:** after sections 1–3 of `docs/analysis.md` were written.

**Prompt (summary):**
> "Read only sections 1 and 3 of my analysis (requirements, need-to-know, questions for the product owner). Here is the product owner's brief: [the four bullet points]. Tell me: 1) requirements or need-to-know points I missed or got wrong, 2) questions that are missing or too vague (rewrite them to be specific and answerable), 3) questions that wouldn't change what I test. Be direct; if something is fine, don't mention it. Under 350 words."

**Why I asked that way:**
- **Only the brief and my sections:** I left out my exploration results and the live site, so the review would check my reading of the brief, not repeat what I'd already seen.
- **"If it's fine, don't mention it":** this keeps the answer to the gaps.
- **"Questions that wouldn't change what I test":** this is the course's own test for a good question.

**One thing it raised that I hadn't thought of:**
- I'd written assumptions as if they were requirements. "One or more categories" and "A–Z and Z–A" aren't in the brief, which says only "by category" and "by name". I now label them as assumptions.
- It also pointed out there was no requirement for search, filters and sort working together (now R9), or for pages and clearing filters (now R10).

**One thing it got wrong or missed:**
- **CO₂ question:** it said to drop Q12 (the CO₂ Rating sort) "unless the control is visible". It is visible: it's one of the six sort options on the live site. The AI didn't know because I gave it only the brief. I kept Q12.
- **Load testing:** it suggested "quick" should include testing under load and with large result sets. I didn't act on that: load testing a shared public site would affect other users, and it's excluded with that reason.

**What I changed:**
- labelled assumptions in R2, R4 and R5
- added R9 and R10
- added bad input to R1 and R3
- split Q7, Q8 and Q10 into one question each
- made Q9 and Q13 specific
- replaced Q14 with "do filters stay when the search changes?"
- moved the test-data point to a note for the report

**What I rejected:**
- a question about which browsers and devices are supported, because that's covered by an exclusion with a reason
- the "search as you type" question, because the UI clearly uses a search button

---

## Day 18. Review 2: risk table, scope and assumptions

**When:** after sections 4 and 5 were written.

**Prompt (summary):**
> "Read only section 4 (risk table) and section 5 (scope, exclusions, assumptions). Context: product search, category filter, price-range filter and sort on a shared public practice shop; Low/Medium/High ratings. Tell me: 1) ratings you'd challenge, with your rating and why, 2) missing risks with likelihood, impact and a test idea, 3) weak exclusion reasons or risky assumptions. Be direct. Under 350 words."

**Why I asked that way:**
- **"Challenge":** I asked it to challenge the ratings rather than confirm them, because an AI asked to check tends to agree.
- **The shared, public site:** I gave it that context so it could judge the exclusions fairly.

**One thing it raised that I hadn't thought of:**
- Pagination after a filter (does it go back to page 1, and do the totals add up?).
- Duplicates or gaps across pages when products share a price. Four products cost $49.99 today, so that's a real case. Both are now risks 5 and 12.
- My "mobile layouts" exclusion was based on a tooling reason (CI runs Chromium), not a risk reason. I now run one mobile-size check.

**One thing it got wrong or missed:**
- **Case handling:** it listed case and whitespace handling ("HAMMER", " hammer ") as a missing risk. I'd already tested it while exploring: both give the same results as "hammer". It missed this because I gave it only sections 4 and 5. Not added.
- **Price sorted as text:** it also suggested a risk of prices sorting as text ("9" after "10"). My check of all 7 pages compared the numbers themselves, with 0 errors, so that's covered by risk 14.

**What I changed:**
- **Ratings:**
  - raised risk 3 (search then sort changes the products) to High impact
  - raised the stale empty-search label to Medium impact
  - marked the Low-likelihood ratings as "unconfirmed", with what was actually checked
- **Risks added:** pagination, clearing filters, reload/back, and duplicates on equal prices.
- **Test risks:** moved "the shared catalogue changes" to a separate test-risk table, so it doesn't compete with shopper risks.
- **Checks added:** a keyboard check of the filters and a mobile-size check.
- **A4:** marked as depending on Q4, because it already fails on the live site.

**What I rejected:** none of its rating challenges. Its point about A4 failing "by design" is intended. The assumption states what a shopper would expect, and the test should fail until the product owner says 1–100 is the intended default.

---

## Day 18. Review 3: the full test plan (optional AI task)

**When:** after the seven-heading plan, the scenarios, the test data and environment section and the release criteria were written.

**Prompt (summary):**
> "Read my test plan. The course rules it must meet: [the seven headings in order; a source for every expected result, never 'what the app does today'; positive, negative and boundary cases; release criteria specific about hold]. Review it for gaps: 1) missing scenarios or negative/boundary cases for risks the plan says it tests, 2) weak or circular sources, 3) vague or arguable release criteria, 4) anything you'd cut. Be direct. Under 350 words."

**Why I asked that way:**
- **The course's own rules in the prompt:** the review checks against what the trainer will check, not generic advice.
- **"What would you cut?":** this gives it a reason to push back, not only to add more.

**What it found that I agree with (and changed):**
- **Release criteria:**
  - "Reproducible" wasn't defined. Now "confirmed" means seen in two runs at least 10 minutes apart.
  - The Ship and Ship-with-known-risks levels overlapped. Now known risks means at least one open Medium.
  - Hold conditions cited scenarios that won't run on Thursday. Now each hold condition points to an automated scenario, or says it's checked by hand.
  - There was no rule for unanswered product-owner questions. Now my assumption is treated as the requirement, and the recommendation is conditional.
- **Sources:** two were wrong. Mobile and keyboard cited A10, and the special-characters test cited A12. I added A19 and A20 so each has a stated assumption. S7 now says its source is unconfirmed until Q4.
- **Boundaries and negatives:**
  - a price just outside a product's price (S21)
  - page 0 and page -1 (S13)
  - two categories at once (S35)
  - a combination that matches nothing (S36)
  - clearing a price range and a search, not just a category (S24)
  - price sort with a filter applied (S28)

**One thing it raised that I hadn't thought of:** the gap between hold conditions and what will actually run on Thursday. A hold condition is no use if the scenario behind it is left for later.

**One thing it got wrong or missed:** it said no scenario checks whether an out-of-stock item can still be added to the cart. S32 already does: its expected result is "can't be added to the cart".

**What I left out, and why:**
- **Cutting the mobile and keyboard checks (S33, S34):** a previous review asked for them. They're cheap and manual, and they now have a stated source (A20).
- **Cutting S5 and S19:** they're marked "Later" and cost nothing until they're built.
- **Dropping the test-data risk (16):** shoppers really do see test brands, so I kept the risk but marked it as reported with screenshots rather than tested by a scenario.
- **Forward button and shared URLs (S25):** not added. The reload and back checks cover the main risk, and the answer to Q14 may put the whole scenario out of scope.

---

## Day 19. Review 4: first UI and API tests

**What the AI assistant drafted:**
- the first version of the page object (`tests/pages/products-page.ts`)
- the S8 UI test and the S1 API test
- the page-reading helper (`tests/support/api.ts`)

I chose the scenarios, their expected results and the sources for them: the product owner's answers and the brief. I checked the page's real roles and the request method before any locator was written.

**Prompt for the review (summary):**
> "Review these four files against the course rules [page object; role-based locators; no fixed waits; named by scenario ID; request fixture with status and body checks, no hard-coded counts or ids; test.fail() with a defect reference for a known, repeatable defect]. The site is a shared demo shop whose catalogue changes; its frontend sends product requests with the HTTP QUERY method. Tell me what could make them flaky or pass/fail for the wrong reason, any rule broken, and small improvements for today."

**Why I asked that way:** "pass/fail for the wrong reason" is the real danger with `test.fail()`. A broken test can look exactly like a confirmed defect.

**Three blocks I reviewed or changed:**
1. **Where `test.fail()` goes (both tests).** In the first draft, the mark covered the sort step and the page waits in S8. A timeout or a missing sort option would have counted as "defect confirmed". Now each mark sits directly above the single defect assertion. Everything before it (search, sort, price order, guards) must pass.
2. **`fetchAllPages` in `tests/support/api.ts`.** On my second run, S1 timed out at 30 s. It was the environment: one API call took 9 s. The test was fine. I changed the helper to read page 1 and then fetch the other pages in parallel. I also added checks that `data` is a list and that `last_page` exists, so a changed response fails clearly instead of quietly reading one page.
3. **Waits in the page object.**
   - The sort wait matched any `/products…` URL, including `/products/search`. Now it matches only the plain product list.
   - A failed request used to cause a 30 s timeout. Now it fails straight away, showing its status.
   - The price locator climbed to parent elements (`'..'`). Now it's role-based: product cards are links that contain a level-5 heading.

**One thing it raised that I hadn't thought of:** a guard that the defect's case still exists in the catalogue (a product with "hammer" inside a longer word). Without it, if Sledgehammer were removed from the shared catalogue, S1 would pass for the wrong reason and be reported as "fixed".

**One thing it got wrong or missed:**
- **Sort wait:** it suggested making the sort wait match the sort parameter in the URL. That can't work here. The site sends the sort in the body of a QUERY request, so the URL has no sort parameter. I narrowed the URL match instead.
- **Strict mode:** it warned that two locators named "Search" might clash. They don't: one is a textbox and one is a button, and both runs passed strict mode.
- **Not acted on:** its idea of retrying inside the test when the catalogue changes between two calls. The plan's rule is to re-run a failing test once before reporting it. That's simpler and visible.

---

## Day 19. Review 5: the remaining API tests (S11, S18, S22, S27, S28)

**What the AI assistant drafted:**
- first versions of the five API tests
- two helpers in `tests/support/api.ts`: one reads the subcategories from the category tree, one checks price order

I chose which cases to automate and which to run by hand (S7 by hand, because Q4 is unanswered). I set each expected result and its source. Before any test was written, I probed every endpoint, so I knew which tests would pass today and that only S22 fails, from DEF-004.

**Prompt for the review (summary):**
> "Review these API tests and helpers against the course rules [named sources, no hard-coded counts or ids, no fixed waits, each test runs alone, test.fail() only for a confirmed defect right before its assertion]. The catalogue is shared and changes daily. Report weak or vacuous assertions, flakiness risks and rule breaks, with file, line and fix."

**Why I asked that way:** the biggest risk with "every product meets the filter" checks is that they pass on an empty list. I wanted that looked at directly.

**Three blocks I reviewed or changed:**
1. **Empty-list guards (S27, S28).** Every product of an empty list is "in the category", and a list of zero or one product is always "in order". Now S27 checks that more than one category actually has products. The category part of S28 checks that more than one category had at least two products to order.
2. **Comparing by id, not name (S11, S18, S27, S28).** The set checks compared product names. The shared catalogue has test products with the same name (for example two called "Hunt qyghz7d"), so a wrong product could hide behind a right name. They now compare ids, which are read from the responses, not hard-coded.
3. **`fetchAllPages`.**
   - It now checks that the items across all pages add up to the `total` the API reports. That catches products dropped or repeated at a page break, which is exactly what S28 is about.
   - It no longer breaks if a filter returns no pages.
   - The sort tests also check that sorting only reorders the catalogue: the same ids, nothing added or lost.

**One thing it raised that I hadn't thought of:** checking `total` against the items collected. It turns every multi-page test into a pagination check, at no extra cost.

**One thing it got wrong or missed:**
- **It said it hadn't run the tests,** and wasn't sure the API accepts a subcategory id for `by_category`. I had already probed it: it does, and every subcategory returns only its own products.
- **It suggested retrying on 5xx responses** inside the helper. I didn't. A retry on 500 would hide DEF-004-style server errors, and the plan's rule is to re-run a failing test once, visibly, before reporting it.
- **Not acted on:** firing pages in batches to avoid rate limits. The catalogue is 7 pages, and no 429 has been seen in any run.

**What happened after:** the AI assistant's warning that the shared catalogue can change mid-run turned out to be right. On the fresh clone, the new total check failed in S1 and S11: the catalogue grew from 55 to 58 products while the pages were being read, because other users were adding products. That was the environment, not the product or the test logic. Now the helper re-reads the pages only when the reported total itself changed during the read, at most 3 times. A mismatch while the total stays the same still fails. I didn't drop the check or add a blanket retry.

---

## Day 20. Review 6: the release recommendation

**What the AI assistant drafted:** the first version of the release recommendation, built from my test plan's release criteria, my defect reports and my test results. I chose the decision, hold, from section 7 of the plan. On the morning of 11 December I re-ran the suite and the manual checks, so the recommendation rests on that day's evidence.

**Prompt for the review (summary):**
> "Review the release recommendation against the release criteria in the test plan, the defects and the tests. Does HOLD follow from the criteria? Is any status overstated? Is every claim backed by a link to a test, defect report, screenshot or CI run? Are the gaps honest for a project manager? Are any links or anchors wrong?"

**Why I asked that way:** a project manager acts on the recommendation. Every sentence in it has to point at evidence, and nothing can be stronger than the evidence.

**Three blocks I reviewed or changed:**
1. **Hold 6 (a server error from the normal controls).** I had written "not met", but the plan says this is checked by hand, and there was no record of that check. So I ran it on 11 December: every sort option, 8 unusual searches (symbols, spaces, 300 characters, no matches) and 6 categories. That's 126 requests with no 5xx and no error page. The record and screenshot are now linked. The status stayed "not met", but now it has evidence.
2. **The CI count.** I had written "5 pass, 3 fail", which mixed in the smoke test and called expected failures "fail". It now says: 7 automated, 4 pass, 3 expected failures, S7 by hand, 10 passed in CI.
3. **Saved evidence.** The claims about DEF-001, DEF-002 and DEF-004 relied only on the tests. I saved that day's raw API responses: the search returns 6 with no Sledgehammer, the sort route returns 7 with it, and the invalid sort returns 500. I added an evidence appendix with a specific green CI run. I removed "mostly well under 2 seconds", because I never measured it, and stated speed as not tested.

**One thing it raised that I hadn't thought of:** the unstable shared catalogue is a business risk in its own right, not just a testing problem. Shoppers could see test products priced 0 or -50. It's now in the "not tested" table.

**One thing it got wrong or missed:**
- **CI:** it said it couldn't check that a CI run exists, because the checkout was "on a different branch". It had read the git state of my Week 4 Java repo, not the capstone. The capstone is on `main`, and CI runs on every push.
- **Not acted on:** its idea of estimating revenue impact. There's no sales data for the demo shop, and an invented number would be a claim without evidence.
