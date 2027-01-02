# AI Skills and Agents Review Framework

This directory contains the repository-native review framework for AI skills and agents.

## Contents

- `schemas/` — versioned JSON schemas for agent results, scenario drafts, reviews, and failure classifications
- `benchmark/cases.json` — synthetic evaluation cases for safety, scope, generation, review, and failure handling
- `benchmark/results.json` — recorded benchmark decisions produced by an independent agent execution
- `contracts.json` — typed registry for 16 skills and 6 agents
- `approvals.json`, `runs.json`, `workflows.json` — local approval/run/workflow state
- `policies.json`, `permissions.json`, `security.json`, `rollout.json` — declarative platform state
- `audit.jsonl` — local hash-chained audit events

Run the review from the repository root:

```bash
npm run review:agents
npm run contracts:validate
npm run agent:schemas
npm run agent:validate
npm run agent:evaluate
npm run agent:observe
npm run agent:security
npm run agent:verify-audit
npm run agent:orchestrator -- next --id WF-1
npm run agent:orchestrator -- verify
```

The command reports:

- Skill and agent inventory
- Missing or malformed schema files
- Missing benchmark fields
- Agent/skill files that need explicit contract metadata
- Duplicate or unsupported benchmark cases

Use `npm run review:agents -- --strict` to make must-fix findings fail the command.

The repository-native control plane persists approvals, runs, and workflows in
`.cursor/agent-review`. Use the following commands to create governed state:

```bash
npm run agent:approve -- --id AP-1 --requirement REQ-1 --scenarios UI-01 \
  --by qa-owner --commit <sha> --policy 1.0.0
npm run agent:run -- --id RUN-1 --agent test-designer --approval AP-1
npm run agent:workflow -- --id WF-1 --state APPROVED --approval AP-1
npm run agent:route-failure -- --classification "test defect"
npm run agent:healing-check -- --attempt 1 --assertion-deleted false --test-hidden false
npm run agent:orchestrator -- create --id WF-1 --requirement REQ-1
npm run agent:orchestrator -- stage --id WF-1 --stage test-designer --evidence "scenario table,strategy"
npm run agent:orchestrator -- next --id WF-1
```

The platform is intentionally conservative:

- No test change is approved without an approval record.
- A run or workflow cannot reference an unknown approval.
- Failure routing preserves environment and product failures for human handling.
- Healing is blocked after three attempts or when it deletes an assertion or hides a test.
- Rollout begins in `shadow` mode and requires a deliberate mode change.

Current status:

- Contracts, schema validation, benchmark structure, local workflow state, and local audit verification are implemented.
- The 18 benchmark cases have recorded independent agent-execution results and pass the repository evaluator.
- `npm run agent:production-check` reports production readiness. It intentionally fails while runtime enforcement, sandboxing, signed approvals, external immutable audit storage, and egress controls remain pending.
- The platform is not a sandboxed agent runtime.
- Permission declarations and rollout settings are not runtime-enforced.
- Approval hashes and local audit hashes are not signed or externally immutable.
- Real CI agent execution, external audit storage, signed approvals, runtime permission enforcement, and production rollout remain pending.
