---
name: playwright-automation
description: >-
  Writes Let's Shop Playwright UI tests with the page-object repository,
  the shared fixture, and one worker. Use when the user asks for a Playwright
  test, a page object, a locator, or a change under tests/ui or src/pages.
user-invocable: true
---

# Playwright UI

Read `docs/qa-project-context.md` and `docs/test-strategy.md`. New journeys still go through `derive-tests` and wait for approval.

## Procedure

1. Inspect the existing UI spec, page object, and locator repository relevant to the change.
2. Implement only the approved scenario or the direct maintenance change already requested.
3. Keep locators in `src/pages/repository`, actions in page objects, and assertions in `tests/ui`.
4. Run `npm run typecheck` and the narrowest relevant test with `npm run test:ui`.
5. Run `npm run gates`.
6. Review the diff for secrets, forbidden patterns, and unrelated changes.

## Shape

- Specs live in `tests/ui` and import `test` and `expect` from `src/fixtures/test.ts`.
- Locators live in `src/pages/repository`. Page classes perform actions and return values. Specs assert.
- A signed-in test asks for the `dashboard` fixture. A signed-out test uses `loginPage` or a fresh `page`.
- Strings and the product names come from `src/data/shopper.ts`.

## Constraints

- `workers` stays at 1. The cart is stored for this shopper on the server.
- No `waitForTimeout`, `test.only`, `test.fixme`, or `test.skip`.
- No selector calls inside `tests/ui`. No `expect` inside a page class.
- Wait for a locator or a response from `waitForApi`.
- The browser project is Desktop Chrome. Do not add Firefox, Safari, or a mobile project unless the strategy changes.

`npm run gates` checks these rules. `npm run test:ui` runs this project.

## Output contract

- Input: approved UI scenario or explicit maintenance request
- Evidence: changed spec/page/locator files, test command, gate result
- Output: implemented UI change and validation summary
- Stop: do not invent behavior, weaken assertions, or bypass approval for a new journey
