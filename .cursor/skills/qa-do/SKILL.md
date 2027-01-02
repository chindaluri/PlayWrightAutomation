---
name: qa-do
description: >-
  Routes a plain-language Let's Shop QA request to one or two project skills,
  then carries out that workflow. Use when the user asks which skill to use,
  where to start, or describes a vague QA situation that does not name a
  single skill. Use derive-tests, explore-journey, triage-failures, or
  review-agent-output directly when the request already matches them.
user-invocable: true
---

# Route QA work

Read `docs/qa-project-context.md` first. Name at most two skills, in order, then follow those skills. One skill is enough when it covers the request.

| Situation | Skill |
|-----------|--------|
| Turn a story or acceptance criteria into tests | `derive-tests` |
| Walk the live shop or reproduce one UI defect | `explore-journey` |
| A red run, a flake, or CI logs | `triage-failures`, then `test-reliability` if the class is still unclear |
| Review scenarios, specs, or a bug draft | `review-agent-output` |
| Add or change a UI spec or page object | `playwright-automation` |
| Add or change an API test or the API client | `api-testing` |
| Accounts, cart isolation, or registration data | `test-data-management` |
| The GitHub Actions workflow | `ci-cd-integration` |
| Pass rate or flake rate | `qa-metrics` |
| Whether this change is ready to merge | `release-readiness` |
| What to test next, or whether a journey is in scope | `risk-based-testing` |
| Refresh the project context file | `qa-project-context` |
| The whole plan, generate, verify, review, heal loop | `ai-native-testing` |

Do not route to Cypress, mobile, k6, Pact, visual-baseline, payment-provider, or accessibility-scanner skills. This repo does not use them.

If the request matches three skills equally, ask one question: whether the user is fixing a failure or adding coverage. Then pick one or two skills.

A failure stays a failure. Do not delete an assertion, add a sleep, or call `test.fixme()` to make a run green.
