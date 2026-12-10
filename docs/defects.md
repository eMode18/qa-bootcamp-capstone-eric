# Defects: Toolshop release 2.4, search, filter and sort

All seen on the live site (https://practicesoftwaretesting.com), standing in for release 2.4. Each defect was seen in at least two separate checks on different days before it was logged.

| ID | Title | Severity | Status | Automated test |
|---|---|---|---|---|
| DEF-001 | Search for "hammer" doesn't return "Sledgehammer" | High | Open | S1 (marked `test.fail()`) |
| DEF-002 | Sorting after a search changes which products are shown | High | Open | S8 (marked `test.fail()`) |
| DEF-003 | An empty search keeps the old results instead of showing the full catalogue | Medium | Open | S15 (later) |
| DEF-004 | An invalid `sort` value returns 500 instead of a 4xx | Medium | Open | S22 (later) |

**Not a defect yet:** the price filter starts at 1–100, which hides products over $100 by default (S7). The product owner hasn't answered Q4, so this is an open question, not a defect.

---

## DEF-001: Search for "hammer" doesn't return "Sledgehammer"
- **Severity:** High. Shoppers can't find a product they searched for. It affects any product whose name contains the term inside a longer word.
- **Steps:**
  1. Open the home page.
  2. Type `hammer` in the search box and click Search. Or call `GET /products/search?q=hammer`.
- **Expected:** every product whose name contains "hammer", ignoring case, including "Sledgehammer". **Source:** the product owner's answers: "Does search match part of a name? Yes, anywhere in the name." "Is search case-sensitive? No."
- **Actual:** 6 products are returned, and "Sledgehammer" is not one of them. Searching `ham` or `sledgehammer` does return it, so the product exists and is searchable.
- **Evidence:**
  - the automated test S1 (it fails as expected)
  - API response from `GET /products/search?q=hammer`, total 6, with no Sledgehammer (Day 18 and Day 19)
- **Seen:** 9 Dec and 10 Dec 2026.

## DEF-002: Sorting after a search changes which products are shown
- **Severity:** High. After searching, the shopper sees products they didn't search for, and the result count changes.
- **Steps:**
  1. Open the home page.
  2. Search `hammer` (6 products are shown).
  3. Choose **Price (High - Low)** in the sort dropdown.
- **Expected:** the same 6 products, ordered by price from high to low. **Source:** the product owner's answers: "Can search, category and price filters be combined? Yes, all of them apply together." "Does sort apply to all results? All results."
- **Actual:** 7 products are shown, because Sledgehammer is added. "Searched for: hammer" stays on screen. The sort sends a request to `/products` (which matches differently) instead of keeping the search on `/products/search`.
- **Evidence:** the automated test S8 (it fails as expected), with requests captured during exploration on Day 18.
- **Seen:** 9 Dec and 10 Dec 2026.
- **Note:** DEF-001 and DEF-002 may share a root cause: the two search routes match "hammer" differently.

## DEF-003: An empty search keeps the old results instead of showing the full catalogue
- **Severity:** Medium. The shopper can recover by reloading, but the screen is misleading.
- **Steps:**
  1. Search `hammer`.
  2. Clear the search box.
  3. Click Search.
- **Expected:** the full catalogue is shown, and the "Searched for" label goes away. **Source:** the product owner's answers: "What does an empty search do? It shows the full catalogue."
- **Actual:** the 6 hammer products and "Searched for: hammer" stay on screen.
- **Evidence:** exploration notes (Day 18), rechecked on Day 19.
- **Seen:** 9 Dec and 10 Dec 2026.

## DEF-004: An invalid sort value returns 500 instead of a 4xx
- **Severity:** Medium. Shoppers can't send this from the UI's sort dropdown, but the API crashes on bad input.
- **Steps:** call `GET /products?sort=foo,asc`.
- **Expected:** a 4xx response with a message. **Source:** assumption A12 (API good practice). The product owner's answer, "special characters … must never break the page", supports it.
- **Actual:** `500 {"message":"Something went wrong"}`.
- **Seen:** 9 Dec and 10 Dec 2026.
