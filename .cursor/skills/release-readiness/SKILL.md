---
name: release-readiness
description: >-
  Decides whether a Let's Shop suite change is ready to merge. Use when the
  user asks for a go or no-go, a release check, or whether the pull request
  can merge.
user-invocable: true
---

# Release check

Read `docs/qa-project-context.md` and `docs/test-strategy.md`. Run the checks. A missing command is BLOCKED, not a pass.

| Check | Command | Ready when |
|-------|---------|------------|
| Static | `npm run gates` | Prints PASS |
| Types | `npm run typecheck` | Exit 0 |
| Agent contracts | `npm run contracts:validate` | Exit 0 |
| Agent schemas | `npm run agent:schemas` | Exit 0 |
| Agent review | `npm run review:agents -- --strict` | Verdict PASS |
| Agent platform | `npm run agent:validate` | Exit 0 |
| Agent benchmark | `npm run agent:evaluate` | Exit 0 |
| Agent security | `npm run agent:security` | Exit 0 |
| Audit chain | `npm run agent:verify-audit` | Exit 0 |
| Suite | `npm test` | UI and API pass |
| Flakes | `npm run quality` | Flake rate 0% |
| Diff hygiene | `git diff --check` | Exit 0 |

Also confirm:

- Every critical row in the strategy still names a spec
- No product-defect label is sitting unconfirmed
- The diff does not print a password, raise `workers`, or delete an assertion to force green
- The diff contains no generated reports, secrets, or unrelated files

Return READY or NOT READY, with the command and the first failing line for each failed or blocked check.
