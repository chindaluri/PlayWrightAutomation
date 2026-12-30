# Agent architecture

Agents draft and check. A person approves a scenario before it becomes a spec, and a person confirms a product defect before anyone calls it a bug.

The loop follows Playwright's planner, generator, and healer ([Playwright Test Agents](https://playwright.dev/docs/test-agents)), plus a fresh-context reviewer that does not grade work it wrote ([Anthropic long-running harness](https://github.com/anthropics/cwc-long-running-agents)). Repair stops after three cycles ([harness-core](https://github.com/MarBlanco/ClaudeCode-agentes-skills)). This repo does not use `npx playwright init-agents`. Those generated agents write raw Playwright tests and the healer may call `test.fixme()` to force a green run. Specs here stay in the page-object repository, and a failing assertion is kept.

## Loop

1. **Plan.** `test-designer` turns a requirement into a scenario table. The parent shows it and stops.
2. **Explore.** `explore-journey` walks the live shop only when the expected result is not already known. A guess is not a defect.
3. **Generate.** After the person names the approved rows, the parent implements only those rows (`derive-tests`).
4. **Verify.** `quality-verifier` runs the gates and reports PASS, FAIL, or BLOCKED from command output. A missing report is BLOCKED.
5. **Review.** `test-reviewer` reads the diff and the gate result. It does not edit files. The parent applies must-fix findings it agrees with.
6. **Heal.** Only when verify failed and `failure-analyst` classed the failure as a test defect. `suite-healer` fixes that cause and the verifier runs again. Stop after three heal cycles, or immediately on a product defect.

## Roles

| Role | File | May edit the suite | Returns |
|------|------|--------------------|---------|
| Planner | `.cursor/agents/test-designer.md` | No | Scenario table |
| Explorer | `.cursor/skills/explore-journey/SKILL.md` | No | Bug draft under `findings/` |
| Generator | `.cursor/skills/derive-tests/SKILL.md` | Yes, approved rows only | Specs, page objects, API client |
| Verifier | `.cursor/agents/quality-verifier.md` | No | Gate table |
| Reviewer | `.cursor/agents/test-reviewer.md` | No | PASS or NEEDS_WORK |
| Classifier | `.cursor/agents/failure-analyst.md` | No | Failure table |
| Healer | `.cursor/agents/suite-healer.md` | Yes, one observed test defect | Passing test, or a stop report |

The parent skill is `.cursor/skills/ai-native-testing/SKILL.md`. Skills are the procedure. Agents are the separate pass. The parent keeps the decision to add a test or call something a defect.

## Repository-local agent control plane

The repository also contains a governed prototype under `.cursor/agent-review`:

- 15 skills and 5 agents have typed registry contracts.
- JSON schemas validate contract and platform artifacts.
- Approval, run, workflow, policy, permission, benchmark, security, and rollout state is persisted locally.
- Failure routing and bounded healing have repository commands.
- A local hash-chained audit file records approval, run, and workflow events.
- CI runs contract, schema, review, platform, benchmark, security, and audit checks.

This prototype is currently in `shadow` mode. Permission declarations, rollout settings, and local audit hashes are not runtime enforcement or externally immutable audit storage. Real agent execution, sandboxed permissions, signed approvals, external audit storage, and production rollout remain out of the current runtime.

Validation commands:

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

## Gates

| Gate | Command | Pass evidence |
|------|---------|---------------|
| G1 static | `npm run gates` | The command prints `PASS` |
| G2 types | `npm run typecheck` | Exit 0 |
| G3 tests | `npm run test:ui`, `npm run test:api`, or `npm test` | The requested project passed |
| G4 triage | `npm run triage` and `npm run quality` | Used when G3 is red. Flake rate is reported, not treated as a pass |

G1 checks the same rules as `.cursor/hooks/suite-guard.mjs`: no `waitForTimeout`, no `test.only`, no `test.fixme`, no `test.skip`, no hardcoded password in a spec, no selectors in `tests/ui`, no `expect` in a page class. It also checks documented test counts. The secret hook blocks shell commands that print or stage credentials.

## What stays out

Saving a new password and search stay out. The empty new-password form is already in `tests/ui/password.spec.ts`. Register, the unknown coupon, the CSV control, the electronics filter, and deleting the order from that coupon checkout are in the suite. Expected results for those flows are in `docs/test-strategy.md`.

The shop has no SAP interface, historian, or assistant. Do not send shopper data to a new tracker.
