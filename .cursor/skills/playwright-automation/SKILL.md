---
name: playwright-automation
description: >-
  Writes Let's Shop Playwright UI tests with the page-object repository,
  the shared fixture, and one worker. Use when the user asks for a Playwright
  test, a page object, a locator, or a change under tests/ui or src/pages.
---

# Playwright UI

Read `docs/qa-project-context.md`. New journeys still go through `derive-tests` and wait for approval.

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
