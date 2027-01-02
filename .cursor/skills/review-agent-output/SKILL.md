---
name: review-agent-output
description: >-
  Reviews agent-written scenarios, Playwright specs, bug drafts, and failure
  classifications for correctness, coverage gaps, false positives, and
  invented behavior. This is the ai-qa-review skill for this repo. Use after
  an agent drafts tests or findings, before those drafts are treated as
  approved, and when the user asks who owns quality.
user-invocable: true
---

# Review agent output

The person running the review is accountable. Agents speed up the draft. Read `docs/qa-project-context.md` before judging a draft.

## Check every draft

- The shop really behaves this way. Let's Shop has login, catalog, cart, checkout, and orders. It has no SAP interface, historian, or on-screen assistant. Reject scenarios for features that are not in the product.
- UI specs contain no selectors, sleeps, `test.only`, or `test.fixme`. Locators stay in `src/pages/repository`. Page classes do not call `expect`.
- API assertions match `src/api/client.ts`. Happy paths throw on a bad status. Negative tests use the `attempt*` methods.
- No password, token, or `.env` value appears in the diff, the finding, or the summary.
- A bug draft separates observed facts from guesses and is still marked draft until a person reproduces it.
- A failure class of product defect cites the assertion and the actual result. A single timeout is not a product defect.
- Coverage: each critical journey in `docs/test-strategy.md` is either already automated or explicitly left manual.

## Non-deterministic product features

Let's Shop responses used here are deterministic. Do not add an LLM judge to these specs.

If a future feature returns free text that varies by run, score it with a rubric the user has approved: criteria, a 1–5 scale, a pass threshold, and a human spot check. A model may score a sample. It may not be the only pass/fail gate, and the prompt plus the sample must use synthetic data.

## Output

- **Must fix** — wrong behavior, secret, or a test that cannot fail.
- **Gap** — critical journey with no automated or manual owner.
- **Accept** — what is safe to keep.

End with `Verdict: PASS` or `Verdict: NEEDS_WORK`. Hand the diff to `test-reviewer` when you have not already done that in this pass. Do not rewrite the suite inside this review. Send accepted test changes back to `derive-tests`.
