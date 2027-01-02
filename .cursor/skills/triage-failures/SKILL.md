---
name: triage-failures
description: >-
  Classifies Let's Shop Playwright failures into flakes, environment problems,
  and defect candidates, using the JSON report, traces, and logs. This is the
  ai-bug-triage skill for this repo. Use when tests fail, CI is red, a run
  looks flaky, or the user asks for a root cause.
user-invocable: true
---

# Triage failures

Classify and heal stages are defined in `docs/agent-architecture.md`. Read `docs/qa-project-context.md` before classifying a failure.

## Steps

1. If `test-results/results.json` is missing, run `npm test` when the user wants a fresh local run. In CI, download the `playwright-test-results` artifact for `test-results/results.json` and the `playwright-report` artifact for the HTML report; restore them into the corresponding repository paths instead of re-running blindly. If only the HTML report is available, report that machine-readable triage is unavailable and inspect the report directly.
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

## Output contract

- Input: failed run, Playwright JSON report, or CI artifact reference
- Evidence: report path, test title, project, retry count, first error line
- Output: classification table and the final flake rate
- Stop: do not edit tests for environment failures, flakes, or product-defect candidates
