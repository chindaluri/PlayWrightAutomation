---
name: qa-project-context
description: >-
  Reads and updates the Let's Shop QA project context. Use when a skill needs
  the product, stack, environments, or quality goals, or when the user asks
  to refresh the QA context after the suite or the shop changes.
user-invocable: true
---

# QA project context

The file is `docs/qa-project-context.md`. Read it before drafting tests, triaging a failure, or changing CI.

When the suite or the shop changes, update that file in the same change:

- A new in-scope flow, or a flow that moves out of scope
- A new project, command, or CI gate
- A risk whose check moved to a different spec

Leave coverage decisions in `docs/test-strategy.md`. If the two files disagree, change the context so it matches the strategy.

Do not add a staging URL, a unit-test target, a database, or a second browser until this repo actually has one.
