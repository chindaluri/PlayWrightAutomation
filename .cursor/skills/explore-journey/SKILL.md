---
name: explore-journey
description: >-
  Explores Let's Shop through the Playwright MCP server, walks a full shopper
  journey, and drafts a reproducible bug report for a person to confirm. This
  is the exploratory-testing and bug-reproduction skill for this repo. Use
  when the user asks to explore the product, look for unexpected behavior, or
  reproduce a UI defect.
user-invocable: true
---

# Explore a journey

This is the explore stage in `docs/agent-architecture.md`. Read `docs/qa-project-context.md` before clicking. You record what the shop showed. You do not add a spec from this skill.

## Steps

1. Agree the journey before clicking: sign-in, catalog, cart, checkout, or order history. Stay on `https://rahulshettyacademy.com/client`.
2. Use the `playwright` MCP server from `.cursor/mcp.json` (`browser_navigate`, `browser_snapshot`, `browser_click`, `browser_type`). Prefer snapshots over screenshots. If that server is not connected, use the Cursor browser tools and say so.
3. Sign in only through the login form. Do not type the password into a tool argument that gets logged, and do not print it afterwards. Read the account from the running app's own login, or ask the user to sign in if the browser cannot.
4. Record what you actually saw: URL, role or visible text, and the action that preceded it. A guess is not a defect.
5. Write the draft under `findings/` (gitignored) using the template below. Tell the user the path and the one-line summary. Do not file an external ticket. No Jira connection is approved in this repo.
6. If the behavior should become a regression test, switch to `derive-tests` and wait for approval before editing the suite.

## Bug draft

```markdown
# Title

- Severity: critical | high | low
- Environment: Let's Shop client URL and browser
- Account: email only, never the password

## Steps
1.

## Expected
## Actual
## Evidence
URL, visible text, and screenshot path if one was taken.

## Suite gap
Which spec should have caught this, or "no spec covers this".

## Status
Draft. A person confirms before this is treated as a defect.
```

Stop after four failed attempts on the same step. Report the blocker instead of repeating the click.
