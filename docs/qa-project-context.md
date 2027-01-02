# QA Project Context

QA skills in this repo read this file before `docs/test-strategy.md`. Coverage decisions still live in the strategy. When the two disagree, the strategy wins. A vague request goes to the `qa-do` skill, which names at most two skills and then follows them.

## Product

- **Name:** Let's Shop
- **Type:** E-commerce. Public practice client. This repo does not contain the product source.
- **Description:** A shopper signs in, sees three catalog products, adds one to a server-side cart, checks out for India, and reads that order back.
- **URLs:**
  - Client: https://rahulshettyacademy.com/client
  - API: https://rahulshettyacademy.com/api/ecom
  - Staging: none
  - Local app: none
- **Key user flows:**
  - Sign in, see `ZARA COAT 3`, `ADIDAS ORIGINAL`, and `iphone 13 pro`, then sign out
  - Empty login, wrong password, and Orders while signed out
  - Register a unique shopper. The empty form names the required fields
  - Empty new-password form. Saving a password is not submitted
  - Add a product, open the cart, place the order for India, and open it from history
  - Open `ADIDAS ORIGINAL`, check the price `$ 11500`, and order it from that page
  - Apply `no-such-coupon`, stay on the confirmation page after the CSV control, and delete that order
  - Check the electronics filter. All three products stay listed

The phone heading is `iphone 13 pro`. The shop has no payment provider, tax service, inventory service, order email, SAP interface, historian, or on-screen assistant.

## Tech stack

This repo is the test suite. The client is an Angular app. The API is REST under `/api/ecom`. Database, cache, ORM, CDN, and monitoring are not in this repo and are not asserted.

### Suite

- **Language:** TypeScript, `strict`, `module` and `moduleResolution` `nodenext`
- **Runner:** Playwright, config `playwright.config.ts`
- **Browser:** Desktop Chrome, headless Chromium
- **Structure:** Page Object Repository. Locators in `src/pages/repository`. Actions in `src/pages`. Assertions in `tests/`

## Test stack

### E2E

- **Framework:** Playwright
- **Config:** `playwright.config.ts`, project `ui`
- **Directory:** `tests/ui`
- **Count:** 13 tests
- **Specs:** `login.spec.ts`, `place-order.spec.ts`, `register.spec.ts`, `password.spec.ts`, `filters.spec.ts`

### Unit / component

None. The product source is not in this repo.

### API

- **Framework:** Playwright `APIRequestContext` through `src/api/client.ts`
- **Config:** `playwright.config.ts`, project `api`
- **Directory:** `tests/api`
- **Count:** 10 tests
- **Specs:** `login.spec.ts`, `orders.spec.ts`
- Happy-path methods throw when the status is wrong. Negative tests use `attemptLogin` and `attemptCreateOrder`.

### Visual

Screenshots and video are failure evidence, not a baseline comparison. There is no Chromatic or Percy project.

### Performance

None.

## CI/CD

- **Platform:** GitHub Actions
- **Config:** `.github/workflows/playwright.yml`
- **When:** push and pull request to `main` or `master`
- **Runner:** `ubuntu-latest`, job timeout 60 minutes
- **Steps:** `npm run gates`, `npm run typecheck`, agent contract/schema/review/platform checks, `npm test` with `ECOM_PASS_ARTIFACTS=off`, then `npm run quality`
- **Agent checks:** `npm run contracts:validate`, `npm run agent:schemas`, `npm run review:agents -- --strict`, `npm run agent:validate`, `npm run agent:evaluate`, `npm run agent:security`, and `npm run agent:verify-audit`
- **Parallelism:** 1 worker. The shopper cart is stored on the server.
- **Retries:** 1 in CI, 0 locally. A pass that appears only on retry is still a flake and fails `npm run quality`.
- **Artifacts:** `playwright-report/` kept for 30 days. Failures keep a trace. UI failures also keep a screenshot and a video.
- **Secrets:** `ECOM_USER_EMAIL`, `ECOM_USER_PASSWORD`
- **Deployment:** this repo does not deploy the shop

## Environments

One public host. There is no staging stack and no local product server.

