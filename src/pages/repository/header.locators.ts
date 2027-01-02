/** Accessible locators shared by pages with the application header. */
import { Page } from '@playwright/test';

export function headerLocators(page: Page) {
    const navigation = page.getByRole('navigation');
    return {
        orders: navigation.getByRole('button', { name: 'ORDERS' }),
        cart: navigation.getByRole('button', { name: /Cart/ }),
        signOut: navigation.getByRole('button', { name: 'Sign Out' }),
    };
}
