# Agentic QA: design, approval, and test-writing guide

This guide explains how to use the repository's agentic QA workflow for
Let's Shop. Agents draft and verify work; a person owns coverage decisions,
approval, defect confirmation, and final merge decisions.

## Principles

- Start with observable behavior from `docs/test-strategy.md`.
- Do not invent product behavior or unsupported integrations.
- Put UI locators in `src/pages/repository`.
- Put UI actions on page objects and assertions in `tests/ui`.
- Put API request construction in `src/api/client.ts`.
- Keep happy-path API methods throwing and negative tests on `attempt*` methods.
- Keep one worker because the shopper cart is shared.
- Do not add sleeps, skipped tests, hidden tests, or assertion deletions.
- Human approval is required before test generation.
- A product defect requires human reproduction and confirmation.

## Roles

| Role | Responsibility |
| --- | --- |
| `test-designer` | Creates a risk-ranked scenario table. It does not edit specs or approve coverage. |
| `explore-journey` | Observes a live journey only when the expected result is unknown. |
| `derive-tests` | Implements only approved scenario IDs. |
| `quality-verifier` | Runs gates and reports PASS, FAIL, or BLOCKED. |
| `test-reviewer` | Performs a fresh read-only review. |
| `failure-analyst` | Classifies failures as flake, environment, test defect, or product defect. |
| `suite-healer` | Repairs one classified test defect, at most three times. |

The procedure definitions are in `.cursor/skills/`. The separate review
agents are in `.cursor/agents/`.

## 1. Create a workflow

Run from the repository root:

```bash
npm run agent:orchestrator -- create \
  --id WF-LOGIN-01 \
  --requirement login-and-catalog
```

Choose a lowercase or stable workflow ID and a short requirement ID. The
workflow is stored in `.cursor/agent-review/workflows.json`.

## 2. Draft scenarios in one reviewable file

Ask `test-designer` or use `derive-tests` to turn the requirement into a
scenario table. Put the table in one Markdown file under `docs/`, for example:

```text
docs/WF-LOGIN-01-scenarios.md
```

The file must include these columns:

```markdown
| ID | Journey | Level | Risk | Path | Expected result | Already covered by |
| --- | --- | --- | --- | --- | --- | --- |
```

The draft should:

- Name observable UI or API outcomes.
- Use `ui`, `api`, or `manual` for level.
- Use `critical`, `high`, `medium`, or `low` for risk.
- Use `happy`, `edge`, or `failure` for path.
- Mark existing coverage.
- Mark uncertain outcomes as `needs a decision`.
- Avoid passwords, tokens, and unsupported product features.

Register the file with the workflow:

```bash
npm run agent:orchestrator -- stage \
  --id WF-LOGIN-01 \
  --stage test-designer \
  --draft-file docs/WF-LOGIN-01-scenarios.md \
  --evidence "scenario table,strategy"
```

The stage is blocked until the file exists and contains the required scenario
table headings.

## 3. Review and approve scenarios

Read the draft file. Select the exact scenario IDs to approve. Do not approve
an ID whose expected result is unknown or unsupported.

Record the approval:

```bash
npm run agent:approve -- \
  --id AP-WF-LOGIN-01 \
  --requirement login-and-catalog \
  --scenarios UI-01,UI-04 \
  --by qa-owner \
  --commit <source-commit> \
  --policy 1.0.0
```

Attach the approval to the workflow:

```bash
npm run agent:orchestrator -- stage \
  --id WF-LOGIN-01 \
  --stage human-approval \
  --approval AP-WF-LOGIN-01 \
  --evidence "approval ID"
```

Only the approved IDs may be implemented.

## 4. Explore only when behavior is unknown

Use `explore-journey` if the expected result is not already recorded. It
should observe the live journey and write a draft finding under `findings/`,
never assume a feature or defect.

The workflow can continue to exploration with:

```bash
npm run agent:orchestrator -- next --id WF-LOGIN-01
```

Do not explore if the strategy already records the expected behavior.

## 5. Generate tests for approved scenarios

