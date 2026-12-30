# Let's Shop pyramid scenarios

Walked on 4 December 2026 against `https://rahulshettyacademy.com/client`. The Cursor browser opened the login page. Playwright then walked register, forgot password, signed-out orders, sign-in, the catalog, cart, checkout, confirmation, order history, order details, and sign-out. Raw notes are in `findings/pyramid-walk.json` (gitignored).

This file is the walk record. Coverage decisions are in `docs/test-strategy.md`. The phone heading on the dashboard is `iphone 13 pro`.

The product source is not in this repo, so the pyramid has no unit layer. The base is the API. The top is a few shopper journeys.

```mermaid
flowchart BT
  apiBase[API contract]
  apiChain[API integration]
  uiTop[End-to-end UI]
  apiBase --> apiChain --> uiTop
```

## End-to-end UI

| ID | Journey | Risk | Path | Expected result seen | Already covered by |
| --- | --- | --- | --- | --- | --- |
| UI-01 | Sign in | Critical | happy | Catalog opens at `#/dashboard/dash` with HOME, ORDERS, Cart, and Sign Out | `tests/ui/login.spec.ts` |
| UI-02 | Wrong password | High | failure | Alert `Incorrect email or password.` and the URL stays on `#/auth/login`. Login API returns 400 | `tests/ui/login.spec.ts` |
| UI-03 | Orders while signed out | High | failure | `#/dashboard/myorders` returns to `#/auth/login` | `tests/ui/login.spec.ts` |
| UI-04 | Buy ZARA COAT 3 | Critical | happy | Cart heading `My Cart`. Checkout accepts country `India`. Confirmation heading `THANKYOU FOR THE ORDER.` Order history heading `Your Orders` | `tests/ui/place-order.spec.ts` |
| UI-05 | Empty login | High | edge | `*Email is required` and `*Password is required` | `tests/ui/login.spec.ts` |
| UI-06 | Sign out | High | happy | Sign Out returns to `#/auth/login` | `tests/ui/login.spec.ts` |
| UI-07 | Catalog contents | High | happy | Cards show `ADIDAS ORIGINAL`, `ZARA COAT 3`, and `iphone 13 pro`, each with View and Add To Cart | `tests/ui/login.spec.ts` checks the three names. `tests/ui/place-order.spec.ts` opens ADIDAS ORIGINAL and orders it |
| UI-08 | Add to cart feedback | High | happy | Alert `Product Added To Cart`. API `POST /api/ecom/user/add-to-cart` returns 200 | message is covered inside `tests/ui/place-order.spec.ts` |
| UI-09 | Continue shopping | Low | happy | Cart shows `Continue Shopping`. Destination was not opened | not covered |
| UI-10 | Order row actions | High | happy | History shows View and Delete, plus `Go Back to Shop` and `Go Back to Cart`. View opens `#/dashboard/order-details/{orderId}`. Delete was not clicked on this walk | View is covered. Delete of the coupon-checkout order is covered in `tests/ui/place-order.spec.ts`. The two Go Back controls are not |
| UI-11 | Download order CSV | Low | happy | Confirmation shows `Click To Download Order Details in CSV`. The file was not downloaded | `tests/ui/place-order.spec.ts` clicks the control. The confirmation stays. The file contents are not asserted |

Checkout also showed a prefilled card field, an expiry month, an expiry day, `Apply Coupon`, the shopper email, and `Select Country`. The unknown coupon is covered in `tests/ui/place-order.spec.ts`. The card number stays out of the suite.

## API integration

| ID | Journey | Risk | Path | Expected result seen | Already covered by |
| --- | --- | --- | --- | --- | --- |
| INT-01 | Login, catalog, create order, read it back | Critical | happy | `POST /api/ecom/order/create-order` returns 201, then `GET /api/ecom/order/get-orders-details` returns 200 | `tests/api/orders.spec.ts` |
| INT-02 | Login, add to cart, read the cart | High | happy | `POST /api/ecom/user/add-to-cart` returns 200, then `GET /api/ecom/user/get-cart-products/{userId}` returns 200 | `tests/api/orders.spec.ts` |
| INT-03 | Open checkout loads the product | Medium | happy | `GET /api/ecom/product/get-product-detail/{productId}` returns 200 | `tests/api/orders.spec.ts` |

