---
name: derive-tests
description: >-
  Derives risk-ranked UI and API scenarios from requirements and acceptance
  criteria for the Let's Shop Playwright suite. This is the ai-test-generation
  skill for this repo. Use when the user supplies a story, acceptance
  criteria, a bug, or asks to turn requirements into tests. Drafts scenarios
  and waits for approval before editing specs.
---

# Derive tests

Planner and generator stages are defined in `docs/agent-architecture.md`.

## Steps

1. Read `docs/qa-project-context.md`, then `docs/test-strategy.md` and the existing specs in `tests/ui` and `tests/api`.
2. Extract observable outcomes. If a criterion is not testable, say what is missing. Do not invent product behavior.
3. Draft scenarios with the `test-designer` subagent when more than one journey is in play. Otherwise draft them yourself.
4. Stop and show the draft. Do not add or edit specs until the user approves the list.
5. After approval, implement only the approved rows:
   - UI: locator module in `src/pages/repository`, actions on the page class, assertions in `tests/ui`.
   - API: methods on `src/api/client.ts`, types in `src/api/types.ts`, assertions in `tests/api`.
   - Strings and accounts come from `src/data/shopper.ts` and `src/config/env.ts`.
6. Run `npm run typecheck` and the narrowest project (`npm run test:ui` or `npm run test:api`).
7. Ask `quality-verifier` to run the gates, then `test-reviewer` to check the diff. Apply must-fix findings you agree with. Do not treat your own run as the review.

## Scenario table

| ID | Journey | Level | Risk | Path | Expected result | Automated now |
|----|---------|-------|------|------|-----------------|---------------|

Risk is `critical`, `high`, or `low`. Level is `ui`, `api`, or `manual`. Path is `happy`, `edge`, or `failure`.

## Rules

- One spec asserts one outcome. No `waitForTimeout`, no `test.only`, no `test.fixme`, no selectors in UI specs, no `expect` in page classes.
- Negative API cases use `attemptLogin` or `attemptCreateOrder`. Happy-path client methods throw when the status is wrong.
- `workers` in `playwright.config.ts` stays at 1.
