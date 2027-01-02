# Let's Shop whole-application E2E scenario draft

Status: draft for human approval
Workflow: `whole-app-e2e-20270101`

This catalog reviews the public Let's Shop client and e-commerce API against the
repository's current strategy. It does not invent unsupported behavior.
Approval is required before implementation or expansion.

| ID | Journey | Level | Risk | Path | Expected result | Existing coverage |
| --- | --- | --- | --- | --- | --- | --- |
| APP-01 | Sign in, show the catalog, and sign out | UI | critical | happy | Login succeeds, all three catalog names are visible, and Sign Out returns to login | `tests/ui/login.spec.ts` |
| APP-02 | Catalog card actions | UI | high | happy | Every catalog card exposes View and Add To Cart | `tests/ui/login.spec.ts` |
| APP-03 | Empty login | UI | high | edge | Email and password required messages are shown and login remains open | `tests/ui/login.spec.ts` |
| APP-04 | Incorrect password | UI | critical | failure | Incorrect-password alert is shown and catalog is not shown | `tests/ui/login.spec.ts` |
| APP-05 | Orders while signed out | UI | high | failure | Anonymous Orders navigation returns to login | `tests/ui/login.spec.ts` |
| APP-06 | Login API success | API | critical | happy | Login returns success with a token and user ID | `tests/api/login.spec.ts` |
| APP-07 | Login API rejects an incorrect password | API | critical | failure | Login returns 400 with the incorrect-password message | `tests/api/login.spec.ts` |
| APP-08 | Login API requires email | API | high | edge | Login returns 400 with the email-required message | `tests/api/login.spec.ts` |
| APP-09 | Catalog API returns dashboard products | API | critical | happy | Catalog includes ZARA COAT 3, ADIDAS ORIGINAL, and iphone 13 pro | `tests/api/orders.spec.ts` |
| APP-10 | Product detail contract | API | high | happy | Detail for the selected product returns the same ID, name, and price | `tests/api/orders.spec.ts` |
| APP-11 | Add product and read cart | API | high | happy | Add-to-cart succeeds and the product is present in the cart | `tests/api/orders.spec.ts` |
| APP-12 | Buy ZARA COAT 3 and read order back | UI | critical | happy | Cart, India checkout, confirmation, and order history contain the created order and product | `tests/ui/place-order.spec.ts` |
| APP-13 | Open ADIDAS ORIGINAL and buy it | UI | critical | happy | Product detail shows the selected product and price, then checkout/history read back the order | `tests/ui/place-order.spec.ts` |
| APP-14 | Buy iphone 13 pro and read order back | UI | critical | happy | Checkout and order history contain the created order and phone | `tests/ui/place-order.spec.ts` |
| APP-15 | Unknown coupon, CSV control, and delete | UI | high | edge | Invalid-coupon message is shown, confirmation remains visible after CSV control, and created order is deleted | `tests/ui/place-order.spec.ts` |
| APP-16 | Create order and read it back | API | critical | happy | Order creation returns 201 semantics, and order details/history contain the created order | `tests/api/orders.spec.ts` |
| APP-17 | Create order without a token | API | high | failure | Request is rejected with 401 access-denied response | `tests/api/orders.spec.ts` |
| APP-18 | Create order with unknown product | API | high | failure | Request is rejected with 400 wrong-product response | `tests/api/orders.spec.ts` |
| APP-19 | Empty registration | UI | high | edge | Required first name, email, phone, password, and confirmation errors are shown | `tests/ui/register.spec.ts` |
| APP-20 | Register a new shopper | UI | high | happy | A unique synthetic email can register successfully | `tests/ui/register.spec.ts` |
| APP-21 | Empty new-password form | UI | high | edge | Email, password, and confirmation required errors are shown | `tests/ui/password.spec.ts` |
| APP-22 | Electronics filter | UI | low | happy | Electronics is checked and all three catalog products remain listed | `tests/ui/filters.spec.ts` |

## Additional observed journeys not currently covered

These are not approved scenarios and must not be assumed to be product defects.

| ID | Journey | Level | Risk | Path | Expected result | Status |
| --- | --- | --- | --- | --- | --- | --- |
| GAP-01 | Cart count API | API | medium | happy | Cart-count endpoint returns 200 for the shopper | Not covered |
| GAP-02 | Continue shopping from an empty or populated cart | UI | low | happy | Continue Shopping navigates back to a usable catalog | Destination was not recorded |
| GAP-03 | Order-history navigation controls | UI | low | happy | Go Back to Shop and Go Back to Cart navigate to their intended destinations | Destinations were not recorded |
| GAP-04 | Downloaded CSV contents | UI | low | happy | Downloaded order details contain the created order | Browser control behavior was not observed as a file download |

## Explicit out of scope

- Search, because no recorded result set exists.
- Saving a new password, because it would change a real account password.
- Payment-provider declines, tax, inventory, confirmation email, guest checkout,
  MFA, SAP, historian, and on-screen assistant behavior.
- Card number assertions.
- Unit, Firefox, Safari, mobile, load, accessibility-audit, and visual-baseline
  coverage.

## Approval

The person approving this draft must select scenario IDs. Approval is recorded
outside this document by the governed workflow before generation begins.
