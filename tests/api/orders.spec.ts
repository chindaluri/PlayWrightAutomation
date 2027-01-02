/** API coverage for catalog, cart, order creation/read-back, and rejected orders. */
import { test, expect } from '../../src/fixtures/test';
import { catalog, copy, invalid, shipping, shopper } from '../../src/data/shopper';

test.describe('Orders API', { tag: '@API' }, () => {
    // Happy-path catalog checks compare API products with the names shown to shoppers.
    test('catalog returns the products shown on the dashboard', async ({ apiClient, authSession }) => {
        const products = await apiClient.getProducts(authSession.token);
        const names = products.data.map(product => product.productName);

        for (const name of [shopper.productName, ...catalog.otherProducts]) {
            expect(names, `Catalog is missing ${name}`).toContain(name);
        }
    });

    test('catalog is rejected without a token', async ({ apiClient }) => {
        const result = await apiClient.attemptGetProducts();

        expect(result.status).toBe(401);
        expect(result.body).toEqual({
            type: copy.accessDeniedType,
            message: copy.accessDenied,
        });
    });

    // Detail read-back must preserve the selected product's ID, name, and price.
    test('product detail returns the selected catalog product', async ({ apiClient, authSession }) => {
        const products = await apiClient.getProducts(authSession.token);
        const product = products.data.find(item => item.productName === shopper.productName);
        expect(product, `Catalog is missing ${shopper.productName}`).toBeTruthy();
        if (!product) {
            throw new Error(`Catalog is missing ${shopper.productName}`);
        }

        const details = await apiClient.getProductDetails(authSession.token, product._id);
        expect(details.data._id).toBe(product._id);
        expect(details.data.productName).toBe(product.productName);
        expect(details.data.productPrice).toBe(product.productPrice);
    });

    // Cart writes and reads use the same authenticated shopper and product.
    test('shopper can add the catalog product and read it from the cart', async ({ apiClient, authSession }) => {
        const catalog = await apiClient.getProducts(authSession.token);
        const product = catalog.data.find(item => item.productName === shopper.productName);
        expect(product, `Catalog is missing ${shopper.productName}`).toBeTruthy();
        if (!product) {
            throw new Error(`Catalog is missing ${shopper.productName}`);
        }

        const added = await apiClient.addToCart(authSession.token, authSession.userId, product._id, product.productName);
        expect(added.message).toBe(copy.productAdded);

        const cart = await apiClient.getCart(authSession.token, authSession.userId);
        expect(cart.message).toBe(copy.cartFound);
        expect(cart.products.map(item => item.productName)).toContain(shopper.productName);
    });

    // Create an order, find it in history, and verify its stored details.
    test('shopper can create an order and read it back', async ({ apiClient, authSession }) => {
        const catalog = await apiClient.getProducts(authSession.token);
        const product = catalog.data.find(item => item.productName === shopper.productName);
        expect(product, `Catalog is missing ${shopper.productName}`).toBeTruthy();
        if (!product) {
            throw new Error(`Catalog is missing ${shopper.productName}`);
        }

        const created = await apiClient.createOrder(authSession.token, product._id, shipping.countryName);
        expect(created.message).toBe(copy.orderPlaced);
        expect(created.orderId).toMatch(/^[a-f0-9]{24}$/i);

        const orders = await apiClient.getOrdersForCustomer(authSession.token, authSession.userId);
        expect(orders.data.some(order => order._id === created.orderId)).toBeTruthy();

        const details = await apiClient.getOrderDetails(authSession.token, created.orderId);
        expect(details.data._id).toBe(created.orderId);
        expect(details.data.productName).toBe(shopper.productName);
        expect(details.data.country).toBe(shipping.countryName);
        expect(details.data.orderBy).toBe(shopper.email);
    });

    // Missing authentication must be rejected rather than creating an order.
    test('create order is rejected without a token', async ({ apiClient }) => {
        const result = await apiClient.attemptCreateOrder(undefined, invalid.unknownProductId, shipping.countryName);

        expect(result.status).toBe(401);
        expect(result.body).toEqual({
            type: copy.accessDeniedType,
            message: copy.accessDenied,
        });
    });

    // An unknown product ID must be rejected with the documented API contract.
    test('create order is rejected for an unknown product', async ({ apiClient, authSession }) => {
        const result = await apiClient.attemptCreateOrder(authSession.token, invalid.unknownProductId, shipping.countryName);

        expect(result.status).toBe(400);
        expect(result.body).toEqual({ message: copy.wrongProductId });
    });
});
