---
name: release-readiness
description: >-
  Decides whether a Let's Shop suite change is ready to merge. Use when the
  user asks for a go or no-go, a release check, or whether the pull request
  can merge.
---

# Release check

Read `docs/qa-project-context.md` and `docs/test-strategy.md`. Run the checks. A missing command is BLOCKED, not a pass.

| Check | Command | Ready when |
|-------|---------|------------|
| Static | `npm run gates` | Prints PASS |
| Types | `npm run typecheck` | Exit 0 |
| Suite | `npm test` | UI and API pass |
| Flakes | `npm run quality` | Flake rate 0% |

Also confirm:

- Every critical row in the strategy still names a spec
- No product-defect label is sitting unconfirmed
- The diff does not print a password, raise `workers`, or delete an assertion to force green

Return READY or NOT READY, with the command and the first failing line for each failed or blocked check.
