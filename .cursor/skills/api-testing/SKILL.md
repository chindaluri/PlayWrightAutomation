---
name: api-testing
description: >-
  Writes Let's Shop API tests through the shared API client. Use when the
  user asks for an API test, a contract check, login or order status codes,
  or a change under tests/api or src/api.
user-invocable: true
---

# API tests

Read `docs/qa-project-context.md`. New endpoints still need an approved scenario from `derive-tests`.

## Client

`src/api/client.ts` is the only place that builds a request.

- Happy-path methods use `requireStatus` and throw when the status is wrong. The error includes the URL and a short body slice.
- Negative tests call `attemptLogin` or `attemptCreateOrder` and assert the status and the body in the spec.
- Types live in `src/api/types.ts`.

## What the suite already checks

- Login 200, wrong password 400, missing email 400
- Catalog contains `ZARA COAT 3`, `ADIDAS ORIGINAL`, and `iphone 13 pro`
- Add to cart, then read the cart
- Create an order and read it back, including the 24-character order id
- Create order without a token returns 401
- An unknown product id returns 400

Do not print the token or the request body. `npm run test:api` runs this project. It still uses one worker because the cart is shared with the UI project.
