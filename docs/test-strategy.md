# Let's Shop test strategy

This is the test strategy for the Let's Shop client at `https://rahulshettyacademy.com/client` and the e-commerce API on the same host. The suite is Playwright with TypeScript. It runs in CI on every push and pull request to `main` or `master`.

The approach is risk-based, in the sense used by ISTQB and ISO/IEC/IEEE 29119: test the failures that stop a shopper buying, or that accept a bad order, at more than one level. A public checkout strategy does the same. It puts the purchase and the auth failures first, and it leaves promo codes, guest checkout, and payment-provider declines out until the product actually exposes them. This shop does not. It has no payment provider, tax service, inventory service, order email, SAP interface, historian, or on-screen assistant.

Scenario drafts from the 4 December 2026 walk are in `docs/pyramid-scenarios.md`. When that catalog and this file disagree, this file is the coverage decision.

The in-scope list below is implemented. The UI project orders `ZARA COAT 3` and `iphone 13 pro` from the catalog, and orders `ADIDAS ORIGINAL` from its product page. It also registers a new shopper, checks the empty new-password form, applies an unknown coupon, uses the CSV control, checks the electronics filter, and deletes the order from that coupon checkout. Saving a new password and search stay out.

## Scope

In scope:

- Sign in, rejected sign-in, empty login, and sign out.
- An anonymous shopper opening Orders.
- The catalog names the dashboard shows: `ZARA COAT 3`, `ADIDAS ORIGINAL`, and `iphone 13 pro`. The phone name is the accessible heading, in that casing.
- Add a catalog product, read the cart, place the order for India, and open that order from history. The UI does this for `ZARA COAT 3`, `iphone 13 pro`, and `ADIDAS ORIGINAL`.
- Open a catalog product's detail contract and verify the selected product is returned.
- Register a unique shopper, and show the empty registration errors.
- Show the empty new-password errors. Saving a password is not submitted.
- Apply an unknown coupon, keep the CSV control on the confirmation page, and delete that order.
- Check the electronics category while the three catalog products stay listed.
- The login and order API contracts, including a missing token and an unknown product id.

## Out of scope

| Item | Decision | Reason |
|------|----------|--------|
| Save a new password | Not automated | Submitting would change an account password. |
| Search | Not automated | The box was seen. The result set was not recorded. |
| Declined card, tax, inventory, confirmation email, guest checkout, MFA | Outside this product | The client does not expose those services. |
| Card number | Outside the suite | Checkout shows a prefilled demo card. The number is not copied into docs, code, or assertions. |
| Unit tests | Not in this repo | The product source is not here. Owning the application would add a unit layer under the API. |
| Firefox, Safari, mobile, load, accessibility audit | Not in this suite | Automation uses Desktop Chrome. A visual or mobile check stays manual until a requirement states the expected result. |

## Product risks

Impact is how badly a shopper or the order data is hurt. Likelihood uses what this suite has already observed: one shared cart on the server, and a public demo host.

| ID | Risk | Impact | Likelihood | Level | Where it is checked |
|----|------|--------|------------|-------|---------------------|
| R1 | Shopper cannot sign in or cannot see the catalog | Critical | Medium | UI and API | `tests/ui/login.spec.ts`, `tests/api/login.spec.ts` |
| R2 | A wrong password is treated as success | Critical | Low | UI and API | `tests/ui/login.spec.ts`, `tests/api/login.spec.ts` |
| R3 | An anonymous shopper opens Orders | High | Low | UI | `tests/ui/login.spec.ts` |
| R4 | Empty login does not name the missing fields | High | Low | UI | `tests/ui/login.spec.ts` |
| R5 | The product sold on the dashboard disappears from the catalog | Critical | Low | UI and API | `tests/ui/login.spec.ts` and `tests/api/orders.spec.ts` both check `ZARA COAT 3`, `ADIDAS ORIGINAL`, and `iphone 13 pro`. |
| R6 | Add to cart does not leave the product in the cart | High | High when two workers share the account | UI and API | `tests/ui/place-order.spec.ts`, `tests/api/orders.spec.ts` |
| R7 | The order is not created, or history cannot open it | Critical | Medium | UI and API | `tests/ui/place-order.spec.ts`, `tests/api/orders.spec.ts` |
| R8 | An order is accepted with no token or an unknown product | High | Low | API | `tests/api/orders.spec.ts` |

A critical row is automated at the API and, where the shopper must see the result, in the browser. A high auth or validation failure is an API contract. The UI covers it when the message or the redirect is what the shopper sees.

## Project risks

| Risk | What we do |
|------|------------|
| The cart belongs to one shopper on the server. A second worker empties it. | `workers` stays at 1 in `playwright.config.ts`. A cart failure from a run that used more workers is a flake. |
| The demo host times out or resets the connection. | Classify it as environment. Do not delete the assertion. |
| Orders accumulate on the shared account. | Assert the order id created in that test, not the length of history. |
| An agent describes a feature the shop does not have, or turns a failure green by removing an assertion. | A person approves scenarios before a spec is added. `test-reviewer` reads the diff in a fresh pass. `suite-healer` stops after three repairs, and it stops immediately on a product defect. |

