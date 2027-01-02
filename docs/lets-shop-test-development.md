# Let's Shop test development

Eight slides for developing tests in this suite. The live deck is [Let's Shop test development](/Users/mounika/.cursor/projects/Users-mounika-Downloads-PlayWrightAutomation/canvases/lets-shop-test-development.canvas.tsx).

## 1. Start

Develop tests against the live shop. This repo is only the suite. A new test starts from an observable result on that shop or its API, then lands in the page-object repository.

| | |
|---|---|
| UI tests | 13 |
| API tests | 10 |
| Workers | 1 |
| Flake-rate goal | 0% |
| Agent roles | 16 skills and 6 agents |

A person approves the scenario first. Draft the table. Wait until the named rows are approved. Then edit specs. Agents do not add a journey on their own.

Before agent-related changes are merged, run `npm run contracts:validate`, `npm run agent:schemas`, `npm run review:agents -- --strict`, `npm run agent:validate`, `npm run agent:evaluate`, `npm run agent:security`, and `npm run agent:verify-audit`.

Client https://rahulshettyacademy.com/client. API https://rahulshettyacademy.com/api/ecom. Coverage authority [test-strategy.md](test-strategy.md).

## 2. Where code goes

Specs assert. Page classes act. The repository builds locators. The API client builds requests. Strings and accounts do not live inside a spec.

| You are changing | File | Rule |
|---|---|---|
| A shopper-visible check | `tests/ui/*.spec.ts` | Import `test` and `expect` from `src/fixtures/test.ts` |
| A click, fill, or read | `src/pages/*.page.ts` | Return a value. No `expect` |
| A locator | `src/pages/repository/*.locators.ts` | The only place a selector is written |
| A status or a body | `tests/api/*.spec.ts` | Call the client. Assert here |
| A request | `src/api/client.ts` | The only place a URL is built |
| Visible copy | `src/data/shopper.ts` | Use a string that was seen on the shop |
| Email or password | `src/config/env.ts` and `.env` | Never hardcode the password |

## 3. Add a test

Read [qa-project-context.md](qa-project-context.md), then [test-strategy.md](test-strategy.md). If the request is vague, the `qa-do` skill names one or two skills and you follow those.

| Step | Do this | Stop when |
|---|---|---|
| 1. Plan | Turn the story into a scenario table with `derive-tests` or the `test-designer` agent | The table is shown and no file has changed |
| 2. Decide | The person names the approved row ids | Unnamed rows stay out of the suite |
| 3. Look | Use `explore-journey` only if the expected text or status is unknown | The note records what the shop showed |
| 4. Write | Implement only the approved rows | UI and API stay in their own files |
| 5. Check | Run gates, typecheck, and the narrowest project | The command output is the evidence |
| 6. Review | `quality-verifier` runs the gates. `test-reviewer` reads the diff in a fresh pass | Verdict is PASS, or must-fix items are applied and the gates run again |

## 4. UI test

Write a UI test in three files.

1. **Locator.** Add the role or text query in the repository module for that screen. Prefer the accessible name the shopper hears, including the app's own spelling.
2. **Page.** Add an action that uses that locator. Wait for the locator or for `waitForApi`. Return the text, the id, or the next page.
3. **Spec.** One test, one outcome. A signed-in test takes the `dashboard` fixture. A signed-out test uses `loginPage` or a fresh `page`.

`tests/ui/place-order.spec.ts` orders `ZARA COAT 3` and `iphone 13 pro` from the catalog, orders `ADIDAS ORIGINAL` from its product page, and runs the unknown-coupon checkout. Copy that shape for the next shopper journey. Run it with `npm run test:ui`.

## 5. API test

Do not call `request.post` from a spec. Add the method on `src/api/client.ts`, the type on `src/api/types.ts`, and the assertion in `tests/api`.

**Happy path.** The method uses `requireStatus`. A wrong status throws with the URL and a short body slice, so a 500 cannot be reported as a pass. The suite covers login 200, the catalog, add to cart, create order, then read that order back.

**Negative path.** The spec calls `attemptLogin` or `attemptCreateOrder` and asserts the status and the body. The suite covers a wrong password 400, a missing email 400, no token 401, and an unknown product 400.

The cart is stored for this shopper on the server. `npm run test:api` still uses one worker so it does not race a checkout.

## 6. Run it

Run the smallest check that can fail.

| Command | When |
|---|---|
| `npm run gates` | After any spec or page edit. Checks selectors, sleeps, `test.only`, and hardcoded passwords |
| `npm run typecheck` | After a type or import change |
| `npm run test:ui` | After a browser test |
| `npm run test:api` | After a client or API test |
| `npm test` | Before you call the change ready. UI and API together |
| `npm run quality` | After `npm test`. A flake rate above 0% fails |
| `npm run show-report` | When you need the HTML report, traces, screenshots, or video |

Failures always keep a trace. UI failures also keep a screenshot and a video. Passing tests keep them locally. CI sets `ECOM_PASS_ARTIFACTS=off`, so a green CI run keeps artifacts only for failures.

## 7. A red run

Classify the failure before editing. Run `npm run triage` and `npm run quality`. Quote the first error line. Do not paste a token, a password, or a request body.

| Class | What it means | What you change |
|---|---|---|
| flake | Failed, then passed on retry, or the cart was emptied by more than one worker | Report it. Do not hide it with another retry |
| environment | DNS, connection reset, or the demo host did not answer | Nothing in the spec |
| test defect | The locator, copy, or contract drifted from the current shop | `suite-healer` fixes that one cause, then the test is re-run |
| product defect | The shop returned the wrong visible or API result | Stop. A person confirms it before anyone calls it a bug |

Three repair attempts, then stop. Do not add `test.fixme`, `test.skip`, or `waitForTimeout`. Do not delete an `expect` to make the run green.

## 8. Leave out

| Item | Why |
|---|---|
| Saving a new password | The empty form is tested. Submitting would change an account password |
| Search | The box was seen. The result set was not recorded |
| The prefilled card number | Checkout shows a demo card. The number is not copied into code or docs |
| Firefox, Safari, mobile, load | The suite is Desktop Chrome |
| A second worker | A second login of this shopper empties the cart |
| SAP, a payment provider, or an assistant | This shop does not have them |

Register, the unknown coupon, the CSV control, the electronics filter, and delete of that coupon order are already covered. A new spec for the same outcome is a duplicate, not more coverage.
