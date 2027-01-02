/** Accessible locators for the cart page. */
import { Page } from '@playwright/test';

export function cartLocators(page: Page) {
    return {
        title: page.getByRole('heading', { name: 'My Cart' }),
        checkout: page.getByRole('button', { name: 'Checkout' }),
        product(name: string) {
            return page.getByRole('heading', { name });
        },
    };
}
