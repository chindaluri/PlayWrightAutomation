/** Accessible locators for order history rows and actions. */
import { Page } from '@playwright/test';

export function orderHistoryLocators(page: Page) {
    return {
        rows: page.getByRole('row'),
        heading: page.getByRole('heading', { level: 1 }),
        view(orderId: string) {
            return page.getByRole('row', { name: orderId }).getByRole('button', { name: 'View' });
        },
        delete(orderId: string) {
            return page.getByRole('row', { name: orderId }).getByRole('button', { name: 'Delete' });
        },
    };
}