## API contract

| ID | Journey | Risk | Path | Expected result seen | Already covered by |
| --- | --- | --- | --- | --- | --- |
| API-01 | Login success | Critical | happy | `POST /api/ecom/auth/login` returns 200 | `tests/api/login.spec.ts` |
| API-02 | Wrong password | Critical | failure | Same route returns 400 | `tests/api/login.spec.ts` |
| API-03 | Missing email | High | edge | Not re-fired on this walk. The UI shows `*Email is required` before a request | `tests/api/login.spec.ts` |
| API-04 | Catalog | Critical | happy | `POST /api/ecom/product/get-all-products` returns 200 and includes the three dashboard names | `tests/api/orders.spec.ts` asserts `ZARA COAT 3`, `ADIDAS ORIGINAL`, and `iphone 13 pro` |
| API-05 | Cart count | Medium | happy | `GET /api/ecom/user/get-cart-count/{userId}` returns 200 | not covered |
| API-06 | Create order without a token | High | failure | Not re-fired. Kept from the existing contract | `tests/api/orders.spec.ts` |
| API-07 | Unknown product id | High | failure | Not re-fired. Kept from the existing contract | `tests/api/orders.spec.ts` |

## Seen on the walk, covered later

These screens were only opened on 4 December 2026. The suite now checks the results observed after that walk.

| ID | Screen | What the suite checks |
| --- | --- | --- |
| MAN-01 | `#/auth/register` | `tests/ui/register.spec.ts` checks the empty-form errors and registers `lets-shop-<timestamp>@example.com` |
| MAN-02 | `#/auth/password-new` | `tests/ui/password.spec.ts` checks the empty-form errors. Save New Password is not submitted |
| MAN-03 | Dashboard `Filters` | `tests/ui/filters.spec.ts` selects electronics. The three catalog products stay listed |

## MCP walk

Playwright MCP (`@playwright/mcp`, Chromium, headless) opened every route below on 4 December 2026. Snapshots are in `findings/mcp-walk/` and are gitignored.

| Step | URL |
| --- | --- |
| Login | `#/auth/login` |
| Empty submit | `#/auth/login` shows `*Email is required` and `*Password is required` |
| Wrong password | Alert `Incorrect email or password.` |
| Register | `#/auth/register` |
| New password | `#/auth/password-new`, heading `Enter New Password` |
| Orders while signed out | Returns to `#/auth/login` |
| Catalog | `#/dashboard/dash`. Three results: ADIDAS ORIGINAL $11500, ZARA COAT 3, IPHONE 13 PRO. Filters: price min/max, fashion, electronics, household, t-shirts, shirts, shoes, mobiles, laptops, men, women, and a search box |
| Product | `#/dashboard/product-details/{id}` for ADIDAS ORIGINAL, with Add to Cart |
| Add to cart | Alert `Product Added To Cart`. Header cart count becomes 1 |
| Cart | `#/dashboard/cart`, heading `My Cart`. An empty cart says `No Products in Your Cart !` and offers `Continue Shopping` |
| Checkout | `#/dashboard/order`. Shows ZARA COAT 3, credit card, expiry, CVV, name on card, Apply Coupon, shipping email, Select Country, Place Order |
| Confirmation | `#/dashboard/thanks`, heading `Thankyou for the order.`, plus CSV download |
| Orders | `#/dashboard/myorders`, heading `Your Orders`, each row has View and Delete |
| Order details | `#/dashboard/order-details/{id}` shows the order id, `Country - India`, and `ZARA COAT 3` |
| Sign out | Returns to `#/auth/login` |

On this walk, register, password reset, filters, search, coupon, CSV download, and Delete were not submitted. Later runs recorded the results now listed under "Seen on the walk, covered later" and in the approval section.

## Approval

The approved rows are in `docs/test-strategy.md`. Register, the empty new-password form, the electronics filter, the unknown coupon, the CSV control, delete of that order, and the product-detail API are in the suite. Saving a new password and search stay out. Continue Shopping, Go Back to Shop, Go Back to Cart, and the cart-count API are still not covered.

