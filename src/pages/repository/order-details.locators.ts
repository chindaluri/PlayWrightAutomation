/** Accessible locators for order details. */
import { Page } from '@playwright/test';

export function orderDetailsLocators(page: Page) {
    return {
        orderId: page.getByText(/[a-f0-9]{24}/i).first(),
        product(name: string) {
            return page.getByText(name, { exact: true }).first();
        },
        country(name: string) {
            return page.getByText(`Country - ${name}`).first();
        },
    };
}
