/** Accessible locators for the login form and validation output. */
import { Page } from '@playwright/test';

export function loginLocators(page: Page) {
    return {
        email: page.getByRole('textbox', { name: 'email@example.com' }),
        password: page.getByRole('textbox', { name: 'enter your passsword' }),
        loginButton: page.getByRole('button', { name: 'Login' }),
        alert: page.getByRole('alert'),
        fieldErrors: page.locator('.invalid-feedback'),
    };
}
