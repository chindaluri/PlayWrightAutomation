import { test, expect } from '../../src/fixtures/test';
import { catalog, copy, shopper } from '../../src/data/shopper';

test.describe('Catalog filters', { tag: '@Web' }, () => {
    test('electronics can be selected and the catalog stays listed', async ({ dashboard }) => {
        await dashboard.selectCategory('electronics');

        expect(await dashboard.categoryChecked('electronics')).toBe(true);
        expect(await dashboard.resultCountText()).toContain(copy.showingResults);
        expect(await dashboard.showsProduct(shopper.productName)).toBe(true);
        for (const name of catalog.otherProducts) {
            expect(await dashboard.showsProduct(name)).toBe(true);
        }
    });
});
