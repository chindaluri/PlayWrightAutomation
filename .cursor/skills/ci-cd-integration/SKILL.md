---
name: ci-cd-integration
description: >-
  Matches Let's Shop GitHub Actions to the local suite. Use when the user
  asks about CI, the Playwright workflow, artifacts, retries, or why a green
  retry should still fail the job.
user-invocable: true
---

# CI

The workflow is `.github/workflows/playwright.yml`. It runs on push and pull request to `main` and `master`.

Order:

1. `npm ci` and install Chromium
2. `npm run gates`
3. `npm run typecheck`
4. `npm run contracts:validate`
5. `npm run agent:schemas`
6. `npm run review:agents -- --strict`
7. `npm run agent:validate`
8. `npm run agent:evaluate`
9. `npm run agent:security`
10. `npm run agent:verify-audit`
11. `npm test` with `ECOM_PASS_ARTIFACTS=off`
12. `npm run quality`, even when the test step failed
13. Upload `playwright-report/` and `test-results/` artifacts

`ECOM_USER_EMAIL` and `ECOM_USER_PASSWORD` come from repository secrets. The HTML report is uploaded for 30 days.

Do not add shards, raise `workers` above 1, or turn pass artifacts on in CI. A retry that passes is still a flake. `npm run quality` exits non-zero when the flake count is above 0, and that fails the job.

For CI triage, download both artifacts. `test-results/results.json` supplies machine-readable failure and flake data; `playwright-report/` supplies the HTML report and retained UI evidence.
