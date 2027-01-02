/** Accessible locators for order confirmation and CSV controls. */
import { Page } from '@playwright/test';

export function orderConfirmationLocators(page: Page) {
    return {
        ready: page.getByRole('button', { name: 'Click To Download Order Details in CSV' }),
        message: page.getByRole('heading', { level: 1 }),
        orderId: page.getByText(/[a-f0-9]{24}/i).first(),
    };
}
