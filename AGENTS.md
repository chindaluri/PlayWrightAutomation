# AGENTS.md

## Repository purpose

This repository contains TypeScript Playwright UI and API tests for the public Let's Shop demo client:

- Client: https://rahulshettyacademy.com/client
- API: https://rahulshettyacademy.com/api/ecom

The product source is not in this repository. Tests exercise the public demo through Playwright.

## Source of truth

Read these files before planning or changing tests:

1. [docs/qa-project-context.md](docs/qa-project-context.md)
2. [docs/test-strategy.md](docs/test-strategy.md)
3. [docs/agent-architecture.md](docs/agent-architecture.md)

When project context and strategy disagree, the strategy wins.

## Git and pull request conventions

- Use short, descriptive branch names with a category and kebab-case description, for example `feat/order-history-api`, `fix/login-selector`, `test/registration-errors`, or `docs/git-pr-guidelines`.
- Keep branch names lowercase; do not include personal names, ticket numbers alone, or sensitive account data.
- Use Conventional Commit-style subjects: `type: short imperative summary`. Common types are `feat`, `fix`, `test`, `docs`, `refactor`, `chore`, and `ci`.
- Keep commits focused and atomic. Explain the why in the body when the change is not self-evident; do not include credentials, tokens, or generated reports.
- PR titles should use the same conventional style as commits and describe the completed change, for example `test: cover order history read-back`.
- PR descriptions must include:
  - A concise summary of the change and its motivation.
  - The scenarios or requirements covered, with issue or ticket links when applicable.
  - Validation performed, including the exact commands run and their results.
  - Any environment, shared-cart, flaky-host, or credentials-related risks.
  - Screenshots or videos only when they add evidence; never include passwords, tokens, or shopper account data.
- Link the PR to a related issue or ticket when one exists, and mention follow-up work separately rather than hiding it in the main change.
- Keep PRs small enough to review. Do not mix unrelated refactors, test changes, and cleanup unless they are required for the change.
- Before requesting review, confirm the diff has no secrets, generated reports, or unrelated files and that `git diff --check` passes.

## Architecture

- `tests/ui/` — UI specs and assertions
- `tests/api/` — API specs and assertions
- `src/pages/` — page-object actions
- `src/pages/repository/` — locators
- `src/api/` — API client and types
- `src/fixtures/` — custom Playwright fixtures
- `src/config/` — environment and credential resolution
- `src/data/` — visible strings and committed account metadata
- `scripts/` — gates, metrics, triage, and agent-platform tooling
- `.cursor/skills/` — QA procedures
- `.cursor/agents/` — read-only or bounded agent roles
- `.cursor/agent-review/` — agent contracts, schemas, benchmark, and platform state

## Test rules

UI specs must not contain selectors or direct Playwright locator calls. Put locators in `src/pages/repository` and actions on page objects.

Page objects must not call `expect`.

Do not add:

- `waitForTimeout`
- `test.only`
- `test.fixme`
- `test.skip`
- Hardcoded passwords or tokens
- Direct HTTP calls in UI/API specs
- Assertions that cannot fail
- Assertions that are weakened to make a test green
- More workers for the shared shopper cart

The suite currently uses one worker because the cart belongs to a shared server-side shopper account.

## API rules

- Happy-path API methods must throw on an unexpected status.
- Negative tests must use `attemptLogin`, `attemptCreateOrder`, or other non-throwing attempt methods.
- API assertions belong in specs.
- URLs and request construction belong in `src/api/client.ts`.

## Test-data rules

- Credentials come from environment variables, `.env`, or gitignored `src/data/account.json`.
- Never print or commit passwords or tokens.
- Never commit `.env` or `src/data/account.json`.
- Visible strings belong in `src/data/shopper.ts`.
- The registration test uses a synthetic unique email.
- Order assertions should use the order ID created by the test, not history length.

## Agentic workflow

1. Read project context and strategy.
2. Produce a scenario table.
3. Wait for a human to approve scenario IDs.
4. Implement only approved scenarios.
5. Run the narrowest relevant test project.
6. Run gates and typecheck.
7. Run the agent-platform checks when agent/skill changes are made.
8. Review the diff in a fresh pass.
9. Classify failures before healing.
10. Heal only a confirmed test defect, with a maximum of three attempts.

Do not invent product behavior. Search and saving a new password remain out of scope unless a person records an approved expected result.

## Required validation

For ordinary test changes:

```bash
npm run gates
npm run typecheck
npm run test:ui
npm run test:api
npm test
npm run quality
```

Run the narrowest project during development, then run the full relevant suite before completion.

For agent/skill/control-plane changes:

```bash
npm run contracts:validate
npm run agent:schemas
npm run review:agents -- --strict
npm run agent:validate
npm run agent:evaluate
npm run agent:security
npm run agent:verify-audit
npm run gates
npm run typecheck
npm test
npm run quality
git diff --check
```

## Current repository status

- UI tests: 13
- API tests: 9
- Total tests: 22
- Browser: Desktop Chrome
- Workers: 1
- CI: GitHub Actions on `main` and `master`
- Flake target: 0%
- Agent roles: 15 skills and 5 agents
- Orchestrator roles: 16 skills and 6 agents
- Agent control plane: shadow-mode repository prototype

The agent control plane is not a sandboxed autonomous runtime. Permission declarations, rollout settings, and local hash-chain checks do not replace runtime enforcement or externally immutable audit storage.

## Completion criteria

A change is complete only when:

- The requested behavior is implemented
- Relevant tests pass
- Gates and typecheck pass
- Agent checks pass when applicable
- Documentation is updated
- No credentials are exposed
- No unrelated files are changed
- The diff passes `git diff --check`
