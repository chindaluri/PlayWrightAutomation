---
name: ci-cd-integration
description: >-
  Matches Let's Shop GitHub Actions to the local suite. Use when the user
  asks about CI, the Playwright workflow, artifacts, retries, or why a green
  retry should still fail the job.
---

# CI

The workflow is `.github/workflows/playwright.yml`. It runs on push and pull request to `main` and `master`.

Order:

1. `npm ci` and install Chromium
2. `npm run gates`
3. `npm run typecheck`
4. `npm test` with `ECOM_PASS_ARTIFACTS=off`
5. `npm run quality`, even when the test step failed

`ECOM_USER_EMAIL` and `ECOM_USER_PASSWORD` come from repository secrets. The HTML report is uploaded for 30 days.

Do not add shards, raise `workers` above 1, or turn pass artifacts on in CI. A retry that passes is still a flake. `npm run quality` exits non-zero when the flake count is above 0, and that fails the job.
