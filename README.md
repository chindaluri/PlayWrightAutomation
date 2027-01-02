# Let's Shop Playwright suite

TypeScript end-to-end and API tests for the public Let's Shop client. The product source is not in this repo. The suite covers sign-in, the catalog, checkout, registration, and the login and order API contracts.

| | |
|---|---|
| Client | https://rahulshettyacademy.com/client |
| API | https://rahulshettyacademy.com/api/ecom |
| UI tests | 13, in `tests/ui` |
| API tests | 10, in `tests/api` |
| Browser | Desktop Chrome |
| Workers | 1. The shopper cart is stored on the server |

Coverage decisions are in [docs/test-strategy.md](docs/test-strategy.md).

Slide decks in `docs`:

- [docs/lets-shop-framework.md](docs/lets-shop-framework.md) — the suite, a run, page objects, a purchase, the API, agents, and gates
- [docs/lets-shop-test-development.md](docs/lets-shop-test-development.md) — how to add a UI or API test
- [docs/presentation.md](docs/presentation.md) — the component stack, skills, and agent loop

## Setup

```bash
npm ci
npx playwright install chromium
cp .env.example .env
```

Set `ECOM_USER_PASSWORD` in `.env`. The email and product name fall back to `src/data/account.example.json` when those variables are empty. Do not commit `.env` or `src/data/account.json`.

## Commands

| Command | What it does |
|---|---|
| `npm run gates` | Static rules, plus documented UI/API test-count consistency checks |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run contracts:validate` | Validates the 20-role AI skill/agent contract registry |
| `npm run agent:schemas` | Validates agent platform JSON artifacts against JSON schemas |
| `npm run review:agents -- --strict` | Reviews skill/agent inventory and contract coverage |
| `npm run agent:validate` | Validates approval, run, workflow, policy, permission, and rollout state |
| `npm run agent:evaluate` | Compares benchmark result artifacts against the benchmark and promotion thresholds |
| `npm run agent:observe` | Reports approval, run, workflow, and readiness counts |
| `npm run agent:security` | Checks agent-platform state for configured forbidden credential patterns |
| `npm run agent:verify-audit` | Verifies the local hash-chain audit log |
| `npm run test:ui` | Browser project |
| `npm run test:api` | API project |
| `npm test` | Both projects |
| `npm run quality` | Pass rate and flake rate from `test-results/results.json`. Exits non-zero when the flake count is above 0 |
| `npm run triage` | Classifies failures in that report |
| `npm run show-report` | Opens the HTML report |

Failures always keep a trace. UI failures also keep a screenshot and a video. `ECOM_PASS_ARTIFACTS=on` (the local default) keeps those for passing tests too. CI sets it to `off`.

## Where a change goes

Specs assert. Page classes act. Locators live in `src/pages/repository`. Requests are built only in `src/api/client.ts`. Visible copy lives in `src/data/shopper.ts`. Specs import `test` and `expect` from `src/fixtures/test.ts`.

A signed-in UI test uses the `dashboard` fixture. A negative API test uses `attemptLogin` or `attemptCreateOrder`. Happy-path client methods throw when the status is wrong.

## Add a test

1. Draft a scenario table. Do not edit specs yet.
2. Wait until the approved row ids are named.
3. Walk the shop only when the expected text or status is unknown.
4. Implement those rows: locator, page action, then the spec. API changes go through the client.
5. Run `npm run gates`, `npm run typecheck`, and the narrowest project.
6. Read the diff against the strategy. A missing report is not a pass.

The full walk-through is [docs/presentation.md](docs/presentation.md). The agent loop is [docs/agent-architecture.md](docs/agent-architecture.md). Project facts the skills read first are in [docs/qa-project-context.md](docs/qa-project-context.md).

## CI

`.github/workflows/playwright.yml` runs on push and pull request to `main` and `master`: gates, typecheck, agent contract/schema/review/platform checks, `npm test`, then `npm run quality`. The job needs the `ECOM_USER_PASSWORD` secret. A retry that passes still counts as a flake and fails the quality step. The HTML report is kept for 30 days.

## Agentic QA control plane

The repository includes a repository-local agent review/control-plane prototype under [.cursor/agent-review](/Users/mounika/Downloads/PlayWrightAutomation/.cursor/agent-review). It contains:

- Typed contracts for 16 skills and 6 agents
- JSON schemas for agent artifacts
- Approval, run, workflow, policy, permission, benchmark, security, and rollout state
- Benchmark cases and recorded result artifacts
- Failure-routing and bounded-healing commands
- Local hash-chained audit events

This is a governed shadow-mode prototype. It is not a sandboxed autonomous agent runtime. Permission declarations, rollout settings, and hash-chain checks are not substitutes for runtime enforcement or externally immutable audit storage.

Use the commands above to validate contracts and platform state. Agent benchmark results must come from an executed, versioned agent runtime before they can be treated as production promotion evidence.

## Out of the suite

Saving a new password, search, the prefilled card number, and any browser other than Desktop Chrome. Register, the empty new-password form, the unknown coupon, the CSV control, the electronics filter, and delete of that coupon order are already covered. Do not add a second test for the same outcome.
