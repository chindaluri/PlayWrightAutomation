/** UI purchase journeys from catalog/product pages through cart, checkout, and history. */
import { test, expect } from '../../src/fixtures/test';
import { DashboardPage } from '../../src/pages/dashboard.page';
import { catalog, copy, registration, shipping, shopper } from '../../src/data/shopper';

async function orderFromCart(dashboard: DashboardPage, productName: string): Promise<void> {
    // Reusable checkout chain: cart -> India -> confirmation -> order history/details.
    const cart = await dashboard.openCart();
    expect(await cart.showsProduct(productName)).toBe(true);

    const checkout = await cart.checkout();
    await checkout.selectCountry(shipping.countryCode, shipping.countryName);
    expect(await checkout.emailValue()).toBe(shopper.email);

    const confirmation = await checkout.placeOrder();
    expect(await confirmation.confirmationText()).toContain(copy.thankYou);
    const orderId = await confirmation.readOrderId();

    const history = await confirmation.openOrders();
    expect(await history.headingText()).toBe(copy.yourOrders);
    const details = await history.view(orderId);
    expect(await details.displayedOrderId()).toBe(orderId);
    expect(await details.showsProduct(productName)).toBe(true);
    expect(await details.showsCountry(shipping.countryName)).toBe(true);
}

test.describe('Checkout', { tag: '@Web' }, () => {
    // Covers the configured catalog product using the normal login flow.
    test(`shopper can order ${shopper.productName} and open it from order history`, async ({ loginPage }) => {
        await loginPage.open();
        const dashboard = await loginPage.signIn(shopper.email, shopper.password);

        expect(await dashboard.showsProduct(shopper.productName)).toBe(true);
        await dashboard.addToCart(shopper.productName);
        expect(await dashboard.addedToCartMessage()).toContain(copy.productAdded);
        await orderFromCart(dashboard, shopper.productName);
    });

    // Covers product-page entry before the same cart-to-history purchase chain.
    test('shopper can open a product and order it', async ({ dashboard }) => {
        const productName = 'ADIDAS ORIGINAL';
        const details = await dashboard.openProduct(productName);

        expect(await details.productName(productName)).toBe(productName);
        expect(await details.priceText()).toBe(catalog.prices[productName]);

        await details.addToCart();
        expect(await details.addedToCartMessage()).toContain(copy.productAdded);

        const cart = await details.openCart();
        expect(await cart.showsProduct(productName)).toBe(true);

        const checkout = await cart.checkout();
        await checkout.selectCountry(shipping.countryCode, shipping.countryName);
        expect(await checkout.emailValue()).toBe(shopper.email);

        const confirmation = await checkout.placeOrder();
        expect(await confirmation.confirmationText()).toContain(copy.thankYou);
        const orderId = await confirmation.readOrderId();

        const history = await confirmation.openOrders();
        expect(await history.headingText()).toBe(copy.yourOrders);
        const order = await history.view(orderId);
        expect(await order.displayedOrderId()).toBe(orderId);
        expect(await order.showsProduct(productName)).toBe(true);
        expect(await order.showsCountry(shipping.countryName)).toBe(true);
    });

    // Covers a second catalog product from the shared authenticated dashboard fixture.
    test('shopper can order iphone 13 pro and open it from order history', async ({ dashboard }) => {
        const productName = 'iphone 13 pro';
        await dashboard.addToCart(productName);
        expect(await dashboard.addedToCartMessage()).toContain(copy.productAdded);
        await orderFromCart(dashboard, productName);
    });

    // Unknown coupons must not prevent checkout; CSV remains available and the order is deleted.
    test('an unknown coupon still places the order, the CSV control stays, and the order can be deleted', async ({ dashboard }) => {
        await dashboard.addToCart(shopper.productName);
        const cart = await dashboard.openCart();
        const checkout = await cart.checkout();
        const couponMessage = await checkout.applyCoupon(registration.unknownCoupon);
        expect(await checkout.couponValue()).toBe(registration.unknownCoupon);
        expect(couponMessage).toBe(copy.invalidCoupon);
        await checkout.selectCountry(shipping.countryCode, shipping.countryName);

        const confirmation = await checkout.placeOrder();
        expect(await confirmation.confirmationText()).toContain(copy.thankYou);
        const orderId = await confirmation.readOrderId();
        await confirmation.downloadOrderDetails();
        expect(await confirmation.confirmationText()).toContain(copy.thankYou);

        const history = await confirmation.openOrders();
        expect(await history.delete(orderId)).toBe(copy.ordersDeleted);
    });
});
