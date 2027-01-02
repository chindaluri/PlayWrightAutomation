/** Accessible locators for product details and add-to-cart feedback. */
import { Page } from '@playwright/test';

export function productDetailsLocators(page: Page) {
    return {
        title(name: string) {
            return page.getByRole('heading', { level: 2, name, exact: true });
        },
        price: page.getByRole('heading', { level: 3, name: /^\$/ }),
        addToCart: page.getByRole('button', { name: 'Add to Cart' }),
        addedToCart: page.locator('#toast-container'),
    };
}
