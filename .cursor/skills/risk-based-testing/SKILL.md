---
name: risk-based-testing
description: >-
  Chooses the next Let's Shop test from the strategy risk table. Use when
  the user asks what to test next, whether a journey is in scope, or how to
  prioritize a new story.
user-invocable: true
---

# Risk-based testing

Read `docs/qa-project-context.md` and the product-risk table in `docs/test-strategy.md`.

- A critical purchase or auth failure is tested at the API and, when the shopper must see the result, in the browser.
- A contract or auth failure prefers an API test. A message or a redirect prefers a UI test.
- Do not add a spec for search or for saving a new password. Those stay out until a person approves an expected result.
- Do not add Firefox, Safari, mobile, load, or an accessibility audit. The suite is Desktop Chrome.
- A new row is a draft until the user names it. Then `derive-tests` implements only that row.

Return the risk id, the current spec, and the gap. If the journey is already covered, say so and do not add a second test for the same outcome.
