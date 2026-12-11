# QA capstone: Toolshop release 2.4, product search, filter and sort

These are the tests and the release recommendation for product search, category filter, price filter and sort on the demo shop https://practicesoftwaretesting.com and its API.

[![Playwright Tests](https://github.com/eMode18/qa-bootcamp-capstone-eric/actions/workflows/playwright.yml/badge.svg)](https://github.com/eMode18/qa-bootcamp-capstone-eric/actions/workflows/playwright.yml)

## Run the tests

You need Node.js (LTS) and Git. After you clone the repo, run these three commands in its folder:

```bash
npm ci
npx playwright install chromium
npm test
```

You should see **10 passed**. Three are marked `x`, because they are the known defects below. On Linux, use `npx playwright install --with-deps chromium`.

No `.env` is needed: the tests fall back to the public site and API. To point them somewhere else, copy `.env.example` to `.env` and edit it. Never commit `.env`.

## What the suite covers

| Area | Scenario | How |
|---|---|---|
| Search finds every product whose name contains the term | S1 | API |
| Sorting after a search keeps the same products | S8 | UI (page object) |
| Category, price and sort used together | S11 | API, every page |
| A category filter shows only that category | S27 | API, every subcategory |
| A price range includes everything inside it and nothing outside | S18 | API, every page |
| Sort by price is right across page breaks | S28 | API, every page |
| An invalid sort value is rejected | S22 | API |
| All products show by default; empty search; special characters | S7, S15, S30 | By hand, with screenshots |

Expected results come from the brief, the product owner's answers, the API docs or a stated assumption, and each test names its source. Counts and ids are worked out from the live catalogue at run time, because it changes daily.

## What it doesn't cover

- Mobile sizes and keyboard-only use. These aren't decided for this release.
- Browsers other than Chromium.
- Speed, and behaviour under load.
- Search terms other than "hammer": case, spaces, one letter, long input.
- Parent categories, tied prices across pages, out-of-stock items, reload and back.

Every skipped scenario and its reason is in the [test plan](docs/test-plan.md#5-scenarios).

## Known defects (the expected failures)

| Defect | Severity | Test |
|---|---|---|
| DEF-001: searching "hammer" doesn't return "Sledgehammer" | High | S1, marked `test.fail()` |
| DEF-002: sorting after a search changes which products are shown | High | S8, marked `test.fail()` |
| DEF-004: an invalid sort value returns 500 instead of a 4xx | Medium | S22, marked `test.fail()` |
| DEF-003: an empty search keeps the old results | Medium | Checked by hand (S15) |

An expected failure counts as passed while the defect exists. When a defect is fixed, its test reports an unexpected pass, and that's the signal to retest it and remove the mark. The full reports are in [defects](docs/defects.md).

## Documents

- [Release recommendation](docs/release-recommendation.md): the decision, which is **hold**, and its evidence
- [Test plan](docs/test-plan.md): scope, risks, scenarios with their status, and the release criteria
- [Defects](docs/defects.md)
- [Automation list](docs/automation-list.md)
- [Analysis](docs/analysis.md)
- [AI log](docs/ai-log.md)
