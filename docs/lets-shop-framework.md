# Let's Shop framework

Eight slides. Playwright drives the Let's Shop client in Chromium and calls the e-commerce API on the same host. The live deck is [Let's Shop framework](/Users/mounika/.cursor/projects/Users-mounika-Downloads-PlayWrightAutomation/canvases/lets-shop-framework.canvas.tsx).

## 1. What this is

One TypeScript suite for the shop. Specs assert. Page classes act. Locators stay in the repository.

| | |
|---|---|
| UI tests | 13 |
| API tests | 10 |
| Workers | 1 |
| Flake-rate target | 0% |
| Agent roles | 16 skills and 6 agents |

This shopper's cart is stored on the server. A second worker empties it, so the suite runs one test at a time.

The repository-local agent control plane is in `.cursor/agent-review`. It provides typed contracts, JSON schemas, approval/run/workflow state, benchmark artifacts, failure routing, bounded-healing checks, and local audit evidence. It is a shadow-mode prototype, not an enforced sandboxed agent runtime.

## 2. How a run moves

`npm test` is the whole suite. `playwright.config.ts` is the only runner. It loads the shop from `src/config/env.ts`, then starts two projects.

| Project | Folder | What it proves |
|---|---|---|
| ui | `tests/ui` | The shopper can see the result: login, catalog, cart, checkout, history |
| api | `tests/api` | Status and body for login, catalog, cart, and orders |

Failures always keep a trace. UI failures also keep a screenshot and a video. Locally, passing tests record those too. CI sets `ECOM_PASS_ARTIFACTS=off`, so a green test does not upload a video. The HTML report is `playwright-report/`. The JSON report is `test-results/results.json`.

## 3. Where the code lives

| Path | Job |
|---|---|
| `tests/ui`, `tests/api` | Assertions only. They import `test` from the fixture. |
| `src/pages` | Actions: sign in, add to cart, place the order, delete it. |
| `src/pages/repository` | Locators. Specs do not call `getByRole` or `locator`. |
| `src/api` | The only place that builds HTTP requests. |
| `src/fixtures/test.ts` | Logs in once per worker and opens the dashboard with that token. |
| `src/data/shopper.ts` | Product names, visible strings, and the synthetic registration password. |
| `src/config/env.ts` | Reads `.env`, then a gitignored account file, then the example. |
| `docs/test-strategy.md` | Which risks are in the suite, and which stay out. |

## 4. Page objects

Three layers, one direction.

1. **Repository.** Builds the locator. Example: the product heading, the View button, the coupon box.
2. **Page class.** Clicks, fills, and waits for a response. It returns text or the next page. It does not call `expect`.
3. **Spec.** Calls the page, then asserts the visible string or the API message from `shopper.ts`.

A UI spec that contains a selector, a sleep, or `test.only` fails `npm run gates`. The same check runs from the suite-guard hook after an edit.

## 5. A purchase

The purchase is a chain of pages.

| Step | Page | What the spec checks |
|---|---|---|
| 1 | Dashboard | `ZARA COAT 3` or `iphone 13 pro` is added. The toast contains Product Added To Cart. |
| 2 | Product details | `ADIDAS ORIGINAL` shows `$ 11500`, then is added from that page. |
| 3 | Cart | My Cart lists the product. |
| 4 | Checkout | Country India is selected. Shipping email matches the shopper. |
| 5 | Confirmation | The heading contains Thankyou for the order. The order id is 24 hex characters. |
| 6 | Order history | The heading is Your Orders. View opens that order, product, and India. |

A later test applies `no-such-coupon`, expects `* Invalid Coupon`, still places the order, clicks the CSV control, and deletes that order. The delete message is Orders Deleted Successfully. The CSV click does not start a download.

## 6. API and login

The API client is the contract.

**Happy path.** `login`, `getProducts`, `addToCart`, `getCart`, and `createOrder` call `requireStatus`. A wrong status throws with the URL and a slice of the body, so a 500 cannot be reported as a pass.

**Negative path.** `attemptLogin` and `attemptCreateOrder` return the status and the body. Specs assert 400 for a wrong password or an unknown product, and 401 when the token is missing.

The fixture logs in through the API once per worker. The dashboard fixture writes that token into localStorage, then opens the client. UI tests that need a signed-in shopper ask for `dashboard`. Login and registration tests ask for `loginPage` or a fresh page, so they start signed out.

## 7. Agents

Agents draft. A person approves.

| Stage | Who | May edit specs |
|---|---|---|
| Plan | `test-designer` | No. Returns a scenario table. |
| Explore | `explore-journey` | No. Writes a draft under `findings/`. |
| Generate | `derive-tests`, after you name the rows | Yes, those rows only. |
| Verify | `quality-verifier` | No. PASS, FAIL, or BLOCKED. |
| Review | `test-reviewer` | No. PASS or NEEDS_WORK. |
| Heal | `suite-healer`, after a test defect | Yes, one observed cause, three attempts. |

A missing report is not a pass. The healer does not add `test.fixme`, a sleep, or a deleted assertion. A product defect stops the loop for a person to confirm.

## 8. Gates and data

CI fails on a flake, not only on a red test.

| Step | Command | Pass |
|---|---|---|
| Static | `npm run gates` | No selectors in UI specs, no sleeps, no `test.only`, no `expect` in a page class, no hardcoded password in a spec. |
| Types | `npm run typecheck` | `strict` and `nodenext`, exit 0. |
| Tests | `npm test` | UI and API pass. CI records artifacts for failures only. |
| Flakes | `npm run quality` | Flake rate is 0%. A pass that appears only on the CI retry still fails the job. |

The shopper password lives in `.env` or in gitignored `src/data/account.json`. `account.example.json` has the email and product name only. A secret hook blocks commands that would print the password or stage those files.
