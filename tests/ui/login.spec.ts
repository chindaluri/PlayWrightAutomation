/** UI coverage for successful, rejected, empty, and signed-out login journeys. */
import { test, expect } from '../../src/fixtures/test';
import { catalog, copy, invalid, shopper } from '../../src/data/shopper';

test.describe('Shopper login', { tag: '@Web' }, () => {
    // A successful sign-in must expose the complete catalog and allow sign-out.
    test('shopper can sign in, see the catalog, and sign out', async ({ loginPage }) => {
        await loginPage.open();
        const dashboard = await loginPage.signIn(shopper.email, shopper.password);

        expect(await dashboard.showsProduct(shopper.productName)).toBe(true);
        for (const name of catalog.otherProducts) {
            expect(await dashboard.showsProduct(name)).toBe(true);
        }
        expect(await dashboard.isSignedIn()).toBe(true);

        await dashboard.signOut();
        expect(await loginPage.isOpen()).toBe(true);
    });

    test('catalog cards expose view and add-to-cart actions', async ({ loginPage }) => {
        await loginPage.open();
        const dashboard = await loginPage.signIn(shopper.email, shopper.password);

        for (const name of [shopper.productName, ...catalog.otherProducts]) {
            expect(await dashboard.showsViewAction(name)).toBe(true);
            expect(await dashboard.showsAddToCartAction(name)).toBe(true);
        }
    });

    test('empty login shows that email and password are required', async ({ loginPage }) => {
        await loginPage.open();
        await loginPage.submitEmpty();

        expect(await loginPage.fieldErrors()).toEqual([copy.uiEmailRequired, copy.uiPasswordRequired]);
        expect(await loginPage.isOpen()).toBe(true);
    });

    test('incorrect password shows an error and stays on login', async ({ loginPage }) => {
        await loginPage.open();
        await loginPage.submit(shopper.email, invalid.password);

        expect(await loginPage.errorText()).toBe(copy.incorrectPassword);
        expect(await loginPage.isOpen()).toBe(true);
        expect(await loginPage.showsCatalog()).toBe(false);
    });

    test('orders page sends an anonymous shopper back to login', async ({ loginPage }) => {
        await loginPage.openOrdersWhileSignedOut();

        expect(await loginPage.isOpen()).toBe(true);
    });
});
