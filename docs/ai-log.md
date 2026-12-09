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
