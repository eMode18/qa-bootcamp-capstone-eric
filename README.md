# QA capstone: Toolshop release 2.4, product search, filter and sort

This is the testing for Toolshop's product search, category filter, price filter and sort, ending in a release recommendation. The site under test is the public demo shop at https://practicesoftwaretesting.com and its API.

[![Playwright Tests](https://github.com/eMode18/qa-bootcamp-capstone-eric/actions/workflows/playwright.yml/badge.svg)](https://github.com/eMode18/qa-bootcamp-capstone-eric/actions/workflows/playwright.yml)

## Where to start

| Document | What's in it |
|---|---|
| [Release recommendation](docs/release-recommendation.md) | The decision (hold, ship, or ship with known risks), and the evidence for it |
| [Test plan](docs/test-plan.md) | Scope, exclusions, assumptions, risks, scenarios S1–S36 (with the results of the manual runs) and release criteria |
| [Defects](docs/defects.md) | Every defect found, with steps, expected result and its source, evidence and severity |
| [Automation list](docs/automation-list.md) | Which scenarios are automated, in what order, and why |
| [Analysis](docs/analysis.md) | Requirements, exploration notes and the questions for the product owner |
| [AI log](docs/ai-log.md) | Where an AI assistant was used, what I checked, and what I changed or rejected |

## Prerequisites

- [Node.js](https://nodejs.org/), the current LTS version
- [Git](https://git-scm.com/)

## Setup

Run these from a terminal, in order.

1. Clone the repo and open the folder:

   ```bash
   git clone https://github.com/eMode18/qa-bootcamp-capstone-eric.git
   cd qa-bootcamp-capstone-eric
   ```

2. Install the exact dependency versions from the lock file:

   ```bash
   npm ci
   ```

3. Install the Chromium browser for Playwright. On Linux, add `--with-deps` to install the system libraries it needs too, as CI does.

   ```bash
   npx playwright install chromium
   ```

4. Copy `.env.example` to `.env`:

   ```bash
   cp .env.example .env
   ```

   It holds the website address (`TOOLSHOP_URL`) and the API address (`TOOLSHOP_API_URL`). If `.env` is missing, the tests use the public addresses, which is how CI runs.

5. Check that the setup works:

   ```bash
   npm run check
   ```

   It prints your Node version, the HTTP status (200) and the number of products, then `PASS`.

> **Warning:** never commit `.env`. It's listed in `.gitignore`.

## Run the tests

```bash
npm test
```

You should see **10 passed**.

Three of them are marked `x` in the list. They're **expected failures**: each checks a confirmed defect and is marked `test.fail()` with its defect reference. Each counts as "passed" while the defect exists.

| Test | Defect |
|---|---|
| S1: search finds every product whose name contains the term | DEF-001 |
| S8: sorting after a search keeps the same products | DEF-002 |
| S22: an invalid sort value gets a 4xx, not a 500 | DEF-004 |

When a defect is fixed, its test reports an **unexpected pass**, which shows up as a failure. That's the signal to retest and remove the mark.

To get an HTML report like the one CI produces:

```bash
npx playwright test --reporter=list,html
npx playwright show-report
```

Run one file on its own like this:

```bash
npx playwright test tests/api/s18-price-range.spec.ts
```

## How the tests are built

- **No hard-coded counts or ids.** The shared catalogue changes every day, so expected results are worked out from the live catalogue and category tree while the test runs.
- **Every expected result names its source,** in a comment at the top of each test: the brief, the product owner's answers, the API docs, or a stated assumption.
- **No fixed waits.** The UI test waits for the API response, then for the screen to match it.
- **Read-only.** No test creates data, so there's nothing to clean up.
- **The catalogue can change during a run.** If the API's reported total changes while the pages are being read, the pages are read again.

## Folders

| Folder | What it's for |
|---|---|
| `tests/api/` | API tests, one per scenario (S1, S11, S18, S22, S27, S28) |
| `tests/ui/` | UI tests (S8) |
| `tests/pages/` | The page object for the products page |
| `tests/support/` | Helpers: reading every page of a list, the category tree, price-order checks |
| `docs/` | The plan, defects, recommendation, analysis and AI log |
| `docs/evidence/` | Screenshots from the manual runs |
| `scripts/` | `check.ts`, run by `npm run check` |
| `.github/workflows/` | CI: runs the whole suite on every push and pull request to `main` and keeps the HTML report for 7 days |
