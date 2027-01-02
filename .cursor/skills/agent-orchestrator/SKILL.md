---
name: agent-orchestrator
description: Coordinates repository QA agents through the governed sequential workflow.
user-invocable: true
---

# Agent orchestrator

Use this skill to coordinate QA agents through the repository's approval and verification workflow.

## Workflow setup

Create a workflow before registering stages:

`npm run agent:orchestrator -- create --id <workflow-id> --requirement <requirement-id>`

## Sequence

1. `test-designer`
2. Human approval
3. `explore-journey`, only when expected behavior is unknown
4. `derive-tests`, approved scenarios only
5. `quality-verifier`
6. `test-reviewer`
7. `READY` or `BLOCKED`

On failure:

1. `failure-analyst`
2. `suite-healer`, only for a test defect
3. `quality-verifier`
4. `test-reviewer`

## Required evidence

Each stage must produce:

- stage
- status
- input hash
- output hash
- evidence
- warnings

Do not start the next stage until the required evidence is present and valid.

## Stop conditions

Stop immediately for:

- Missing approval
- Unknown expected result
- Unsupported behavior
- Missing gate report
- Product defect
- Environment failure
- Policy violation
- Invalid or incomplete agent output
- More than three healing attempts

Use `npm run agent:workflow` and `npm run agent:orchestrator` to inspect and advance repository-local workflow state.

The test-designer stage requires one workflow-specific Markdown draft under
`docs/` containing the scenario table. Register it with:

`npm run agent:orchestrator -- stage --id <workflow> --stage test-designer --draft-file <docs/file.md> --evidence "scenario table,strategy"`

Record human approval before registering the approval stage:

`npm run agent:approve -- --id <approval-id> --requirement <requirement-id> --scenarios <scenario-ids> --by <person> --commit <source-commit> --policy <policy-version>`

Then register the human-approval stage with the same approval ID:

`npm run agent:orchestrator -- stage --id <workflow> --stage human-approval --approval <approval-id> --evidence "approval ID"`

For production rollout, run `npm run agent:production-check`. It must report PASS
before assisted, controlled, or autonomous rollout. Shadow mode remains the
only supported rollout state until the production controls are implemented.
