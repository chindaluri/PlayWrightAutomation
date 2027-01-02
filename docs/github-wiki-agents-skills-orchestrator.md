# QA Agents, Skills, and Orchestrator

This page explains how the QA automation in **rahulshettyacademy/QAOpsPlaywright** uses repository-local agents, reusable skills, and a governed orchestrator.

The suite exercises the public **Let's Shop** demo through Playwright and TypeScript. It does not contain the product source.

- Client: https://rahulshettyacademy.com/client
- API: https://rahulshettyacademy.com/api/ecom

## Why this approach exists

The repository uses agents to draft and inspect QA work, while a person remains accountable for:

- approving scenario IDs before tests are added;
- confirming whether a failure is a product defect;
- deciding what should merge.

Agents do not self-approve coverage, invent unsupported behavior, weaken assertions, or turn a red run green by hiding failures.

## Repository layout

| Area | Purpose |
|---|---|
| `tests/ui` | UI specs and assertions |
| `tests/api` | API specs and assertions |
| `src/pages` | Page-object actions |
| `src/pages/repository` | Accessible locators |
| `src/api` | API client and types |
| `src/fixtures` | Custom Playwright fixtures |
| `.cursor/skills` | Reusable QA procedures |
| `.cursor/agents` | Separate bounded agent roles |
| `.cursor/agent-review` | Contracts, schemas, workflow state, benchmark and audit artifacts |

## Agent roles

The repository has six primary agent roles:

| Agent | Responsibility | May edit? | Output |
|---|---|---:|---|
| `test-designer` | Converts a requirement into risk-ranked scenarios | No | Scenario table |
| `quality-verifier` | Runs gates and reports command evidence | No | PASS, FAIL, or BLOCKED |
| `test-reviewer` | Performs a fresh review of the diff | No | PASS or NEEDS_WORK |
| `failure-analyst` | Classifies flakes, environment failures, test defects, and product-defect candidates | No | Failure table |
| `suite-healer` | Repairs one confirmed test defect | Yes, only that cause | Passing test or stop report |
| `agent-orchestrator` | Coordinates the governed workflow and stop conditions | Scope-controlled | Workflow state and final verdict |

The explorer and generator remain skills:

- `explore-journey` walks the live product only when the expected result is unknown.
- `derive-tests` implements only scenario IDs approved by a person.

Each agent is designed to have a narrow responsibility and an explicit output contract.

## Skill library

Skills are reusable procedures stored in `.cursor/skills`. They tell an agent **how** to perform a QA task.

### Routing and planning

- `qa-do` routes vague requests to at most two relevant skills.
- `ai-native-testing` runs the complete plan, generate, verify, review, and heal loop.
- `derive-tests` turns requirements into test scenarios.
- `risk-based-testing` prioritizes the next journey from product risk.

### Test implementation

- `playwright-automation` changes UI specs and page objects.
- `api-testing` changes API tests and the API client.
- `explore-journey` reproduces or explores behavior that is not already known.
- `test-data-management` manages accounts, shared-cart isolation, and test data.

### Quality and delivery

- `review-agent-output` reviews scenarios, specs, or bug drafts.
- `quality-verifier`-style verification runs static gates, typecheck, tests, triage, and quality checks.
- `ci-cd-integration` covers GitHub Actions.
- `qa-metrics` reports pass and flake metrics.
- `release-readiness` gives merge/readiness guidance.

### Failure handling

- `triage-failures` classifies a red run.
- `test-reliability` investigates reliability and flakiness.
- `agent-orchestrator` advances or stops the repository workflow.

The `qa-do` skill is the entry point for a vague request. It names at most two skills and follows them.

## Governed orchestrator workflow

The orchestrator follows this sequence:

1. `test-designer` creates a scenario table.
2. A person approves scenario IDs.
3. `explore-journey` runs only when expected behavior is unknown.
4. `derive-tests` implements approved rows only.
5. `quality-verifier` runs gates and tests.
6. `test-reviewer` performs a fresh review.
7. The workflow returns `READY` or `BLOCKED`.

For a failure:

1. `failure-analyst` classifies the failure.
2. `suite-healer` repairs only a confirmed test defect.
3. Verification runs again.
4. A fresh review runs again.

### Required evidence

Each workflow stage must provide:

- stage;
- status;
- input hash;
- output hash;
- evidence;
- warnings.

The next stage must not begin until the required evidence is valid.

### Stop conditions

The orchestrator stops immediately for:

- missing human approval;
- unknown or unsupported expected behavior;
- missing gate reports;
- product-defect candidates;
- environment failures;
- policy violations;
- invalid or incomplete agent output;
- more than three healing attempts.

## Test architecture

The suite uses a **page-object repository** for UI tests and a typed API client for API tests.

- UI locators live in `src/pages/repository`.
- Page-object actions live in `src/pages`.
- UI assertions stay in `tests/ui`.
- Page objects do not call `expect`.
- API request construction and URLs stay in `src/api/client.ts`.
- API assertions stay in `tests/api`.
- Happy-path API methods throw on unexpected status.
- Negative API tests use attempt methods such as `attemptLogin` and `attemptCreateOrder`.

The suite uses one worker because the shopper cart belongs to a shared server-side account. Increasing workers may cause cart interference.

## Quality gates

The normal verification sequence is:

```bash
npm run gates
npm run typecheck
npm run test:ui
npm run test:api
npm test
npm run quality
```

The gates prohibit unsafe or weak-test patterns such as:

- selectors in UI specs;
- `waitForTimeout`;
- `test.only`, `test.fixme`, or `test.skip`;
- `expect` in page objects;
- hardcoded credentials;
- raising workers above one.

A missing report is `BLOCKED`, not a pass. A CI retry that hides a failure still counts as a flake.

## Agent control plane

The repository-local prototype in `.cursor/agent-review` adds:

- typed registry contracts;
- JSON-schema validation;
- approval, run, workflow, policy, permission, benchmark, security, and rollout state;
- failure routing and bounded healing;
- a local hash-chained audit file.

This prototype is currently in **shadow mode**. It is not a sandboxed autonomous runtime. Permission declarations and local hashes do not replace runtime enforcement or externally immutable audit storage.

## Operational principles

- Use the test strategy for coverage decisions.
- Do not invent product behavior.
- Use observable UI or API outcomes.
- Keep assertions strong and do not delete them to make a run green.
- Prefer API checks for auth and contract failures.
- Prefer UI checks when the shopper must see the result.
- Stop on product defects, environment failures, or missing evidence.
- Keep the shared-cart worker count at one.

## Source documents

- [QA project context](https://github.com/chindaluri/PlayWrightAutomation/blob/main/docs/qa-project-context.md)
- [Test strategy](https://github.com/chindaluri/PlayWrightAutomation/blob/main/docs/test-strategy.md)
- [Agent architecture](https://github.com/chindaluri/PlayWrightAutomation/blob/main/docs/agent-architecture.md)
- [Presentation](https://github.com/chindaluri/PlayWrightAutomation/blob/main/docs/presentation.md)

## Summary

The repository's agent design is deliberately bounded:

- **Skills** define reusable procedures.
- **Agents** perform bounded, evidence-producing passes.
- **The orchestrator** enforces sequence, approval, evidence, verification, and stop conditions.
- **A person** remains responsible for approval and product-defect confirmation.