Use `derive-tests` after approval. Implement only the approved rows:

- UI locators: `src/pages/repository`
- UI actions: `src/pages`
- UI assertions: `tests/ui`
- API construction: `src/api/client`
- API types: `src/api/types.ts`
- API assertions: `tests/api`
- Visible strings/accounts: `src/data` and `src/config`

The generator must stop if an approved scenario is ambiguous or unsupported.

Record the stage only after the implementation and focused evidence exist:

```bash
npm run agent:orchestrator -- stage \
  --id WF-LOGIN-01 \
  --stage derive-tests \
  --evidence "approved scenario IDs,diff"
```

The workflow cannot advance to generation without a valid human approval.

## 6. Verify

Run the narrowest relevant project during development:

```bash
npm run test:ui
npm run test:api
```

Run the repository gates:

```bash
npm run gates
npm run typecheck
```

Run the complete relevant suite before completion:

```bash
npm test
```

Record verification only from command output and a real test report:

```bash
npm run agent:orchestrator -- stage \
  --id WF-LOGIN-01 \
  --stage quality-verifier \
  --evidence "gate output,test report"
```

A missing report is `BLOCKED`, not a pass.

## 7. Review with a fresh pass

`test-reviewer` reads the diff and gate result. It does not edit the suite.

Review for:

- Selector leaks in `tests/ui`
- `waitForTimeout`, `test.only`, `test.fixme`, or `test.skip`
- `expect` inside page objects
- Hardcoded credentials
- Assertions that cannot fail
- Worker count above one
- Unsupported product claims
- Missing critical journey coverage

Record the review:

```bash
npm run agent:orchestrator -- stage \
  --id WF-LOGIN-01 \
  --stage test-reviewer \
  --evidence "diff,gate result"
```

The parent applies agreed must-fix findings. The reviewer does not approve
coverage.

## 8. Triage and heal failures

For a red run:

```bash
npm run triage
npm run quality
```

Use these classifications:

- `flake`: failed then passed on retry, or a shared-cart failure caused by
  multiple workers.
- `environment`: DNS, connection reset, or host unavailable.
- `test defect`: locator, copy, or contract drift.
- `product defect`: the application returned the wrong visible or API result
  and a person must reproduce it.

Only a classified test defect may enter healing. Healing:

- Fixes one cause.
- Keeps assertions.
- Does not hide or skip tests.
- Does not add sleeps.
- Does not raise retries or workers.
- Stops after three attempts.
- Stops immediately for product, environment, and flake classifications.

## 9. Run control-plane checks

Run the complete agent-control validation:

```bash
npm run contracts:validate
npm run agent:schemas
npm run review:agents -- --strict
npm run agent:validate
npm run agent:evaluate
npm run agent:observe
npm run agent:security
npm run agent:verify-audit
```

Run the orchestrator's own verification:

```bash
npm run agent:orchestrator -- verify
```

Inspect workflow state:

```bash
npm run agent:orchestrator -- next --id WF-LOGIN-01
npm run agent:observe
```

## 10. Check production readiness

The repository is currently a shadow-mode prototype:

```bash
npm run agent:production-check
```

The command should remain `BLOCKED` until runtime permission enforcement,
sandboxed execution, signed approvals, external immutable audit storage,
egress controls, and prompt-output redaction are implemented and verified.

Do not interpret a passing local audit-chain check as externally immutable
audit storage.

## Completion checklist

- [ ] Requirement is observable and within scope.
- [ ] Scenario draft is in one Markdown file under `docs/`.
- [ ] Human approval exists for exact scenario IDs.
- [ ] Only approved scenarios were implemented.
- [ ] UI locators and assertions follow repository architecture.
- [ ] Focused UI/API tests pass.
- [ ] `npm run gates` passes.
- [ ] `npm run typecheck` passes.
- [ ] `npm test` passes.
- [ ] `npm run quality` reports zero flakes.
- [ ] Agent contract/schema/review/platform checks pass.
- [ ] Review verdict is PASS.
- [ ] `git diff --check` passes.
- [ ] No credentials or generated reports are in the diff.
