# Framework, stack, skills, and agents

Eight slides. The pattern is a TypeScript Playwright suite. Let's Shop is the product this repo runs it against. The client is https://rahulshettyacademy.com/client. The API is https://rahulshettyacademy.com/api/ecom.

## Agent design and skills showcase

The repository's agent design is summarized in these three slides:

### 1. Agent design

![Bounded roles and human accountability](./agent-showcase-slides/01-agent-design.png)

### 2. Agent skills

![Sixteen reusable QA procedures](./agent-showcase-slides/02-agent-skills.png)

### 3. Orchestrator

![Sequential workflow and explicit stop conditions](./agent-showcase-slides/03-orchestrator.png)

## 1. The framework

The suite is a small set of layers that stay the same when the product changes. Specs name an outcome. Everything else is a component with one job.

| Layer | Job | In this repo |
|---|---|---|
| Runner | Projects, workers, retries, artifacts | `playwright.config.ts` |
| Specs | Assertions only | `tests/ui`, `tests/api` |
| Fixture | Login once per worker and hand out pages | `src/fixtures/test.ts` |
| Page objects | Actions. No assertions | `src/pages` |
| Locator repository | The only selectors | `src/pages/repository` |
| API client | The only HTTP calls | `src/api/client.ts` |
| Data and secrets | Copy in code. Password in the environment | `src/data/shopper.ts`, `src/config/env.ts` |
| Gates | The same rules locally and in CI | `scripts/suite-gates.mjs` |

A new product reuses the layers. It replaces the page objects, the client methods, the copy, and the strategy. It does not grow a second style of spec.

## 2. Component stack

Read the stack from the spec downward. A layer may call the one under it. It does not reach past that layer.

```text
CI  .github/workflows/playwright.yml
        |
Gates  scripts/suite-gates.mjs  +  hooks
        |
Specs  tests/ui/*.spec.ts          tests/api/*.spec.ts
        |                            |
Fixture  src/fixtures/test.ts        |
        |                            |
Pages  src/pages/*.page.ts           |
        |                            |
Repository  src/pages/repository     API client  src/api/client.ts
        |                            |
Data and environment  src/data/shopper.ts  +  src/config/env.ts
        |
Product  client UI and /api/ecom
```

UI specs import `test` and `expect` from the fixture, not from `@playwright/test`. API specs call the client. Neither spec builds a locator or a URL.

This shop's cart belongs to one account on the server, so the runner uses one worker. A product with isolated accounts can raise that number. The rest of the stack stays.

## 3. What each component owns

| Component | Owns | Does not own |
|---|---|---|
| Spec | One outcome, and the `expect` | Selectors, URLs, passwords |
| Page class | Clicks, fills, and returned text or ids | Assertions |
| Repository | Accessible names and the app's own spelling | Test logic |
| Fixture | Worker login, `dashboard`, `loginPage`, `apiClient` | Journey assertions |
| API client | Status checks. Happy paths throw. Negative calls return the response | The assertion text |
| `shopper.ts` | Strings that were seen on the product | Secrets |
| `env.ts` | `ECOM_USER_EMAIL`, `ECOM_USER_PASSWORD`, base URL, pass-artifact flag | A committed password |
| Gates | Static rules before the browser starts | A product verdict |
| Strategy | Which journeys are in scope | The locator |
| Agent control plane | Contracts, schemas, approvals, runs, workflows, benchmark state, and audit evidence | A sandboxed agent runtime |

Happy-path client methods use `requireStatus`. Negative tests call `attemptLogin` or `attemptCreateOrder` and assert in the spec.

## 4. Skills

Skills are the procedures. They live in `.cursor/skills`. A vague request starts at `qa-do`, which names at most two skills. Every skill reads `docs/qa-project-context.md` first. When that file and `docs/test-strategy.md` disagree, the strategy wins.

