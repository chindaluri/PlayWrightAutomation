/** Accessible locators for the new-password form. */
import { Page } from '@playwright/test';

export function passwordLocators(page: Page) {
    return {
        save: page.getByRole('button', { name: 'Save New Password' }),
        fieldErrors: page.locator('.invalid-feedback'),
    };
}
