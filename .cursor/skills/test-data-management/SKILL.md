---
name: test-data-management
description: >-
  Keeps Let's Shop test accounts, cart state, and registration data isolated.
  Use when a test needs credentials, a new shopper, order cleanup, or when
  parallel runs empty the cart.
user-invocable: true
---

# Test data

Read `docs/qa-project-context.md`.

- The shopper password comes from `ECOM_USER_PASSWORD` in the environment, `.env`, or gitignored `src/data/account.json`. Do not commit it or print it.
- `src/data/account.example.json` holds the email and `ZARA COAT 3` only.
- Visible copy and the synthetic registration password live in `src/data/shopper.ts`. The registration password is `Register-pass-1`. It is not the shared shopper password.
- A registration test uses a new email, `lets-shop-<timestamp>@example.com`. It creates an account on the public demo.
- Assert the order id created in that test. Do not assert how many rows are in history.
- The coupon checkout deletes the order it created. Other orders stay on the shared account.
- Do not submit Save New Password. That would change an account password.
- Do not copy the prefilled demo card number into a spec, a doc, or a finding.

The cart belongs to one shopper on the server. Keep `workers` at 1. A second login empties the cart.
