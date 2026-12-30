---
name: agent-orchestrator
description: Coordinates repository QA agents through the governed sequential workflow.
---

# Agent orchestrator

Use this skill to coordinate QA agents through the repository's approval and verification workflow.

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

Use `npm run agent:workflow` and `npm run agent:orchestrate` to inspect and advance repository-local workflow state.
