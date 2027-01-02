/** Accessible locators for catalog products and filter controls. */
import { Page } from '@playwright/test';
import { copy } from '../../data/shopper';

export function dashboardLocators(page: Page) {
    return {
        product(name: string) {
            return page.getByRole('heading', { name, exact: true });
        },
        addToCart(name: string) {
            return page.getByText(name, { exact: true }).first()
                .locator('xpath=ancestor::div[.//button][1]')
                .getByRole('button', { name: /Add To Cart/ });
        },
        view(name: string) {
            return page.getByRole('heading', { name, exact: true })
                .locator('xpath=ancestor::div[.//button][1]')
                .getByRole('button', { name: 'View' });
        },
        category(name: string) {
            return page.getByText(name, { exact: true }).locator('..').getByRole('checkbox');
        },
        results: page.getByText(/Showing \d+ results/),
        addedToCart: page.locator('#toast-container').filter({ hasText: copy.productAdded }),
        addToCartButtons: page.getByRole('button', { name: /Add To Cart/ }),
    };
}
