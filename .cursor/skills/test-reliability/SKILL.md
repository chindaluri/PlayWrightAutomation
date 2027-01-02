---
name: test-reliability
description: >-
  Separates Let's Shop flakes from environment failures, test defects, and
  product defects, then repairs only a test defect. Use when a test is flaky,
  passes only on retry, or fails because the shared cart was emptied.
user-invocable: true
---

# Reliability

Read `docs/qa-project-context.md`. Use `triage-failures` as the primary classification procedure; use this skill to decide whether repair is allowed.

This skill does not repeat report collection or failure classification. It consumes the classification produced by `triage-failures`.

| Class | Meaning | Action |
|-------|---------|--------|
| flake | Failed, then passed on retry, or the cart was empty only because the run used more than one worker | Report it. Do not hide it by raising retries. |
| environment | DNS, connection reset, or the demo host did not answer | Stop. Do not edit the spec. |
| test defect | Locator, copy, or contract drift from the current shop | `suite-healer`, one cause, then re-run that test. Stop after three attempts. |
| product defect | The shop returned the wrong visible or API result | Stop for a person. Do not delete the assertion. |

The suite is configured with one worker. An empty cart in a one-worker run is a test defect or a product defect, based on the assertion and the response.

Do not add `test.fixme`, `test.skip`, `waitForTimeout`, or a quarantine list. Do not lower an assertion so the run turns green.