## Test levels

There is no unit project in this repo. The pyramid for this suite is the one Mike Cohn describes, with the base shifted to the API because that is the lowest layer we can execute.

| Level | What it proves | How many |
|-------|----------------|----------|
| API contract | Status and body for login, rejected catalog access, and rejected orders | 5 failure tests in `tests/api` |
| API chain | Login, catalog, product detail, cart, create order, then read that order back | 5 happy-path tests in `tests/api` |
| UI end to end | The shopper can see the result: catalog, errors, cart, confirmation, history, register, filter | 13 tests in `tests/ui` |
| Manual | Search, and saving a new password | The out-of-scope table |

A separate UI test verifies that each catalog card exposes View and Add To Cart. One UI test carries sign-in, the three catalog names, and sign-out. Login failures are separate tests. Four UI tests carry a purchase: `ZARA COAT 3` and `iphone 13 pro` from the catalog, `ADIDAS ORIGINAL` from its product page, and the unknown-coupon checkout that also uses the CSV control and deletes that order. Registration, the empty new-password form, and the electronics filter are their own tests. A browser test exists only when the shopper must see the result.

## Techniques

- Equivalence classes for login: the real shopper, a wrong password, and empty fields.
- Negative API tests use `attemptLogin` and `attemptCreateOrder` and assert the status and the body. Happy-path client methods throw when the status is wrong, so a 500 cannot be reported as a pass.
- The purchase checks are four scenarios in `tests/ui/place-order.spec.ts`. Each one adds a product, opens the cart, selects India, and reads the order back from history. The coupon scenario also applies an unknown coupon, clicks the CSV control, and deletes that order.
- Expected strings come from the live shop and live in `src/data/shopper.ts`. A string that was not observed is not added.

## Entry, exit, and stop

Entry for a suite change:

- The shopper email and password resolve from the environment, from `.env`, or from gitignored `src/data/account.json`. `src/data/account.example.json` has the email and product name only.
- UI runs have Chromium installed.
- The new rows were approved in chat. Unapproved journeys stay in the out-of-scope table.

Exit for that change:

- `npm run gates` prints PASS.
- `npm run typecheck` exits 0.
- The project that owns the change passes: `npm run test:ui`, `npm run test:api`, or `npm test`.
- `test-reviewer` returns PASS, or the must-fix findings are applied and the gates are run again.
- Flake rate from `npm run quality` is 0%. A pass that appears only on the CI retry is still a flake.

Stop when the host does not answer, or when a failure is a product defect. Do not raise retries, add a sleep, or call `test.fixme()` to make the run green. The agent loop and the gate commands are in `docs/agent-architecture.md`.

## Environment and data

There is one environment: the public Let's Shop host. There is no separate staging stack in this repo. CI is `.github/workflows/playwright.yml` on `ubuntu-latest`. It runs static gates, typechecking, agent contract/schema/review/platform checks, `npm test` with `ECOM_PASS_ARTIFACTS=off`, and `npm run quality`. A flake rate above 0% fails the job. The HTML report is uploaded for 30 days. The shopper password in CI comes from the `ECOM_USER_PASSWORD` repository secret.

Passing tests record a trace locally. UI tests also record a screenshot and a video. Failures always keep those artifacts. `ECOM_PASS_ARTIFACTS=off` keeps them for failures only. API tests have no page, so they do not produce a screenshot or video.

The shopper, the product name, and the visible strings come from `src/config/env.ts` and `src/data/shopper.ts`. Country is India. The password belongs in `.env` or in gitignored `src/data/account.json`. Do not commit either file, print the password, or paste a token into `findings/`. Exploratory notes stay in `findings/`, which is gitignored. `.playwright-mcp/` is gitignored with them. Do not send shopper data to a new tracker or model until that tool is approved.

## Evidence and measures

| Measure | Pass | Where it comes from |
|---------|------|---------------------|
| Suite green | `npm test` passes, including every critical risk above | `test-results/results.json` |
| Flake rate | 0%. `npm run quality` exits non-zero above that, including in CI | `test-results/results.json`. A CI retry that hides a failure still counts. |
| Defect escape | Recorded by a person when a shopper-facing or API failure in the live shop matches a critical row the suite should have caught | Not in the JSON report |
| Review | No invented feature and no secret in the diff | `test-reviewer` |

## Ownership

| Work | Who drafts | Who decides |
|------|------------|-------------|
| Scenarios from a requirement | `test-designer` | The person, before any spec is added |
| A walk of the live shop | explore-journey | The person, before a draft is called a defect |
| Page objects, the API client, and specs | The coding agent, approved rows only | The person who merges |
| Gates | `quality-verifier` | A missing report is not a pass |
| The diff | `test-reviewer` | The person is accountable for what lands |
| A red run | `failure-analyst` | The person confirms a product defect |
| A locator or contract drift | `suite-healer`, three attempts | The person stops the loop when the product is wrong |