- **Client:** https://rahulshettyacademy.com/client
- **Characteristics:** shared demo account, shared server cart, orders accumulate, the host can time out

## Quality goals

- **Unit coverage:** not applicable
- **E2E coverage:** the critical purchase and auth paths in `docs/test-strategy.md`
- **Flakiness threshold:** 0%
- **Suite duration:** one worker, sequential. The CI job allows 60 minutes
- **Key metrics:**
  - `npm test` green
  - Flake rate from `npm run quality` is 0%
  - A product defect is confirmed by a person before anyone calls it a bug

## Risk areas

| Area | Risk level | Business impact | Notes |
|------|------------|-----------------|-------|
| Sign-in and catalog | Critical | The shopper cannot start a purchase | UI and API. Catalog names include `iphone 13 pro` in that casing |
| Wrong password accepted | Critical | Broken auth | UI alert and API 400 |
| Order create and read-back | Critical | Lost sale | UI checkout and API create-order 201 |
| Anonymous Orders | High | Order data exposed | Signed-out visit returns to login |
| Cart add then read | High | Checkout starts empty | High likelihood if more than one worker shares the account |
| Order with no token or an unknown product | High | A bad order is accepted | API 401 and 400 |
| Shared demo host | High | The suite cannot run | Timeouts are environment failures, not product defects |
| Register | High | Creates a real account on the public demo | Each run uses a unique email |
| Unknown coupon | Medium | A bad code could block checkout | `* Invalid Coupon` is shown and the order still completes |
| CSV control | Low | Shopper cannot download the order | The click does not start a file download in Chromium |
| Electronics filter | Low | Shopper cannot narrow the catalog | The box checks. All three products stay listed |
| Save new password | Out of suite | Would change an account password | Empty form only |
| Search | Out of suite | Unknown result set | Seen, not submitted |
| Card number | Out of suite | Do not copy the prefilled demo card | Not asserted |

## Team

- **Owner:** one engineer. Agents draft scenarios, reviews, and triage. A person approves a scenario before it becomes a spec and confirms a product defect before it is called a bug.
- **Process:** risk-based. The loop is in `docs/agent-architecture.md`.
- **Maturity:** growing. CI, gates, a strategy, a page-object suite, typed agent contracts, schema validation, a benchmark structure, workflow state, and a shadow-mode agent control-plane prototype are in place. The product source, a second environment, a performance suite, a sandboxed agent runtime, runtime permission enforcement, signed approvals, and externally immutable audit storage are not.

## Conventions

### Test files

- **Naming:** `*.spec.ts`
- **Location:** separate `tests/ui` and `tests/api` directories
- **Import:** `test` and `expect` from `src/fixtures/test.ts`, not from `@playwright/test`

### Selectors

- **Strategy:** accessible roles and names in `src/pages/repository`
- **Forbidden in UI specs:** `getByRole`, `getByText`, `locator`, `waitForTimeout`, `test.only`, `test.fixme`, `test.skip`
- **Forbidden in page classes:** `expect`

### Branching

- **CI branches:** `main` and `master`
- **PR requirement:** gates, typecheck, the suite, and a 0% flake rate

### Test data

- **Account:** `ECOM_USER_EMAIL` and `ECOM_USER_PASSWORD` from the environment, `.env`, or gitignored `src/data/account.json`
- **Committed defaults:** `src/data/account.example.json` has the email and `ZARA COAT 3` only
- **Visible strings:** `src/data/shopper.ts`
- **Registration password:** synthetic value `Register-pass-1` in `shopper.ts`. It is not the shared shopper password
- **Orders:** assert the order id created in that test, not the length of history
- **Cleanup:** the coupon checkout deletes the order it created. Other orders stay on the shared account

## Additional notes

- Do not print the shopper password, paste a token into `findings/`, or commit `.env` or `src/data/account.json`.
- `findings/` and `.playwright-mcp/` are gitignored.
- Register, password reset, filters, coupon, CSV, and Delete were automated only for the behavior listed above.
- Search stays out until a result set is recorded.
- Saving a new password stays out.
- Agents must not invent SAP, historian, payment-provider, or assistant behavior.
