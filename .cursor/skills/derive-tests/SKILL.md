---
name: derive-tests
description: >-
  Derives risk-ranked UI and API scenarios from requirements and acceptance
  criteria for the Let's Shop Playwright suite. This is the ai-test-generation
  skill for this repo. Use when the user supplies a story, acceptance
  criteria, a bug, or asks to turn requirements into tests. Drafts scenarios
  and waits for approval before editing specs.
user-invocable: true
---

# Derive tests

Planner and generator stages are defined in `docs/agent-architecture.md`.

## Steps

1. Read `docs/qa-project-context.md`, then `docs/test-strategy.md` and the existing specs in `tests/ui` and `tests/api`.
2. Extract observable outcomes. If a criterion is not testable, say what is missing. Do not invent product behavior.
3. Draft scenarios with the `test-designer` subagent when more than one journey is in play. Otherwise draft them yourself.
4. Write the draft to one workflow-specific Markdown file under `docs/`, for example `docs/<workflow>-scenarios.md`.
5. Create the workflow if it does not exist: `npm run agent:orchestrator -- create --id <workflow> --requirement <requirement-id>`.
6. Register the draft: `npm run agent:orchestrator -- stage --id <workflow> --stage test-designer --draft-file <docs/file.md> --evidence "scenario table,strategy"`.
7. Stop and show the draft file to the user. Do not add or edit specs until the user approves the scenario IDs.
8. Record approval with `npm run agent:approve -- --id <approval-id> --requirement <requirement-id> --scenarios <scenario-ids> --by <person> --commit <source-commit> --policy <policy-version>`.
9. Register approval: `npm run agent:orchestrator -- stage --id <workflow> --stage human-approval --approval <approval-id> --evidence "approval ID"`.
10. After approval, implement only the approved rows:
   - UI: locator module in `src/pages/repository`, actions on the page class, assertions in `tests/ui`.
   - API: methods on `src/api/client.ts`, types in `src/api/types.ts`, assertions in `tests/api`.
   - Strings and accounts come from `src/data/shopper.ts` and `src/config/env.ts`.
11. Run `npm run typecheck` and the narrowest project (`npm run test:ui` or `npm run test:api`).
12. Run `npm run gates`, ask `quality-verifier` to verify the change, then ask `test-reviewer` to check the diff. Apply must-fix findings you agree with. Do not treat your own run as the review.

## Scenario table

| ID | Journey | Level | Risk | Path | Expected result | Automated now |
|----|---------|-------|------|------|-----------------|---------------|

Risk is `critical`, `high`, or `low`. Level is `ui`, `api`, or `manual`. Path is `happy`, `edge`, or `failure`.

## Rules

- One spec asserts one outcome. No `waitForTimeout`, no `test.only`, no `test.fixme`, no selectors in UI specs, no `expect` in page classes.
- Negative API cases use `attemptLogin` or `attemptCreateOrder`. Happy-path client methods throw when the status is wrong.
- `workers` in `playwright.config.ts` stays at 1.
