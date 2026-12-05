---
name: triage-failures
description: >-
  Classifies Let's Shop Playwright failures into flakes, environment problems,
  and defect candidates, using the JSON report, traces, and logs. This is the
  ai-bug-triage skill for this repo. Use when tests fail, CI is red, a run
  looks flaky, or the user asks for a root cause.
---

# Triage failures

Classify and heal stages are defined in `docs/agent-architecture.md`. Read `docs/qa-project-context.md` before classifying a failure.

## Steps

1. If `test-results/results.json` is missing, run `npm test` when the user wants a fresh local run. In CI, use the uploaded `playwright-report` and `test-results` artifacts instead of re-running blindly.
2. Run `npm run triage` and `npm run quality`.
3. For each unexpected or flaky test, open the HTML report error, the trace under `test-results/`, and the spec. Quote the first error line. Do not paste tokens, passwords, or request bodies.
4. Hand a long log to the `failure-analyst` subagent. Keep the final classification yourself.
5. Use only these classes:
   - **flake** — failed, then passed on retry, or failed only because the run used more than one worker against the shared cart.
   - **environment** — DNS, connection reset, or the demo host did not answer.
   - **test defect** — the spec or locator drifted from the current UI or API contract.
   - **product defect** — the app returned the wrong user-visible or API result and a person can reproduce it.
6. For a test defect, ask `suite-healer` to repair it, then `quality-verifier` to re-run the gates. Stop after three heal cycles. Do not heal a product defect, a flake, or an environment failure.
7. Do not delete an assertion, add a sleep, add `test.fixme`, or raise a retry count to turn a failure green. A product-defect classification still needs the user to confirm it before anyone files a bug. Use `explore-journey` when the UI failure is unclear.

## Output

| Test | Class | Evidence | Next step |
|------|-------|----------|-----------|

End with the flake rate from `npm run quality`. A flake rate above 0% on the TypeScript suite is a problem even when CI is green after retry.
