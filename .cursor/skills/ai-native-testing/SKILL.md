---
name: ai-native-testing
description: >-
  Runs the Let's Shop AI testing loop: plan scenarios, explore the shop,
  generate approved Playwright tests, verify gates, review in a fresh pass,
  and heal only test defects. Use when the user asks for an agentic test
  setup, AI-written tests, risk-based coverage, failure analysis, or how
  agents should test this repo.
user-invocable: true
---

# AI-native testing

Read `docs/qa-project-context.md` first, then `docs/agent-architecture.md`. This shop is `https://rahulshettyacademy.com/client`. The suite is Playwright with TypeScript under `src/` and `tests/`. For a vague QA request, use `qa-do` and follow the one or two skills it names.

| Stage | Use |
|-------|-----|
| Plan | `derive-tests` and the `test-designer` agent. Stop until the user names the approved rows. |
| Explore | `explore-journey` when the expected result is not already known. |
| Generate | `derive-tests`, approved rows only. |
| Verify | `quality-verifier`. A missing report is not a pass. |
| Review | `test-reviewer`, then `review-agent-output` before the draft is trusted. |
| Heal | `triage-failures`. Repair only a `test defect`, at most three times, through `suite-healer`. |

You keep the decision to add, change, or file a test. Agents draft. A person approves.

Do not connect a new tracker, send shopper data to an unapproved service, or invent SAP, historian, or assistant features. This shop has none of those.