| Group | Skills | What they carry out |
|---|---|---|
| Route | `qa-do`, `qa-project-context`, `ai-native-testing` | Pick the next skill, keep the context file current, or run the whole loop |
| Build | `playwright-automation`, `api-testing`, `derive-tests` | Write a UI test, an API test, or approved scenarios |
| Judge | `risk-based-testing`, `review-agent-output`, `release-readiness` | Choose the next risk, review a draft, or give a go or no-go |
| Operate | `test-data-management`, `ci-cd-integration`, `qa-metrics` | Accounts and cart isolation, the workflow, flake rate |
| Repair | `explore-journey`, `triage-failures`, `test-reliability` | Walk the product, classify a red run, repair only a test defect |

`derive-tests` is the test-generation skill. `triage-failures` is the bug-triage skill. `review-agent-output` is the review skill. `explore-journey` is the exploratory and bug-reproduction skill.

## 5. Agents

Agents are a separate pass. They do not grade work they just wrote. Files are in `.cursor/agents`.

The repository-local prototype in `.cursor/agent-review` adds typed contracts for 16 skills and 6 agents, JSON schema validation, approval/run/workflow state, benchmark artifacts, failure-routing commands, and a local hash-chained audit. It remains in shadow mode and does not yet enforce permissions or provide externally immutable audit storage.

| Agent | Role | May edit | Returns |
|---|---|---|---|
| `test-designer` | Planner | No | Scenario table |
| `quality-verifier` | Runs the gates | No | PASS, FAIL, or BLOCKED |
| `test-reviewer` | Fresh read of the diff | No | PASS or NEEDS_WORK |
| `failure-analyst` | Classifier | No | Failure table |
| `suite-healer` | One observed test defect | Yes, that cause only | A passing test, or a stop report |

The explorer and the generator stay as skills: `explore-journey` and `derive-tests`. The parent skill is `ai-native-testing`. It keeps the decision to add a test or to call something a defect.

`suite-healer` does not call `test.fixme()`, add a sleep, delete an `expect`, or raise `workers`. Playwright's generated healer can force a green run that way. This one does not.

## 6. The loop

```text
Plan  test-designer
        |  person names the approved rows
Explore  explore-journey     only when the expected result is unknown
        |
Generate  derive-tests       approved rows only
        |
Verify  quality-verifier     a missing report is BLOCKED
        |
Review  test-reviewer        fresh pass, no edits
        |
Heal  failure-analyst, then suite-healer
        only a test defect, three attempts, then stop
```

A product defect stops the loop. A person confirms it before anyone calls it a bug. An environment failure stops the loop with no spec edit. A flake is reported. It is not hidden by another retry.

## 7. Gates under the loop

The verifier runs these. The healer does not skip them.

| Gate | Command | Pass |
|---|---|---|
| G1 static | `npm run gates` | Prints PASS |
| G2 types | `npm run typecheck` | Exit 0 |
| G3 tests | `npm run test:ui`, `npm run test:api`, or `npm test` | The requested project passed |
| G4 triage | `npm run triage` and `npm run quality` | Used when G3 is red. A flake rate above 0% is not a pass |

G1 matches `.cursor/hooks/suite-guard.mjs`: no `waitForTimeout`, no `test.only`, no `test.fixme`, no `test.skip`, no hardcoded password in a spec, no selectors in `tests/ui`, no `expect` in a page class. It also validates documented test counts. A second hook blocks shell commands that print or stage `.env` or `src/data/account.json`.

CI runs the same order on push and pull request to `main` and `master`, with `ECOM_PASS_ARTIFACTS=off`. Agent contract, schema, review, platform, benchmark, security, and audit checks run before the Playwright suite. `npm run quality` still runs when the test step failed. A green retry is a flake and fails the job.

## 8. How to use the stack

1. Read `docs/qa-project-context.md` and `docs/test-strategy.md`.
2. Ask for a scenario table. Stop before any spec changes.
3. Approve rows by id. Unnamed rows stay out.
4. Put the locator in the repository, the action on the page, the assertion in the spec. Put HTTP in the client.
5. Run G1, G2, and the narrowest project. Then the verifier and the reviewer.
6. On red, classify first. Heal only a test defect.

Saving a new password and search stay out of this product's suite. The empty new-password form, register, the unknown coupon, the CSV control, the electronics filter, and delete of that order are already covered. A second spec for the same outcome does not add coverage.

The longer procedure is [agent-architecture.md](agent-architecture.md). Setup and commands are in the root [README](../README.md).
