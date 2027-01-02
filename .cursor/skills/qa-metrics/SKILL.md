---
name: qa-metrics
description: >-
  Reports Let's Shop pass rate and flake rate from the Playwright JSON report.
  Use when the user asks for quality metrics, flake rate, pass rate, or
  whether the suite met its quality goal.
user-invocable: true
---

# Quality metrics

Read `docs/qa-project-context.md`. The numbers come from `test-results/results.json`.

1. Run `npm run quality`.
2. Report passed, failed, flaky, skipped, pass rate, and flake rate from that command.
3. The goal is a flake rate of 0%. A test that failed and then passed on the CI retry counts as flaky.
4. Exit code 1 from `npm run quality` means the goal was missed. Do not treat a green `npm test` after a retry as success.
5. A missing report is not a pass. In CI the command exits 1. Locally it reports that `test-results/results.json` is missing and exits 0, so treat that local exit 0 as "not run", not "quality passed".

Defect escape is not in the JSON file. Record one only when a person confirms a shopper-facing or API failure that a critical row in `docs/test-strategy.md` should have caught.

`npm run triage` classifies failures. It does not replace the flake-rate number.

## Output contract

- Input: `test-results/results.json`, or `PW_JSON_REPORT` pointing to a Playwright JSON report
- Evidence: report path and the metrics printed by `npm run quality`
- Output: passed, failed, flaky, skipped, pass rate, flake rate, and quality verdict
- Stop: report a blocked result when the report is missing or cannot be read
